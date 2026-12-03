import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { startFixture } from "./fixture.mjs";
import { PNG } from "pngjs";
import { imageHash, hashDistance } from "./lib/image-hash.mjs";
import { efficiencyRanking } from "./lib/efficiency.mjs";
import { estimateCapacity } from "./lib/capacity.mjs";
import { scheduleVisits } from "./lib/schedule.mjs";
import { loadPlan, parseCli } from "./config.mjs";
import { killTree } from "./lib/util.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const NODE = process.execPath;

function run(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { cwd: ROOT, ...opts });
    let stdout = "", stderr = "";
    p.stdout?.on("data", (d) => (stdout += d));
    p.stderr?.on("data", (d) => (stderr += d));
    p.on("exit", (code) => resolve({ code, stdout, stderr }));
  });
}

test("CLI overrides plan and validates browsers", () => {
  assert.deepEqual(loadPlan(parseCli([])).runs[0].browsers, ["chromium", "firefox", "webkit"]);
  assert.equal(parseCli(["--live"]).fixture, false);
  assert.throws(() => parseCli(["--fixture", "--live"]), /Choose either/);
  assert.throws(() => loadPlan(parseCli(["--browsers", "brave"])), /unknown browser: brave/);
  const plan = loadPlan({ url: "https://example.com/", iterations: 3, browsers: ["chrome"], scenarios: ["cold"] });
  assert.equal(plan.runs.length, 1);
  assert.equal(plan.runs[0].iterations, 3);
  assert.deepEqual(plan.runs[0].browsers, ["chrome"]);
  assert.throws(() => loadPlan({ url: "https://example.com/", browsers: ["netscape"] }), /unknown browser/);
});

test("cleanup kills only the benchmark process tree", async () => {
  const bystander = spawn("sleep", ["30"]);
  const root = spawn("sh", ["-c", "sleep 30 & sleep 30"], { detached: true });
  await new Promise((r) => setTimeout(r, 200));
  killTree(root.pid);
  await new Promise((r) => setTimeout(r, 200));
  assert.throws(() => process.kill(root.pid, 0), /ESRCH/);
  assert.doesNotThrow(() => process.kill(bystander.pid, 0));
  bystander.kill("SIGKILL");
});

test("runner, metrics, plan files and report work end to end", { timeout: 180000 }, async () => {
  const fixture = await startFixture();
  const dir = await mkdtemp(join(tmpdir(), "renderbench-"));
  try {
    const planPath = join(dir, "plan.json");
    await writeFile(planPath, JSON.stringify({
      defaults: { iterations: 2, browsers: ["chromium", "firefox"], scenarios: ["cold"], settle_ms: 100 },
      runs: [
        { name: "fixture", url: fixture.url, iterations: 2 },
        { name: "fixture-second", url: fixture.url, iterations: 1 },
      ],
    }));
    const out = join(dir, "results");
    const r = await run(NODE, ["bench/run.mjs", "--plan", planPath, "--out", out], { timeout: 170000 });
    assert.equal(r.code, 0, r.stderr);
    assert.match(r.stdout, /INFO block_started run="fixture" browser="chromium" scenario="cold"/);

    for (const [runName, browser, iterations] of [["fixture", "chromium", 2], ["fixture", "firefox", 2], ["fixture-second", "chromium", 1]]) {
      const file = join(out, "raw", `${runName}__${browser}__cold.jsonl`);
      assert.ok(existsSync(file), `${file} missing`);
      const recs = (await readFile(file, "utf8")).trim().split("\n").map((l) => JSON.parse(l));
      assert.equal(recs.length, iterations);
      for (const rec of recs) {
        assert.equal(rec.ok, true, rec.error || rec.goto_error || rec.screenshot?.screenshot_error);
        assert.ok(rec.events.goto_ms > 0, "navigation time");
        assert.ok(rec.screenshot.screenshot_bytes > 1000, "screenshot bytes");
        assert.equal(rec.screenshot.screenshot_nonblank, true, "blank screenshot");
        assert.ok((rec.page?.dom?.elements ?? rec.page?.elements) > 20, "DOM elements");
        assert.ok(rec.cpu.cpu_total_ms > 0, "CPU sampled");
        assert.ok(rec.mem.peak_rss_kb > 0, "RSS sampled");
        assert.ok(rec.network.request_count >= 4, "network requests");
      }
    }

    const repeat = await run(NODE, ["bench/run.mjs", "--plan", planPath, "--out", out]);
    assert.equal(repeat.code, 1);
    assert.match(repeat.stderr, /Use a fresh --out directory/);

    const rep = await run(NODE, ["bench/report.mjs", "--out", out], { timeout: 30000 });
    assert.equal(rep.code, 0, rep.stderr);
    const md = await readFile(join(out, "REPORT.md"), "utf8");
    assert.match(md, /fixture-second/);
    assert.match(md, /Capability matrix/);
    const summary = JSON.parse(await readFile(join(out, "summary.json"), "utf8"));
    assert.equal(summary.groups["fixture__chromium__cold"].iterations, 2);
    assert.ok(summary.groups["fixture__chromium__cold"].render_complete_rate > 0);
  } finally {
    await fixture.close();
    await rm(dir, { recursive: true, force: true });
  }
});

