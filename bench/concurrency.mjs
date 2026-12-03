#!/usr/bin/env node
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { createSession } from "./adapters/index.mjs";
import { ROOT } from "./config.mjs";
import { loadReferences, readyExpression, verifyCapture } from "./lib/live-verification.mjs";
import { describe } from "./lib/report-helpers.mjs";
import { eligible } from "./lib/report-data.mjs";
import { Sampler } from "./lib/sampler.mjs";
import { hostSnapshot, sleep, cacheBust } from "./lib/util.mjs";

const { values } = parseArgs({ options: {
  out: { type: "string" }, references: { type: "string" }, "shared-kitesurf": { type: "boolean" },
} });
if (!values.out || !values.references) throw new Error("Usage: node bench/concurrency.mjs --out RUN_DIR --references REFERENCE_DIR");
const out = resolve(values.out);
const summary = JSON.parse(readFileSync(join(out, "summary.json")));
const run = summary.environment.plan.find(({ name }) => name === "karl-fail");
if (!run || summary.environment.measurement?.visual_verification !== "ready-and-image-hash-v1") throw new Error("Expected a verified karl.fail benchmark");
const reference = loadReferences(resolve(values.references), [run])[run.name];
if (reference.reference.sha256 !== summary.environment.measurement.referenceDigests?.[run.name]) {
  throw new Error("Concurrency requires the same karl.fail reference as the verified serial run");
}
const shared = Boolean(values["shared-kitesurf"]);
const phases = [1, 2, 4, 8, 16, 32];
const jsonName = shared ? "concurrency-kitesurf.json" : "concurrency.json";
const reportName = shared ? "CONCURRENCY-KITESURF.md" : "CONCURRENCY.md";
const visitsPerSession = 4;
const p95LimitMs = 1500;
const passFloor = 0.95;
const availableMiB = (summary.environment.total_mem_gb - 4) * 1024;
const candidates = Object.values(summary.groups).filter((g) =>
  g.run === run.name && g.scenario === "warm" && (g.browser === "kitesurf") === shared && eligible(g));
const opts = { outDir: out, benchDir: join(ROOT, "bench"), timeout_ms: 30000, settle_ms: 200, versions: summary.environment.versions };
mkdirSync(join(out, "logs"), { recursive: true });
const shots = join(out, shared ? "concurrency-kitesurf-frames" : "concurrency-frames");
mkdirSync(shots);

