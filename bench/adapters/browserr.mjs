import { execFileSync, spawn } from "node:child_process";
import { join } from "node:path";
import { BIN } from "../config.mjs";
import { performance } from "node:perf_hooks";
import readline from "node:readline";
import { killTree, round } from "../lib/util.mjs";

const PYTHON = process.env.PYTHON || "python3.12";

export class BrowserrSession {
  constructor({ name, spec, opts, sampler, port, scenario }) {
    this.name = name; this.spec = spec; this.opts = opts; this.sampler = sampler;
    this.port = port; this.scenario = scenario; this.proc = null; this.queue = []; this.version = null; this.startup_ms = 0;
  }

  args(extra = []) {
    return [join(this.opts.benchDir, "browserr_runner.py"), "--engine", join(BIN, this.spec.bin),
      "--width", "1280", "--height", "800", "--port", String(this.port), ...extra];
  }

  async start() {
    this.version = execFileSync(join(BIN, this.spec.bin), ["--version"]).toString().trim();
    const t0 = performance.now();
    this.proc = spawn(PYTHON, this.args(["--daemon"]), { stdio: ["pipe", "pipe", "pipe"] });
    this.opts.registry?.add(this.proc.pid);
    this.sampler.addRoot(this.proc.pid);
    const rl = readline.createInterface({ input: this.proc.stdout });
    rl.on("line", (line) => {
      try { this.queue.shift()?.(JSON.parse(line)); } catch { /* engine noise */ }
    });
    const ready = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("browserr daemon did not become ready")), 60000);
      this.queue.push((msg) => { clearTimeout(timer); resolve(msg); });
    });
    this.startup_ms = ready.startup_ms ?? Math.round(performance.now() - t0);
    return this;
  }

  send(req, timeoutMs = this.opts.timeout_ms + 30000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("browserr visit timeout")), timeoutMs);
      this.queue.push((msg) => { clearTimeout(timer); resolve(msg); });
      this.proc.stdin.write(JSON.stringify(req) + "\n");
    });
  }

  async visit({ url, shotPath }) {
    const out = { events: {} };
    const t = performance.now();
    const res = await this.send({ url, shot: shotPath || "" });
    out.events.total_wall_ms = round(performance.now() - t);
    return merge(out, res);
  }

  async stop() {
    const t0 = performance.now();
    try { this.proc?.stdin?.write('{"cmd":"exit"}\n'); } catch {}
    await new Promise((r) => setTimeout(r, 100));
    try { this.proc?.kill("SIGKILL"); } catch {}
    killTree(this.proc?.pid);
    this.shutdown_ms = round(performance.now() - t0);
  }
}

function merge(out, parsed) {
  return {
    ...out,
    startup_ms: parsed.startup_ms ?? null,
    page: parsed.page ?? parsed.metrics?.page ?? null,
    network: parsed.network ?? parsed.metrics?.network ?? null,
    screenshot: parsed.screenshot ?? parsed.metrics?.screenshot ?? null,
    console_errors: parsed.console_errors ?? parsed.metrics?.console_errors ?? [],
    engine_errors: parsed.errors ?? [],
    events: { ...(parsed.timings || {}), ...out.events },
    configured_viewport: { w: 1280, h: 800 },
  };
}

