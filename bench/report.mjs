#!/usr/bin/env node
// Aggregates results/raw/*.jsonl into summary.json, summary.csv and REPORT.md.
// --baseline <summary.json> adds before/after deltas for repeat runs.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { BROWSERS, ROOT } from "./config.mjs";
import { log } from "./lib/log.mjs";
import { asciiChart } from "./lib/report-charts.mjs";
import { eligible, METRICS, readVisits, summarizeVisits, visitsCSV } from "./lib/report-data.mjs";

const { values } = parseArgs({ options: {
  out: { type: "string" }, baseline: { type: "string" }, readme: { type: "boolean" }, help: { type: "boolean", short: "h" },
} });
if (values.help) {
  console.log(`Usage: node bench/report.mjs [--out DIR] [--baseline SUMMARY] [--readme]

Build REPORT.md, summary.json, and summary.csv from recorded visits.
  --out DIR            Dataset directory (default: results)
  --baseline SUMMARY   Compare with a compatible summary.json
  --readme             Refresh the repository README benchmark snapshot`);
  process.exit(0);
}
const OUT = resolve(ROOT, values.out ?? "results");
const RAW = join(OUT, "raw");
const env = JSON.parse(readFileSync(join(OUT, "environment.json"), "utf8"));
const baseline = values.baseline ? JSON.parse(readFileSync(resolve(ROOT, values.baseline), "utf8")) : null;

const { groups, rows } = readVisits(RAW, { allowEmpty: Boolean(env.schedule?.groups?.length) });
const summary = summarizeVisits(groups, env, baseline);
writeFileSync(join(OUT, "summary.json"), JSON.stringify(summary, null, 2));
writeFileSync(join(OUT, "summary.csv"), visitsCSV(rows));

const fmt = (v, d = 0) => (v == null ? "—" : Number(v).toFixed(d));
const fmtB = (v) => (v == null ? "—" : v > 1048576 ? `${(v / 1048576).toFixed(2)} MB` : v > 1024 ? `${(v / 1024).toFixed(1)} KB` : `${v} B`);
const mv = (g, m, k = "p50") => g.metrics[m]?.[k] ?? null;
const escapeCell = (value) => String(value ?? "—").replaceAll("|", "&#124;").replace(/[\r\n]+/g, " ");
const table = (h, a, d) => [`| ${h.join(" | ")} |`, `| ${a.map((x) => (x === "l" ? ":--" : "--:")).join(" | ")} |`, ...d.map((r) => `| ${r.map(escapeCell).join(" | ")} |`)].join("\n");


const ORDER = Object.keys(BROWSERS);
const workload = env.workload?.type ?? "live";
const qualification = workload === "fixture" ? "Validated" : "Matched";
const scenarioTitle = (scenario) => scenario === "cold" ? "Cold" : "Warm";
const browserOrder = (a, b) => (ORDER.indexOf(a) + 1 || Infinity) - (ORDER.indexOf(b) + 1 || Infinity) || a.localeCompare(b);
let md = `# Agent browser benchmark\n\nGenerated ${summary.generated_at}.\n\n`;
md += `## Environment\n\n`;
md += table(["Item", "Value"], ["l", "l"], [
  ["Host", `${env.chip} · ${env.cores} cores · ${env.total_mem_gb} GB · ${env.model}`],
  ["OS", env.os ?? env.macos ?? "—"], ["Node / Playwright", `${env.node ?? "—"} / ${env.playwright ?? "—"}`],
  ["Workload", workload === "fixture" ? `Local fixture · ${env.workload.version}` : "Live pages"],
  ["Fixture SHA-256", env.workload?.sha256 ?? "—"],
  ["Dataset status", env.status ?? "Archived"],
  ["Execution order", env.schedule?.order ? `${env.schedule.order} · ${env.schedule.rounds ?? "—"} rounds${env.schedule.seed != null ? ` · seed ${env.schedule.seed}` : ""}` : "Archived or unrecorded"],
  ["Warm-up visits per warm block", env.measurement?.warmup_visits ?? "—"],
  ["Process sample traces", env.measurement?.process_samples ? "Enabled" : "Disabled"],
  ["Timing protocol", env.measurement?.timing ?? env.measurement?.version ?? "Archived or unrecorded"],
  ["Collected", env.date ?? "—"], ["Power", env.power || "—"], ["Low power mode", env.low_power_mode ?? "—"],
  ["Sampling", `process-tree ps every ${env.measurement?.interval_ms ?? "100 (archived default)"} ms`],
  ["Latency probe", `before p50 ${env.latency_probe?.before?.p50_ms ?? "—"} ms · after p50 ${env.latency_probe?.after?.p50_ms ?? "—"} ms`],
  ["Command", `\`${env.command || ""}\``],
]);
md += `\n### Browsers\n\n`;
md += table(["Browser", "Version", "Install"], ["l", "l", "r"], Object.keys(env.versions || {}).map((b) => [b, env.versions[b] || "—", env.install_size_kb?.[b] ? `${(env.install_size_kb[b] / 1024).toFixed(0)} MB` : "—"]));

