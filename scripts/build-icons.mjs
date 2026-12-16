import fs from 'node:fs';
import { deflateSync } from 'node:zlib';
function crc32(bytes) { let crc = 0xffffffff; for (const b of bytes) { crc ^= b; for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1)); } return (crc ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const name = Buffer.from(type); const size = Buffer.alloc(4); size.writeUInt32BE(data.length); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([name, data]))); return Buffer.concat([size, name, data, crc]); }
// Original simple orbit symbol, drawn as pixels; no remote image or third-party art.
for (const size of [192, 512]) {
  const bytes = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (x - size / 2) / size; const dy = (y - size / 2) / size;
    const orbit = Math.abs(Math.hypot(dx / .29, dy / .17) - 1) < .1;
    const center = Math.hypot(dx, dy) < .095; const dot = Math.hypot(dx - .22, dy + .11) < .035;
    const color = center || dot ? [112,245,218,255] : orbit ? [214,168,255,255] : [24,16,59,255];
    bytes.set(color, y * (size * 4 + 1) + 1 + x * 4);
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  fs.mkdirSync('public/icons', { recursive: true });
  fs.writeFileSync(`public/icons/icon-${size}.png`, Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(bytes)), chunk('IEND', Buffer.alloc(0))]));
}
