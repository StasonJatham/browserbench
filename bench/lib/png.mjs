import zlib from "node:zlib";

// Minimal decoder for non-interlaced 8-bit PNGs (grey, RGB, grey+alpha, RGBA).
// Enough to score screenshots without adding an image dependency.
import crypto from "node:crypto";

// One call for every adapter: decode a PNG buffer, score it, hash it.
export function summarizeImage(buf) {
  const img = decodePNG(buf);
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

export function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, width = 0, height = 0, depth = 0, colorType = 0, interlace = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      depth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  if (depth !== 8 || interlace !== 0) throw new Error(`unsupported PNG depth=${depth} interlace=${interlace}`);
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`unsupported PNG colorType=${colorType}`);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    const cur = Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? cur[x - channels] : 0;
      const b = prev[x];
      const c = x >= channels ? prev[x - channels] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (filter !== 0) throw new Error(`bad filter ${filter}`);
      cur[x] = v & 0xff;
    }
    cur.copy(out, y * stride);
    prev = cur;
  }
  return { width, height, channels, data: out };
}

function luma(img, x, y) {
  const i = (y * img.width + x) * img.channels;
  const d = img.data;
  if (img.channels >= 3) return (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
  return d[i];
}

export function imageStats(img) {
  const d = img.data, ch = img.channels;
  const total = img.width * img.height;
  let sr = 0, sg = 0, sb = 0, s = 0, s2 = 0, alphaZero = 0;
  const colors = new Set();
  const step = Math.max(1, Math.floor(total / 20000));
  for (let p = 0; p < total; p += step) {
    const i = p * ch;
    const r = ch >= 3 ? d[i] : d[i], g = ch >= 3 ? d[i + 1] : d[i], b = ch >= 3 ? d[i + 2] : d[i];
    sr += r; sg += g; sb += b;
    const l = (r * 299 + g * 587 + b * 114) / 1000;
    s += l; s2 += l * l;
    if (colors.size < 5000) colors.add((r >> 3) << 10 | (g >> 3) << 5 | (b >> 3));
    if (ch === 2 || ch === 4) { if (d[i + ch - 1] === 0) alphaZero++; }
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
    alpha_zero_ratio: ch === 2 || ch === 4 ? +(alphaZero / n).toFixed(3) : 0,
    nonblank: stddev > 2 && colors.size > 4,
  };
}

export function dhash(img, w = 9, h = 8) {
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

