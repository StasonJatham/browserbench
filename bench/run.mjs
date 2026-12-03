#!/usr/bin/env node
// Benchmark runner. A "visit" is: start/reuse browser -> load page -> screenshot
// -> collect network/page/process metrics -> close. Runs come from bench/plan.json
// (page + iteration count, e.g. karl.fail x100, google.de x10, amazon.de x5).
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { BROWSERS, ROOT, loadPlan, parseCli, resolveOutput } from "./config.mjs";
import { FIXTURE_VERSION, startFixture } from "./fixture.mjs";
import { createSession } from "./adapters/index.mjs";
import { Sampler } from "./lib/sampler.mjs";
import { envInfo, killTree, sleep } from "./lib/util.mjs";

import { scheduleVisits } from "./lib/schedule.mjs";
import { captureTraces } from "./lib/traces.mjs";
import { log } from "./lib/log.mjs";
import { Progress } from "./lib/progress.mjs";
import { loadReferences } from "./lib/live-verification.mjs";
import { runVisit } from "./lib/visit.mjs";
import { dirSizeKb, getVersion, probeLatency, probeOxiHar, versionFromResults } from "./lib/run-environment.mjs";

const HELP = `Usage: npm run bench -- [options]

With no options, run the local Chromium, Firefox and WebKit fixture and write REPORT.md.

  --live              run the bundled live-site plan
  --references DIR    require content checks and matching viewport screenshots
  --browsers LIST     comma-separated names from the supported list
  --iterations N      visits per browser and scenario
  --scenarios LIST    cold, warm or cold,warm
  --out DIR           use a fresh output directory (default: results-local)
  --trace             capture separate Playwright diagnostic traces
  --trace-samples     retain individual CPU/RSS samples

Live options: --run NAME, --url URL, --name NAME, --plan FILE
Measurement options: --seed VALUE, --interval MS, --settle MS, --timeout MS
Supported browsers: ${Object.keys(BROWSERS).join(", ")}
`;

async function main() {
  const cli = parseCli(process.argv.slice(2));
  if (cli.help) return console.log(HELP);
  if (Number(process.versions.node.split(".")[0]) < 26) throw new Error("Renderbench requires Node.js 26 or newer.");
  if (process.platform !== "darwin") throw new Error("Renderbench process measurements currently require macOS.");
  // Validate inputs before opening a listener or creating output files.
  const plan = loadPlan(cli);
  const fixture = cli.fixture ? await startFixture() : null;
  try {
    if (fixture) plan.runs[0].url = fixture.url;
    await runBenchmark(cli, plan);
  } finally {
    await fixture?.close();
  }
  // An external CDP session can keep a socket open after the run is complete.
  process.exit(process.exitCode ?? 0);
}

