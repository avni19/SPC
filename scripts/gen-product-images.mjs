/**
 * Generates PNG product images for O-rings and Counter Shafts
 * using pure Node.js (no external deps) — same technique as PWA icons.
 */
import { createWriteStream, readFileSync, writeFileSync, existsSync } from 'fs';
import { createGzip, deflateSync, crc32 } from 'zlib';
import path from 'path';
import { fileURLToPath } from 'url';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const DEST = path.join(__dir, '../public/products');

// ─── Minimal PNG writer ────────────────────────────────────────────────────
function crc(buf) {
  let c = 0xffffffff;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const crcVal = Buffer.alloc(4);
  crcVal.writeUInt32BE(crc(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcVal]);
}

function writePNG(w, h, pixels) {
  const rows = [];
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(1 + w * 4);
    row[0] = 0; // filter: None
    for (let x = 0; x < w; x++) {
      const p = pixels[y * w + x];
      row[1 + x * 4] = (p >> 24) & 0xff;
      row[2 + x * 4] = (p >> 16) & 0xff;
      row[3 + x * 4] = (p >> 8) & 0xff;
      row[4 + x * 4] = p & 0xff;
    }
    rows.push(row);
  }
  const raw = Buffer.concat(rows);
  const compressed = deflateSync(raw);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ─── RGBA helper ──────────────────────────────────────────────────────────
const rgba = (r, g, b, a = 255) => ((r << 24) | (g << 16) | (b << 8) | a) >>> 0;
const lerp = (a, b, t) => a + (b - a) * t;

// ─── O-Ring image ─────────────────────────────────────────────────────────
function genORing(size = 300) {
  const px = new Uint32Array(size * size);
  const cx = size / 2, cy = size / 2;
  const outerR = size * 0.42, innerR = size * 0.26;
  const torusTube = (outerR - innerR) / 2;
  const torusCx = (outerR + innerR) / 2;

  // Background: light grey
  px.fill(rgba(248, 248, 248));

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const fromCenter = Math.abs(dist - torusCx);

      if (fromCenter < torusTube) {
        // Inside the O-ring torus
        const t = fromCenter / torusTube;
        // gradient: outer edge darker, inner lighter
        const shade = Math.round(lerp(60, 180, t * t));
        const r = Math.min(255, shade + 40);
        const g = Math.min(255, shade + 20);
        const b = shade;
        px[y * size + x] = rgba(r, g, b);
      } else if (fromCenter < torusTube + 2) {
        // Edge highlight
        px[y * size + x] = rgba(220, 180, 100);
      }
    }
  }
  return writePNG(size, size, px);
}

// ─── Counter Shaft image ──────────────────────────────────────────────────
function genCounterShaft(w = 300, h = 200) {
  const px = new Uint32Array(w * h);
  px.fill(rgba(248, 248, 248));

  const shaftY = Math.round(h * 0.35);
  const shaftH = Math.round(h * 0.30);
  const shaftX1 = Math.round(w * 0.08);
  const shaftX2 = Math.round(w * 0.92);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const inShaft = x >= shaftX1 && x <= shaftX2 && y >= shaftY && y <= shaftY + shaftH;
      if (inShaft) {
        const t = (y - shaftY) / shaftH;
        // Metal gradient: highlight → mid → shadow
        let shade;
        if (t < 0.15) shade = lerp(220, 240, t / 0.15);
        else if (t < 0.45) shade = lerp(240, 180, (t - 0.15) / 0.3);
        else if (t < 0.65) shade = lerp(180, 150, (t - 0.45) / 0.2);
        else shade = lerp(150, 190, (t - 0.65) / 0.35);
        shade = Math.round(shade);
        px[y * w + x] = rgba(shade, shade, shade + 10);
      }
      // End caps
      const inLeftCap = x >= shaftX1 - 8 && x <= shaftX1 && y >= shaftY - 4 && y <= shaftY + shaftH + 4;
      const inRightCap = x >= shaftX2 && x <= shaftX2 + 8 && y >= shaftY - 4 && y <= shaftY + shaftH + 4;
      if (inLeftCap || inRightCap) {
        px[y * w + x] = rgba(140, 140, 155);
      }
    }
  }

  // Add bearing ring in middle
  const ringX = Math.round(w * 0.45);
  const ringW = Math.round(w * 0.1);
  for (let y = shaftY - 10; y <= shaftY + shaftH + 10; y++) {
    for (let x = ringX; x <= ringX + ringW; x++) {
      if (x >= 0 && x < w && y >= 0 && y < h) {
        const t = (y - (shaftY - 10)) / (shaftH + 20);
        const shade = Math.round(lerp(80, 130, Math.abs(t - 0.5) * 2));
        px[y * w + x] = rgba(shade, shade, shade);
      }
    }
  }

  return writePNG(w, h, px);
}

// ─── Write files ──────────────────────────────────────────────────────────
writeFileSync(path.join(DEST, 'oring.png'), genORing(300));
console.log('oring.png written');

writeFileSync(path.join(DEST, 'counter-shaft.png'), genCounterShaft(300, 200));
console.log('counter-shaft.png written');