async function round(group, concurrency) {
  const sampler = new Sampler(100);
  const sessions = [];
  const records = [];
  const hostBefore = await hostSnapshot();
  const port = 9700;
  let wallMs = null, resources = null, reason = null;
  try {
    for (let i = 0; i < (shared ? 1 : concurrency); i++) {
      const session = createSession(group.browser, { opts, sampler, scenario: "warm", port: port + i });
      sessions.push(session);
      await session.start();
    }
    const workers = shared ? Array(concurrency).fill(sessions[0]) : sessions;
    const readyCheck = readyExpression(run.name);
    const visit = async (session, index, iteration) => {
      const shotPath = join(shots, `${group.browser}-${concurrency}-${index}-${iteration}.png`);
      const url = cacheBust(run.url, `parallel-${concurrency}-${index}-${iteration}`);
      const start = performance.now();
      try {
        const rec = await session.visit({ url, shotPath, readyCheck });
        const elapsedMs = performance.now() - start;
        const status = rec.navigation_status ?? rec.network?.document_probe_status ?? rec.network?.main_status;
        const valid = status === 200 && rec.ready && !rec.goto_error &&
          !rec.screenshot?.screenshot_error && verifyCapture(readFileSync(shotPath), reference).ok;
        return { elapsedMs, ok: Boolean(valid) };
      } catch (error) { return { ok: false, error: error.message }; }
      finally { rmSync(shotPath, { force: true }); }
    };
    const warmups = await Promise.all(workers.map((session, index) => visit(session, index, 0)));
    if (!warmups.every((r) => r.ok)) return { browser: group.browser, concurrency, records, pass: false, reason: "Warm-up failed render verification" };
    await sleep(250);
    await sampler.sampleNow();
    const mark = sampler.mark();
    sampler.resetPeaks();
    sampler.start();
    const started = performance.now();
    await Promise.all(workers.map(async (session, index) => {
      for (let i = 1; i <= visitsPerSession; i++) records.push(await visit(session, index, i));
    }));
    wallMs = performance.now() - started;
    await sampler.sampleNow();
    resources = sampler.since(mark);
  } catch (e) { reason = e.message; }
  finally {
    sampler.stop();
    await Promise.allSettled(sessions.map((session) => session.stop()));
  }
  const ok = records.filter((r) => r.ok).length;
  const p95 = describe(records.filter((r) => r.ok).map((r) => r.elapsedMs))?.p95 ?? null;
  const rate = ok / (concurrency * visitsPerSession);
  const rssMiB = resources?.peak_rss_kb == null ? null : resources.peak_rss_kb / 1024;
  const hostAfter = await hostSnapshot();
  const pass = rate >= passFloor && p95 != null && p95 <= p95LimitMs && rssMiB != null && rssMiB <= availableMiB;
  return { browser: group.browser, concurrency, records, pass, ok, p95, rate, wallMs,
    successfulVisitsPerSecond: wallMs ? ok * 1000 / wallMs : null, rssMiB,
    cpuCores: resources?.cpu_total_ms != null && wallMs ? resources.cpu_total_ms / wallMs : null, hostBefore, hostAfter, reason };
}

const trials = [];
const stopped = new Set();
for (const [index, concurrency] of phases.entries()) {
  const offset = index % Math.max(1, candidates.length);
  for (const group of [...candidates.slice(offset), ...candidates.slice(0, offset)]) {
    if (stopped.has(group.browser)) continue;
    const trial = !shared && group.matched_metrics.peak_rss_mb?.p95 * concurrency > availableMiB
      ? { browser: group.browser, concurrency, pass: false, reason: "RAM safety bound from serial p95" }
      : await round(group, concurrency);
    if (!trial.pass) stopped.add(group.browser);
    trials.push(trial);
    writeFileSync(join(out, jsonName), JSON.stringify({ phases, visitsPerSession, p95LimitMs, passFloor, availableMiB, trials }, null, 2));
    console.log(JSON.stringify({ ...trial, records: undefined, hostBefore: undefined, hostAfter: undefined }));
    await sleep(500);
  }
}
rmSync(shots, { recursive: true, force: true });
if (!trials.length) writeFileSync(join(out, jsonName), JSON.stringify({
  phases, visitsPerSession, p95LimitMs, passFloor, availableMiB, trials,
}, null, 2));
const value = (n) => n == null ? "—" : n.toFixed(1);
writeFileSync(join(out, reportName), `# Measured warm concurrency · ${shared ? "Kitesurf shared server · " : ""}karl.fail

${shared ? "Concurrent page sessions in one local Kitesurf server" : "Isolated warm processes on this Mac"}, four verified visits per session after warm-up. A tested level passes at ≥95% render success, p95 ≤${p95LimitMs} ms, and sampled peak RSS ≤${availableMiB / 1024} GiB. ${shared ? "This shared-server result has a different process model." : "Kitesurf’s shared-server deployment is outside this isolated-process ramp."} The highest passing level is a tested floor.

| Browser | Sessions | Result | p95 (ms) | Successful visits/s | Peak RSS (MiB) | Average cores |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
${trials.map((t) => `| ${t.browser} | ${t.concurrency} | ${t.pass ? "Pass" : t.reason ?? "Outside target"} | ${value(t.p95)} | ${value(t.successfulVisitsPerSecond)} | ${value(t.rssMiB)} | ${value(t.cpuCores)} |`).join("\n")}
`);

if (shared) await new Promise((resolve) => process.stdout.write("", () => { resolve(); process.exit(0); }));
