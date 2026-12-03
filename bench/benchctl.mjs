#!/usr/bin/env node
// Long-run helper: start the benchmark detached, check its progress, stop only
// the recorded PIDs. Usage:
//   node bench/benchctl.mjs start [run.mjs args...]
//   node bench/benchctl.mjs status
//   node bench/benchctl.mjs stop
import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { killTree } from "./lib/util.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const cmd = process.argv[2];
const args = process.argv.slice(3);
const outIdx = args.indexOf("--out");
const outDir = resolve(ROOT, outIdx >= 0 ? args[outIdx + 1] : "results");
const pidFile = join(outDir, "bench.pid");
const logFile = join(outDir, "run.log");

function alive(pid) {
  try { process.kill(pid, 0); return true; } catch { return false; }
}
function pid() {
  try { return Number(readFileSync(pidFile, "utf8").trim()) || null; } catch { return null; }
}
function tail(n = 8) {
  if (!existsSync(logFile)) return "(no log yet)";
  return readFileSync(logFile, "utf8").trimEnd().split("\n").slice(-n).join("\n");
}

if (cmd === "start") {
  mkdirSync(outDir, { recursive: true });
  const old = pid();
  if (old && alive(old)) { console.error(`already running (pid ${old}); use status/stop`); process.exit(1); }
  const fd = openSync(logFile, "a");
  const child = spawn(process.execPath, [join(ROOT, "bench/run.mjs"), ...args], { cwd: ROOT, detached: true, stdio: ["ignore", fd, fd] });
  writeFileSync(pidFile, String(child.pid));
  child.unref();
  console.log(`started pid ${child.pid}`);
  console.log(`log:    ${logFile}`);
  console.log(`watch:  tail -f ${logFile}`);
  console.log(`status: node bench/benchctl.mjs status`);
} else if (cmd === "status") {
  const p = pid();
  if (!p) { console.log(`not started (no ${pidFile})`); process.exit(1); }
  if (!alive(p)) { console.log(`stopped (stale pid ${p})`); process.exit(1); }
  let etime = "";
  try { etime = execFileSync("ps", ["-o", "etime=", "-p", String(p)], { encoding: "utf8" }).trim(); } catch {}
  console.log(`running pid ${p} · elapsed ${etime}`);
  console.log(tail(10));
} else if (cmd === "stop") {
  const p = pid();
  if (!p) { console.log("not started"); process.exit(0); }
  if (alive(p)) killTree(p);
  try { unlinkSync(pidFile); } catch {}
  console.log(`stopped pid ${p} and its children`);
} else {
  console.log("usage: node bench/benchctl.mjs start|status|stop [--out DIR] [run.mjs args]");
  process.exit(cmd ? 1 : 0);
}
