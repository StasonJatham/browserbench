#!/usr/bin/env node
// Benchmark runner. A "visit" is: start/reuse browser -> load page -> screenshot
// -> collect network/page/process metrics -> close. Runs come from bench/plan.json
// (page + iteration count, e.g. karl.fail x100, google.de x10, amazon.de x5).
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { BIN, BROWSERS, ROOT, loadPlan, parseCli } from "./config.mjs";
import { createSession } from "./adapters/index.mjs";
import { Sampler } from "./lib/sampler.mjs";
import { cacheBust, envInfo, hostSnapshot, killTree, round, sleep } from "./lib/util.mjs";

const HELP = `Usage: node bench/run.mjs [options]
  --plan <file>        plan JSON (default bench/plan.json)
  --run <name>         only this run (repeatable)
  --browsers a,b       override browser list
  --scenarios cold,warm
  --iterations N       override all run iteration counts
  --url URL            ad-hoc single-page run instead of the plan
  --interval MS        process sampling interval (default 100)
  --settle MS          settle after load (default 200)
  --timeout MS         navigation timeout (default 30000)
  --out DIR            results directory (default results)
  -h, --help`;

const now = () => performance.now();

async function main() {
  const cli = parseCli(process.argv.slice(2));
  if (cli.help) return console.log(HELP);
  const plan = loadPlan(cli);
  const opts = {
    interval_ms: cli.interval_ms ?? plan.defaults.interval_ms,
    settle_ms: cli.settle_ms ?? plan.defaults.settle_ms,
    timeout_ms: cli.timeout_ms ?? plan.defaults.timeout_ms,
    outDir: resolve(ROOT, cli.out ?? plan.defaults.out ?? "results"),
    benchDir: join(ROOT, "bench"),
    planPath: plan.defaults.plan,
  };
  for (const d of [opts.outDir, join(opts.outDir, "raw"), join(opts.outDir, "logs"), join(opts.outDir, "screenshots")]) mkdirSync(d, { recursive: true });

  const browsers = [...new Set(plan.runs.flatMap((r) => r.browsers))];
  const env = envInfo();
  env.target = plan.runs.map((r) => r.url);
  env.plan = plan.runs.map(({ name, url, iterations, scenarios }) => ({ name, url, iterations, scenarios }));
  env.versions = Object.fromEntries(browsers.map((b) => [b, getVersion(b)]));
  env.install_size_kb = Object.fromEntries(browsers.flatMap((b) => {
    const p = BROWSERS[b].path;
    return p && existsSync(join(ROOT, p)) ? [[b, dirSizeKb(join(ROOT, p))]] : [];
  }));
  env.playwright = JSON.parse(readFileSync(join(ROOT, "node_modules/playwright/package.json"), "utf8")).version;
  env.command = `node bench/run.mjs ${process.argv.slice(2).join(" ")}`.trim();
  env.latency_probe = { before: null, after: null };
  writeFileSync(join(opts.outDir, "environment.json"), JSON.stringify(env, null, 2));

  console.log(`Plan: ${plan.runs.map((r) => `${r.name} x${r.iterations}`).join(", ")}`);
  console.log(`Browsers: ${browsers.join(", ")}`);
  env.latency_probe.before = await probeLatency(plan.runs[0].url);
  if (browsers.includes("oxi")) env.oxi_har_probe = await probeOxiHar(plan.runs[0].url, opts);
  writeFileSync(join(opts.outDir, "environment.json"), JSON.stringify(env, null, 2));

  const port = 9400 + Math.floor(Math.random() * 300);
  const registry = new Set();
  opts.registry = registry;
  const cleanup = () => {
    for (const pid of registry) killTree(pid);
    registry.clear();
  };
  process.once("SIGINT", () => { cleanup(); process.exit(130); });
  process.once("SIGTERM", () => { cleanup(); process.exit(143); });
  try {
    const tasks = [];
    for (const run of plan.runs) {
      for (const browser of run.browsers) {
        for (const scenario of run.scenarios) {
          if (scenario === "cold" && BROWSERS[browser].cold === false) { console.log(`\n=== ${run.name} / ${browser} / cold: skipped (external dev server)`); continue; }
          if (scenario === "warm" && BROWSERS[browser].warm === false) { console.log(`\n=== ${run.name} / ${browser} / warm: skipped (no warm adapter)`); continue; }
          tasks.push({ run, browser, scenario, iterations: run.iterations });
        }
      }
    }
    const progress = { total: tasks.reduce((a, t) => a + t.iterations, 0), done: 0, started: Date.now() };
    console.log(`\n${tasks.length} groups, ${progress.total} visits total. Log: ${join(opts.outDir, "run.log")}`);
    for (const [idx, task] of tasks.entries()) {
      console.log(`\n[${idx + 1}/${tasks.length}] ${task.run.name} / ${task.browser} / ${task.scenario} (${task.iterations} visits)`);
      await runGroup({ ...task, opts, port, progress });
    }
    env.latency_probe.after = await probeLatency(plan.runs[0].url);
    env.versions = Object.fromEntries(Object.entries(env.versions).map(([b, v]) => [b, v || versionFromResults(opts, b)]));
    writeFileSync(join(opts.outDir, "environment.json"), JSON.stringify(env, null, 2));
  } finally {
    cleanup();
    if (plan.runs.some((r) => r.browsers.includes("kitesurf")) && process.env.RENDERBENCH_KEEP_KITESURF !== "1") stopKitesurf();
  }
  console.log(`\nDone. Aggregate with: node bench/report.mjs --out ${opts.outDir}`);
  process.exit(0);
}

