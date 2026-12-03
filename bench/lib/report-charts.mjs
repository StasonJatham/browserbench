const number = (value) => value.toLocaleString("en-US", { maximumFractionDigits: 2, useGrouping: false });

/** Render a zero-based comparison in plain ASCII. Each input has label, value, and optional n. */
export function asciiChart(series, unit, { reference = "chrome", valueLabel = `p50 ${unit}` } = {}) {
  const rows = series.filter(({ value }) => Number.isFinite(value) && value >= 0)
    .sort((a, b) => a.value - b.value || a.label.localeCompare(b.label));
  if (!rows.length) return "";

  const width = 24;
  const min = rows[0].value;
  const max = rows.at(-1).value;
  const labelWidth = Math.max(7, ...rows.map(({ label }) => label.length));
  const valueWidth = Math.max(valueLabel.length, ...rows.map(({ value }) => number(value).length));
  const sampleWidth = Math.max(1, ...rows.map(({ n }) => String(n ?? "-").length));
  const referenceValue = rows.find(({ label }) => label === reference)?.value;
  const showRatio = referenceValue > 0;
  const axis = "+------+-----+-----+-----+";
  const chart = [
    `  ${"Browser".padEnd(labelWidth)}  ${"0".padEnd(width - number(max).length + 1)}${number(max)}  ${valueLabel.padStart(valueWidth)}  ${"n".padStart(sampleWidth)}${showRatio ? `  vs ${reference}` : ""}`,
    `  ${" ".repeat(labelWidth)}  ${axis}`,
  ];
  for (const { label, value, n } of rows) {
    const bars = value > 0 ? Math.max(1, Math.round(value / max * width)) : 0;
    const ratio = showRatio ? `  ${(value / referenceValue).toFixed(2).padStart(4)}x` : "";
    const leader = value === min ? ">" : " ";
    chart.push(`${leader} ${label.padEnd(labelWidth)}  |${"#".repeat(bars).padEnd(width, ".")}| ${number(value).padStart(valueWidth)}  ${String(n ?? "-").padStart(sampleWidth)}${ratio}`);
  }
  return chart.join("\n");
}
