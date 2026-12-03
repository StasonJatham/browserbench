#!/usr/bin/env node
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { log } from "./lib/log.mjs";
import { ROOT, loadPlan, parseCli, resolveOutput } from "./config.mjs";

const runner = join(ROOT, "bench/run.mjs");
const help = `Usage:
  node bench/benchctl.mjs start [benchmark options]
  node bench/benchctl.mjs status [--out DIR]
  node bench/benchctl.mjs stop [--out DIR]

Pass --help after start for benchmark options. Use the same --out for all three commands.`;

function ps(pid, field) {
  try {
    return execFileSync("ps", ["-ww", "-p", String(pid), "-o", `${field}=`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

function activeJob(pidFile) {
  let job;
  try { job = JSON.parse(readFileSync(pidFile, "utf8")); } catch { return null; }
  if (!Number.isSafeInteger(job?.pid) || job.pid <= 1 || !job.started) return null;
  if (ps(job.pid, "lstart") !== job.started || !ps(job.pid, "command").includes(runner)) return null;
  return job;
}

function tail(logFile) {
  try {
    return execFileSync("tail", ["-n", "10", logFile], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trimEnd();
  } catch {
    return "(no log yet)";
  }
}

async function start(outDir, pidFile, logFile, args) {
  mkdirSync(outDir, { recursive: true });
  const launchLock = join(outDir, ".bench-start");
  mkdirSync(launchLock);
  try {
    const active = activeJob(pidFile);
    if (active) throw new Error(`Benchmark already running (pid ${active.pid})`);
    if (existsSync(join(outDir, "environment.json"))) {
      throw new Error(`Output directory already contains a run: ${outDir}. Use a fresh --out directory.`);
    }
    const fd = openSync(logFile, "a");
    let child;
    try {
      child = spawn(process.execPath, [runner, ...args], { cwd: ROOT, detached: true, stdio: ["ignore", fd, fd] });
      await once(child, "spawn");
    } finally {
      closeSync(fd);
    }
    child.unref();
    const started = ps(child.pid, "lstart");
    if (!started) throw new Error(`Benchmark exited during launch. See ${logFile}`);
    writeFileSync(pidFile, JSON.stringify({ pid: child.pid, started }) + "\n");
    log("INFO", "job_started", { pid: child.pid, out: outDir, log: logFile });
  } finally {
    rmdirSync(launchLock);
  }
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "-h" || command === "--help") return console.log(help);
  if (command === "start") {
    const options = parseCli(args);
    if (options.help) {
      process.exitCode = spawnSync(process.execPath, [runner, "--help"], { stdio: "inherit" }).status ?? 1;
      return;
    }
    const outDir = resolveOutput(options, loadPlan(options));
    return start(outDir, join(outDir, "bench.pid"), join(outDir, "run.log"), args);
  }

  if (command !== "status" && command !== "stop") throw new Error(`Unknown command: ${command}\n${help}`);
  const { values } = parseArgs({ args, options: { out: { type: "string" }, help: { type: "boolean", short: "h" } } });
  if (values.help) return console.log(help);
  const outDir = resolveOutput(values);
  const logFile = join(outDir, "run.log");
  const job = activeJob(join(outDir, "bench.pid"));
  if (command === "status") {
    log("INFO", "job_status", { status: job ? "running" : "inactive", pid: job?.pid, elapsed: job ? ps(job.pid, "etime") : null, out: outDir });
    console.log(tail(logFile));
    if (!job) process.exitCode = 1;
  } else if (job) {
    process.kill(job.pid, "SIGTERM");
    log("INFO", "job_stop_requested", { pid: job.pid, log: logFile });
  } else {
    log("INFO", "job_status", { status: "inactive", out: outDir });
  }
}

main().catch((error) => {
  log("ERROR", "job_error", { error: error.message });
  process.exitCode = 1;
});