async function runGroup({ run, browser, scenario, iterations, opts, port, progress }) {
  const file = join(opts.outDir, "raw", `${run.name}__${browser}__${scenario}.jsonl`);
  writeFileSync(file, "");
  console.log(`\n=== ${run.name} / ${browser} / ${scenario}: ${iterations} visits ===`);
  let session = null;
  let sampler = null;
  try {
    if (scenario === "warm") {
      sampler = new Sampler(opts.interval_ms);
      session = createSession(browser, { opts, sampler, scenario, port });
      await session.start();
      sampler.start();
      await sleep(500);
    }
    for (let i = 1; i <= iterations; i++) {
      const rec = await runVisit({ run, browser, scenario, iteration: i, iterations, opts, session, port });
      appendFileSync(file, JSON.stringify(rec) + "\n");
      const bits = [`#${i}`, rec.ok ? "ok" : "FAIL"];
      if (rec.startup_ms != null) bits.push(`start=${Math.round(rec.startup_ms)}ms`);
      if (rec.events?.goto_ms != null) bits.push(`nav=${Math.round(rec.events.goto_ms)}ms`);
      if (rec.screenshot?.screenshot_ms != null) bits.push(`shot=${Math.round(rec.screenshot.screenshot_ms)}ms`);
      if (rec.mem_peak_mb) bits.push(`rss=${rec.mem_peak_mb}MB`);
      if (rec.cpu?.cpu_total_ms != null) bits.push(`cpu=${rec.cpu.cpu_total_ms}ms`);
      if (!rec.ok) bits.push(`err=${(rec.error || rec.goto_error || rec.screenshot?.screenshot_error || "").slice(0, 90)}`);
      console.log(bits.join(" "));
      progress.done++;
      if (progress.done % 10 === 0 || progress.done === progress.total) {
        const elapsed = Date.now() - progress.started;
        const eta = progress.done ? Math.round((elapsed / progress.done) * (progress.total - progress.done)) : 0;
        console.log(`  progress ${progress.done}/${progress.total} (${Math.round((progress.done / progress.total) * 100)}%) · elapsed ${fmtDuration(elapsed)} · ETA ${fmtDuration(eta)}`);
      }
      await sleep(i % 10 === 0 ? 250 : 25);
    }
  } catch (e) {
    console.error(`fatal ${run.name}/${browser}/${scenario}: ${e.message}`);
    writeFileSync(join(opts.outDir, "raw", `${run.name}__${browser}__${scenario}.error.txt`), e.stack || e.message);
  } finally {
    try { await session?.stop(); } catch {}
    sampler?.stop();
    await sleep(400);
  }
}