const primaryRun = (env.plan || []).find((p) => summary.runs[p.name])?.name || Object.keys(summary.runs)[0];
const comparison = (run) => {
  let section = `## Browser comparison · ${run}\n\n`;
  section += workload === "fixture"
    ? "Compares visits that passed the fixture checks. Every expected visit must be recorded and pass validation.\n"
    : "Compares visits that matched a same-scenario Chrome reference. Groups need a complete run and at least 80% matched visits.\n";
  section += "A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.\n";
  const planned = (env.schedule?.groups ?? []).filter((g) => g.run === run);
  const planRun = env.plan?.find(({ name }) => name === run);
  for (const scenario of ["cold", "warm"]) {
    const expected = new Map(planned.filter((g) => g.scenario === scenario).map((g) => [g.browser, g.expected]));
    const group = (browser) => summary.groups[`${run}__${browser}__${scenario}`];
    const observed = summary.runs[run].groups.filter((g) => g.scenario === scenario).map((g) => g.browser);
    const unsupported = planRun?.scenarios?.includes(scenario)
      ? (planRun.browsers ?? []).filter((browser) => BROWSERS[browser]?.[scenario] === false)
      : [];
    const browsers = [...new Set([...expected.keys(), ...observed, ...unsupported])].sort(browserOrder);
    if (!browsers.length) continue;
    const metric = (g, key, q = "p50") => eligible(g) ? g.matched_metrics[key]?.[q] : null;
    section += `\n### ${scenarioTitle(scenario)} visits\n\n`;
    const headers = ["Browser", "Recorded", "OK", qualification, "Nav p50 (ms)", "Nav p95 (ms)", "Total p50 (ms)", "CPU p50 (ms)", "RSS p50 (MiB)", "Comparison"];
    section += table(headers, ["l", ...Array(8).fill("r"), "l"], browsers.map((browser) => {
      const g = group(browser);
      if (!g) return [browser, expected.has(browser) ? `0/${expected.get(browser)}` : "—",
        ...Array(7).fill("—"), unsupported.includes(browser) ? "Unsupported scenario" : "Missing"];
      const status = g.iterations !== g.planned_iterations ? "Incomplete" :
        g.render_match_rate == null ? "No usable Chrome reference" :
        eligible(g) ? "Eligible" : workload === "fixture" ? "Fixture checks failed" : "Below 80% matched";
      const count = g.render_matches == null ? "—" : `${g.render_matches}/${g.iterations}`;
      return [browser, `${g.iterations}/${g.planned_iterations}`, `${g.ok}/${g.iterations}`, count,
        fmt(metric(g, "navigation_ms")), fmt(g.matched_metrics?.navigation_ms?.n >= 20 ? metric(g, "navigation_ms", "p95") : null),
        ...["total_ms", "cpu_ms", "peak_rss_mb"].map((key) => fmt(metric(g, key))), status];
    }));
    for (const [key, label, unit] of [
      ["total_ms", "Visit total", "ms"], ["navigation_ms", "Navigation", "ms"],
      ["cpu_ms", "Sampled CPU", "ms"], ["peak_rss_mb", "Peak RSS", "MiB"],
    ]) {
      const rows = browsers.map((browser) => {
        const g = group(browser);
        return { label: browser, value: metric(g, key), n: g?.matched_metrics?.[key]?.n };
      });
      const reference = workload === "fixture" && browsers.includes("chromium") ? "chromium" : "chrome";
      const chart = asciiChart(rows, unit, { reference });
      if (chart) section += `\n\n**${label} p50** · lower is better\n\n\`\`\`text\n${chart}\n\`\`\``;
    }
    section += "\n";
  }
  return section;
};

const overview = comparison(primaryRun);
md += `\n${overview}`;
for (const run of Object.keys(summary.runs)) if (run !== primaryRun) md += `\n${comparison(run)}`;

