import { execFile } from "node:child_process";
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
  constructor(interval = 100) {
    this.interval = interval;
    this.timer = null;
    this.roots = new Set();
    this.byPid = new Map(); // pid -> {maxCpuS, maxRssKb}
    this.peakRssKb = 0;
    this.peakProcs = 0;
    this.ticks = 0;
    this.currentRssKb = 0;
    this.errors = 0;
    this.sampling = false;
  }

  start(pid) {
    if (pid) this.roots.add(pid);
    if (this.timer) return this;
    this.stopped = false;
    this.loop();
    return this;
  }

  addRoot(pid) { if (pid) this.roots.add(pid); }

  async loop() {
    if (this.stopped) return;
    const started = Date.now();
    try { await this.tick(); } catch { this.errors++; }
    const wait = Math.max(0, this.interval - (Date.now() - started));
    this.timer = setTimeout(() => this.loop(), wait);
    this.timer.unref?.();
  }

  async tick() {
    if (this.sampling) return;
    this.sampling = true;
    try {
      const { stdout } = await exec("ps", ["-A", "-o", "pid=,ppid=,rss=,pcpu=,time="], { maxBuffer: 8 * 1024 * 1024 });
      const rows = [];
      for (const line of stdout.split("\n")) {
        const m = line.trim().match(/^(\d+)\s+(\d+)\s+(\d+)\s+([\d.,]+)\s+(\S+)$/);
        if (m) rows.push({ pid: +m[1], ppid: +m[2], rss: +m[3], cpu: parseCpuTime(m[5]) });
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
      let rss = 0;
      for (const pid of tree) {
        const r = info.get(pid);
        if (!r) continue;
        rss += r.rss;
        const prev = this.byPid.get(pid) || { maxCpuS: 0, maxRssKb: 0 };
        prev.maxCpuS = Math.max(prev.maxCpuS, r.cpu);
        prev.maxRssKb = Math.max(prev.maxRssKb, r.rss);
        this.byPid.set(pid, prev);
      }
      this.currentRssKb = rss;
      this.peakRssKb = Math.max(this.peakRssKb, rss);
      this.peakProcs = Math.max(this.peakProcs, tree.size);
      this.ticks++;
    } finally { this.sampling = false; }
  }

  snapshot() { return { rss_kb: this.currentRssKb, procs: this.peakProcs }; }

  async sampleNow() { await this.tick(); return this.snapshot(); }

  mark() {
    const cpu = new Map();
    for (const [pid, v] of this.byPid) cpu.set(pid, v.maxCpuS);
    return { cpu, rssKb: this.currentRssKb, procs: this.peakProcs, ticks: this.ticks };
  }

  resetPeaks() { this.peakRssKb = 0; this.peakProcs = 0; }

  since(mark) {
    let cpuS = 0;
    for (const [pid, v] of this.byPid) cpuS += Math.max(0, v.maxCpuS - (mark.cpu.get(pid) || 0));
    return {
      cpu_total_ms: Math.round(cpuS * 1000),
      peak_rss_kb: this.peakRssKb,
      peak_procs: this.peakProcs,
      sampled_procs: this.byPid.size,
      sample_ticks: this.ticks - mark.ticks,
      sample_errors: this.errors,
      interval_ms: this.interval,
    };
  }

  stop() {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    let cpuS = 0, rssSum = 0;
    for (const v of this.byPid.values()) { cpuS += v.maxCpuS; rssSum += v.maxRssKb; }
    return {
      cpu_total_ms: Math.round(cpuS * 1000),
      peak_rss_kb: this.peakRssKb,
      peak_procs: this.peakProcs,
      sampled_procs: this.byPid.size,
      sample_ticks: this.ticks,
      sample_errors: this.errors,
      interval_ms: this.interval,
    };
  }
}
