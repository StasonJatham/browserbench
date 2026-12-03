import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { describe, hamming } from "./report-helpers.mjs";

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export const METRICS = [
  ["startup_ms", "Startup", "ms"], ["navigation_ms", "Navigation (load)", "ms"],
  ["screenshot_ms", "Screenshot", "ms"], ["total_ms", "Total per visit", "ms"],
  ["cpu_ms", "CPU time", "ms"], ["cpu_pct", "CPU / wall", "%"],
  ["peak_rss_mb", "Peak RSS", "MiB"], ["idle_rss_mb", "Idle RSS", "MiB"],
  ["request_count", "Requests", ""], ["response_bytes", "Observed Content-Length", "B"],
  ["dom_elements", "DOM elements", ""], ["text_chars", "Text chars", ""],
  ["lcp_ms", "LCP", "ms"], ["screenshot_bytes", "PNG size", "B"],
];

export function readVisits(raw, { allowEmpty = false } = {}) {
  const groups = new Map();
  const rows = [];
  for (const file of readdirSync(raw).filter((name) => name.endsWith(".jsonl"))) {
    const parts = file.slice(0, -6).split("__");
    const [run, browser, scenario] = parts.length === 3 ? parts : ["default", ...parts];
    if (!run || !browser || !["cold", "warm"].includes(scenario)) throw new Error(`Invalid result filename: ${file}`);
    const key = `${run}__${browser}__${scenario}`;
    const group = { run, browser, scenario, records: [] };
    const lines = readFileSync(join(raw, file), "utf8").split("\n");
    for (const [index, line] of lines.entries()) {
      if (!line.trim()) continue;
      let rec;
      try {
        rec = JSON.parse(line);
        if (!rec || typeof rec !== "object" || Array.isArray(rec)) throw new Error("expected a visit object");
        if ([...(parts.length === 3 ? [["run", run]] : []), ["browser", browser], ["scenario", scenario]].some(([field, expected]) => rec[field] != null && rec[field] !== expected)) {
          throw new Error("visit metadata disagrees with filename");
        }
      } catch (error) {
        throw new Error(`${file}:${index + 1} ${error.message}`, { cause: error });
      }
      const flat = flatten({ ...rec, run, browser, scenario });
      group.records.push(flat);
      rows.push(flat);
    }
    if (group.records.length) groups.set(key, group);
  }
  if (!groups.size && !allowEmpty) throw new Error(`No visits found in ${raw}`);
  return { groups, rows };
}

