import { chromium, firefox, webkit } from "playwright";
import { spawn } from "node:child_process";
import { closeSync, openSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { BIN, BROWSERS, ROOT } from "../config.mjs";
import { FIXTURE_READY } from "../fixture.mjs";
import { awaitLiveReady } from "../lib/live-verification.mjs";
import { attachNetwork, pageData, takeScreenshot } from "../lib/pwvisit.mjs";
import { directChildren, killTree, pidsMatching, pidsOnPort, round, sleep, waitForHttp, withTimeout } from "../lib/util.mjs";

const INIT = `(() => {
  const b = window.__bench = { lcp: 0, lcp_element: null, cls: 0, long_tasks: [], errors: [] };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.startTime >= b.lcp) { b.lcp = e.startTime; b.lcp_element = e.element ? String(e.element.tagName || e.element.nodeName || "") : ""; } } }).observe({ type: "largest-contentful-paint", buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) b.cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) b.long_tasks.push({ start: +e.startTime.toFixed(1), duration: +e.duration.toFixed(1) }); }).observe({ type: "longtask", buffered: true }); } catch (e) {}
  addEventListener("error", (e) => b.errors.push(String(e.message || e.error)));
  addEventListener("unhandledrejection", (e) => b.errors.push("unhandledrejection: " + String(e.reason)));
})();`;

const LAUNCH = {
  chromium: () => chromium.launch({ headless: true }),
  chrome: () => chromium.launch({ channel: "chrome", headless: true }),
  firefox: () => firefox.launch({ headless: true }),
  webkit: () => webkit.launch({ headless: true }),
};

export class PlaywrightSession {
  constructor({ name, opts, sampler, port }) {
    this.name = name;
    this.spec = BROWSERS[name];
    this.opts = opts;
    this.sampler = sampler;
    this.port = port;
    this.browser = null;
    this.context = null;
    this.proc = null;
    this.version = null;
    this.startup_ms = null;
  }

  async start() {
    const spec = this.spec;
    const t0 = performance.now();
    if (spec.mode === "launch") {
      const before = new Set(await directChildren(process.pid));
      this.browser = await LAUNCH[this.name]();
      for (const pid of await directChildren(process.pid)) if (!before.has(pid)) { this.sampler.addRoot(pid); this.opts.registry?.add(pid); }
      this.version = await this.browser.version();
      this.context = await this.browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    } else if (spec.mode === "kitesurf") {
      const info = await waitForHttp(`http://127.0.0.1:${spec.port}/json/version`, 5000);
      this.browser = await chromium.connectOverCDP(info.webSocketDebuggerUrl || `ws://127.0.0.1:${spec.port}/devtools/browser`, { timeout: 30000 });
      const kitesurfPids = [
        ...(await pidsOnPort(spec.port)),
        ...(await pidsMatching(`${ROOT}/kitesurf-src/node_modules/.*wrangler`)),
        ...(await pidsMatching(`${ROOT}/kitesurf-src/node_modules/.*workerd`)),
      ];
      for (const pid of kitesurfPids) this.sampler.addRoot(pid);
      this.version = info.Browser || null;
      this.context = this.browser.contexts()[0] ?? (await this.browser.newContext());
    } else {
      const bin = join(BIN, spec.bin);
      const args = [...spec.args, "--port", String(this.port)];
      const logFd = openSync(join(this.opts.outDir, "logs", `${this.name}-${process.pid}.log`), "a");
      try {
        this.proc = spawn(bin, args, { detached: true, stdio: ["ignore", logFd, logFd] });
      } finally { closeSync(logFd); }
      this.opts.registry?.add(this.proc.pid);
      this.sampler.addRoot(this.proc.pid);
      const info = await waitForHttp(`http://127.0.0.1:${this.port}/json/version`, 40000, this.proc);
      this.browser = await chromium.connectOverCDP(`http://127.0.0.1:${this.port}`, { timeout: this.opts.timeout_ms });
      this.version = info.Browser || null;
      this.context = this.browser.contexts()[0] ?? (await this.browser.newContext());
    }
    this.startup_ms = performance.now() - t0;
    return this;
  }

  async visit({ url, shotPath, readyCheck }) {
    if (!this.opts.tracePath) return this.collectVisit({ url, shotPath, readyCheck });
    await this.context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    try {
      return await this.collectVisit({ url, shotPath, readyCheck });
    } finally {
      await this.context.tracing.stop({ path: this.opts.tracePath });
    }
  }

  async collectVisit({ url, shotPath, readyCheck }) {
    const out = { events: {} };
    const tPage = performance.now();
    const page = await this.newPage();
    out.events.page_create_ms = round(performance.now() - tPage);
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(String(e.message || e)));
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 300)); });
    try { await page.addInitScript(INIT); } catch (e) { out.init_script_error = e.message; }
    const net = attachNetwork(page);
    const tGoto = performance.now();
    try {
      const res = await page.goto(url, { waitUntil: "load", timeout: this.opts.timeout_ms });
      out.navigation_status = res?.status() ?? null;
    } catch (e) {
      out.goto_error = e.message.split("\n")[0];
    }
    out.events.goto_ms = round(performance.now() - tGoto);
    if (this.opts.fixture && !out.goto_error) {
      const readyAt = performance.now();
      try {
        await page.waitForFunction((title) => document.title === title, FIXTURE_READY, { timeout: this.opts.timeout_ms });
      } catch (e) { out.readiness_error = e.message.split("\n")[0]; }
      out.events.readiness_ms = round(performance.now() - readyAt);
    }
    if (readyCheck && !out.goto_error) {
      const started = performance.now();
      out.ready = await awaitLiveReady(() => withTimeout(page.evaluate(readyCheck), 1500, "readiness probe"), 10000);
      out.events.readiness_ms = round(performance.now() - started);
    }
    await sleep(this.opts.settle_ms);
    const tEval = performance.now();
    try { out.page = await withTimeout(pageData(page), 10000, "page data"); } catch (e) { out.page_error = e.message.split("\n")[0]; }
    out.events.eval_ms = round(performance.now() - tEval);
    try { out.screenshot = await takeScreenshot(page, { savePath: shotPath }); }
    catch (e) { out.screenshot = { screenshot_error: e.message.split("\n")[0] }; }
    out.network = net.summarize();
    out.console_errors = consoleErrors.slice(0, 20);
    const tClose = performance.now();
    try { await page.close(); } catch (e) { out.page_close_error = e.message.split("\n")[0]; }
    out.events.page_close_ms = round(performance.now() - tClose);
    return out;
  }

  async newPage() {
    let page;
    try { page = await this.context.newPage(); } catch {
      const pages = this.context.pages();
      page = pages[0] ?? (await this.context.newPage());
    }
    if (this.spec.mode === "cdp" || this.spec.mode === "kitesurf") { try { await page.setViewportSize({ width: 1280, height: 800 }); } catch {} }
    return page;
  }

  async stop() {
    const t0 = performance.now();
    // Kitesurf is an external long-lived dev server: closing the CDP connection
    // could terminate its isolates, so only drop it when this process exits.
    if (this.spec.mode !== "kitesurf") { try { await this.browser?.close(); } catch {} }
    if (this.proc) {
      killTree(this.proc.pid);
      this.opts.registry?.delete(this.proc.pid);
    }
    this.shutdown_ms = round(performance.now() - t0);
  }

}

