#!/usr/bin/env node
// Turns the measured per-visit medians into 1000-session capacity estimates.
// Usage: node bench/scaling.mjs [--out results]
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { BROWSERS } from "./config.mjs";

const { values } = parseArgs({ options: { out: { type: "string" }, run: { type: "string" } } });
const ROOT = resolve(import.meta.dirname, "..");
const OUT = resolve(ROOT, values.out ?? "results");
const summary = JSON.parse(readFileSync(join(OUT, "summary.json"), "utf8"));
const runName = values.run ?? "karl-fail";
const USABLE_GB = 14; // 16 GB host minus ~2 GB for OS and tooling
const CORES = 10;

const order = ["chrome", "firefox", "webkit", "moli", "obscura", "oxi", "browserr", "kitesurf"];
const rows = (scenario) => order.flatMap((browser) => {
  const g = summary.groups[`${runName}__${browser}__${scenario}`];
  if (!g) return [];
  const ram = g.metrics.peak_rss_mb.p50;
  const cpu = g.metrics.cpu_ms.p50; // ms per visit == CPU-seconds for 1000 visits
  return [{
    browser, ramMb: ram, cpuS: cpu,
    ram1000Gb: (ram * 1000) / 1024,
    maxOn16: Math.floor((USABLE_GB * 1024) / ram),
    wall10: cpu / CORES,
    cores60: Math.ceil(cpu / 60),
  }];
});

const fmt = (n, d = 1) => (n == null ? "—" : Number(n).toFixed(d));
const wall = (s) => (s < 60 ? `${fmt(s, 1)} s` : s < 3600 ? `${fmt(s / 60, 1)} min` : `${fmt(s / 3600, 1)} h`);
const table = (heads, aligns, data) => [`| ${heads.join(" | ")} |`, `| ${aligns.map((a) => (a === "l" ? ":--" : "--:")).join(" | ")} |`, ...data.map((r) => `| ${r.join(" | ")} |`)].join("\n");

const cold = rows("cold");
const warm = rows("warm");
const minCold = [...cold].sort((a, b) => a.ram1000Gb - b.ram1000Gb)[0];
const minWarm = [...warm].sort((a, b) => a.ram1000Gb - b.ram1000Gb)[0];

const md = `# 1000 sessions — capacity estimate

Source: \`${runName}\` medians from \`results/summary.json\` (one ${runName} page load per session). Estimates assume **one isolated browser process per session**, no shared browser. RAM is measured peak RSS; CPU is measured user+system CPU.

- **Usable RAM:** ${USABLE_GB} GB of a 16 GB machine (2 GB left for OS/tooling).
- **CPU:** a 10-core Apple M4. "10-core wall" assumes perfect scaling and enough network bandwidth.
- **Cold:** fresh process + one page load per session.
- **Warm:** one already-running process per session + one page load. This is still one process per session, not 1000 pages in a shared browser.

## Cold: 1000 fresh browser processes

${table(["Browser", "RAM/session", "1000 sessions RAM", "Max sessions on 16 GB", "CPU for 1000", "10-core wall", "Cores for 60 s"],
  ["l", "r", "r", "r", "r", "r", "r"],
  cold.map((r) => [`[${r.browser}](${BROWSERS[r.browser].repo})`, `${fmt(r.ramMb)} MB`, `${fmt(r.ram1000Gb)} GB`, r.maxOn16, `${fmt(r.cpuS)} CPU-s`, wall(r.wall10), r.cores60]))}

## Warm: 1000 already-started sessions

${table(["Browser", "RAM/session", "1000 sessions RAM", "Max sessions on 16 GB", "CPU for 1000", "10-core wall", "Cores for 60 s"],
  ["l", "r", "r", "r", "r", "r", "r"],
  warm.map((r) => [`[${r.browser}](${BROWSERS[r.browser].repo})`, `${fmt(r.ramMb)} MB`, `${fmt(r.ram1000Gb)} GB`, r.maxOn16, `${fmt(r.cpuS)} CPU-s`, wall(r.wall10), r.cores60]))}

## What this means

- **RAM is the wall, not CPU.** 1000 cold sessions need about **${fmt(minCold.ram1000Gb)} GB** with the leanest engine (${minCold.browser}); a 16 GB host holds roughly **${minCold.maxOn16}** such sessions, not 1000.
- Chrome and Firefox need roughly **${fmt(cold.find((x) => x.browser === "chrome")?.ram1000Gb)} GB** and **${fmt(cold.find((x) => x.browser === "firefox")?.ram1000Gb)} GB** for 1000 cold sessions. They are not 1000-per-host engines.
- **CPU is small by comparison.** 1000 cold loads cost **${fmt(cold[0]?.cpuS)}–${fmt(Math.max(...cold.map((r) => r.cpuS)))} CPU-seconds** across the field. On 10 cores that is roughly **${wall(Math.min(...cold.map((r) => r.wall10)))}–${wall(Math.max(...cold.map((r) => r.wall10)))}** of pure CPU, before network and scheduling overhead.
- **Warm sessions are not free either** when every session owns a process: ${fmt(minWarm.ram1000Gb)}–${fmt(Math.max(...warm.map((r) => r.ram1000Gb)))} GB for 1000. A shared browser with many contexts/pages costs far less per session, but that mode was not measured here; treat these as process-per-session numbers.
- **Practical host sizes:** ~${minCold.maxOn16} cold sessions per 16 GB with ${minCold.browser}; ~${Math.floor(minCold.maxOn16 * 4)} per 64 GB; ~${Math.floor(minCold.maxOn16 * 8)} per 128 GB. Add 20–30% headroom for page complexity, OS caches and long agent lifetimes.
- **Longer agent sessions scale with actions, not just one load.** Multiply CPU and peak RAM by the number of concurrent pages/actions per session; memory is often the earlier limit.

## Caveats

- One page (${runName}) per session. Real agent sessions load more resources, run scripts longer and hold pages open.
- Peak RSS includes the whole process tree for one page; shared-browser contexts have a different (lower) per-page incremental cost, not measured here.
- CPU is sampled at 100 ms, so it is a lower bound; cold startup CPU before the process is observable is not counted.
- Network bandwidth, disk I/O, kernel process limits and scheduler contention are not modelled. 1000 simultaneous cold starts also means 1000 process spawns and TLS handshakes.
`;

writeFileSync(join(ROOT, "SCALING.md"), md);
console.log(`Wrote SCALING.md from ${runName} (${cold.length} cold, ${warm.length} warm browsers)`);
