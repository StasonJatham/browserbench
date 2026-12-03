#!/usr/bin/env node
// Aggregates results/raw/*.jsonl into summary.json, summary.csv and REPORT.md.
// --baseline <summary.json> adds before/after deltas for repeat runs.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { BROWSERS, ROOT } from "./config.mjs";
import { log } from "./lib/log.mjs";
import { capacityBudget, estimateCapacity } from "./lib/capacity.mjs";
import { efficiencyRanking } from "./lib/efficiency.mjs";
import { asciiChart } from "./lib/report-charts.mjs";
import { eligible, METRICS, readVisits, summarizeVisits, visitsCSV } from "./lib/report-data.mjs";

const { values } = parseArgs({ options: {
  out: { type: "string" }, ranking: { type: "string" }, baseline: { type: "string" }, readme: { type: "boolean" }, help: { type: "boolean", short: "h" },
} });
if (values.help) {
  console.log(`Usage: node bench/report.mjs [--out DIR] [--baseline SUMMARY] [--ranking MODE] [--readme]

Build REPORT.md, summary.json, and summary.csv from recorded visits.
  --out DIR            Dataset directory (default: results)
  --baseline SUMMARY   Compare with a compatible summary.json
  --ranking MODE       efficiency (default for live data) or verified
  --readme             Refresh the repository README benchmark snapshot`);
  process.exit(0);
}
const OUT = resolve(ROOT, values.out ?? "results");
const RAW = join(OUT, "raw");
const env = JSON.parse(readFileSync(join(OUT, "environment.json"), "utf8"));
const baseline = values.baseline ? JSON.parse(readFileSync(resolve(ROOT, values.baseline), "utf8")) : null;

const { groups, rows } = readVisits(RAW, { allowEmpty: Boolean(env.schedule?.groups?.length) });
const reviewPath = join(OUT, "visual-review.json");
const review = existsSync(reviewPath) ? JSON.parse(readFileSync(reviewPath, "utf8")) : {};
const { groups: visualReview = {}, references: referenceReview = {} } = review;
const summary = summarizeVisits(groups, env, baseline, review);
const ranking = values.ranking ?? (env.workload?.type === "fixture" ? "verified" : "efficiency");
if (!["efficiency", "verified"].includes(ranking)) throw new Error("Ranking must be efficiency or verified");
const byEfficiency = ranking === "efficiency";
summary.ranking = byEfficiency ? { mode: ranking, ...efficiencyRanking(summary) } : { mode: ranking };
const comparable = (g) => byEfficiency ? Boolean(g?.completed && g.iterations === g.planned_iterations) : eligible(g);
const rankedMetrics = (g) => byEfficiency ? g?.completed_metrics : g?.matched_metrics;
writeFileSync(join(OUT, "summary.json"), JSON.stringify(summary, null, 2));
writeFileSync(join(OUT, "summary.csv"), visitsCSV(rows));

const fmt = (v, d = 0) => (v == null ? "—" : Number(v).toFixed(d));
const fmtB = (v) => (v == null ? "—" : v > 1048576 ? `${(v / 1048576).toFixed(2)} MB` : v > 1024 ? `${(v / 1024).toFixed(1)} KB` : `${v} B`);
const mv = (g, m, k = "p50") => g.metrics[m]?.[k] ?? null;
const escapeCell = (value) => String(value ?? "—").replaceAll("|", "&#124;").replace(/[\r\n]+/g, " ");
const table = (h, a, d) => [`| ${h.join(" | ")} |`, `| ${a.map((x) => (x === "l" ? ":--" : "--:")).join(" | ")} |`, ...d.map((r) => `| ${r.map(escapeCell).join(" | ")} |`)].join("\n");