export function summarizeVisits(groups, env, baseline = null, { groups: visualReview = {}, references: referenceReview = {} } = {}) {
  const summary = { generated_at: new Date().toISOString(), environment: env, runs: Object.create(null), groups: Object.create(null) };
  const planned = new Map((env.schedule?.groups ?? []).map((group) => [
    `${group.run}__${group.browser}__${group.scenario}`, group.expected,
  ]));
  const fixture = env.workload?.type === "fixture";
  const verified = env.measurement?.visual_verification === "ready-and-image-hash-v1";
  const runs = new Map((env.plan ?? []).map((run) => [run.name, run]));
  for (const [key, g] of groups) {
    const flat = g.records;
    const ok = flat.filter((r) => r.ok);
    const metrics = Object.fromEntries(METRICS.map(([m]) => [m, describe(flat.map((r) => r[m]))]));
    const completed = ok.filter((r) => r.screenshot_bytes > 0 && r.total_ms != null);
    const completedMetrics = Object.fromEntries(METRICS.map(([m]) => [m, describe(completed.map((r) => r[m]))]));
    const dhashes = flat.map((r) => r.screenshot_dhash).filter(Boolean);
    const modal = mode(dhashes);
    const entry = {
      run: g.run, browser: g.browser, scenario: g.scenario,
      required_match_rate: fixture ? 1 : verified ? 0.95 : 0.8,
      ...(visualReview[key] ? { visual_review: visualReview[key] } : {}),
      ...(referenceReview[g.run] ? { reference_review: referenceReview[g.run] } : {}),
      iterations: g.records.length, planned_iterations: planned.get(key) ?? runs.get(g.run)?.iterations ?? g.records.length, ok: ok.length, success_rate: rate(g.records, (r) => r.ok),
      started_at: g.records[0]?.started_at, finished_at: g.records.at(-1)?.finished_at,
      browser_version: flat.find((r) => r.browser_version)?.browser_version ?? null,
      metrics, completed: completed.length, completed_metrics: completedMetrics,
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
    summary.runs[g.run] ??= { url: runs.get(g.run)?.url ?? g.records[0]?.target_url ?? null, groups: [] };
    summary.runs[g.run].groups.push({ browser: g.browser, scenario: g.scenario, key });
  }

  for (const group of env.schedule?.groups ?? []) {
    const { run } = group;
    summary.runs[run] ??= { url: runs.get(run)?.url ?? null, groups: [] };
  }

  // Keep the live reference within the same target and scenario.
  const references = new Map();
  for (const [key, g] of Object.entries(summary.groups)) {
    if (fixture) {
      const matched = groups.get(key).records.filter((r) => usableCapture(r) && r.validation_ok === true && r.validation_kind === env.workload.version);
      setMatchMetrics(g, matched);
      continue;
    }
    if (verified) {
      setMatchMetrics(g, groups.get(key).records.filter((r) => r.validation_kind === "live-reference-v1" && r.validation_ok === true));
      continue;
    }
    const referenceKey = `${g.run}__chrome__${g.scenario}`;
    if (!references.has(referenceKey)) {
      const chrome = summary.groups[referenceKey];
      const records = chrome && chrome.iterations === chrome.planned_iterations ? groups.get(referenceKey).records : [];
      references.set(referenceKey, buildReference(records.filter(usableLive)));
    }
    const { stats, hashes } = references.get(referenceKey);
    g.render_match_reference = stats;
    const matched = stats.dom == null || stats.text == null ? null : groups.get(key).records.filter((r) => {
      if (!usableLive(r)) return false;
      if (r.dom_elements < Math.max(1, stats.dom * 0.4) || r.text_chars < Math.max(1, stats.text * 0.4)) return false;
      if (stats.images > 1 && (r.images ?? 0) < stats.images * 0.4) return false;
      const hash = hashes.get(`${r.screenshot_width}x${r.screenshot_height}`);
      const distance = hamming(hash, r.screenshot_dhash);
      return distance == null || distance <= 28;
    });
    setMatchMetrics(g, matched);
    g.visual_distance_to_chrome = hamming(hashes.get(g.modal_screenshot_dimensions), g.modal_screenshot_dhash);
  }

  if (baseline) addBaseline(summary, baseline);
  return summary;
}
function buildReference(records) {
  const stats = {
    dom: describe(records.map((r) => r.dom_elements))?.p50 ?? null,
    text: describe(records.map((r) => r.text_chars))?.p50 ?? null,
    images: describe(records.map((r) => r.images))?.p50 ?? null,
  };
  const frames = new Map();
  for (const r of records) {
    if (!r.screenshot_dhash || !r.screenshot_width || !r.screenshot_height) continue;
    const shape = `${r.screenshot_width}x${r.screenshot_height}`;
    const hashes = frames.get(shape) ?? [];
    hashes.push(r.screenshot_dhash);
    frames.set(shape, hashes);
  }
  const hashes = new Map([...frames].map(([shape, values]) => [shape, mode(values)]));
  return { stats, hashes };
}

function setMatchMetrics(group, matched) {
  group.render_matches = matched?.length ?? null;
  group.render_match_rate = matched === null ? null : matched.length / group.iterations;
  group.matched_metrics = matched === null ? null : Object.fromEntries(METRICS.map(([m]) => [m, describe(matched.map((r) => r[m]))]));
}

function usableCapture(r) {
  return r.ok && r.screenshot_nonblank && !(r.main_status >= 400);
}

function usableLive(r) {
  return usableCapture(r) && r.dom_elements > 0 && r.text_chars > 0;
}

function rate(arr, pred) { return arr.length ? +(arr.filter(pred).length / arr.length).toFixed(2) : null; }
function mode(arr) { const m = new Map(); for (const x of arr) m.set(x, (m.get(x) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null; }
function topErrors(recs) {
  const m = new Map();
  for (const r of recs) { const e = r.error; if (e) m.set(e, (m.get(e) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([error, count]) => ({ error, count }));
}
function flatten(rec) {
  return {
    run: rec.run, target_url: rec.target_url, browser: rec.browser, scenario: rec.scenario, iteration: rec.iteration, round: rec.round,
    ok: rec.ok ? 1 : 0, started_at: rec.started_at, finished_at: rec.finished_at, browser_version: rec.browser_version ?? null,
    startup_ms: num(rec.startup_ms), navigation_ms: num(rec.events?.goto_ms),
    readiness_ms: num(rec.events?.readiness_ms), eval_ms: num(rec.events?.eval_ms), screenshot_ms: num(rec.screenshot?.screenshot_ms),
    shutdown_ms: num(rec.shutdown_ms), total_ms: num(rec.total_ms),
    cpu_ms: num(rec.cpu?.cpu_total_ms), cpu_pct: num(rec.cpu_pct_of_total),
    peak_rss_mb: rec.mem?.peak_rss_kb ? +(rec.mem.peak_rss_kb / 1024).toFixed(1) : null,
    idle_rss_mb: rec.idle_rss_kb ? +(rec.idle_rss_kb / 1024).toFixed(1) : null,
    peak_procs: num(rec.mem?.peak_procs), request_count: num(rec.network?.request_count),
    response_bytes: requestBytes(rec),
    main_status: rec.navigation_status ?? rec.network?.document_probe_status ?? rec.network?.main_status ?? null,
    dom_elements: num(rec.page?.dom?.elements) ?? num(rec.page?.elements),
    images: num(rec.page?.dom?.images) ?? num(rec.page?.images),
    text_chars: num(rec.page?.dom?.text_chars) ?? num(rec.page?.text_chars),
    validation_kind: rec.validation?.kind ?? null, validation_ok: rec.validation?.ok ?? null,
    title: rec.page?.title || null, lcp_ms: num(rec.page?.paints?.lcp_ms),
    fcp_ms: num(rec.page?.paints?.fcp_ms), perf_nav_ms: num(rec.page?.nav?.duration_ms), resource_count: num(rec.page?.resources?.length),
    screenshot_bytes: num(rec.screenshot?.screenshot_bytes),
    screenshot_width: num(rec.screenshot?.screenshot_width), screenshot_height: num(rec.screenshot?.screenshot_height),
    screenshot_nonblank: rec.screenshot?.screenshot_nonblank == null ? null : (rec.screenshot.screenshot_nonblank ? 1 : 0),
    screenshot_dhash: rec.screenshot?.screenshot_dhash || null,
    page_errors: (rec.console_errors || rec.page?.errors || []).length,
    error: rec.error || rec.goto_error || rec.readiness_error || rec.screenshot?.screenshot_error || null,
  };
}

function requestBytes(rec) {
  const lengths = (rec.network?.requests ?? []).map((r) => num(r.encoded_body_size) ?? num(r.content_length)).filter((v) => v != null);
  return lengths.length ? lengths.reduce((a, b) => a + b, 0) : null;
}

export const eligible = (group) => group != null && group.visual_review?.status !== "failed" && group.reference_review?.status !== "failed" && group.render_match_rate >= (group.required_match_rate ?? 0.8) && group.iterations === (group.planned_iterations ?? group.iterations);

function addBaseline(summary, baseline) {
  summary.comparison = {};
  const current = summary.environment;
  const previous = baseline.environment ?? {};
  const workload = current.workload;
  const priorWorkload = previous.workload;
  const commonWorkload = (workload?.type ?? "live") === (priorWorkload?.type ?? "live");
  if (!commonWorkload || workload?.version !== priorWorkload?.version || workload?.sha256 !== priorWorkload?.sha256) {
    summary.comparison_incompatibility = "Workload kind, version, or fixture checksum differs.";
    return;
  }
  if (!isDeepStrictEqual(current.measurement, previous.measurement)) {
    summary.comparison_incompatibility = "Measurement settings or warm-up policy differ.";
    return;
  }
  if (!isDeepStrictEqual(current.schedule, previous.schedule)) {
    summary.comparison_incompatibility = "Scheduling policy, seed, or visit blocks differ.";
    return;
  }
  for (const [key, group] of Object.entries(summary.groups)) {
    const prior = baseline.groups?.[key];
    if (!eligible(group) || !eligible(prior)) continue;
    if (workload?.type !== "fixture" && summary.runs[group.run]?.url !== baseline.runs?.[group.run]?.url) continue;
    const deltas = {};
    for (const [metric] of METRICS) {
      const before = prior.matched_metrics?.[metric]?.p50;
      const after = group.matched_metrics?.[metric]?.p50;
      if (before != null && after != null && before !== 0) deltas[metric] = { before, after, pct: +(((after - before) / before) * 100).toFixed(1) };
    }
    summary.comparison[key] = { success_before: prior.success_rate, success_after: group.success_rate, deltas };
  }
}

export function visitsCSV(rows) {
  const cols = Object.keys(rows[0] ?? flatten({}));
  const escape = (value) => {
    if (value == null) return "";
    const text = String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => escape(r[c])).join(","))].join("\n") + "\n";
}