for (const [runName, run] of Object.entries(summary.runs)) {
  if (!run.groups.length) continue;
  const rs = run.groups.map((x) => summary.groups[x.key]).sort((a, b) => browserOrder(a.browser, b.browser) || a.scenario.localeCompare(b.scenario));
  md += `\n## Recorded visits · ${runName} — ${run.url}\n\n`;
  for (const scenario of [...new Set(rs.map((g) => g.scenario))]) {
    const gs = rs.filter((g) => g.scenario === scenario);
    md += `### ${scenario === "cold" ? "Cold (fresh process per visit)" : "Warm (one session per block)"}\n\n`;
    const head = scenario === "cold"
      ? ["Browser", "OK", "Startup p50", "Nav p50", "Nav p95", "Total p50", "CPU p50", "Peak RSS p50", "Screenshot p50", "Requests", "Content-Length", "DOM + text"]
      : ["Browser", "OK", "Nav p50", "Nav p95", "Total p50", "CPU p50", "Peak RSS p50", "Screenshot p50", "Requests", "Content-Length", "DOM + text"];
    md += table(head, ["l", ...head.slice(1).map(() => "r")], gs.map((g) => {
      const base = [g.browser, `${g.ok}/${g.iterations}`];
      if (scenario === "cold") base.push(`${fmt(mv(g, "startup_ms"))} ms`);
      base.push(`${fmt(mv(g, "navigation_ms"))} ms`, `${fmt(mv(g, "navigation_ms", "p95"))} ms`, `${fmt(mv(g, "total_ms"))} ms`,
        `${fmt(mv(g, "cpu_ms"))} ms`, `${fmt(mv(g, "peak_rss_mb"))} MiB`, `${fmt(mv(g, "screenshot_ms"))} ms`,
        fmt(mv(g, "request_count")), fmtB(mv(g, "response_bytes")), `${Math.round((g.render_complete_rate ?? 0) * 100)}%`);
      return base;
    }));
    md += `\n`;
  }
}

md += `\n## Capability matrix\n\n`;
md += table(["Browser", "Screenshot", "Per-visit network", "Performance API", "Playwright API", "Protocol"], ["l", "l", "l", "l", "l", "l"],
  [...new Set(Object.values(summary.groups).map((g) => g.browser))].sort(browserOrder).map((b) => {
    const gs = Object.values(summary.groups).filter((g) => g.browser === b);
    const net = gs.some((g) => g.metrics.request_count?.n > 0);
    const perf = gs.some((g) => g.perf_available);
    const pw = { chrome: "yes (channel chrome)", chromium: "yes (Playwright Chromium)", firefox: "yes (Playwright Firefox)", webkit: "yes (Playwright WebKit)", moli: "yes (CDP)", obscura: "yes (CDP)", kitesurf: "yes (CDP WebSocket)", oxi: "no (incomplete CDP; CLI session)", browserr: "no (native Python SDK)" }[b];
    return [b, gs.some((g) => (g.screenshot_nonblank_rate ?? 0) > 0) ? "yes" : "no",
      b === "browserr" ? (net ? "Fetch/XHR only" : "Unavailable") : b === "oxi" ? "Separate HAR probe only" : net ? "Observed" : "Unavailable",
      perf ? "yes" : "no", pw, BROWSERS[b]?.protocol || "—"];
  }));

if (env.traces?.length) {
  md += `\n## Diagnostic traces\n\nRepresentative diagnostics collected separately from the measured visits.\n\n`;
  md += table(["Run", "Browser", "Scenario", "Trace"], ["l", "l", "l", "l"],
    env.traces.map(({ run, browser, scenario, path, error }) => [run, browser, scenario,
      error || (path ? `[${path}](${path.split("/").map(encodeURIComponent).join("/")})` : "Unavailable")]));
  md += "\n";
}

