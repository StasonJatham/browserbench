#!/usr/bin/env node
// Aggregates results/raw/*.jsonl into summary.json, summary.csv and REPORT.md.
// --baseline <summary.json> adds before/after deltas for repeat runs.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { describe, hamming } from "./lib/report-helpers.mjs";
import { BROWSERS } from "./config.mjs";

const { values } = parseArgs({ options: { out: { type: "string" }, baseline: { type: "string" } } });
const ROOT = resolve(import.meta.dirname, "..");
const OUT = resolve(ROOT, values.out ?? "results");
const RAW = join(OUT, "raw");
const env = JSON.parse(readFileSync(join(OUT, "environment.json"), "utf8"));
const baseline = values.baseline ? JSON.parse(readFileSync(resolve(ROOT, values.baseline), "utf8")) : null;

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

const METRICS = [
  ["startup_ms", "Startup", "ms"], ["navigation_ms", "Navigation (load)", "ms"],
  ["screenshot_ms", "Screenshot", "ms"], ["total_ms", "Total per visit", "ms"],
  ["cpu_ms", "CPU time", "ms"], ["cpu_pct", "CPU / wall", "%"],
  ["peak_rss_mb", "Peak RSS", "MB"], ["idle_rss_mb", "Idle RSS", "MB"],
  ["request_count", "Requests", ""], ["response_bytes", "Transferred", "B"],
  ["dom_elements", "DOM elements", ""], ["text_chars", "Text chars", ""],
  ["lcp_ms", "LCP", "ms"], ["screenshot_bytes", "PNG size", "B"],
];

const groups = new Map();
const rows = [];
for (const f of existsSync(RAW) ? readdirSync(RAW).filter((x) => x.endsWith(".jsonl")) : []) {
  const parts = f.replace(".jsonl", "").split("__");
  const [run, browser, scenario] = parts.length === 3 ? parts : ["default", ...parts];
  for (const line of readFileSync(join(RAW, f), "utf8").split("\n").filter(Boolean)) {
    let rec; try { rec = JSON.parse(line); } catch { continue; }
    const key = `${run}__${browser}__${scenario}`;
    if (!groups.has(key)) groups.set(key, { run, browser, scenario, records: [] });
    groups.get(key).records.push(rec);
    rows.push(flatten(rec));
  }
}
if (!groups.size) { console.error(`no raw results in ${RAW}`); process.exit(1); }

const summary = { generated_at: new Date().toISOString(), environment: env, runs: {}, groups: {} };
for (const [key, g] of groups) {
  const flat = g.records.map(flatten);
  const ok = flat.filter((r) => r.ok);
  const metrics = Object.fromEntries(METRICS.map(([m]) => [m, describe(flat.map((r) => r[m]))]));
  const dhashes = flat.map((r) => r.screenshot_dhash).filter(Boolean);
  const modal = mode(dhashes);
  const entry = {
    run: g.run, browser: g.browser, scenario: g.scenario,
    iterations: g.records.length, ok: ok.length, success_rate: rate(g.records, (r) => r.ok),
    started_at: g.records[0]?.started_at, finished_at: g.records.at(-1)?.finished_at,
    browser_version: flat.find((r) => r.browser_version)?.browser_version ?? null,
    metrics,
    modal_screenshot_dhash: modal,
    modal_screenshot_dimensions: mode(flat.map((r) => r.screenshot_width && `${r.screenshot_width}x${r.screenshot_height}`).filter(Boolean)),
    render_consistency: dhashes.length ? rate(dhashes, (h) => h === modal) : null,
    screenshot_nonblank_rate: rate(ok, (r) => r.screenshot_nonblank === 1),
    render_complete_rate: rate(ok, (r) => (r.dom_elements ?? 0) > 0 && (r.text_chars ?? 0) > 0),
    perf_available: flat.some((r) => r.perf_nav_ms != null || (r.resource_count ?? 0) > 0),
    visual_distance_to_chrome: null,
    errors: topErrors(g.records),
  };
  summary.groups[key] = entry;
  summary.runs[g.run] ??= { url: g.records[0]?.target_url ?? null, groups: [] };
  summary.runs[g.run].groups.push({ browser: g.browser, scenario: g.scenario, key });
}

