// Writes the favicons in public/ from the logo outlines, with no packages:
// favicon.svg, favicon.ico (16, 32 and 48 px), and apple-touch-icon.png.
// Run with `npm run icons` after changing src/data/logo.mjs.
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { HEIGHT, OUTLINES, WIDTH, toPath, toPoints } from "../src/data/logo.mjs";

const ORANGE = "#ff8700";
const BACKGROUND = "#0d1117";
const out = new URL("../public/", import.meta.url);
const outlines = Object.values(OUTLINES);

// SVG: square, mark centred.
const side = Math.max(WIDTH, HEIGHT);
const paths = outlines.map((o) => `<path d="${toPath(o)}"/>`).join("");
writeFileSync(
  new URL("favicon.svg", out),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(WIDTH - side) / 2} ${(HEIGHT - side) / 2} ${side} ${side}" fill="${ORANGE}">${paths}</svg>\n`,
);

/** Coverage (0 to 1) of each pixel of a size × size image, 4 × 4 samples per pixel. */
function coverage(size, padding) {
  const scale = (size - 2 * padding) / side;
  const [left, top] = [(size - WIDTH * scale) / 2, (size - HEIGHT * scale) / 2];
  const polygons = outlines.map((o) => toPoints(o).map(([x, y]) => [left + x * scale, top + y * scale]));
  const samples = 4;
  const cover = new Float32Array(size * size);
  for (let row = 0; row < size * samples; row++) {
    const y = (row + 0.5) / samples;
    const filled = new Uint8Array(size * samples);
    for (const polygon of polygons) {
      const xs = [];
      polygon.forEach(([ax, ay], i) => {
        const [bx, by] = polygon[(i + 1) % polygon.length];
        if (ay <= y !== by <= y) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(0, Math.ceil(xs[i] * samples - 0.5));
        const to = Math.min(size * samples - 1, Math.floor(xs[i + 1] * samples - 0.5));
        for (let s = from; s <= to; s++) filled[s] = 1;
      }
    }
    const base = Math.floor(row / samples) * size;
    filled.forEach((on, s) => (cover[base + Math.floor(s / samples)] += on / samples ** 2));
  }
  return cover;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for (const byte of bytes) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** An RGBA PNG of the orange mark, on a background colour or transparent. */
function png(size, padding, background) {
  const cover = coverage(size, padding);
  const [fg, bg] = [rgb(ORANGE), background && rgb(background)];
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = [0]; // filter type: none
    for (let x = 0; x < size; x++) {
      const a = cover[y * size + x];
      if (bg) row.push(...fg.map((f, i) => Math.round(f * a + bg[i] * (1 - a))), 255);
      else row.push(...fg, Math.round(a * 255));
    }
    rows.push(Buffer.from(row));
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ICO holding PNG images, which every current browser reads.
const images = [16, 32, 48].map((size) => ({ size, data: png(size, 0) }));
const icoHeader = Buffer.alloc(6 + 16 * images.length);
icoHeader.writeUInt16LE(1, 2); // type: icon
icoHeader.writeUInt16LE(images.length, 4);
let offset = icoHeader.length;
images.forEach(({ size, data }, i) => {
  const entry = 6 + 16 * i;
  icoHeader[entry] = size;
  icoHeader[entry + 1] = size;
  icoHeader.writeUInt16LE(1, entry + 4); // colour planes
  icoHeader.writeUInt16LE(32, entry + 6); // bits per pixel
  icoHeader.writeUInt32LE(data.length, entry + 8);
  icoHeader.writeUInt32LE(offset, entry + 12);
  offset += data.length;
});
writeFileSync(new URL("favicon.ico", out), Buffer.concat([icoHeader, ...images.map((i) => i.data)]));

// iOS fills transparency with black, so this one gets the page background.
writeFileSync(new URL("apple-touch-icon.png", out), png(180, 24, BACKGROUND));
