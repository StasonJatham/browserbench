export function quantile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos), rest = pos - base;
  return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
}

export function describe(values) {
  const v = values.filter((x) => typeof x === "number" && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const sum = v.reduce((a, b) => a + b, 0);
  const mean = sum / v.length;
  return {
    n: v.length, min: +v[0].toFixed(2), p50: +quantile(v, 0.5).toFixed(2),
    p90: +quantile(v, 0.9).toFixed(2), p95: +quantile(v, 0.95).toFixed(2), p99: +quantile(v, 0.99).toFixed(2),
    max: +v[v.length - 1].toFixed(2), mean: +mean.toFixed(2),
    stddev: +Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length).toFixed(2),
  };
}

export function hamming(a, b) {
  if (!a || !b || a.length !== b.length) return null;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) { d += x & 1; x >>= 1; }
  }
  return d;
}
