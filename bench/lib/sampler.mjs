import { execFile } from "node:child_process";
import { performance } from "node:perf_hooks";
import { promisify } from "node:util";

const exec = promisify(execFile);

function parseCpuTime(t) {
  // ps TIME: [[dd-]hh:]mm:ss[.cc]
  let days = 0;
  let s = t.trim().replace(",", ".");
  if (s.includes("-")) { const [d, rest] = s.split("-"); days = +d; s = rest; }
  const parts = s.split(":").map(Number);
  let sec = 0;
  for (const p of parts) sec = sec * 60 + p;
  return days * 86400 + sec;
}

// Samples the process tree with ps every `interval` ms. Tracks peak resident
// set, peak process count and cumulative CPU (user+sys) per PID.
export class Sampler {
  constructor(interval = 100, { trace = false } = {}) {
    this.trace = trace;
    this.traceWindow = null;
    this.interval = interval;
    this.timer = null;
    this.roots = new Set();
    this.byPid = new Map(); // pid -> max CPU seconds
    this.peakRssKb = 0;
    this.peakProcs = 0;
    this.ticks = 0;
    this.currentRssKb = 0;
    this.errors = 0;
    this.pending = null;
    this.running = false;
  }

  start(pid) {
    if (pid) this.roots.add(pid);
    if (this.running) return this;
    this.running = true;
    this.stopped = false;
    this.loop();
    return this;
  }

  addRoot(pid) { if (pid) this.roots.add(pid); }

  async loop() {
    if (this.stopped) return;
    const started = Date.now();
    try { await this.tick(); } catch { this.errors++; }
    if (this.stopped) return;
    const wait = Math.max(0, this.interval - (Date.now() - started));
    this.timer = setTimeout(() => this.loop(), wait);
    this.timer.unref?.();
  }

  tick() {
    this.pending ??= this.readProcesses().finally(() => { this.pending = null; });
    return this.pending;
  }

  async readProcesses() {
    const capturedAt = performance.now();
    const { stdout } = await exec("ps", ["-A", "-o", "pid=,ppid=,rss=,time="], { maxBuffer: 8 * 1024 * 1024 });
    const rows = [];
    for (const line of stdout.split("\n")) {
      const m = line.trim().match(/^(\d+)\s+(\d+)\s+(\d+)\s+(\S+)$/);
      if (m) rows.push({ pid: +m[1], ppid: +m[2], rss: +m[3], cpu: parseCpuTime(m[4]) });
    }
    const children = new Map();
    const info = new Map();
    for (const r of rows) {
      info.set(r.pid, r);
      if (!children.has(r.ppid)) children.set(r.ppid, []);
      children.get(r.ppid).push(r.pid);
    }
    const tree = new Set(this.roots);
    const queue = [...this.roots];
    while (queue.length) {
      const pid = queue.pop();
      for (const c of children.get(pid) || []) if (!tree.has(c)) { tree.add(c); queue.push(c); }
    }
    let rss = 0, processes = 0;
    for (const pid of tree) {
      const r = info.get(pid);
      if (!r) continue;
      rss += r.rss;
      processes++;
      this.byPid.set(pid, Math.max(this.byPid.get(pid) ?? 0, r.cpu));
    }
    this.currentRssKb = rss;
    this.peakRssKb = Math.max(this.peakRssKb, rss);
    this.peakProcs = Math.max(this.peakProcs, processes);
    this.ticks++;
    const window = this.traceWindow;
    if (window && capturedAt >= window.at) {
      window.samples.push({
        offset_ms: Math.round(capturedAt - window.at),
        cpu_ms: Math.round(this.cpuSince(window.cpu) * 1000),
        rss_kib: rss,
        processes,
      });
    }
  }

  snapshot() { return { rss_kb: this.currentRssKb, procs: this.peakProcs }; }

  async sampleNow() { await this.tick(); return this.snapshot(); }

  mark() {
    const cpu = new Map(this.byPid);
    const mark = { cpu, rssKb: this.currentRssKb, ticks: this.ticks, at: performance.now(), samples: [] };
    if (this.trace) this.traceWindow = mark;
    return mark;
  }

  resetPeaks() { this.peakRssKb = 0; this.peakProcs = 0; }

  cpuSince(cpu) {
    let seconds = 0;
    for (const [pid, value] of this.byPid) seconds += Math.max(0, value - (cpu.get(pid) ?? 0));
    return seconds;
  }

  since(mark) {
    if (this.traceWindow === mark) this.traceWindow = null;
    const sampled = this.ticks > mark.ticks && this.peakProcs > 0;
    return {
      cpu_total_ms: sampled ? Math.round(this.cpuSince(mark.cpu) * 1000) : null,
      peak_rss_kb: sampled ? this.peakRssKb : null,
      peak_procs: sampled ? this.peakProcs : null,
      sampled_procs: this.byPid.size,
      sample_ticks: this.ticks - mark.ticks,
      sample_errors: this.errors,
      interval_ms: this.interval,
      ...(this.trace ? { samples: mark.samples } : {}),
    };
  }

  stop() {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    this.running = false;
  }
}
