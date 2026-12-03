const measures = [
  ["wall", "total_ms", "p50"],
  ["cpu", "cpu_ms", "mean"],
  ["rss", "peak_rss_mb", "p95"],
];

const geometricMean = (values) => Math.exp(values.reduce((sum, value) => sum + Math.log(value), 0) / values.length);

export function efficiencyRanking(summary) {
  const groups = Object.values(summary.groups);
  const reference = groups.some((g) => g.browser === "chrome") ? "chrome" : "chromium";
  const planned = new Map((summary.environment.plan ?? []).map(({ name, scenarios }) => [name, scenarios]));
  const keys = new Map(groups.map((g) => [`${g.run}__${g.browser}__${g.scenario}`, g]));
  const browsers = [...new Set(groups.map((g) => g.browser))];
  const runs = Object.keys(summary.runs);
  const rank = (scenarios) => {
    const cells = runs.flatMap((run) => {
      const supported = planned.get(run) ?? groups.filter((g) => g.run === run).map((g) => g.scenario);
      return scenarios.filter((scenario) => supported.includes(scenario)).map((scenario) => [run, scenario]);
    });
    if (!cells.length || (scenarios.length === 2 && cells.length !== runs.length * 2)) return [];
    return browsers.flatMap((browser) => {
      const ratios = [];
      for (const [run, scenario] of cells) {
        const candidate = keys.get(`${run}__${browser}__${scenario}`);
        const baseline = keys.get(`${run}__${reference}__${scenario}`);
        const usable = (g) => g && g.iterations === g.planned_iterations && g.completed > 0 &&
          measures.every(([, metric, stat]) => g.completed_metrics?.[metric]?.n === g.completed && g.completed_metrics[metric][stat] > 0);
        if (!usable(candidate) || !usable(baseline)) return [];
        ratios.push(measures.map(([, metric, stat]) => candidate.completed_metrics[metric][stat] / baseline.completed_metrics[metric][stat]));
      }
      const components = Object.fromEntries(measures.map(([label], i) => [label, geometricMean(ratios.map((row) => row[i]))]));
      return [{ browser, cells: cells.length, ...components, score: geometricMean(Object.values(components)) }];
    }).sort((a, b) => a.score - b.score || a.browser.localeCompare(b.browser));
  };
  return { reference, overall: rank(["cold", "warm"]), cold: rank(["cold"]), warm: rank(["warm"]) };
}