const ORDER = Object.keys(BROWSERS);
const workload = env.workload?.type ?? "live";
const verifiedLive = env.measurement?.visual_verification === "ready-and-image-hash-v1";
const qualification = workload === "fixture" || verifiedLive ? "Validated" : "Matched";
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
  section += byEfficiency ? "Compares completed screenshot operations regardless of render verification.\n"
    : workload === "fixture"
    ? "Compares visits that passed the fixture checks. Every expected visit must be recorded and pass validation.\n"
    : verifiedLive ? "Compares visits with a ready-state check and matching 1280×800 screenshot. Cohorts must complete the plan and pass at least 95% of visits.\n"
    : "Compares visits that matched a same-scenario Chrome reference. Groups need a complete run, at least 80% matched visits, and no failed visual review.\n";
  section += "A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.\n";
  if (referenceReview[run]?.status === "failed") section += `\n**Reference audit.** ${referenceReview[run].detail}\n`;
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
    const metric = (g, key, q = "p50") => comparable(g) ? rankedMetrics(g)[key]?.[q] : null;
    section += `\n### ${scenarioTitle(scenario)} visits\n\n`;
    const headers = ["Browser", "Recorded", "OK", qualification, "Nav p50 (ms)", "Nav p95 (ms)", "Total p50 (ms)", "CPU p50 (ms)", "RSS p50 (MiB)", "Comparison"];
    section += table(headers, ["l", ...Array(8).fill("r"), "l"], browsers.map((browser) => {
      const g = group(browser);
      if (!g) return [browser, expected.has(browser) ? `0/${expected.get(browser)}` : "—",
        ...Array(7).fill("—"), unsupported.includes(browser) ? "Unsupported scenario" : "Missing"];
      const status = byEfficiency ? comparable(g) ? "Measured" : "Incomplete or no output"
        : g.reference_review?.status === "failed" ? "Reference rejected" :
        g.visual_review?.status === "failed" ? "Visual review failed" :
        g.iterations !== g.planned_iterations ? "Incomplete" :
        g.render_match_rate == null ? "No usable Chrome reference" :
        eligible(g) ? "Eligible" : workload === "fixture" ? "Fixture checks failed" : verifiedLive ? "Below 95% verified" : "Below 80% matched";
      const count = g.render_matches == null ? "—" : `${g.render_matches}/${g.iterations}`;
      return [browser, `${g.iterations}/${g.planned_iterations}`, `${g.ok}/${g.iterations}`, count,
        fmt(metric(g, "navigation_ms")), fmt(rankedMetrics(g)?.navigation_ms?.n >= 20 ? metric(g, "navigation_ms", "p95") : null),
        ...["total_ms", "cpu_ms", "peak_rss_mb"].map((key) => fmt(metric(g, key))), status];
    }));
    for (const [key, label, unit] of [
      ["total_ms", "Visit total", "ms"], ["navigation_ms", "Navigation", "ms"],
      ["cpu_ms", "Sampled CPU", "ms"], ["peak_rss_mb", "Peak RSS", "MiB"],
    ]) {
      const rows = browsers.map((browser) => {
        const g = group(browser);
        return { label: browser, value: metric(g, key), n: rankedMetrics(g)?.[key]?.n };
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
  md += `\n## Verified change vs baseline\n\nPositive deltas indicate larger values. The workload version and checksum, measurement settings, and schedule must match. Live workloads also require the same target URL. A repeated seed reproduces cohort order when the plan is unchanged.\n\n`;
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

function capacityOverview({ readme = false } = {}) {
  const measuredPath = join(OUT, "concurrency.json");
  if (existsSync(measuredPath)) {
    const { trials, p95LimitMs, passFloor } = JSON.parse(readFileSync(measuredPath, "utf8"));
    if (byEfficiency) {
      const measured = trials.filter((trial) => trial.wallMs > 0 && trial.records?.length && trial.rssMiB != null)
        .map((trial) => ({ ...trial, attemptsPerMinute: trial.records.length * 60_000 / trial.wallMs }))
        .sort((a, b) => b.attemptsPerMinute - a.attemptsPerMinute || a.rssMiB - b.rssMiB);
      const rows = [512, 1024].flatMap((budget) => {
        const best = measured.find((trial) => trial.rssMiB <= budget);
        return best ? [{ ...best, budget }] : [];
      });
      if (!rows.length) return "";
      const displayName = (id) => BROWSERS[id]?.label.split(" (")[0] ?? id;
      const leaders = [...new Set(rows.map(({ browser }) => displayName(browser)))];
      const peak = measured[0];
      const topBudget = rows.at(-1);
      const control = measured.find((trial) => trial.browser === "chrome" && trial.concurrency === topBudget.concurrency);
      const controlNote = control && topBudget.browser !== control.browser
        ? `At the same ${control.concurrency} sessions, Chrome recorded ${fmt(control.attemptsPerMinute)} attempts/min and used ${fmt(control.rssMiB)} MiB peak RSS. `
        : "";
      const prefix = readme ? "results/" : "";
      const links = `[Recorded isolated ramp](${prefix}CONCURRENCY.md)${existsSync(join(OUT, "CONCURRENCY-KITESURF.md")) ? ` · [Kitesurf shared-server results](${prefix}CONCURRENCY-KITESURF.md)` : ""}`;
      return `## Parallel throughput on a small memory budget

**${leaders.join(" and ")}** had the highest measured attempt rates within the browser RAM budgets below. Throughput counts all finished attempts, including errors and render failures. The failed-check count includes both.

${table(["Browser RAM budget (MiB)", "Browser", "Warm sessions", "Attempts/min", "Failed checks", "Peak RSS (MiB)", "Average CPU cores"],
    ["r", "l", "r", "r", "r", "r", "r"], rows.map((t) => [
      t.budget, displayName(t.browser), t.concurrency, fmt(t.attemptsPerMinute), `${t.records.length - t.ok}/${t.records.length}`,
      fmt(t.rssMiB), fmt(t.cpuCores, 1),
    ]))}

${controlNote}The highest rate across the isolated ramp was **${fmt(peak.attemptsPerMinute)} attempts/min** for ${displayName(peak.browser)} at ${peak.concurrency} sessions and ${fmt(peak.rssMiB)} MiB peak RSS.

Rates are extrapolated from short, warm \`karl.fail\` batches on this Mac with four measured visits per session. The original ramp required verified warmups and stopped increasing concurrency at its first missed render, latency, or memory target. Sustained throughput across varied CT hostnames and other machines remains unmeasured. ${links}.`;
    }
    const best = new Map();
    for (const trial of trials) {
      if (!trial.pass) continue;
      if ((best.get(trial.browser)?.concurrency ?? 0) < trial.concurrency) best.set(trial.browser, trial);
    }
    const rows = [...best.values()].sort((a, b) => b.concurrency - a.concurrency);
    const top = rows[0]?.concurrency;
    const winners = rows.filter((trial) => trial.concurrency === top)
      .map(({ browser }) => BROWSERS[browser]?.label.split(" (")[0] ?? browser);
    const capacityLink = readme ? "results/CONCURRENCY.md" : "CONCURRENCY.md";
    const sharedLink = existsSync(join(OUT, "CONCURRENCY-KITESURF.md"))
      ? ` · [Kitesurf shared-server results](${readme ? "results/" : ""}CONCURRENCY-KITESURF.md)` : "";
    const intro = `Warm isolated processes on karl.fail. Passing levels required at least ${passFloor * 100}% verified visits and p95 ≤${p95LimitMs} ms within the RAM budget. These are tested levels.`;
    return top ? `## Measured parallel-session lead: ${winners.join(" and ")}

**${top} simultaneous sessions passed** on this Mac. ${intro}

${table(["Browser", "Highest passing level", "p95 (ms)", "Successful visits/s", "Peak RSS (MiB)", "Average cores"], ["l", "r", "r", "r", "r", "r"],
    rows.map((t) => [t.browser, t.concurrency, fmt(t.p95, 1), fmt(t.successfulVisitsPerSecond, 1), fmt(t.rssMiB, 1), fmt(t.cpuCores, 1)]))}

[Full concurrency results](${capacityLink})${sharedLink}.` : `## Measured parallel sessions

No tested level met the shared targets. ${intro} [Full concurrency results](${capacityLink})${sharedLink}.`;
  }
  const budget = capacityBudget(env);
  const cohort = Object.values(summary.groups).filter((g) => g.run === primaryRun && (verifiedLive || g.visual_review?.status === "passed"));
  const ranked = cohort.flatMap((group) => {
    const estimate = estimateCapacity(group, budget);
    return estimate ? [{ browser: group.browser, ...estimate }] : [];
  }).sort((a, b) => b.sessions - a.sessions || b.visitsPerSecond - a.visitsPerSecond);
  if (ranked.length < 2) return "";
  const winner = ranked[0];
  const name = BROWSERS[winner.browser]?.label.split(" (")[0] ?? winner.browser;
  const host = summary.runs[primaryRun].url ? new URL(summary.runs[primaryRun].url).hostname : primaryRun;
  return `## Estimated parallel-session leader: ${name}

**${winner.sessions} warm ${host} sessions at the measured serial pace**, the highest estimate among the browsers that met the viewport and render requirements. This model assumes ${budget.memoryMiB / 1024} GiB of browser RAM and ${budget.cores} CPU cores of sustained capacity. It uses p95 peak RSS and mean CPU time per visit.

${table(["Browser", "Estimated sessions", "RAM limit", "CPU limit", "p95 RSS (MiB)", "CPU/visit (ms)", "Modeled visits/s"], ["l", "r", "r", "r", "r", "r", "r"],
    ranked.map((r) => [r.browser, r.sessions, r.memory, r.processing, fmt(r.rssMiB, 1), fmt(r.cpuMs, 1), fmt(r.visitsPerSecond, 1)]))}

These are modeled limits for isolated processes making back-to-back visits. The benchmark ran serially. See [the full capacity model](${readme ? "SCALING.md" : "../SCALING.md"}) and [the visual audit](${readme ? "results/SCREENSHOT-AUDIT.md" : "SCREENSHOT-AUDIT.md"}).`;
}

function readmeOverview() {
  const metrics = [
    ["total_ms", "Visit total", "ms"],
    ["navigation_ms", "Navigation", "ms"],
    ["cpu_ms", "CPU time", "ms"],
    ["peak_rss_mb", "Peak RSS", "MiB"],
  ];
  const runs = [...new Set([...(env.plan ?? []).map(({ name }) => name), ...Object.keys(summary.runs)])]
    .filter((name) => summary.runs[name]);
  const cohorts = runs.flatMap((run) => ["cold", "warm"].map((scenario) => {
    const recorded = summary.runs[run].groups.filter((group) => group.scenario === scenario)
      .map(({ key }) => summary.groups[key]);
    return { run, scenario, recorded, comparable: recorded.filter(comparable) };
  }).filter(({ recorded }) => recorded.length));
  const series = ({ comparable }, key) => comparable.flatMap((g) => {
    const stat = rankedMetrics(g)[key];
    return stat ? [{ label: g.browser, value: stat.p50, n: stat.n }] : [];
  });
  const site = (run) => {
    if (workload === "fixture" || !summary.runs[run].url) return run;
    const url = new URL(summary.runs[run].url);
    return url.hostname.replace(/^www\./, "") + (url.pathname === "/" ? "" : url.pathname);
  };
  const scored = byEfficiency ? [] : cohorts.flatMap((cohort) => {
    const values = series(cohort, "total_ms").sort((a, b) => a.value - b.value);
    return values.length < 2 ? [] : [{
      ...cohort, value: values[0].value,
      leaders: values.filter(({ value }) => value === values[0].value).map(({ label }) => label),
    }];
  });
  const wins = new Map();
  for (const cohort of scored) {
    for (const leader of cohort.leaders) wins.set(leader, (wins.get(leader) ?? 0) + 1);
  }
  const tally = [...wins].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const top = tally[0]?.[1];
  const browserName = (id) => BROWSERS[id]?.label.split(" (")[0] ?? id;
  const leading = tally.filter(([, count]) => count === top).map(([id]) => id);
  const title = leading.length > 1 ? "Joint winners" : "Winner";
  const evidence = leading.length === 1 ? scored.filter(({ leaders }) => leaders.includes(leading[0]))
    .map(({ run, scenario, value }) => `${site(run)} ${scenario} (${fmt(value)} ms)`).join(", ") : "";
  const excluded = cohorts.length - scored.length;
  const labelWidth = Math.max(0, ...tally.map(([id]) => browserName(id).length));
  const winChart = tally.map(([id, count]) => `${browserName(id).padEnd(labelWidth)}  ${"#".repeat(count).padEnd(top)}  ${count}`).join("\n");
  const winner = top == null ? "" : `## ${title} by visit time: ${leading.map(browserName).join(" and ")}

${leading.length === 1 ? "**" + top + " of " + scored.length + " comparable workload-and-mode pairs.**" : "Each led **" + top + " of " + scored.length + "** comparable workload-and-mode pairs."}${evidence ? ` The winning medians were ${evidence}.` : ""}

\`\`\`text
${"Browser".padEnd(labelWidth)}  Wins
${winChart}
\`\`\`

A win is the lowest median total visit time among at least two eligible browsers for the same workload and mode. Each pair counts once, and tied medians share a win.${excluded ? ` ${excluded} ${excluded === 1 ? "pair lacked" : "pairs lacked"} a head-to-head comparison.` : ""}`;
  const rows = cohorts.map((cohort) => {
    const { run, scenario, comparable, recorded } = cohort;
    const show = comparable.length > 1;
    const planned = env.schedule?.groups?.filter((g) => g.run === run && g.scenario === scenario).length;
    const count = `${comparable.length}/${planned || recorded.length}${comparable.length === 1 ? ` (${comparable[0].browser} only)` : ""}`;
    return [site(run), scenarioTitle(scenario), count, ...metrics.map(([key, , unit]) => {
      const values = series(cohort, key).sort((a, b) => a.value - b.value);
      if (!show || values.length < 2) return "—";
      const { value } = values[0];
      const leaders = values.filter((row) => row.value === value).map(({ label }) => label).join(" / ");
      return `**${leaders}** · ${fmt(value)} ${unit}`;
    })];
  });
  const visits = [...groups.values()].reduce((total, group) => total + group.records.length, 0);
  const successful = Object.values(summary.groups).reduce((total, group) => total + group.ok, 0);
  const validated = Object.values(summary.groups).reduce((total, group) => total + (group.render_matches ?? 0), 0);
  const outcome = byEfficiency ? ` ${Object.values(summary.groups).reduce((total, g) => total + g.completed, 0).toLocaleString("en-US")} visits returned a screenshot and contributed to the performance view.`
    : verifiedLive
    ? ` ${validated.toLocaleString("en-US")} passed verification; ${(visits - validated).toLocaleString("en-US")} did not.`
    : successful < visits ? ` ${visits - successful} visits recorded a failure.` : "";
  let section = `## Benchmark results

${visits.toLocaleString("en-US")} measured visits on ${env.chip ?? "the recorded host"}.${outcome} Each cell shows the lowest median among compared browsers for that page and scenario. **Visit total** is the headline speed metric. Navigation measures only the load phase.

`;
  section += table(["Workload", "Mode", byEfficiency ? "Compared" : "Eligible", ...metrics.map(([, label]) => label)],
    ["l", "l", "r", "l", "l", "l", "l"], rows);
  section += `

${byEfficiency ? "The performance view includes completed captures regardless of visual verification."
    : workload === "fixture"
    ? "Eligibility requires every planned visit to pass the fixture checks."
    : verifiedLive ? "Eligibility requires a complete group and at least 95% of visits passing the ready-state and reference screenshot checks."
    : "Eligibility requires a complete group and at least 80% of visits matching the same-scenario Chrome render reference. Documented visual failures and unqualified reference states disqualify comparisons."} A dash means fewer than two comparable measurements.
`;
  const rejected = Object.entries(referenceReview).filter(([, item]) => item.status === "failed");
  if (rejected.length) {
    section += "\n### Reference checks\n\n";
    section += rejected.map(([run, item]) => `- **${site(run)}.** ${item.detail}`).join("\n") + "\n";
    section += "\nSee the [screenshot hash sanity check](results/IMAGE-CHECK.md) for the controls and held-out comparisons.\n";
  }
  const focus = cohorts.filter(({ run, comparable }) => run === primaryRun && comparable.length > 1);
  if (!focus.length) return { winner, section };
  const reference = workload === "fixture" ? "chromium" : "chrome";
  section += `
### ${site(primaryRun)} · browser comparison

Shorter bars are better. \`>\` marks the lowest median, and \`n\` is the sample count. Each panel starts at zero and uses its own scale.
`;
  for (const cohort of focus) {
    for (const [key, label, unit] of metrics.filter(([key]) => key === "total_ms" || key === "peak_rss_mb")) {
      const chart = asciiChart(series(cohort, key), unit, { reference });
      if (chart) section += `
**${scenarioTitle(cohort.scenario)} · ${label}**

\`\`\`text
${chart}
\`\`\`
`;
    }
  }
  return { winner, section };
}

function efficiencyOverview() {
  const { reference, overall, cold, warm } = summary.ranking;
  const winner = overall[0];
  const fastest = overall.slice().sort((a, b) => a.wall - b.wall)[0];
  const name = (id) => BROWSERS[id]?.label.split(" (")[0] ?? id;
  let section = winner ? `## Combined per-visit efficiency

**${name(winner.browser)}** led at **${fmt(winner.score, 3)}× ${name(reference)}’s combined cost** across ${winner.cells} workload-and-mode pairs. Relative cost was ${fmt(winner.wall, 2)}× for visit time, ${fmt(winner.cpu, 2)}× for CPU, and ${fmt(winner.rss, 2)}× for peak RSS.${fastest.browser !== winner.browser ? ` **${name(fastest.browser)}** had the shortest aggregate visit time.` : ""}

` : "## Speed and efficiency ranking\n\n";
  section += `Lower is better. The score is a geometric mean of equally weighted median visit time, mean CPU per visit, and p95 peak RSS, each normalized to ${name(reference)} on the same page and mode. Each page carries equal weight. Overall ranks require complete metrics for all pages in both modes.

The ranking uses completed captures even when their visual check failed. It measures the cost of the observed work, including any timed readiness wait. Screenshot contents and adapter workloads can differ.

`;
  const modeRank = (rank, id) => {
    const index = rank.findIndex(({ browser }) => browser === id);
    return index < 0 ? "—" : `#${index + 1} · ${fmt(rank[index].score, 3)}×`;
  };
  const display = [...new Set([...overall, ...warm, ...cold].map(({ browser }) => browser))];
  if (!display.length) return section + "No browser had a complete set of comparable speed, CPU, and RSS measurements.";
  section += table(["Browser", "Overall score", "Cold rank", "Warm rank", "Time vs control", "CPU vs control", "RSS vs control"],
    ["l", "r", "r", "r", "r", "r", "r"], display.map((id) => {
      const row = overall.find(({ browser }) => browser === id);
      return [name(id), row ? `${fmt(row.score, 3)}×` : "—", modeRank(cold, id), modeRank(warm, id),
        ...["wall", "cpu", "rss"].map((key) => row ? `${fmt(row[key], 2)}×` : "—")];
    }));
  const chart = asciiChart(overall.map(({ browser, score, cells }) => ({ label: browser, value: score, n: cells })),
    "×", { reference: null, valueLabel: "Score ×" });
  if (chart) section += `\n\n\`\`\`text\n${chart}\n\`\`\`\n\nShorter bars indicate lower combined cost. \`n\` is the number of workload-and-mode pairs.`;
  return section;
}

const highlights = readmeOverview();
const capacity = capacityOverview();
const winner = byEfficiency ? efficiencyOverview() : highlights.winner;
const lead = [capacity, winner].filter(Boolean).join("\n\n");
if (lead) md = md.replace("## Environment", `${lead}\n\n## Environment`);
if (Object.values(visualReview).length) {
  md += `\n## Visual review\n\nThe saved samples can reveal visual defects that the heuristic missed. The verified view excludes failed reviewed groups. The efficiency view retains completed captures from those groups.\n\n`;
  md += table(["Workload / browser / scenario", "Review", "Samples", "Observation"], ["l", "l", "l", "l"],
    Object.entries(visualReview).map(([key, review]) => [key.replaceAll("__", " / "), review.status, review.samples.join(", "), review.detail])) + "\n";
}

if (values.readme) {
  const readmePath = join(ROOT, "README.md");
  const readme = readFileSync(readmePath, "utf8");
  const start = "<!-- BENCH:START -->";
  const end = "<!-- BENCH:END -->";
  const from = readme.indexOf(start);
  const to = readme.indexOf(end);
  if (from < 0 || to < from) throw new Error("README benchmark markers missing or out of order");
  writeFileSync(readmePath, `${readme.slice(0, from + start.length)}\n\n${[capacityOverview({ readme: true }), winner, highlights.section.trim()].filter(Boolean).join("\n\n")}\n\n${readme.slice(to)}`);
}

writeFileSync(join(OUT, "REPORT.md"), md);
log("INFO", "report_written", { path: join(OUT, "REPORT.md"), groups: groups.size, visits: rows.length });