for (const g of Object.values(summary.groups)) {
  const ref = summary.groups[`${g.run}__chrome__cold`]?.modal_screenshot_dhash || summary.groups[`${g.run}__chrome__warm`]?.modal_screenshot_dhash;
  g.visual_distance_to_chrome = ref && g.modal_screenshot_dhash ? hamming(ref, g.modal_screenshot_dhash) : null;
}

// Fairness gate: a visit only counts as rendered when it produced a non-blank
// screenshot and roughly the same DOM/text/image volume as Chrome on that run.
// Speed numbers from pages that did not render are still reported, but excluded
// from the comparison charts.
const median = (arr) => { const v = arr.filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
for (const runName of Object.keys(summary.runs)) {
  const chromeKey = [`${runName}__chrome__cold`, `${runName}__chrome__warm`].find((k) => summary.groups[k]);
  const chrome = chromeKey ? summary.groups[chromeKey] : null;
  const refFlat = chromeKey ? groups.get(chromeKey).records.map(flatten).filter((r) => r.ok) : [];
  const refDom = median(refFlat.map((r) => r.dom_elements));
  const refText = median(refFlat.map((r) => r.text_chars));
  const refImages = median(refFlat.map((r) => r.images));
  const refHash = chrome?.modal_screenshot_dhash ?? null;
  const refW = median(refFlat.map((r) => r.screenshot_width));
  const refH = median(refFlat.map((r) => r.screenshot_height));
  for (const [key, g] of Object.entries(summary.groups).filter(([, x]) => x.run === runName)) {
    const floorDom = Math.max(20, (refDom ?? 0) * 0.4);
    const floorText = Math.max(50, (refText ?? 0) * 0.4);
    const floorImages = Math.max(1, (refImages ?? 0) * 0.4);
    g.render_match_rate = rate(groups.get(key).records, (rec) => {
      const f = flatten(rec);
      if (!f.ok || !f.screenshot_nonblank) return false;
      if (f.main_status && f.main_status >= 400) return false;
      if ((f.dom_elements ?? 0) < floorDom) return false;
      if ((f.text_chars ?? 0) < floorText) return false;
      if (refImages != null && refImages > 1 && (f.images ?? 0) < floorImages) return false;
      // Same viewport shape must also look like Chrome, not a plain page. Full-page
      // engines (different height) are judged by DOM/text/images instead.
      if (refHash && f.screenshot_dhash && f.screenshot_width === refW && f.screenshot_height === refH) {
        if (hamming(refHash, f.screenshot_dhash) > 28) return false;
      }
      return true;
    });
    g.render_match_reference = { dom: refDom, text: refText, images: refImages, hash: refHash, width: refW, height: refH };
  }
}
function rate(arr, pred) { return arr.length ? +(arr.filter(pred).length / arr.length).toFixed(2) : null; }
function mode(arr) { const m = new Map(); for (const x of arr) m.set(x, (m.get(x) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null; }
function topErrors(recs) {
  const m = new Map();
  for (const r of recs) { const e = r.error || r.goto_error || r.screenshot?.screenshot_error; if (e) m.set(e, (m.get(e) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([error, count]) => ({ error, count }));
}
function flatten(rec) {
  return {
    run: rec.run, browser: rec.browser, scenario: rec.scenario, iteration: rec.iteration,
    ok: rec.ok ? 1 : 0, started_at: rec.started_at, browser_version: rec.browser_version ?? null,
    startup_ms: num(rec.startup_ms), navigation_ms: num(rec.events?.goto_ms),
    eval_ms: num(rec.events?.eval_ms), screenshot_ms: num(rec.screenshot?.screenshot_ms),
    shutdown_ms: num(rec.shutdown_ms), total_ms: num(rec.total_ms),
    cpu_ms: num(rec.cpu?.cpu_total_ms), cpu_pct: num(rec.cpu_pct_of_total),
    peak_rss_mb: rec.mem?.peak_rss_kb ? +(rec.mem.peak_rss_kb / 1024).toFixed(1) : null,
    idle_rss_mb: rec.idle_rss_kb ? +(rec.idle_rss_kb / 1024).toFixed(1) : null,
    peak_procs: num(rec.mem?.peak_procs), request_count: num(rec.network?.request_count),
    response_bytes: requestBytes(rec),
    main_status: rec.network?.main_status ?? rec.network?.document_probe_status ?? rec.navigation_status ?? null,
    dom_elements: num(rec.page?.dom?.elements) ?? num(rec.page?.elements),
    images: num(rec.page?.dom?.images) ?? num(rec.page?.images),
    text_chars: num(rec.page?.dom?.text_chars) ?? num(rec.page?.text_chars),
    title: rec.page?.title || null, lcp_ms: num(rec.page?.paints?.lcp_ms),
    fcp_ms: num(rec.page?.paints?.fcp_ms), perf_nav_ms: num(rec.page?.nav?.duration_ms), resource_count: num(rec.page?.resources?.length),
    screenshot_bytes: num(rec.screenshot?.screenshot_bytes),
    screenshot_width: num(rec.screenshot?.screenshot_width), screenshot_height: num(rec.screenshot?.screenshot_height),
    screenshot_nonblank: rec.screenshot?.screenshot_nonblank == null ? null : (rec.screenshot.screenshot_nonblank ? 1 : 0),
    screenshot_dhash: rec.screenshot?.screenshot_dhash || null,
    page_errors: (rec.console_errors || rec.page?.errors || []).length,
    error: rec.error || rec.goto_error || rec.screenshot?.screenshot_error || null,
  };
}

function requestBytes(rec) {
  let sum = 0;
  for (const r of rec.network?.requests || []) sum += r.encoded_body_size || r.content_length || 0;
  if (!sum) for (const r of rec.page?.resources || []) sum += r.transfer_bytes || 0;
  return sum;
}

if (baseline) {
  summary.comparison = {};
  for (const [key, g] of Object.entries(summary.groups)) {
    const b = baseline.groups?.[key];
    if (!b) continue;
    const deltas = {};
    for (const [m] of METRICS) {
      const before = b.metrics?.[m]?.p50, after = g.metrics?.[m]?.p50;
      if (before != null && after != null && before !== 0) deltas[m] = { before, after, pct: +(((after - before) / before) * 100).toFixed(1) };
    }
    summary.comparison[key] = { success_before: b.success_rate, success_after: g.success_rate, deltas };
  }
}

writeFileSync(join(OUT, "summary.json"), JSON.stringify(summary, null, 2));
const cols = Object.keys(rows[0]);
writeFileSync(join(OUT, "summary.csv"), [cols.join(","), ...rows.map((r) => cols.map((c) => {
  const v = r[c]; if (v == null) return "";
  const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(","))].join("\n"));

const fmt = (v, d = 0) => (v == null ? "—" : Number(v).toFixed(d));
const fmtB = (v) => (v == null ? "—" : v > 1048576 ? `${(v / 1048576).toFixed(2)} MB` : v > 1024 ? `${(v / 1024).toFixed(1)} KB` : `${v} B`);
const mv = (g, m, k = "p50") => g.metrics[m]?.[k] ?? null;
const table = (h, a, d) => [`| ${h.join(" | ")} |`, `| ${a.map((x) => (x === "l" ? ":--" : "--:")).join(" | ")} |`, ...d.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const ORDER = ["chrome", "firefox", "webkit", "moli", "obscura", "oxi", "browserr", "kitesurf"];

let md = `# Agent browser benchmark\n\nGenerated ${summary.generated_at}. Plan: ${(env.plan || []).map((r) => `${r.name} (${r.url}) ×${r.iterations}`).join(", ")}.\n\n`;
md += `## Environment\n\n`;
md += table(["Item", "Value"], ["l", "l"], [
  ["Host", `${env.chip} · ${env.cores} cores · ${env.total_mem_gb} GB · ${env.model}`],
  ["OS", `macOS ${env.macos} (${env.os})`], ["Node / Playwright", `${env.node} / ${env.playwright}`],
  ["Power", env.power || "—"], ["Low power mode", env.low_power_mode ?? "—"],
  ["Sampling", "100 ms process-tree `ps` (peak RSS + cumulative CPU)"],
  ["Latency probe", `before p50 ${env.latency_probe?.before?.p50_ms ?? "—"} ms · after p50 ${env.latency_probe?.after?.p50_ms ?? "—"} ms`],
  ["Command", `\`${env.command || ""}\``],
]);
md += `\n### Browsers\n\n`;
md += table(["Browser", "Version", "Install"], ["l", "l", "r"], Object.keys(env.versions || {}).map((b) => [b, env.versions[b] || "—", env.install_size_kb?.[b] ? `${(env.install_size_kb[b] / 1024).toFixed(0)} MB` : "—"]));

// Final side-by-side comparison on the primary run.
const primaryRun = (env.plan || []).find((p) => summary.runs[p.name])?.name || Object.keys(summary.runs)[0];
const gg = (browser, scenario) => summary.groups[`${primaryRun}__${browser}__${scenario}`];
const cmpBrowsers = [...new Set(Object.values(summary.groups).filter((g) => g.run === primaryRun).map((g) => g.browser))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
const cell = (g, m, suffix = " ms") => (g ? `${fmt(mv(g, m))}${suffix}` : "—");
// Overall ranking: equal-weight mean rank across cold and warm base metrics.
const renderedGroup = (b, sc) => { const x = gg(b, sc); return x && (x.render_match_rate ?? 0) >= 0.8 ? x : null; };
const rankFor = (browsers, specs) => {
  const ranks = Object.fromEntries(browsers.map((b) => [b, []]));
  for (const [sc, metric] of specs) {
    const vals = browsers.map((b) => [b, renderedGroup(b, sc)]).filter(([, g]) => g && mv(g, metric) != null)
      .map(([b, g]) => [b, mv(g, metric)]).sort((a, b) => a[1] - b[1]);
    vals.forEach(([b], i) => ranks[b].push(i + 1));
  }
  return Object.entries(ranks).filter(([, r]) => r.length).map(([b, r]) => ({ browser: b, score: r.reduce((a, x) => a + x, 0) / r.length, metrics: r.length })).sort((a, b) => a.score - b.score);
};
const coldSpecs = [["cold", "total_ms"], ["cold", "cpu_ms"], ["cold", "peak_rss_mb"], ["cold", "startup_ms"]];
const warmSpecs = [["warm", "navigation_ms"], ["warm", "cpu_ms"], ["warm", "peak_rss_mb"]];
const coldBrowsers = cmpBrowsers.filter((b) => renderedGroup(b, "cold"));
const allBrowsers = cmpBrowsers;
const coldRank = rankFor(coldBrowsers, coldSpecs);
const warmRank = rankFor(allBrowsers, warmSpecs);
const overallRank = rankFor(coldBrowsers, [...coldSpecs, ...warmSpecs]);
const coldScore = Object.fromEntries(coldRank.map((x) => [x.browser, x.score]));
const warmScore = Object.fromEntries(warmRank.map((x) => [x.browser, x.score]));

md += `\n## Overall ranking — ${primaryRun}\n\n`;
md += `Equal-weight mean rank across cold total/CPU/peak RSS/startup and warm navigation/CPU/peak RSS. Lower is better; only groups that rendered are ranked.\n\n`;
md += table(["#", "Browser", "Overall", "Cold", "Warm"], ["r", "l", "r", "r", "r"],
  overallRank.map((x, i) => [i + 1, `**${x.browser}**`, x.score.toFixed(2), coldScore[x.browser]?.toFixed(2) ?? "—", warmScore[x.browser]?.toFixed(2) ?? "—"]));
md += `\n**Winner: ${overallRank[0]?.browser ?? "—"}** (average rank ${overallRank[0]?.score.toFixed(2) ?? "—"} of ${overallRank.length}). ${warmRank.find((x) => x.browser === "kitesurf") ? `Kitesurf is warm-only (no cold start) and ranks ${warmRank.findIndex((x) => x.browser === "kitesurf") + 1} on warm metrics.` : ""}\n`;
md += `\n## Final comparison — ${primaryRun} (medians)\n\n`;
md += table(["Browser", "OK", "Cold start", "Cold nav", "Cold total", "Cold CPU", "Cold RSS", "Warm nav", "Warm CPU", "Warm RSS", "Rendered"],
  ["l", ...Array(10).fill("r")],
  cmpBrowsers.map((b) => {
    const c = gg(b, "cold"), w = gg(b, "warm");
    const g = c || w;
    return [b, `${g?.ok ?? 0}/${g?.iterations ?? 0}`, cell(c, "startup_ms"), cell(c, "navigation_ms"), cell(c, "total_ms"),
      cell(c, "cpu_ms"), c ? `${fmt(mv(c, "peak_rss_mb"))} MB` : "—", cell(w, "navigation_ms"),
      cell(w, "cpu_ms"), w ? `${fmt(mv(w, "peak_rss_mb"))} MB` : "—", `${Math.round((g?.render_match_rate ?? 0) * 100)}%`];
  }));
md += `\n### Base-stat charts\n\n`;
const bar = (label, unit, rows) => {
  const max = Math.max(...rows.map((r) => r.value));
  if (!max) return "";
  const width = 44;
  const pad = Math.max(...rows.map((r) => r.label.length));
  return `**${label}**\n\n\`\`\`\n${rows.map((r) => `${r.label.padEnd(pad)}  ${"#".repeat(Math.max(1, Math.round((r.value / max) * width))).padEnd(width)}  ${fmt(r.value)} ${unit}`).join("\n")}\n\`\`\`\n\n`;
};
const renderOk = (g) => g && (g.render_match_rate ?? 0) >= 0.8;
const excluded = cmpBrowsers.filter((b) => { const c = gg(b, "cold"), w = gg(b, "warm"); return !renderOk(c) && !renderOk(w); });
const rowsFor = (scenario, metric) => cmpBrowsers.map((b) => { const g = gg(b, scenario); return { label: b, value: renderOk(g) ? mv(g, metric) : null }; }).filter((r) => r.value != null);
md += `Charts include only runs that rendered; each point is a median.${excluded.length ? ` Excluded (did not render the page): **${excluded.join(", ")}**.` : ""}\n\n`;
md += bar(`Cold navigation p50 (lower is better)`, "ms", rowsFor("cold", "navigation_ms"));
md += bar(`Cold total visit p50 (lower is better)`, "ms", rowsFor("cold", "total_ms"));
md += bar(`Cold CPU time p50 (lower is better)`, "ms", rowsFor("cold", "cpu_ms"));
md += bar(`Cold peak RSS p50 (lower is better)`, "MB", rowsFor("cold", "peak_rss_mb"));
md += bar(`Warm navigation p50 (lower is better)`, "ms", rowsFor("warm", "navigation_ms"));
md += bar(`Warm CPU time p50 (lower is better)`, "ms", rowsFor("warm", "cpu_ms"));
md += bar(`Warm peak RSS p50 (lower is better)`, "MB", rowsFor("warm", "peak_rss_mb"));

for (const [runName, run] of Object.entries(summary.runs)) {
  const rs = run.groups.map((x) => summary.groups[x.key]).sort((a, b) => ORDER.indexOf(a.browser) - ORDER.indexOf(b.browser) || a.scenario.localeCompare(b.scenario));
  md += `\n## ${runName} — ${run.url}\n\n`;
  for (const scenario of [...new Set(rs.map((g) => g.scenario))]) {
    const gs = rs.filter((g) => g.scenario === scenario);
    md += `### ${scenario === "cold" ? "Cold (fresh process per visit)" : "Warm (one process, new page per visit)"}\n\n`;
    const head = scenario === "cold"
      ? ["Browser", "OK", "Startup p50", "Nav p50", "Nav p95", "Total p50", "CPU p50", "Peak RSS p50", "Screenshot p50", "Requests", "Transfer", "Render OK"]
      : ["Browser", "OK", "Nav p50", "Nav p95", "Total p50", "CPU p50", "Peak RSS p50", "Screenshot p50", "Requests", "Transfer", "Render OK"];
    md += table(head, ["l", ...head.slice(1).map(() => "r")], gs.map((g) => {
      const base = [g.browser, `${g.ok}/${g.iterations}`];
      if (scenario === "cold") base.push(`${fmt(mv(g, "startup_ms"))} ms`);
      base.push(`${fmt(mv(g, "navigation_ms"))} ms`, `${fmt(mv(g, "navigation_ms", "p95"))} ms`, `${fmt(mv(g, "total_ms"))} ms`,
        `${fmt(mv(g, "cpu_ms"))} ms`, `${fmt(mv(g, "peak_rss_mb"))} MB`, `${fmt(mv(g, "screenshot_ms"))} ms`,
        fmt(mv(g, "request_count")), fmtB(mv(g, "response_bytes")), `${Math.round((g.render_complete_rate ?? 0) * 100)}%`);
      return base;
    }));
    md += `\n`;
  }
}

md += `\n## Capability matrix\n\n`;
md += table(["Browser", "Screenshot", "Per-visit network", "Performance API", "Playwright API", "Protocol"], ["l", "l", "l", "l", "l", "l"],
  [...new Set(Object.values(summary.groups).map((g) => g.browser))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map((b) => {
    const gs = Object.values(summary.groups).filter((g) => g.browser === b);
    const net = gs.some((g) => (g.metrics.request_count?.p50 ?? 0) > 0);
    const perf = gs.some((g) => g.perf_available);
    const pw = { chrome: "yes (channel chrome)", firefox: "yes (Playwright Firefox)", webkit: "yes (Playwright WebKit)", moli: "yes (CDP)", obscura: "yes (CDP)", kitesurf: "yes (CDP WebSocket)", oxi: "no (incomplete CDP; CLI session)", browserr: "no (native Python SDK)" }[b];
    return [b, gs.some((g) => (g.screenshot_nonblank_rate ?? 0) > 0) ? "yes" : "no",
      net ? "yes" : b === "browserr" ? "fetch/XHR only" : b === "oxi" ? "HAR via `fetch` only" : "no",
      perf ? "yes" : "no", pw, BROWSERS[b]?.protocol || "—"];
  }));

md += `\n## Detailed distributions\n\n`;
for (const g of [...Object.values(summary.groups)].sort((a, b) => a.run.localeCompare(b.run) || ORDER.indexOf(a.browser) - ORDER.indexOf(b.browser) || a.scenario.localeCompare(b.scenario))) {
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
  md += `\n## Change vs baseline\n\nPositive = slower/larger than the baseline.\n\n`;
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
md += `- One visit = start (or reuse) browser → new page → \`goto\` with \`waitUntil: "load"\` → 200 ms settle → DOM/Performance probe → PNG screenshot → close.\n`;
md += `- **Cold** starts a fresh process per visit and includes startup. **Warm** reuses one process and opens a new page per visit.\n`;
md += `- CPU = cumulative user+system of the whole process tree, sampled every 100 ms; peak RSS = maximum sum of RSS over that tree. Very short-lived helpers can be missed, so CPU is a lower bound.\n`;
md += `- Network = Playwright request/response events; bytes prefer Resource Timing/content-length. Browserr exposes fetch/XHR only; OxiBrowser's session protocol exposes no per-visit network log.\n`;
md += `- Render checks decode the PNG (luminance σ, colour buckets, dimensions, 64-bit dHash). Render OK = non-blank screenshot plus DOM elements and text.\n`;
md += `- Each visit uses a unique \`?bench=…\` query. Warm runs share the context cache (realistic agent reuse); cold runs start with an empty cache.\n`;
md += `- Real public pages over the public internet: absolute timings vary with network and Cloudflare colo; ratios matter more. \`cf-ray\` is in each raw record.\n`;
md += `- Kitesurf runs on a local long-lived \`pnpm run dev\` Workers server, so cold startup is not measurable and it is warm-only.\n`;
md += `\n## Files\n\n- \`raw/<run>__<browser>__<scenario>.jsonl\` — one full record per visit.\n- \`summary.json\` / \`summary.csv\` — aggregates and flat per-visit table.\n- \`screenshots/\` — sample visits (1, middle, last).\n- \`environment.json\` — host, versions, install sizes, latency, Oxi HAR probe.\n- \`logs/\` — browser server stderr.\n`;

// Keep the README's management block in sync between these markers.
const startMarker = `\n## Overall ranking — `;
const startAt = md.indexOf(startMarker);
const endAt = md.indexOf("\n## ", startAt + 1);
if (startAt >= 0 && endAt > startAt) {
  const management = md.slice(startAt, endAt);
  const best = (scenario, metric, unit) => {
    const list = cmpBrowsers.map((b) => ({ b, g: gg(b, scenario) })).filter(({ g }) => renderOk(g) && mv(g, metric) != null);
    if (!list.length) return null;
    list.sort((a, b) => mv(a.g, metric) - mv(b.g, metric));
    return `${list[0].b} (${fmt(mv(list[0].g, metric))} ${unit})`;
  };
  const bullets = [
    best("cold", "navigation_ms", "ms") && `- Fastest cold navigation: **${best("cold", "navigation_ms", "ms")}**`,
    best("cold", "total_ms", "ms") && `- Fastest cold full visit (startup + load + screenshot): **${best("cold", "total_ms", "ms")}**`,
    best("cold", "cpu_ms", "ms") && `- Lowest cold CPU: **${best("cold", "cpu_ms", "ms")}**`,
    best("cold", "peak_rss_mb", "MB") && `- Lowest cold peak memory: **${best("cold", "peak_rss_mb", "MB")}**`,
    best("warm", "navigation_ms", "ms") && `- Fastest warm navigation: **${best("warm", "navigation_ms", "ms")}**`,
    best("warm", "peak_rss_mb", "MB") && `- Lowest warm memory: **${best("warm", "peak_rss_mb", "MB")}**`,
    overallRank[0] && `- **Overall winner: ${overallRank[0].browser}** (equal-weight mean rank ${overallRank[0].score.toFixed(2)} of ${overallRank.length})`,
  ].filter(Boolean).join("\n");
  const readmePath = join(ROOT, "README.md");
  if (existsSync(readmePath)) {
    const readme = readFileSync(readmePath, "utf8");
    const marker = "<!-- BENCH:START -->";
    if (readme.includes(marker)) {
      const before = readme.slice(0, readme.indexOf(marker) + marker.length);
      const after = readme.slice(readme.indexOf("<!-- BENCH:END -->"));
      const block = `\n\n## Benchmark summary\n\n${bullets}\n\n${management.trim()}\n\n`;
      writeFileSync(readmePath, `${before}${block}${after}`);
    }
  }
}

writeFileSync(join(OUT, "REPORT.md"), md);
console.log(`Wrote ${join(OUT, "REPORT.md")} (${groups.size} groups, ${rows.length} visits)`);
