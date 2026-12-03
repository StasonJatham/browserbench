import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { startFixture } from "./fixture.mjs";
import { loadPlan } from "./config.mjs";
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
      defaults: { iterations: 2, browsers: ["chrome", "firefox"], scenarios: ["cold"], settle_ms: 100 },
      runs: [
        { name: "fixture", url: fixture.url, iterations: 2 },
        { name: "fixture-second", url: fixture.url, iterations: 1 },
      ],
    }));
    const out = join(dir, "results");
    const r = await run(NODE, ["bench/run.mjs", "--plan", planPath, "--out", out], { timeout: 170000 });
    assert.equal(r.code, 0, r.stderr);
    assert.match(r.stdout, /fixture \/ chrome \/ cold/);

    for (const [runName, browser, iterations] of [["fixture", "chrome", 2], ["fixture", "firefox", 2], ["fixture-second", "chrome", 1]]) {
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

    const rep = await run(NODE, ["bench/report.mjs", "--out", out], { timeout: 30000 });
    assert.equal(rep.code, 0, rep.stderr);
    const md = await readFile(join(out, "REPORT.md"), "utf8");
    assert.match(md, /fixture-second/);
    assert.match(md, /Capability matrix/);
    const summary = JSON.parse(await readFile(join(out, "summary.json"), "utf8"));
    assert.equal(summary.groups["fixture__chrome__cold"].iterations, 2);
    assert.ok(summary.groups["fixture__chrome__cold"].render_complete_rate > 0);
  } finally {
    await fixture.close();
    await rm(dir, { recursive: true, force: true });
  }
});
