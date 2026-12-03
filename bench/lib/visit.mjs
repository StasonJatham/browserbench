import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { FIXTURE_READY, FIXTURE_VERSION } from "../fixture.mjs";
import { BROWSERS } from "../config.mjs";
import { createSession } from "../adapters/index.mjs";
import { readyExpression, verifyCapture } from "./live-verification.mjs";
import { Sampler } from "./sampler.mjs";
import { cacheBust, hostSnapshot, round } from "./util.mjs";

const now = () => performance.now();

export async function runVisit({ run, browser, scenario, iteration, iterations, round: roundIndex, opts, session, port }) {
  const url = opts.fixture ? run.url : cacheBust(run.url, `${browser}-${scenario}-${iteration}`);
  const shotSample = !opts.tracePath && (iteration === 1 || iteration === iterations || iteration === Math.ceil(iterations / 2));
  const reference = opts.references?.[run.name];
  const readyCheck = reference ? readyExpression(run.name) : null;
  const shotPath = shotSample || reference ? join(opts.outDir, "screenshots", `${run.name}-${browser}-${scenario}-${iteration}.png`) : null;
  const rec = {
    run: run.name, browser, browser_label: BROWSERS[browser].label, scenario, iteration, round: roundIndex,
    target_url: run.url, request_url: url, started_at: new Date().toISOString(),
    host: { before: await hostSnapshot() },
  };
  let sampler = null, mark = null, ownSession = null;
  let visitWall, startupWall = 0, shutdownWall = 0;
  try {
    if (scenario === "cold") {
      ownSession = createSession(browser, { opts, sampler: null, scenario, port });
      sampler = new Sampler(opts.interval_ms, { trace: opts.traceSamples });
      ownSession.sampler = sampler;
      mark = sampler.mark();
      sampler.start();
      const startupStarted = now();
      await ownSession.start();
      startupWall = now() - startupStarted;
      rec.startup_ms = round(ownSession.startup_ms ?? 0);
      rec.browser_version = ownSession.version ?? null;
      rec.idle_rss_kb = (await sampler.sampleNow()).rss_kb;
      const priorStartup = rec.startup_ms;
      const visitStarted = now();
      const visit = await ownSession.visit({ url, shotPath, readyCheck });
      visitWall = now() - visitStarted;
      Object.assign(rec, visit);
      rec.startup_ms = visit.startup_ms ?? priorStartup;
      // Read cumulative CPU while the browser processes are still observable.
      await sampler.sampleNow().catch(() => {});
      const shutdownStarted = now();
      await ownSession.stop();
      shutdownWall = now() - shutdownStarted;
      rec.shutdown_ms = ownSession.shutdown_ms ?? null;
      Object.assign(rec, { cpu: sampler.since(mark) });
      sampler.stop();
    } else {
      sampler = session.sampler;
      mark = sampler.mark();
      sampler.resetPeaks();
      const visitStarted = now();
      Object.assign(rec, await session.visit({ url, shotPath, readyCheck }));
      visitWall = now() - visitStarted;
      rec.startup_ms = 0;
      rec.browser_version = session.version ?? null;
      rec.idle_rss_kb = mark.rssKb;
      Object.assign(rec, { cpu: sampler.since(mark) });
    }
    rec.mem = { peak_rss_kb: rec.cpu?.peak_rss_kb ?? null, peak_procs: rec.cpu?.peak_procs ?? null };
    rec.mem_peak_mb = rec.mem.peak_rss_kb ? round(rec.mem.peak_rss_kb / 1024) : null;
    rec.ok = !rec.goto_error && !rec.error && !rec.screenshot?.screenshot_error && !!rec.screenshot;
    rec.total_ms = round(startupWall + visitWall + shutdownWall);
    rec.pipeline_ms = round(visitWall);
    rec.cpu_pct_of_total = rec.cpu?.cpu_total_ms != null && rec.total_ms > 0 ? round((rec.cpu.cpu_total_ms / rec.total_ms) * 100) : null;
  } catch (e) {
    rec.ok = false;
    rec.error = e.message;
    if (sampler) { try { rec.cpu = sampler.since(mark ?? sampler.mark()); } catch {} }
    try { await ownSession?.stop(); } catch {}
  } finally {
    if (scenario === "cold") sampler?.stop();
  }
  if (reference) {
    let capture;
    try { capture = verifyCapture(readFileSync(shotPath), reference); }
    catch (error) { capture = { ok: false, reason: error.code === "ENOENT" ? "no screenshot" : error.message }; }
    if (!shotSample) rmSync(shotPath, { force: true });
    const status = rec.navigation_status ?? rec.network?.document_probe_status ?? rec.network?.main_status;
    const checks = { completed: rec.ok, status: status === 200, content: rec.ready === true, screenshot: capture.ok };
    rec.validation = { kind: "live-reference-v1", ok: Object.values(checks).every(Boolean), checks, capture };
  }
  if (opts.fixture) {
    const status = rec.navigation_status ?? rec.network?.document_probe_status ?? rec.network?.main_status;
    const checks = {
      completed: rec.ok,
      status: status === 200,
      content: rec.page?.title === FIXTURE_READY && !rec.readiness_error,
      screenshot: rec.screenshot?.screenshot_nonblank === true &&
        rec.screenshot.screenshot_width === 1280 && rec.screenshot.screenshot_height === 800,
    };
    rec.validation = { kind: FIXTURE_VERSION, ok: Object.values(checks).every(Boolean), checks };
  }
  rec.host.after = await hostSnapshot();
  rec.finished_at = new Date().toISOString();
  return rec;
}
