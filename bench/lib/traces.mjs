import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { BROWSERS } from "../config.mjs";
import { runVisit } from "./visit.mjs";

export async function captureTraces({ groups, opts, port, progress }) {
  mkdirSync(join(opts.outDir, "traces"), { recursive: true });
  const traces = [];
  const seen = new Set();
  for (const { run, browser } of groups) {
    const key = `${run.name}__${browser}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const trace = { run: run.name, browser, scenario: "cold", path: null };
    traces.push(trace);
    if (BROWSERS[browser].mode !== "launch") {
      trace.error = "Native Playwright tracing unavailable for this adapter";
      continue;
    }
    progress.phase("trace_started", `Capturing diagnostic trace · ${run.name} / ${browser}`, { run: run.name, browser });
    const path = `traces/${key}.zip`;
    const tracePath = join(opts.outDir, path);
    const visit = await runVisit({
      run, browser, scenario: "cold", iteration: 1, iterations: 1, port,
      opts: { ...opts, tracePath, traceSamples: false },
    });
    if (existsSync(tracePath)) trace.path = path;
    if (!visit.ok || visit.validation?.ok === false || !trace.path) {
      trace.error = visit.error ?? visit.goto_error ?? visit.screenshot?.screenshot_error ?? "Diagnostic visit did not pass";
    }
  }
  return traces;
}
