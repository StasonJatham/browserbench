#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { BROWSERS, ROOT } from "./config.mjs";
import { eligible } from "./lib/report-data.mjs";

const { values } = parseArgs({ options: { out: { type: "string" }, run: { type: "string" } } });
const out = resolve(ROOT, values.out ?? "results");
const summary = JSON.parse(readFileSync(join(out, "summary.json"), "utf8"));
const run = values.run ?? summary.environment.plan?.[0]?.name ?? Object.keys(summary.runs)[0];
if (!summary.runs[run]) throw new Error(`Unknown run: ${run}`);

const fixture = summary.environment.workload?.type === "fixture";
const usableMiB = 14 * 1024;
const sessions = 1000;
const cores = 10;
const fmt = (n) => n == null ? "—" : n.toFixed(1);
let md = `# Capacity estimates for 1,000 isolated sessions

Input workload **${run}**. Each session owns a browser process and performs one visit. The model assumes 14 GiB available for browser RSS on a 16 GiB host and 10 perfectly utilized cores. It uses qualified-visit medians from completed groups with ${fixture ? "all fixture checks passed" : "at least 80% live render matching"}.

`;

for (const scenario of ["cold", "warm"]) {
  const title = scenario === "cold" ? "Cold · fresh processes" : "Warm · existing processes";
  md += `## ${title}\n\n`;
  const rows = Object.keys(BROWSERS).flatMap((browser) => {
    const group = summary.groups[`${run}__${browser}__${scenario}`];
    if (!eligible(group) || browser === "kitesurf") return [];
    const metrics = group.matched_metrics;
    const rss = metrics?.peak_rss_mb?.p50;
    const cpu = metrics?.cpu_ms?.p50;
    if (!(rss > 0) || cpu == null) return [];
    return [`| ${browser} | ${fmt(rss)} | ${fmt(rss * sessions / 1024)} | ${Math.floor(usableMiB / rss)} | ${fmt(cpu * sessions / 1000)} | ${fmt(cpu * sessions / 1000 / cores)} |`];
  });
  md += rows.length ? [
    "| Browser | Peak RSS (MiB/session) | RSS for 1,000 (GiB) | Sessions in 14 GiB | CPU for 1,000 (s) | Ideal CPU wall (s) |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
    ...rows,
  ].join("\n") + "\n\n" : `No qualifying measurements. ${fixture ? "Check fixture validation and process sampling." : "Check the live Chrome reference and process sampling."}\n\n`;
}

md += `## How to interpret the estimates

${fixture ? "- The fixture is a small, fixed workload. Its footprint does not estimate the cost of live pages or long sessions.\n" : ""}- RSS sums resident pages across the sampled process tree. Shared pages can be counted more than once, and sampling can miss brief peaks.
- Sampled CPU can miss startup and short-lived helpers. CPU wall is an idealized calculation that excludes network, scheduling, and startup contention.
- One local Kitesurf Workers server has a different deployment model and is omitted from the isolated-process estimates.
- Actual concurrency requires a load test with the intended session lifetime, cache state, worker count, and memory pressure.
`;

const path = values.out ? join(out, "SCALING.md") : join(ROOT, "SCALING.md");
writeFileSync(path, md);
console.log(`Wrote ${path}`);