md += `\n## Detailed distributions\n\nThese distributions include all recorded measurements, including incomplete visits. Tail percentiles with few observations are descriptive only.\n\n`;
for (const g of [...Object.values(summary.groups)].sort((a, b) => a.run.localeCompare(b.run) || browserOrder(a.browser, b.browser) || a.scenario.localeCompare(b.scenario))) {
  md += `### ${g.run} / ${g.browser} / ${g.scenario} — ${g.ok}/${g.iterations} ok\n\n`;
  md += table(["Metric", "n", "min", "p50", "p90", "p95", "max", "mean", "σ"], ["l", ...Array(8).fill("r")],
    METRICS.map(([m, label]) => {
      const s = g.metrics[m]; if (!s) return [label, "0", ...Array(7).fill("—")];
      const d = m.includes("ms") || m.includes("_mb") || m === "cpu_pct" ? 1 : 0;
      return [label, s.n, fmt(s.min, d), fmt(s.p50, d), fmt(s.p90, d), fmt(s.p95, d), fmt(s.max, d), fmt(s.mean, d), fmt(s.stddev, d)];
    }));
  md += `\nRender: non-blank ${Math.round((g.screenshot_nonblank_rate ?? 0) * 100)}% · complete DOM+text ${Math.round((g.render_complete_rate ?? 0) * 100)}% · ${g.modal_screenshot_dimensions ?? "—"} · frame consistency ${g.render_consistency == null ? "—" : Math.round(g.render_consistency * 100) + "%"} · dHash distance to Chrome ${g.visual_distance_to_chrome ?? "—"}/64.\n`;
  if (g.errors.length) md += `\nTop errors:\n${g.errors.map((e) => `- ${e.count}× \`${e.error}\``).join("\n")}\n`;
  md += `\n`;
}

if (summary.comparison) {
  md += `\n## Change vs baseline\n\nPositive deltas indicate larger values. The workload version and checksum, measurement settings, and schedule must match. Live workloads also require the same target URL. A repeated seed reproduces cohort order when the plan is unchanged.\n\n`;
  if (summary.comparison_incompatibility) md += `${summary.comparison_incompatibility}\n\n`;
  else if (!Object.keys(summary.comparison).length) md += "No qualifying groups overlap. Regenerate older summaries from their raw data if needed.\n\n";
  const hostFields = ["chip", "model", "cores", "total_mem_gb", "os"];
  if (hostFields.some((key) => env[key] !== baseline.environment?.[key])) {
    md += "Host or OS metadata differs. Deltas may include platform effects.\n\n";
  }
  if (env.node !== baseline.environment?.node || env.playwright !== baseline.environment?.playwright) {
    md += "Node.js or Playwright versions differ. Deltas may include harness changes.\n\n";
  }
  md += table(["Run / browser / scenario", "Nav Δ", "CPU Δ", "RSS Δ", "Screenshot Δ", "Success"], ["l", "r", "r", "r", "r", "r"],
    Object.entries(summary.comparison).map(([key, c]) => {
      const d = c.deltas;
      const pct = (m) => (d[m] ? `${d[m].pct > 0 ? "+" : ""}${d[m].pct}%` : "—");
      return [key.replaceAll("__", " / "), pct("navigation_ms"), pct("cpu_ms"), pct("peak_rss_mb"), pct("screenshot_ms"), `${Math.round((c.success_before ?? 0) * 100)}% → ${Math.round((c.success_after ?? 0) * 100)}%`];
    }));
} else {
  md += `\n_Repeat runs: pass \`--baseline path/to/old/summary.json\` to add before/after deltas._\n`;
}

md += `\n## Methodology\n\n`;
md += `- Cold uses a fresh process. Warm reuses an engine session. Adapter protocols differ in their readiness signals, screenshot scope and instrumentation.\n`;
md += `- Archived totals are sums of recorded phases and a configured settle allowance. New records use elapsed startup, visit and shutdown wall time. Compare within the same timing protocol.\n`;
md += `- CPU and RSS are sampled process-tree measurements. Short-lived helpers and startup CPU can be missed. RSS includes shared resident pages counted for each process.\n`;
md += `- The local fixture uses explicit content checks and a nonblank screenshot. Live render matching checks screenshot, HTTP error status when known, and DOM/text/image counts against Chrome in the same scenario. Same-size screenshots with hashes also require dHash distance ≤28/64. This is a coarse screen for partial output.\n`;
md += `- Transfer is an observed Content-Length sum where available, including possible cached responses. It is not wire traffic.\n`;
md += `- Live pages vary with network, cache, site content and run order. Ratios describe this dataset. See the project README for interpretation.\n`;
md += `\n## Files\n\n- \`raw/<run>__<browser>__<scenario>.jsonl\` — one full record per visit.\n- \`summary.json\` / \`summary.csv\` — aggregates and flat per-visit table.\n- \`screenshots/\` — sample visits (1, middle, last).\n- \`environment.json\` — host, versions, settings, schedule and diagnostic trace paths.\n- \`logs/\` — browser server stderr.\n- \`traces/\` — optional Playwright trace archives from separate diagnostic visits.\n`;

if (values.readme) {
  const readmePath = join(ROOT, "README.md");
  const readme = readFileSync(readmePath, "utf8");
  const start = "<!-- BENCH:START -->";
  const end = "<!-- BENCH:END -->";
  const from = readme.indexOf(start);
  const to = readme.indexOf(end);
  if (from < 0 || to < from) throw new Error("README benchmark markers missing or out of order");
  writeFileSync(readmePath, `${readme.slice(0, from + start.length)}\n\n${overview.trim()}\n\n${readme.slice(to)}`);
}

writeFileSync(join(OUT, "REPORT.md"), md);
log("INFO", "report_written", { path: join(OUT, "REPORT.md"), groups: groups.size, visits: rows.length });
