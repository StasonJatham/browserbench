import { spawn } from "node:child_process";
import { closeSync, existsSync, openSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import readline from "node:readline";
import { BIN } from "../config.mjs";
import { awaitLiveReady } from "../lib/live-verification.mjs";
import { summarizeImage } from "../lib/png.mjs";
import { killTree, round, sleep } from "../lib/util.mjs";

const PAGE_EXPR = `JSON.stringify((()=>{try{return{title:document.title,url:location.href,ready_state:document.readyState,elements:document.querySelectorAll("*").length,scripts:document.querySelectorAll("script").length,images:document.querySelectorAll("img").length,links:document.querySelectorAll("a").length,text_chars:(document.body&&(document.body.innerText||document.body.textContent||"")).length,html_bytes:(document.documentElement&&(document.documentElement.outerHTML||document.documentElement.innerHTML||"")).length,viewport:{w:(typeof innerWidth!=="undefined"?innerWidth:(document.documentElement&&document.documentElement.clientWidth)||0),h:(typeof innerHeight!=="undefined"?innerHeight:(document.documentElement&&document.documentElement.clientHeight)||0),dpr:(typeof devicePixelRatio!=="undefined"?devicePixelRatio:1)},ua:navigator.userAgent}}catch(e){return{error:String(e)}}})())`;

export class OxiSession {
  constructor({ name, spec, opts, sampler }) {
    this.name = name; this.spec = spec; this.opts = opts; this.sampler = sampler;
    this.proc = null; this.queue = []; this.tab = null; this.version = null; this.startup_ms = null;
  }

  async start() {
    const t0 = performance.now();
    const logFd = openSync(join(this.opts.outDir, "logs", `oxi-${process.pid}.log`), "a");
    try {
      this.proc = spawn(join(BIN, this.spec.bin), ["session", "--no-audit"], { detached: true, stdio: ["pipe", "pipe", logFd] });
    } finally { closeSync(logFd); }
    this.opts.registry?.add(this.proc.pid);
    this.sampler.addRoot(this.proc.pid);
    const rl = readline.createInterface({ input: this.proc.stdout });
    rl.on("line", (line) => {
      try { const response = JSON.parse(line); this.queue.shift()?.(response); } catch { /* engine log line */ }
    });
    const created = await this.send("new");
    this.tab = created?.data?.tab_id;
    if (!this.tab) throw new Error(`oxi new tab failed: ${JSON.stringify(created).slice(0, 300)}`);
    this.startup_ms = performance.now() - t0;
    this.version = this.opts.versions.oxi;
    return this;
  }

  send(cmd, timeoutMs = this.opts.timeout_ms) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`oxi command timeout: ${cmd.slice(0, 80)}`)), timeoutMs);
      this.queue.push((msg) => { clearTimeout(timer); resolve(msg); });
      this.proc.stdin.write(cmd + "\n");
    });
  }

  async visit({ url, shotPath, readyCheck }) {
    const out = { events: {} };
    let tab = this.tab;
    this.tab = null;
    if (!tab) {
      const tNew = performance.now();
      const created = await this.send("new");
      tab = created?.data?.tab_id;
      if (!tab) throw new Error(`oxi new tab failed: ${JSON.stringify(created).slice(0, 300)}`);
      out.events.page_create_ms = round(performance.now() - tNew);
    } else out.events.page_create_ms = 0;

    const tGoto = performance.now();
    const nav = await this.send(`goto ${tab} ${url}`);
    out.events.goto_ms = round(performance.now() - tGoto);
    out.navigation_status = nav?.data?.status ?? null;
    out.engine_elapsed_ms = nav?.meta?.elapsed_ms ?? null;
    if (!nav?.ok) out.goto_error = JSON.stringify(nav).slice(0, 300);
    if (readyCheck && !out.goto_error) {
      const started = performance.now();
      out.ready = await awaitLiveReady(async () => {
        const response = await this.send(`eval ${tab} ${readyCheck.replace(/\s*\n\s*/g, " ")}`);
        return response?.ok ? JSON.parse(response.data.value) : false;
      }, 10000);
      out.events.readiness_ms = round(performance.now() - started);
    }
    await sleep(this.opts.settle_ms);

    const tEval = performance.now();
    try {
      const r = await this.send(`eval ${tab} ${PAGE_EXPR}`);
      if (r?.ok) {
        out.page = JSON.parse(r.data.value);
        if (!out.page.viewport?.w) out.page.viewport = { w: 1280, h: 800, dpr: 1, source: "configured" };
      }
      else out.page_error = JSON.stringify(r).slice(0, 300);
    } catch (e) { out.page_error = e.message; }
    out.events.eval_ms = round(performance.now() - tEval);

    const tShot = performance.now();
    const file = shotPath || join(this.opts.outDir, "logs", `oxi-${process.pid}-${Date.now()}.png`);
    try {
      const r = await this.send(`screenshot ${tab} -o ${file} --width 1280`);
      const shot = { screenshot_ms: round(performance.now() - tShot), screenshot_full_page: true };
      if (r?.ok && existsSync(file)) Object.assign(shot, summarizeImage(readFileSync(file)));
      else shot.screenshot_error = JSON.stringify(r).slice(0, 200);
      out.screenshot = shot;
      if (!shotPath) { try { unlinkSync(file); } catch {} }
    } catch (e) { out.screenshot = { screenshot_error: e.message.split("\n")[0] }; }

    try { await this.send(`close ${tab}`); } catch {}
    out.network = { request_count: null, response_count: null, failed_count: null, supported: false, note: "session protocol has no network log; HAR via `fetch` only" };
    out.console_errors = [];
    return out;
  }

  async stop() {
    const t0 = performance.now();
    try { this.proc.stdin.write("exit\n"); } catch {}
    await sleep(50);
    killTree(this.proc?.pid);
    this.opts.registry?.delete(this.proc?.pid);
    this.shutdown_ms = round(performance.now() - t0);
  }
}

