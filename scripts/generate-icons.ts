/**
 * Generates the PWA icon set without any image dependency: a minimal PNG
 * encoder (zlib + CRC32 from node builtins) rendering Aurum's mark — thin
 * gold rings and a bright center point on obsidian.
 *
 * Run: npx tsx scripts/generate-icons.ts   (already run; outputs committed)
 */
import { deflateSync } from "zlib";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

// --- tiny PNG encoder (RGBA, no interlace) ---
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

function encodePng(size: number, rgba: Uint8Array): Buffer {
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, size);
  dv.setUint32(4, size);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  // scanlines with filter byte 0
  const raw = new Uint8Array(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw.set(rgba.subarray(y * size * 4, (y + 1) * size * 4), y * (size * 4 + 1) + 1);
  }
  const sig = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", new Uint8Array(0)),
  ]);
}

// --- the mark: obsidian field, muted outer ring, gold ring, bright center ---
const BG = [10, 10, 11];
const GOLD_MUTED = [140, 115, 38];
const GOLD = [212, 175, 55];
const GOLD_HI = [242, 213, 126];

function ringCoverage(d: number, r: number, halfW: number): number {
  return Math.max(0, Math.min(1, 0.5 + (halfW - Math.abs(d - r))));
}
function dotCoverage(d: number, r: number): number {
  return Math.max(0, Math.min(1, 0.5 + (r - d)));
}

function render(size: number): Uint8Array {
  const px = new Uint8Array(size * size * 4);
  const c = (size - 1) / 2;
  const u = size / 512; // scale relative to the 512 master design
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - c, y - c);
      let [r, g, b] = BG;
      const layers: [number, number[]][] = [
        [ringCoverage(d, 216 * u, 2.5 * u), GOLD_MUTED],
        [ringCoverage(d, 168 * u, 5 * u), GOLD],
        [dotCoverage(d, 30 * u), GOLD_HI],
      ];
      for (const [cov, col] of layers) {
        r = r + (col[0] - r) * cov;
        g = g + (col[1] - g) * cov;
        b = b + (col[2] - b) * cov;
      }
      const i = (y * size + x) * 4;
      px[i] = Math.round(r);
      px[i + 1] = Math.round(g);
      px[i + 2] = Math.round(b);
      px[i + 3] = 255;
    }
  }
  return px;
}

const root = join(__dirname, "..");
mkdirSync(join(root, "public", "icons"), { recursive: true });
for (const [size, file] of [
  [512, join(root, "public", "icons", "icon-512.png")],
  [192, join(root, "public", "icons", "icon-192.png")],
  [180, join(root, "public", "icons", "apple-touch-icon.png")],
  [64, join(root, "app", "icon.png")],
] as [number, string][]) {
  writeFileSync(file, encodePng(size, render(size)));
  console.log(`wrote ${file} (${size}x${size})`);
}
