import { execFile, execFileSync } from "node:child_process";
import os from "node:os";
import { promisify } from "node:util";

const exec = promisify(execFile);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const withTimeout = (promise, ms, label) => Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timeout after ${ms} ms`)), ms).unref?.()),
]);

export const round = (n, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;

export async function waitForHttp(url, timeoutMs = 30000, proc = null) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (Date.now() < deadline) {
    if (proc && proc.exitCode !== null) throw new Error(`process exited with ${proc.exitCode} while waiting for ${url}`);
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 1000);
      const r = await fetch(url, { signal: ctrl.signal });
      clearTimeout(t);
      if (r.ok) return await r.json().catch(() => ({}));
      last = `HTTP ${r.status}`;
    } catch (e) { last = e.message; }
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${url}: ${last}`);
}

// Kills only the descendants and root of `pid`. Never matches by name, so the
// user's own browsers are never touched.
export function killTree(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 1 || pid === process.pid) return;
  const tree = new Map();
  try {
    const out = execFileSync("ps", ["-A", "-o", "pid=,ppid="], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    for (const line of out.split("\n")) {
      const [p, pp] = line.trim().split(/\s+/).map(Number);
      if (p && pp) { if (!tree.has(pp)) tree.set(pp, []); tree.get(pp).push(p); }
    }
  } catch {}
  const victims = [];
  const walk = (p) => { for (const c of tree.get(p) || []) { walk(c); victims.push(c); } };
  walk(pid);
  for (const p of victims) { try { process.kill(p, "SIGKILL"); } catch {} }
  try { process.kill(pid, "SIGKILL"); } catch {}
}

export async function hostSnapshot() {
  const snap = { ts: new Date().toISOString(), loadavg: os.loadavg().map((n) => +n.toFixed(2)), free_mem_mb: null, swap: null, thermal: null };
  try {
    const { stdout } = await exec("vm_stat");
    const pageSize = +(stdout.match(/page size of (\d+) bytes/)?.[1] || 4096);
    const free = +(stdout.match(/Pages free:\s+(\d+)/)?.[1] || 0);
    const inactive = +(stdout.match(/Pages inactive:\s+(\d+)/)?.[1] || 0);
    snap.free_mem_mb = Math.round(((free + inactive) * pageSize) / 1048576);
  } catch {}
  try {
    const { stdout } = await exec("sysctl", ["-n", "vm.swapusage"]);
    snap.swap = stdout.trim();
  } catch {}
  return snap;
}

export function envInfo() {
  const info = {
    os: `${os.type()} ${os.release()} ${os.arch()}`,
    macos: execFileSync("sw_vers", ["-productVersion"]).toString().trim(),
    model: execFileSync("sysctl", ["-n", "hw.model"]).toString().trim(),
    chip: execFileSync("sysctl", ["-n", "machdep.cpu.brand_string"]).toString().trim(),
    cores: os.cpus().length,
    total_mem_gb: +(os.totalmem() / 1073741824).toFixed(1),
    node: process.version,
    date: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
  try { info.uptime_h = +(os.uptime() / 3600).toFixed(1); } catch {}
  try { info.power = execFileSync("pmset", ["-g", "batt"]).toString().trim().split("\n").slice(0, 3).join(" | "); } catch {}
  try { info.low_power_mode = execFileSync("pmset", ["-g"]).toString().match(/lowpowermode\s+(\d+)/)?.[1]; } catch {}
  return info;
}

export function cacheBust(url, tag) {
  const u = new URL(url);
  u.searchParams.set("bench", tag);
  return u.toString();
}

export async function directChildren(pid) {
  try {
    const { stdout } = await exec("ps", ["-A", "-o", "pid=,ppid="]);
    return stdout.split("\n").map((l) => l.trim().split(/\s+/).map(Number))
      .filter(([p, pp]) => pp === pid && p !== pid).map(([p]) => p);
  } catch { return []; }
}

export async function pidsMatching(pattern) {
  try {
    const { stdout } = await exec("pgrep", ["-f", "--", pattern]);
    return stdout.trim().split("\n").filter(Boolean).map(Number).filter((p) => p !== process.pid);
  } catch { return []; }
}

export async function pidsOnPort(port) {
  try {
    const { stdout } = await exec("lsof", ["-ti", `tcp:${port}`, "-sTCP:LISTEN"]);
    return stdout.trim().split("\n").filter(Boolean).map(Number);
  } catch { return []; }
}

