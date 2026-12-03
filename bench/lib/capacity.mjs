import { eligible } from "./report-data.mjs";

export function capacityBudget(environment) {
  return {
    memoryMiB: Math.max(0, (environment.total_mem_gb - 4) * 1024),
    cores: environment.cores * 0.8,
  };
}

// A session repeats visits at its measured serial pace.
export function estimateCapacity(group, budget) {
  if (!eligible(group) || group.scenario !== "warm" || group.browser === "kitesurf" ||
      group.modal_screenshot_dimensions !== "1280x800" || !(budget.memoryMiB > 0 && budget.cores > 0)) return null;
  const { peak_rss_mb: rss, cpu_ms: cpu, total_ms: total } = group.matched_metrics;
  if (!(rss?.p95 > 0 && cpu?.mean > 0 && total?.mean > 0)) return null;
  if ([rss, cpu, total].some(({ n }) => n !== group.render_matches)) return null;
  const memory = Math.floor(budget.memoryMiB / rss.p95);
  const processing = Math.floor(budget.cores * total.mean / cpu.mean);
  const sessions = Math.min(memory, processing);
  return { sessions, memory, processing, rssMiB: rss.p95, cpuMs: cpu.mean, visitsPerSecond: sessions * 1000 / total.mean };
}
