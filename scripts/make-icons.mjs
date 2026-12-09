// Erzeugt die PNG-Icons der App ohne Zusatzpakete (einfaches Rasterzeichnen + zlib).
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x / size, y / size);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
function inRound(x, y, cx, cy, half, r) {
  const dx = Math.max(Math.abs(x - cx) - (half - r), 0);
  const dy = Math.max(Math.abs(y - cy) - (half - r), 0);
  return dx * dx + dy * dy <= r * r;
}

/** scale < 1 lässt Rand frei (maskable) */
function icon(scale, rounded) {
  const dots = [[-0.17, -0.17], [0.17, -0.17], [0, 0], [-0.17, 0.17], [0.17, 0.17]];
  return (u, v) => {
    let bg = [0, 0, 0, 0];
    if (!rounded || inRound(u, v, 0.5, 0.5, 0.5, 0.22)) bg = [...mix([59, 130, 246], [20, 184, 166], (u + v) / 2), 255];
    const half = 0.27 * scale / 0.8;
    if (inRound(u, v, 0.5, 0.5, half, 0.07 / 0.8 * scale)) {
      for (const [dx, dy] of dots) {
        const k = scale / 0.8;
        if ((u - 0.5 - dx * k) ** 2 + (v - 0.5 - dy * k) ** 2 <= (0.045 * k) ** 2) return [250, 204, 21, 255].map((c, i) => (i === 3 ? 255 : c * 0 + (i === 0 ? 251 : i === 1 ? 146 : 60)));
      }
      return [255, 255, 255, 255];
    }
    return bg;
  };
}
mkdirSync('public', { recursive: true });
writeFileSync('public/icon-192.png', png(192, icon(0.8, true)));
writeFileSync('public/icon-512.png', png(512, icon(0.8, true)));
writeFileSync('public/icon-maskable-512.png', png(512, icon(0.62, false)));
writeFileSync('public/apple-touch-icon.png', png(180, icon(0.8, false)));
console.log('Icons geschrieben');
