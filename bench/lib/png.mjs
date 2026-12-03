import crypto from "node:crypto";
import { PNG } from "pngjs";

export function summarizeImage(buf) {
  // Bound the decoded RGBA allocation even when an adapter captures a full page.
  if (buf.length < 24 || buf.readUInt32BE(16) * buf.readUInt32BE(20) > 64_000_000) {
    throw new Error("PNG screenshot exceeds the decoding limit or has a truncated header");
  }
  const img = PNG.sync.read(buf);
  const st = imageStats(img);
  return {
    screenshot_bytes: buf.length,
    screenshot_sha256: crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16),
    screenshot_width: st.width, screenshot_height: st.height,
    screenshot_mean_rgb: st.mean_rgb, screenshot_luma_stddev: st.luma_stddev,
    screenshot_color_buckets: st.distinct_color_buckets,
    screenshot_nonblank: st.nonblank, screenshot_dhash: dhash(img),
  };
}

function luma(img, x, y) {
  const i = (y * img.width + x) * 4;
  const d = img.data;
  return (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
}

function imageStats(img) {
  const d = img.data;
  const total = img.width * img.height;
  let sr = 0, sg = 0, sb = 0, s = 0, s2 = 0;
  const colors = new Set();
  const step = Math.max(1, Math.floor(total / 20000));
  for (let p = 0; p < total; p += step) {
    const i = p * 4;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    sr += r; sg += g; sb += b;
    const l = (r * 299 + g * 587 + b * 114) / 1000;
    s += l; s2 += l * l;
    if (colors.size < 5000) colors.add((r >> 3) << 10 | (g >> 3) << 5 | (b >> 3));
  }
  const n = Math.ceil(total / step);
  const mean = s / n;
  const stddev = Math.sqrt(Math.max(0, s2 / n - mean * mean));
  return {
    width: img.width, height: img.height,
    mean_rgb: [Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)],
    luma_mean: +mean.toFixed(2),
    luma_stddev: +stddev.toFixed(2),
    distinct_color_buckets: colors.size,
    nonblank: stddev > 2 && colors.size > 4,
  };
}

function dhash(img, w = 9, h = 8) {
  let bits = "";
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w - 1; x++) {
      const x0 = Math.floor(x * img.width / w), x1 = Math.floor((x + 1) * img.width / w);
      const yy = Math.floor((y + 0.5) * img.height / h);
      let s0 = 0, s1 = 0;
      for (let xx = x0; xx < Math.max(x0 + 1, x1); xx++) {
        s0 += luma(img, Math.min(xx, img.width - 1), yy);
        s1 += luma(img, Math.min(xx + 1, img.width - 1), yy);
      }
      bits += s0 >= s1 ? "1" : "0";
    }
  }
  return bits.match(/.{4}/g).map((b) => parseInt(b, 2).toString(16)).join("");
}

