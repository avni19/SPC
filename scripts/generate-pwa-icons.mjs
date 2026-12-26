#!/usr/bin/env node
// Generates 192×192, 512×512, and 180×180 PNG icons using only Node.js built-ins.
import { deflateSync } from 'zlib';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dir, '../public');
mkdirSync(OUT, { recursive: true });

// ---- PNG primitives ----
function u32be(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n, 0);
  return b;
}

function crc32(buf) {
  const T = Array.from({ length: 256 }, (_, i) => {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  let crc = 0xffffffff;
  for (const b of buf) crc = (T[(crc ^ b) & 0xff] ^ (crc >>> 8)) >>> 0;
  return (~crc) >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const payload = Buffer.concat([t, data]);
  return Buffer.concat([u32be(data.length), t, data, u32be(crc32(payload))]);
}

function makePNG(w, h, pixel) {
  const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const IHDR = chunk('IHDR', Buffer.concat([u32be(w), u32be(h), Buffer.from([8, 2, 0, 0, 0])]));

  const rows = [];
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(1 + w * 3);
    row[0] = 0; // filter None
    for (let x = 0; x < w; x++) {
      const [r, g, b] = pixel(x, y);
      row[1 + x * 3] = r;
      row[2 + x * 3] = g;
      row[3 + x * 3] = b;
    }
    rows.push(row);
  }

  const IDAT = chunk('IDAT', deflateSync(Buffer.concat(rows)));
  const IEND = chunk('IEND', Buffer.alloc(0));
  return Buffer.concat([SIG, IHDR, IDAT, IEND]);
}

// ---- Icon renderer ----
function drawIcon(w, h) {
  const cx = w / 2, cy = h / 2;
  const R = Math.min(w, h) / 2;

  // Colours
  const BG  = [29, 78, 216];   // #1D4ED8 blue-700
  const FG  = [255, 255, 255]; // white
  const ACC = [191, 219, 254]; // #BFDBFE blue-200

  return (x, y) => {
    // Normalised coords (−1 .. 1)
    const nx = (x - cx) / (R * 0.95);
    const ny = (y - cy) / (R * 0.95);

    // Rounded-rect mask (squircle approximation)
    const sq = Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4);
    if (sq > 1) return [241, 245, 249]; // outside = slate-100

    const dist = Math.sqrt(nx * nx + ny * ny);

    // Gear teeth: 8 lobes using cos(8θ)
    const angle = Math.atan2(ny, nx);
    const toothWave = Math.cos(8 * angle);
    const outerR  = 0.90;
    const toothR  = 0.78 + 0.10 * toothWave;
    const gearOut = 0.80;
    const gearIn  = 0.56;
    const holeR   = 0.28;

    // Gear ring
    if (dist > gearIn && dist < gearOut) return ACC;
    // Teeth
    if (dist > gearOut && dist < toothR && dist < outerR) return ACC;
    // Hole
    if (dist < holeR) return BG;
    // Inner fill (letter area)
    if (dist < gearIn) return BG;

    // Background
    return BG;
  };
}

// ---- Render "S" lettermark as a scalable outline ----
// We'll overlay the S by checking if pixel falls inside a simplified S shape.
function drawIconWithS(w, h) {
  const basePixel = drawIcon(w, h);
  const cx = w / 2, cy = h / 2;
  const R = Math.min(w, h) / 2;

  // S is drawn inside the inner circle (r < 0.26 of full R)
  const sScale = R * 0.26;

  return (x, y) => {
    const nx = (x - cx) / sScale;
    const ny = (y - cy) / sScale;

    // S shape: two half-circles and connecting lines
    // Top bowl:    center (0, -0.60), outer r=0.90, inner r=0.45
    // Bottom bowl: center (0,  0.60), outer r=0.90, inner r=0.45
    // Mid-bridge:  horizontal bar at y=0, width=1.8, height=0.3
    const topBowlDist    = Math.sqrt(nx * nx + (ny + 0.60) * (ny + 0.60));
    const bottomBowlDist = Math.sqrt(nx * nx + (ny - 0.60) * (ny - 0.60));

    const inTopBowl    = topBowlDist < 0.90 && topBowlDist > 0.45 && nx < 0.05 && ny < -0.05;
    const inBottomBowl = bottomBowlDist < 0.90 && bottomBowlDist > 0.45 && nx > -0.05 && ny > 0.05;
    const inBridge     = Math.abs(nx) < 0.80 && Math.abs(ny) < 0.22;
    // Top-right corner fill
    const topCap = topBowlDist < 0.90 && nx > 0.4 && ny < -0.3;
    // Bottom-left corner fill
    const botCap = bottomBowlDist < 0.90 && nx < -0.4 && ny > 0.3;

    if (inTopBowl || inBottomBowl || inBridge || topCap || botCap) {
      return [255, 255, 255]; // white S
    }

    return basePixel(x, y);
  };
}

function generate(size, filename) {
  const pixel = drawIconWithS(size, size);
  const buf = makePNG(size, size, pixel);
  writeFileSync(join(OUT, filename), buf);
  console.log(`✓ ${filename}  (${size}×${size}  ${(buf.length / 1024).toFixed(1)} KB)`);
}

generate(512, 'icon-512.png');
generate(192, 'icon-192.png');
generate(180, 'apple-touch-icon.png');
console.log('Done — icons written to public/');