async function runVisit({ run, browser, scenario, iteration, iterations, opts, session, port }) {
  const url = cacheBust(run.url, `${browser}-${scenario}-${iteration}`);
  const shotSample = iteration === 1 || iteration === iterations || iteration === Math.ceil(iterations / 2);
  const shotPath = shotSample ? join(opts.outDir, "screenshots", `${run.name}-${browser}-${scenario}-${iteration}.png`) : null;
  const rec = {
    run: run.name, browser, browser_label: BROWSERS[browser].label, scenario, iteration,
    target_url: run.url, request_url: url, started_at: new Date().toISOString(),
    host: { before: await hostSnapshot() },
  };
  let sampler = null, mark = null, ownSession = null;
  try {
    if (scenario === "cold") {
      ownSession = createSession(browser, { opts, sampler: null, scenario, port });
      sampler = new Sampler(opts.interval_ms);
      ownSession.sampler = sampler;
      await ownSession.start();
      sampler.start();
      rec.startup_ms = round(ownSession.startup_ms ?? 0);
      rec.browser_version = ownSession.version ?? null;
      rec.idle_rss_kb = (await sampler.sampleNow()).rss_kb;
      mark = sampler.mark();
      sampler.resetPeaks();
      const priorStartup = rec.startup_ms;
      const visit = await ownSession.visit({ url, shotPath });
      Object.assign(rec, visit);
      rec.startup_ms = visit.startup_ms ?? priorStartup;
      await ownSession.stop();
      rec.shutdown_ms = ownSession.shutdown_ms ?? null;
      Object.assign(rec, { cpu: sampler.since(mark) });
      sampler.stop();
    } else {
      sampler = session.sampler;
      mark = sampler.mark();
      sampler.resetPeaks();
      Object.assign(rec, await session.visit({ url, shotPath }));
      rec.startup_ms = 0;
      rec.browser_version = session.version ?? null;
      rec.idle_rss_kb = mark.rssKb;
      Object.assign(rec, { cpu: sampler.since(mark) });
    }
    rec.mem = { peak_rss_kb: rec.cpu?.peak_rss_kb ?? null, peak_procs: rec.cpu?.peak_procs ?? null };
    rec.mem_peak_mb = rec.mem.peak_rss_kb ? round(rec.mem.peak_rss_kb / 1024) : null;
    rec.ok = !rec.goto_error && !rec.error && !rec.screenshot?.screenshot_error && !!rec.screenshot;
    const visitWall = (rec.events?.goto_ms ?? 0) + opts.settle_ms + (rec.events?.eval_ms ?? 0) + (rec.screenshot?.screenshot_ms ?? 0) + (rec.events?.page_close_ms ?? 0);
    rec.total_ms = round((rec.startup_ms ?? 0) + visitWall + (rec.shutdown_ms ?? 0));
    rec.pipeline_ms = round(visitWall);
    rec.cpu_pct_of_total = rec.cpu?.cpu_total_ms != null && rec.total_ms ? round((rec.cpu.cpu_total_ms / rec.total_ms) * 100) : null;
  } catch (e) {
    rec.ok = false;
    rec.error = e.message;
    if (sampler) { try { rec.cpu = sampler.since(mark ?? sampler.mark()); } catch {} }
    try { await ownSession?.stop(); } catch {}
  } finally {
    if (scenario === "cold") sampler?.stop();
  }
  rec.host.after = await hostSnapshot();
  rec.finished_at = new Date().toISOString();
  return rec;
}

// Kitesurf's dev server is started by setup.sh and recorded in results/kitesurf.pid.
// Stop only that recorded process tree; never match processes by name.
function stopKitesurf() {
  const pidFile = join(ROOT, "results", "kitesurf.pid");
  if (!existsSync(pidFile)) return;
  try {
    const pid = Number(readFileSync(pidFile, "utf8").trim());
    if (pid) killTree(pid);
    unlinkSync(pidFile);
  } catch {}
}

function fmtDuration(ms) {
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}h${String(m).padStart(2, "0")}m` : m ? `${m}m${String(sec).padStart(2, "0")}s` : `${sec}s`;
}

function getVersion(browser) {
  const spec = BROWSERS[browser];
  if (!spec.versionCmd) return null;
  const [cmd, ...args] = spec.versionCmd;
  const r = spawnSync(cmd.includes("/") && !cmd.startsWith("/") ? join(ROOT, cmd) : cmd, args, { cwd: ROOT, encoding: "utf8", timeout: 10000 });
  return (r.stdout || r.stderr || "").trim().split("\n")[0] || null;
}

function versionFromResults(opts, browser) {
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

function dirSizeKb(path) {
  const r = spawnSync("du", ["-sk", path], { encoding: "utf8" });
  return +(r.stdout || "0").split(/\s+/)[0] || null;
}

async function probeLatency(url, n = 5) {
  const times = [];
  for (let i = 0; i < n; i++) {
    const t = now();
    try { await fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(10000) }); times.push(round(now() - t)); } catch { times.push(null); }
    await sleep(150);
  }
  const ok = times.filter((x) => x != null).sort((a, b) => a - b);
  return { samples_ms: times, p50_ms: ok[Math.floor(ok.length / 2)] ?? null, min_ms: ok[0] ?? null, max_ms: ok.at(-1) ?? null };
}

async function probeOxiHar(url, opts) {
  const harPath = join(opts.outDir, "logs", "oxi-probe.har");
  const t0 = Date.now();
  const r = spawnSync(join(BIN, BROWSERS.oxi.bin), ["fetch", url, "--json", "--no-audit", "--har", harPath, "--fields", "url,title,status"], { cwd: ROOT, encoding: "utf8", timeout: 120000 });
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

main().catch((e) => { console.error(e); process.exit(1); });
