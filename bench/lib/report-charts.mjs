const number = (value) => value.toLocaleString("en-US", { maximumFractionDigits: 2, useGrouping: false });

/** Render a linear, zero-based bar chart in plain ASCII. Each input has label, value, and optional n. */
export function asciiChart(series, unit, { width = 28, reference = "chrome" } = {}) {
  const rows = series.filter(({ value }) => Number.isFinite(value) && value >= 0)
    .sort((a, b) => a.value - b.value || a.label.localeCompare(b.label));
  if (!rows.length) return "";

  const max = rows.at(-1).value;
  const labelWidth = Math.max(7, ...rows.map(({ label }) => label.length));
  const valueWidth = Math.max(5, ...rows.map(({ value }) => number(value).length));
  const sampleWidth = Math.max(1, ...rows.map(({ n }) => String(n ?? "-").length));
  const referenceValue = rows.find(({ label }) => label === reference)?.value;
  const showRatio = referenceValue > 0;
  const chart = [
    `${"Browser".padEnd(labelWidth)}  ${"0".padEnd(width - 1)} | ${number(max)} ${unit}`,
    `${" ".repeat(labelWidth)}  +${"-".repeat(width)}+  ${"p50".padStart(valueWidth)}  ${"n".padStart(sampleWidth)}${showRatio ? `  vs ${reference}` : ""}`,
  ];
  for (const { label, value, n } of rows) {
    const bars = value > 0 ? Math.max(1, Math.round(value / max * width)) : 0;
    const ratio = showRatio ? `  ${(value / referenceValue).toFixed(2)}x` : "";
    chart.push(`${label.padEnd(labelWidth)}  |${"#".repeat(bars).padEnd(width)}|  ${number(value).padStart(valueWidth)}  ${String(n ?? "-").padStart(sampleWidth)}${ratio}`);
  }
  return chart.join("\n");
}