test("comparison excludes failed attempts and requires same-scenario Chrome data", async () => {
  const dir = await mkdtemp(join(tmpdir(), "renderbench-report-"));
  try {
    const raw = join(dir, "raw");
    await mkdir(raw);
    await writeFile(join(dir, "environment.json"), "{}");
    const record = {
      ok: true, page: { elements: 40, text_chars: 100 },
      screenshot: { screenshot_nonblank: true, screenshot_bytes: 100 },
      total_ms: 100,
      events: { goto_ms: 100 },
    };
    for (const [group, records] of [
      ["chrome__cold", [record]],
      ["firefox__cold", [...Array(4).fill(record), { ...record, navigation_status: 503, events: { goto_ms: 10000 } }]],
      ["firefox__warm", [record]],
    ]) {
      await writeFile(join(raw, `fixture__${group}.jsonl`), records.map((r) => JSON.stringify(r)).join("\n"));
    }
    const before = await readFile(join(ROOT, "README.md"), "utf8");
    const result = await run(NODE, ["bench/report.mjs", "--out", dir, "--ranking", "verified"]);
    assert.equal(result.code, 0, result.stderr);
    const { groups } = JSON.parse(await readFile(join(dir, "summary.json"), "utf8"));
    const cold = groups.fixture__firefox__cold;
    assert.equal(cold.render_match_rate, 0.8);
    assert.equal(cold.matched_metrics.navigation_ms.p95, 100);
    assert.equal(cold.matched_metrics.navigation_ms.n, 4);
    assert.equal(groups.fixture__firefox__warm.render_match_rate, null);
    await writeFile(join(dir, "environment.json"), JSON.stringify({
      measurement: { visual_verification: "ready-and-image-hash-v1" },
    }));
    await writeFile(join(raw, "fixture__firefox__cold.jsonl"), [
      { ...record, validation: { kind: "live-reference-v1", ok: true } },
      { ...record, validation: { kind: "live-reference-v1", ok: false } },
      record,
    ].map((row) => JSON.stringify(row)).join("\n"));
    const verified = await run(NODE, ["bench/report.mjs", "--out", dir, "--ranking", "verified"]);
    assert.equal(verified.code, 0, verified.stderr);
    const verifiedSummary = JSON.parse(await readFile(join(dir, "summary.json"), "utf8"));
    const verifiedGroup = verifiedSummary.groups.fixture__firefox__cold;
    assert.equal(verifiedGroup.render_matches, 1);
    assert.equal(verifiedGroup.required_match_rate, 0.95);
    const efficiency = await run(NODE, ["bench/report.mjs", "--out", dir]);
    assert.equal(efficiency.code, 0, efficiency.stderr);
    const performance = JSON.parse(await readFile(join(dir, "summary.json"), "utf8"));
    assert.equal(performance.groups.fixture__firefox__cold.completed, 3);
    assert.equal(performance.groups.fixture__firefox__cold.render_matches, 1);
    await writeFile(join(dir, "environment.json"), "{}");
    await writeFile(join(dir, "visual-review.json"), JSON.stringify({
      references: { fixture: { status: "failed", detail: "Loading screen" } },
    }));
    const rejected = await run(NODE, ["bench/report.mjs", "--out", dir, "--ranking", "verified"]);
    assert.equal(rejected.code, 0, rejected.stderr);
    const rejectedReport = await readFile(join(dir, "REPORT.md"), "utf8");
    assert.match(rejectedReport, /Reference rejected/);
    assert.doesNotMatch(rejectedReport, /Navigation p50\*\*/);
    assert.equal(await readFile(join(ROOT, "README.md"), "utf8"), before);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("seeded blocks replay their order and retain all iteration numbers", () => {
  const groups = ["chromium", "firefox", "webkit"].map((browser, i) => ({
    run: { name: "fixture" }, browser, scenario: "cold", iterations: i + 6,
  }));
  const schedule = scheduleVisits(groups, "smoke");
  assert.deepEqual(scheduleVisits(groups.toReversed(), "smoke"), schedule);
  assert.notEqual(schedule[0].browser, schedule[3].browser);
  for (const group of groups) {
    const visits = schedule.filter(({ browser }) => browser === group.browser)
      .flatMap(({ first, count }) => Array.from({ length: count }, (_, i) => first + i));
    assert.deepEqual(visits, Array.from({ length: group.iterations }, (_, i) => i + 1));
  }
});

test("fixture mode records validation, sample traces and a separate Playwright trace", { timeout: 60000 }, async () => {
  const out = await mkdtemp(join(tmpdir(), "renderbench-fixture-"));
  try {
    const result = await run(NODE, ["bench/run.mjs", "--fixture", "--browsers", "chromium",
      "--scenarios", "warm", "--iterations", "2", "--trace", "--trace-samples", "--out", out]);
    assert.equal(result.code, 0, result.stderr + result.stdout);
    const env = JSON.parse(await readFile(join(out, "environment.json"), "utf8"));
    assert.equal(env.workload.type, "fixture");
    assert.equal(env.status, "complete");
    assert.equal(env.schedule.rounds, 2);
    const trace = await readFile(join(out, env.traces[0].path));
    assert.equal(trace.subarray(0, 2).toString(), "PK");
    const visits = (await readFile(join(out, "raw", "fixture__chromium__warm.jsonl"), "utf8")).trim().split("\n").map(JSON.parse);
    assert.deepEqual(visits.map((visit) => visit.iteration), [1, 2]);
    for (const visit of visits) {
      assert.equal(visit.validation.ok, true);
      assert.ok(visit.cpu.samples.length > 0);
      assert.equal(visit.cpu.samples.at(-1).cpu_ms, visit.cpu.cpu_total_ms);
    }
    assert.ok(existsSync(join(out, "REPORT.md")));
    assert.match(result.stdout, /INFO visit_finished .*iteration=2 status="ok" nav_ms=[\d.]+/);
    assert.match(result.stdout, /INFO run_finished status="complete" attempted=2 failed=0 skipped=0 planned=2/);
    assert.match(result.stdout, /INFO report_written path=/);
    for (const line of result.stdout.trim().split("\n")) {
      assert.match(line, /^\d{4}-\d{2}-\d{2}T[\d:.]+Z INFO [a-z_]+/);
      assert.ok(!line.includes("\x1b"));
    }
    const { groups } = JSON.parse(await readFile(join(out, "summary.json"), "utf8"));
    assert.equal(groups.fixture__chromium__warm.render_match_rate, 1);
  } finally {
    await rm(out, { recursive: true, force: true });
  }
});

test("session estimates use the tighter resource limit and exclude failed visual reviews", () => {
  const stat = { n: 25 };
  const group = {
    browser: "webkit", scenario: "warm", modal_screenshot_dimensions: "1280x800",
    render_match_rate: 1, render_matches: 25, iterations: 25, planned_iterations: 25,
    matched_metrics: {
      peak_rss_mb: { ...stat, p95: 100 },
      cpu_ms: { ...stat, mean: 50 },
      total_ms: { ...stat, mean: 500 },
    },
  };
  const budget = { memoryMiB: 12000, cores: 8 };
  const estimate = estimateCapacity(group, budget);
  assert.equal(estimate.memory, 120);
  assert.equal(estimate.processing, 80);
  assert.equal(estimate.sessions, 80);
  assert.equal(estimate.visitsPerSecond, 160);
  assert.equal(estimateCapacity({ ...group, visual_review: { status: "failed" } }, budget), null);
});

test("image hashes distinguish a missing critical region from an identical frame", () => {
  const shape = { width: 1280, height: 800 };
  const rgba = Buffer.alloc(shape.width * shape.height * 4, 255);
  const region = { x: 640, y: 400, width: 160, height: 80 };
  const clean = imageHash(PNG.sync.write({ ...shape, data: rgba }), region);
  for (let y = region.y; y < region.y + region.height; y++) {
    rgba.fill(0, (y * shape.width + region.x) * 4, (y * shape.width + region.x + region.width) * 4);
  }
  const changed = imageHash(PNG.sync.write({ ...shape, data: rgba }), region);
  assert.notEqual(changed.sha256, clean.sha256);
  assert.equal(hashDistance(clean.region, clean.region), 0);
  assert.equal(hashDistance(clean.region, changed.region), 100);
  assert.ok(hashDistance(clean.whole, changed.whole) < 2);
});

test("efficiency ranks completed output and requires all planned modes for the overall score", () => {
  const entry = (browser, scenario, wall, cpu, rss) => ({
    run: "page", browser, scenario, iterations: 3, planned_iterations: 3, completed: 3, render_matches: 0,
    completed_metrics: {
      total_ms: { n: 3, p50: wall },
      cpu_ms: { n: 3, mean: cpu },
      peak_rss_mb: { n: 3, p95: rss },
    },
  });
  const result = efficiencyRanking({
    environment: { plan: [{ name: "page", scenarios: ["cold", "warm"] }] },
    runs: { page: {} },
    groups: [
      entry("chrome", "cold", 100, 100, 100), entry("chrome", "warm", 100, 100, 100),
      entry("webkit", "cold", 200, 25, 50), entry("webkit", "warm", 200, 25, 50),
      entry("kitesurf", "warm", 50, 50, 50),
    ],
  });
  assert.equal(result.overall[0].browser, "webkit");
  assert.ok(Math.abs(result.overall[0].score - Math.cbrt(0.25)) < 1e-10);
  assert.ok(result.warm.some(({ browser }) => browser === "kitesurf"));
  assert.ok(!result.overall.some(({ browser }) => browser === "kitesurf"));
});