async function runBenchmark(cli, plan) {
  const opts = {
    interval_ms: cli.interval_ms ?? plan.defaults.interval_ms,
    settle_ms: cli.settle_ms ?? plan.defaults.settle_ms,
    timeout_ms: cli.timeout_ms ?? plan.defaults.timeout_ms,
    outDir: resolveOutput(cli, plan),
    benchDir: join(ROOT, "bench"),
    fixture: Boolean(cli.fixture),
    traceSamples: Boolean(cli.traceSamples),
    references: cli.references ? loadReferences(resolve(cli.references), plan.runs) : null,
  };
  for (const d of [opts.outDir, join(opts.outDir, "raw"), join(opts.outDir, "logs"), join(opts.outDir, "screenshots")]) mkdirSync(d, { recursive: true });

  const environmentFile = join(opts.outDir, "environment.json");
  if (existsSync(environmentFile) || readdirSync(join(opts.outDir, "raw")).length) {
    throw new Error(`Output directory already contains a run: ${opts.outDir}. Use a fresh --out directory.`);
  }
  const browsers = [...new Set(plan.runs.flatMap((r) => r.browsers))];
  const env = envInfo();
  const seed = cli.seed ?? (opts.fixture ? "renderbench-v1" : null);
  const groups = plan.runs.flatMap((run) => run.browsers.flatMap((browser) =>
    run.scenarios.filter((scenario) => {
      if (BROWSERS[browser][scenario] !== false) return true;
      log("WARN", "scenario_unsupported", { run: run.name, browser, scenario });
      return false;
    }).map((scenario) => ({ run, browser, scenario, iterations: run.iterations }))));
  if (!groups.length) throw new Error("No browser supports the selected scenarios");
  const tasks = scheduleVisits(groups, seed);
  env.workload = opts.fixture ? {
    type: "fixture",
    version: FIXTURE_VERSION,
    sha256: createHash("sha256").update(readFileSync(new URL("./fixture.mjs", import.meta.url))).digest("hex"),
  } : { type: "live" };
  env.measurement = {
    timing: opts.fixture ? "fixture-wall-v2" : "wall-v2",
    cold_resource_window: "launch-through-shutdown",
    ...(opts.references ? { visual_verification: "ready-and-image-hash-v1", referenceDigests: Object.fromEntries(Object.entries(opts.references).map(([name, { reference }]) => [name, reference.sha256])) } : {}),
    interval_ms: opts.interval_ms, settle_ms: opts.settle_ms, timeout_ms: opts.timeout_ms,
    process_samples: opts.traceSamples,
    ...(opts.fixture ? { viewport: [1280, 800], dpr: 1, warmup_visits: 1, cache_control: "no-store" } : {}),
  };
  env.schedule = {
    seed, order: seed == null ? "sequential" : "rotating-rounds",
    rounds: tasks.at(-1).round,
    groups: groups.map(({ run, browser, scenario, iterations }) => ({ run: run.name, browser, scenario, expected: iterations })),
    blocks: tasks.map(({ run, browser, scenario, first, count, round }) => ({ run: run.name, browser, scenario, first, count, round })),
  };
  env.status = "running";
  env.target = plan.runs.map((r) => r.url);
  env.plan = plan.runs.map(({ name, url, iterations, scenarios, browsers }) => ({ name, url, iterations, scenarios, browsers }));
  env.versions = Object.fromEntries(browsers.map((b) => [b, getVersion(b)]));
  opts.versions = env.versions;
  env.install_size_kb = Object.fromEntries(browsers.flatMap((b) => {
    const p = BROWSERS[b].path;
    return p && existsSync(join(ROOT, p)) ? [[b, dirSizeKb(join(ROOT, p))]] : [];
  }));
  env.playwright = JSON.parse(readFileSync(join(ROOT, "node_modules/playwright/package.json"), "utf8")).version;
  env.command = `node bench/run.mjs ${process.argv.slice(2).join(" ")}`.trim();
  env.latency_probe = { before: null, after: null };
  writeFileSync(environmentFile, JSON.stringify(env, null, 2), { flag: "wx" });

  const port = 9400 + Math.floor(Math.random() * 300);
  const registry = new Set();
  opts.registry = registry;
  const cleanup = () => {
    for (const pid of registry) killTree(pid);
    registry.clear();
  };
  const progress = new Progress(groups.reduce((total, task) => total + task.iterations, 0));
  const stop = (code) => {
    cleanup();
    env.status = "interrupted";
    writeFileSync(environmentFile, JSON.stringify(env, null, 2));
    progress.close(env.status);
    process.exit(code);
  };
  process.once("SIGINT", () => stop(130));
  process.once("SIGTERM", () => stop(143));
  try {
    log("INFO", "run_started", {
      workload: env.workload.type, runs: plan.runs.map(({ name }) => name), browsers, groups: groups.length,
      planned: progress.total, rounds: env.schedule.rounds, seed, out: opts.outDir,
    });
    if (!opts.fixture) {
      progress.phase("latency_probe_started", "Probing target latency", { stage: "before" });
      env.latency_probe.before = await probeLatency(plan.runs[0].url);
    }
    writeFileSync(environmentFile, JSON.stringify(env, null, 2));
    let complete = true;
    for (const [idx, task] of tasks.entries()) {
      progress.group(task, idx, tasks.length);
      if (!await runGroup({ ...task, opts, port, progress })) complete = false;
    }
    if (!complete || (opts.fixture && progress.failed > 0)) process.exitCode = 1;
    if (!opts.fixture) {
      progress.phase("latency_probe_started", "Probing target latency after visits", { stage: "after" });
      env.latency_probe.after = await probeLatency(plan.runs[0].url);
      if (browsers.includes("oxi")) {
        progress.phase("har_probe_started", "Probing OxiBrowser HAR support", { browser: "oxi" });
        env.oxi_har_probe = await probeOxiHar(plan.runs[0].url, opts);
      }
    }
    if (cli.trace) env.traces = await captureTraces({ groups, opts, port, progress });
    env.status = complete ? "complete" : "partial";
    env.versions = Object.fromEntries(Object.entries(env.versions).map(([b, v]) => [b, v || versionFromResults(opts, b)]));
    writeFileSync(environmentFile, JSON.stringify(env, null, 2));
  } finally {
    progress.close(env.status === "running" ? "failed" : env.status);
    cleanup();
  }
  const report = spawnSync(process.execPath, [join(opts.benchDir, "report.mjs"), "--out", opts.outDir], { encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] });
  if (report.status !== 0) {
    process.exitCode = 1;
    log("ERROR", "report_failed", { out: opts.outDir, error: report.error?.message ?? report.stderr.trim().slice(0, 1000) });
  } else {
    log("INFO", "report_written", { path: join(opts.outDir, "REPORT.md") });
  }
  await new Promise((resolve) => process.stdout.write("", resolve));
}

async function runGroup({ run, browser, scenario, iterations, first, count, round, opts, port, progress }) {
  const file = join(opts.outDir, "raw", `${run.name}__${browser}__${scenario}.jsonl`);
  let attempted = 0;
  let session = null;
  let sampler = null;
  try {
    if (scenario === "warm") {
      sampler = new Sampler(opts.interval_ms, { trace: opts.traceSamples });
      session = createSession(browser, { opts, sampler, scenario, port });
      await session.start();
      sampler.start();
      await sleep(500);
      if (opts.fixture) {
        const warmup = await runVisit({ run, browser, scenario, iterations, iteration: 0, round, opts, session, port });
        if (!warmup.validation.ok) throw new Error("Warm-up failed the fixture checks");
      }
    }
    for (let i = first; i < first + count; i++) {
      const rec = await runVisit({ run, browser, scenario, iteration: i, iterations, round, opts, session, port });
      appendFileSync(file, JSON.stringify(rec) + "\n");
      attempted++;
      progress.visit(rec);
      await sleep(i % 10 === 0 ? 250 : 25);
    }
    return true;
  } catch (e) {
    progress.skip(count - attempted, { run: run.name, browser, scenario, round }, e.message);
    appendFileSync(join(opts.outDir, "raw", `${run.name}__${browser}__${scenario}.error.txt`), `Round ${round}: ${e.stack || e.message}\n`);
    return false;
  } finally {
    try { await session?.stop(); } catch {}
    sampler?.stop();
    await sleep(400);
  }
}

main().catch((error) => { log("ERROR", "run_error", { error: error.message }); process.exit(1); });
