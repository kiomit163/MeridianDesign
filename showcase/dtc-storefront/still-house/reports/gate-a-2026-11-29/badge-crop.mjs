// Gate A read-only probe: crop + upscale the 12×18 region where the signed shop--1440 baseline
// differs from the recon capture (cart badge area), for both images. Never writes into .design-qa/.
import { readFileSync, writeFileSync } from "node:fs";
import { inflateSync, deflateSync } from "node:zlib";

const ROOT = "D:/AiCode/Meridian Design/showcase/dtc-storefront/still-house";
const FILES = {
  expected: `${ROOT}/.design-qa/expected/win32/shop--1440.png`,
  recon: `${ROOT}/reports/gate-a-2026-11-29/screenshots/shop--1440-recon.png`,
};
function decodePNG(buf) {
  let pos = 8, w = 0, h = 0, bpp = 4;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bpp = data[9] === 6 ? 4 : 3; }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride), p = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[p++]; const line = Buffer.from(raw.subarray(p, p + stride)); p += stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? line[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0; let v = line[x];
      if (filter === 1) v += a; else if (filter === 2) v += b; else if (filter === 3) v += Math.floor((a + b) / 2);
      else if (filter === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      line[x] = v & 0xff;
    }
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; out[o] = line[x * bpp]; out[o + 1] = line[x * bpp + 1]; out[o + 2] = line[x * bpp + 2]; out[o + 3] = bpp === 4 ? line[x * bpp + 3] : 255; }
    prev = line;
  }
  return { w, h, data: out };
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type, "ascii"), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body)); return Buffer.concat([len, body, crc]); };
const encode = (w, h, rgba) => { const stride = w * 4, raw = Buffer.alloc((stride + 1) * h); for (let y = 0; y < h; y++) { raw[y * (stride + 1)] = 0; rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride); } const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 6 })), chunk("IEND", Buffer.alloc(0))]); };

const imgs = {}; for (const [k, f] of Object.entries(FILES)) imgs[k] = decodePNG(readFileSync(f));
const { w, h } = imgs.expected;
let minX = w, minY = h, maxX = 0, maxY = 0, n = 0;
for (let i = 0; i < imgs.expected.data.length; i += 4) {
  const d = Math.max(Math.abs(imgs.expected.data[i] - imgs.recon.data[i]), Math.abs(imgs.expected.data[i + 1] - imgs.recon.data[i + 1]), Math.abs(imgs.expected.data[i + 2] - imgs.recon.data[i + 2]));
  if (d > 12) { n++; const p = i / 4, x = p % w, y = (p / w) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
}
console.log(`size ${w}×${h}; changed px ${n}; bbox x=${minX} y=${minY} w=${maxX - minX + 1} h=${maxY - minY + 1}`);
// crop 60×60 around the bbox centre, upscale 6x
const cx = (minX + maxX) >> 1, cy = (minY + maxY) >> 1, S = 60, Z = 6;
for (const [k, img] of Object.entries(imgs)) {
  const out = Buffer.alloc(S * Z * S * Z * 4);
  for (let y = 0; y < S * Z; y++) for (let x = 0; x < S * Z; x++) {
    const sx = Math.min(w - 1, Math.max(0, cx - S / 2 + (x / Z | 0))), sy = Math.min(h - 1, Math.max(0, cy - S / 2 + (y / Z | 0)));
    const si = (sy * w + sx) * 4, di = (y * S * Z + x) * 4;
    out[di] = img.data[si]; out[di + 1] = img.data[si + 1]; out[di + 2] = img.data[si + 2]; out[di + 3] = 255;
  }
  const file = `${ROOT}/reports/gate-a-2026-11-29/screenshots/badge-crop-${k}.png`;
  writeFileSync(file, encode(S * Z, S * Z, out)); console.log("wrote", file);
}
