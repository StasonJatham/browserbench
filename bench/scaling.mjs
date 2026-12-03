#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { ROOT } from "./config.mjs";
import { capacityBudget, estimateCapacity } from "./lib/capacity.mjs";

const { values } = parseArgs({ options: { out: { type: "string" }, run: { type: "string" } } });
const out = resolve(ROOT, values.out ?? "results");
const summary = JSON.parse(readFileSync(join(out, "summary.json"), "utf8"));
if (values.run && !summary.runs[values.run]) throw new Error(`Unknown run: ${values.run}`);
const runs = values.run ? [values.run] : [...new Set([
  ...(summary.environment.plan ?? []).map(({ name }) => name), ...Object.keys(summary.runs),
])].filter((run) => summary.runs[run]);

const budget = capacityBudget(summary.environment);
const fmt = (n) => n.toFixed(1);
let md = `# Parallel-session capacity estimates

These estimates model isolated warm browser processes taking back-to-back visits at their measured serial pace. The budget reserves 4 GiB and 20% of host CPU for headroom, leaving **${budget.memoryMiB / 1024} GiB and ${budget.cores} CPU cores** on this host.

`;

const measured = ["CONCURRENCY.md", "CONCURRENCY-KITESURF.md"].filter((file) => existsSync(join(out, file)));
if (measured.length) {
  md += "Measured results on karl.fail: " + measured.map((file) =>
    `[${file.includes("KITESURF") ? "Kitesurf shared server" : "isolated processes"}](${values.out ? "" : "results/"}${file})`).join(" · ") + "\n\n";
}

for (const run of runs) {
  const groups = Object.values(summary.groups).filter((g) => g.run === run && g.scenario === "warm");
  const estimates = groups.flatMap((group) => {
    const estimate = estimateCapacity(group, budget);
    return estimate ? [{ group, ...estimate }] : [];
  }).sort((a, b) => b.sessions - a.sessions || b.visitsPerSecond - a.visitsPerSecond);

  md += `## ${run}\n\n`;
  if (!estimates.length) {
    md += "No qualifying measurements for this model.\n\n";
    continue;
  }
  md += [
    "| Browser | Visual evidence | Estimated sessions | RAM limit | CPU limit | p95 RSS (MiB) | Mean CPU (ms/visit) | Modeled visits/s |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...estimates.map(({ group, sessions, memory, processing, rssMiB, cpuMs, visitsPerSecond }) =>
      `| ${group.browser} | ${group.visual_review?.status === "passed" ? "Samples passed" : "Heuristic only"} | ${sessions} | ${memory} | ${processing} | ${fmt(rssMiB)} | ${fmt(cpuMs)} | ${fmt(visitsPerSecond)} |`),
  ].join("\n") + "\n\n";
}

md += `## Calculation and limits

- **RAM limit** = available MiB ÷ p95 peak RSS per visit. **CPU limit** = available cores × mean visit time ÷ mean CPU time per visit. Estimated sessions use the lower limit, rounded down.
- **Visits/s** divides estimated sessions by mean seconds per visit. It assumes independent jobs and sustained single-session timing. The measured benchmark was serial.
- Warm comparisons use 1280×800 captures and complete resource samples. Kitesurf uses a shared server. OxiBrowser cohorts with different capture dimensions have different screenshot workloads.
- Measurements come from groups that passed the render heuristic and had no documented visual failure. “Samples passed” means a manual review of saved frames. “Heuristic only” can include incomplete visual renders.
- Sampled RSS can miss spikes and counts shared resident pages per process. CPU sampling can miss brief helpers. Network bottlenecks, memory pressure under load, and shared-browser concurrency require separate measurement.
`;

const path = values.out ? join(out, "SCALING.md") : join(ROOT, "SCALING.md");
writeFileSync(path, md);
console.log(`Wrote ${path}`);
