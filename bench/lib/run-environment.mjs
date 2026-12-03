import { execFile, spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { BIN, BROWSERS, ROOT } from "../config.mjs";
import { round, sleep } from "./util.mjs";

const now = () => performance.now();

export function getVersion(browser) {
  const spec = BROWSERS[browser];
  if (!spec.versionCmd) return null;
  const [cmd, ...args] = spec.versionCmd;
  const r = spawnSync(cmd.includes("/") && !cmd.startsWith("/") ? join(ROOT, cmd) : cmd, args, { cwd: ROOT, encoding: "utf8", timeout: 10000 });
  return (r.stdout || r.stderr || "").trim().split("\n")[0] || null;
}

export function versionFromResults(opts, browser) {
  for (const f of readdirSafe(join(opts.outDir, "raw"))) {
    if (!f.startsWith(`${browser}__`) && !f.includes(`__${browser}__`)) continue;
    for (const line of readFileSync(join(opts.outDir, "raw", f), "utf8").split("\n").slice(0, 3)) {
      try { const v = JSON.parse(line).browser_version; if (v) return v; } catch {}
    }
  }
  return null;
}

function readdirSafe(dir) {
  try { return readdirSync(dir); } catch { return []; }
}

export function dirSizeKb(path) {
  const r = spawnSync("du", ["-sk", path], { encoding: "utf8" });
  return +(r.stdout || "0").split(/\s+/)[0] || null;
}

export async function probeLatency(url, n = 5) {
  const times = [];
  for (let i = 0; i < n; i++) {
    const t = now();
    try { await fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(10000) }); times.push(round(now() - t)); } catch { times.push(null); }
    await sleep(150);
  }
  const ok = times.filter((x) => x != null).sort((a, b) => a - b);
  return { samples_ms: times, p50_ms: ok[Math.floor(ok.length / 2)] ?? null, min_ms: ok[0] ?? null, max_ms: ok.at(-1) ?? null };
}

export async function probeOxiHar(url, opts) {
  const harPath = join(opts.outDir, "logs", "oxi-probe.har");
  const t0 = Date.now();
  const args = ["fetch", url, "--json", "--no-audit", "--har", harPath, "--fields", "url,title,status"];
  const r = await new Promise((resolve) => {
    const child = execFile(join(BIN, BROWSERS.oxi.bin), args, { cwd: ROOT, timeout: 120000 }, (error, _stdout, stderr) => {
      opts.registry?.delete(child.pid);
      resolve({ status: error ? child.exitCode : 0, stderr: stderr || error?.message });
    });
    if (child.pid) opts.registry?.add(child.pid);
  });
  let har = null;
  try {
    const entries = JSON.parse(readFileSync(harPath, "utf8")).log?.entries || [];
    har = {
      requests: entries.length,
      bytes: entries.reduce((a, e) => a + (e.response?.content?.size || 0), 0),
      by_status: entries.reduce((m, e) => { const s = e.response?.status; m[s] = (m[s] || 0) + 1; return m; }, {}),
    };
  } catch (e) { har = { error: e.message }; }
  return { wall_ms: Date.now() - t0, exit_code: r.status, har, stderr: (r.stderr || "").slice(-300) };
}
