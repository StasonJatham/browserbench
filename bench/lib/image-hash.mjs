import { PNG } from "pngjs";
import { createHash } from "node:crypto";

// Four bits per channel of the average color in each grid cell.
function colorHash(image, { x, y, width, height }, columns, rows) {
  const values = [];
  for (let row = 0; row < rows; row++) {
    const top = y + Math.floor(row * height / rows);
    const bottom = y + Math.floor((row + 1) * height / rows);
    for (let col = 0; col < columns; col++) {
      const left = x + Math.floor(col * width / columns);
      const right = x + Math.floor((col + 1) * width / columns);
      const sum = [0, 0, 0];
      for (let py = top; py < bottom; py++) {
        for (let px = left; px < right; px++) {
          const index = (py * image.width + px) * 4;
          for (let channel = 0; channel < 3; channel++) sum[channel] += image.data[index + channel];
        }
      }
      for (const channel of sum) values.push(Math.round(channel / ((bottom - top) * (right - left) * 17)));
    }
  }
  return values;
}

export function imageHash(buffer, region) {
  if (buffer.length < 24 || buffer.readUInt32BE(16) !== 1280 || buffer.readUInt32BE(20) !== 800) return null;
  const image = PNG.sync.read(buffer);
  return {
    sha256: createHash("sha256").update(buffer).digest("hex"),
    whole: colorHash(image, { x: 0, y: 0, width: 1280, height: 800 }, 16, 10),
    region: region ? colorHash(image, region, 8, 4) : null,
  };
}

export function hashDistance(a, b) {
  return 100 * a.reduce((sum, value, index) => sum + Math.abs(value - b[index]), 0) / (15 * a.length);
}
