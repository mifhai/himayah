#!/usr/bin/env node
/**
 * Membuat huruf judul halaman depan, `src/app/fonts/himayah-judul.woff2`, dari Inter yang sudah ada di repo.
 *
 * Yang diubah dari Inter: satu ketebalan saja, "a" satu tingkat seperti yang dipelajari anak saat belajar menulis,
 * titik bulat, dan sudut huruf yang dilunakkan. Jarak antarhurufnya tetap milik Inter. Inter berlisensi SIL OFL 1.1
 * (`src/app/fonts/OFL.txt`), yang membolehkan perubahan asal hasilnya memakai lisensi yang sama.
 *
 * Jalankan hanya bila ketebalan atau hurufnya perlu diganti: node scripts/huruf-judul.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";

const FONTS = join(dirname(fileURLToPath(import.meta.url)), "../src/app/fonts");
const SOURCE = join(FONTS, "inter-latin.woff2");
const OUTPUT = join(FONTS, "himayah-judul.woff2");
const FAMILY = "Himayah Judul";
const WEIGHT = 660;
/** Jari-jari pelunakan sudut, bagian dari tinggi em. */
const SOFTNESS = 0.028;
const TEXT =
  " !\"&'()*+,-./0123456789:;=?ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz\u00a0©·×–—‘’“”…";

// ---------- Membaca WOFF2 ----------

const KNOWN_TAGS =
  "cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG_ sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill"
    .split(" ")
    .map((tag) => tag.replace("_", " "));

class Reader {
  constructor(bytes, at = 0) {
    this.bytes = bytes;
    this.at = at;
  }
  u8() {
    return this.bytes[this.at++];
  }
  u16() {
    this.at += 2;
    return this.bytes.readUInt16BE(this.at - 2);
  }
  i16() {
    this.at += 2;
    return this.bytes.readInt16BE(this.at - 2);
  }
  i8() {
    return this.bytes.readInt8(this.at++);
  }
  u32() {
    this.at += 4;
    return this.bytes.readUInt32BE(this.at - 4);
  }
  f2dot14() {
    return this.i16() / 16384;
  }
  /** 255UInt16 dari spesifikasi WOFF2 */
  short() {
    const code = this.u8();
    if (code === 253) return this.u16();
    if (code === 255) return this.u8() + 253;
    if (code === 254) return this.u8() + 506;
    return code;
  }
}

function readWoff2(path) {
  const bytes = readFileSync(path);
  const reader = new Reader(bytes, 48);
  const compressed = bytes.readUInt32BE(20);
  const variable = () => {
    let value = 0;
    for (let i = 0; i < 5; i++) {
      const byte = reader.u8();
      value = value * 128 + (byte & 0x7f);
      if (!(byte & 0x80)) return value;
    }
    throw new Error("Panjang tabel tidak terbaca");
  };
  const entries = Array.from({ length: bytes.readUInt16BE(12) }, () => {
    const flags = reader.u8();
    let tag = KNOWN_TAGS[flags & 63];
    if ((flags & 63) === 63) {
      tag = bytes.toString("latin1", reader.at, reader.at + 4);
      reader.at += 4;
    }
    let length = variable();
    const transform = flags >> 6;
    if (tag === "glyf" || tag === "loca" ? transform !== 3 : transform !== 0) length = variable();
    return { tag, length };
  });
  const data = brotliDecompressSync(bytes.subarray(reader.at, reader.at + compressed));
  const tables = {};
  let at = 0;
  for (const { tag, length } of entries) {
    tables[tag] = data.subarray(at, at + length);
    at += length;
  }
  return tables;
}

/** Tabel `glyf` di WOFF2 dipecah menjadi beberapa aliran; ini menyusunnya kembali menjadi titik-titik. */
function readGlyphs(table) {
  const head = new Reader(table);
  head.u16();
  head.u16();
  const count = head.u16();
  head.u16();
  const sizes = Array.from({ length: 7 }, () => head.u32());
  const streams = [];
  let at = head.at;
  for (const size of sizes) {
    streams.push(new Reader(table, at));
    at += size;
  }
  const [contours, points, flags, shapes, composites] = streams;

  return Array.from({ length: count }, () => {
    const contourCount = contours.i16();
    if (contourCount === 0) return { points: [], ends: [] };
    if (contourCount < 0) {
      const parts = [];
      let more = true;
      while (more) {
        const flag = composites.u16();
        const glyph = composites.u16();
        const [dx, dy] = flag & 1 ? [composites.i16(), composites.i16()] : [composites.i8(), composites.i8()];
        const matrix = [1, 0, 0, 1];
        if (flag & 8) matrix[0] = matrix[3] = composites.f2dot14();
        else if (flag & 0x40) [matrix[0], matrix[3]] = [composites.f2dot14(), composites.f2dot14()];
        else if (flag & 0x80) for (let i = 0; i < 4; i++) matrix[i] = composites.f2dot14();
        parts.push({ glyph, dx, dy, matrix });
        more = Boolean(flag & 0x20);
      }
      return { parts };
    }
    const ends = [];
    let total = 0;
    for (let i = 0; i < contourCount; i++) {
      total += points.short();
      ends.push(total - 1);
    }
    let x = 0;
    let y = 0;
    const list = Array.from({ length: total }, () => {
      const flag = flags.u8();
      const code = flag & 0x7f;
      const sign = (bit, value) => (code & bit ? value : -value);
      let dx = 0;
      let dy = 0;
      if (code < 10) dy = sign(1, ((code & 14) << 7) + shapes.u8());
      else if (code < 20) dx = sign(1, (((code - 10) & 14) << 7) + shapes.u8());
      else if (code < 84) {
        const b0 = code - 20;
        const b1 = shapes.u8();
        dx = sign(1, 1 + (b0 & 0x30) + (b1 >> 4));
        dy = sign(2, 1 + ((b0 & 0x0c) << 2) + (b1 & 0x0f));
      } else if (code < 120) {
        const b0 = code - 84;
        dx = sign(1, 1 + (Math.floor(b0 / 12) << 8) + shapes.u8());
        dy = sign(2, 1 + (((b0 % 12) >> 2) << 8) + shapes.u8());
      } else if (code < 124) {
        const b1 = shapes.u8();
        const b2 = shapes.u8();
        dx = sign(1, (b1 << 4) + (b2 >> 4));
        dy = sign(2, ((b2 & 0x0f) << 8) + shapes.u8());
      } else {
        dx = sign(1, shapes.u16());
        dy = sign(2, shapes.u16());
      }
      x += dx;
      y += dy;
      return { x, y, on: !(flag & 0x80) };
    });
    shapes.short();
    return { points: list, ends };
  });
}

// ---------- Ketebalan dari tabel variasi ----------

function normalizedWeight(tables, weight) {
  const fvar = new Reader(tables.fvar, tables.fvar.readUInt16BE(4) + 4);
  const [min, standard, max] = [0, 0, 0].map(() => fvar.u32() / 65536);
  const raw = weight < standard ? (weight - standard) / (standard - min) : (weight - standard) / (max - standard);
  if (!tables.avar) return raw;
  const avar = new Reader(tables.avar, 8);
  const map = Array.from({ length: avar.u16() }, () => [avar.f2dot14(), avar.f2dot14()]);
  for (let i = 1; i < map.length; i++) {
    const [[a, fa], [b, fb]] = [map[i - 1], map[i]];
    if (raw <= b) return fa + ((raw - a) / (b - a || 1)) * (fb - fa);
  }
  return raw;
}

/** Geseran tiap titik satu huruf pada ketebalan `at`, termasuk empat titik bayangan untuk lebarnya. */
function readDeltas(gvar, glyph, pointCount, ends, base, at) {
  const long = gvar.readUInt16BE(14) & 1;
  const start = 20 + glyph * (long ? 4 : 2);
  const [from, to] = long
    ? [gvar.readUInt32BE(start), gvar.readUInt32BE(start + 4)]
    : [gvar.readUInt16BE(start) * 2, gvar.readUInt16BE(start + 2) * 2];
  const deltas = Array.from({ length: pointCount + 4 }, () => [0, 0]);
  if (from === to) return deltas;
  const origin = gvar.readUInt32BE(16) + from;
  const sharedAt = gvar.readUInt32BE(8);
  const reader = new Reader(gvar, origin);
  const header = reader.u16();
  const data = new Reader(gvar, origin + reader.u16());

  const packedPoints = () => {
    let count = data.u8();
    if (count === 0) return null;
    if (count & 0x80) count = ((count & 0x7f) << 8) | data.u8();
    const list = [];
    let last = 0;
    while (list.length < count) {
      const control = data.u8();
      for (let i = 0; i <= (control & 0x7f); i++) list.push((last += control & 0x80 ? data.u16() : data.u8()));
    }
    return list;
  };
  const packedDeltas = (count) => {
    const list = [];
    while (list.length < count) {
      const control = data.u8();
      for (let i = 0; i <= (control & 0x3f); i++) list.push(control & 0x80 ? 0 : control & 0x40 ? data.i16() : data.i8());
    }
    return list;
  };

  const tuples = Array.from({ length: header & 0x0fff }, () => {
    const size = reader.u16();
    const index = reader.u16();
    const peak = index & 0x8000 ? reader.f2dot14() : gvar.readInt16BE(sharedAt + (index & 0x0fff) * 2) / 16384;
    const [low, high] = index & 0x4000 ? [reader.f2dot14(), reader.f2dot14()] : [Math.min(peak, 0), Math.max(peak, 0)];
    return { size, peak, low, high, own: Boolean(index & 0x2000) };
  });
  const shared = header & 0x8000 ? packedPoints() : null;

  for (const { size, peak, low, high, own } of tuples) {
    const next = data.at + size;
    let scalar = 1;
    if (peak !== 0 && at !== peak) {
      if (at <= low || at >= high) scalar = 0;
      else scalar = at < peak ? (at - low) / (peak - low) : (high - at) / (high - peak);
    }
    if (scalar !== 0) {
      const targets = own ? packedPoints() : shared;
      const count = targets ? targets.length : pointCount + 4;
      const xs = packedDeltas(count);
      const ys = packedDeltas(count);
      const local = Array.from({ length: pointCount + 4 }, () => null);
      for (let i = 0; i < count; i++) local[targets ? targets[i] : i] = [xs[i], ys[i]];
      if (targets) inferDeltas(local, base, ends);
      local.forEach((delta, i) => {
        if (!delta) return;
        deltas[i][0] += delta[0] * scalar;
        deltas[i][1] += delta[1] * scalar;
      });
    }
    data.at = next;
  }
  return deltas;
}

/** Titik yang tidak disebut di tabel variasi mengikuti dua titik tetangganya yang disebut (IUP). */
function inferDeltas(local, base, ends) {
  let first = 0;
  for (const end of ends) {
    const touched = [];
    for (let i = first; i <= end; i++) if (local[i]) touched.push(i);
    if (touched.length > 0) {
      for (let t = 0; t < touched.length; t++) {
        const a = touched[t];
        const b = touched[(t + 1) % touched.length];
        for (let i = a === end ? first : a + 1; i !== b; i = i === end ? first : i + 1) {
          local[i] = [0, 1].map((axis) => {
            const key = axis === 0 ? "x" : "y";
            const [pa, pb, p] = [base[a][key], base[b][key], base[i][key]];
            const [da, db] = [local[a][axis], local[b][axis]];
            if (pa === pb) return da === db ? da : 0;
            const [low, high, dl, dh] = pa < pb ? [pa, pb, da, db] : [pb, pa, db, da];
            if (p <= low) return dl;
            if (p >= high) return dh;
            return dl + ((p - low) / (high - low)) * (dh - dl);
          });
          if (touched.length === 1 && i === a) break;
        }
      }
    }
    first = end + 1;
  }
}

// ---------- Mengubah bentuk ----------

const splitContours = (points, ends) => ends.map((end, i) => points.slice(i === 0 ? 0 : ends[i - 1] + 1, end + 1));

/** Titik TrueType menjadi ruas garis dan lengkung: { from, to, control? }. */
function toSegments(contour) {
  const full = [];
  contour.forEach((point, i) => {
    const next = contour[(i + 1) % contour.length];
    full.push(point);
    if (!point.on && !next.on) full.push({ x: (point.x + next.x) / 2, y: (point.y + next.y) / 2, on: true });
  });
  while (!full[0].on) full.push(full.shift());
  const segments = [];
  for (let i = 0; i < full.length; ) {
    const from = full[i];
    const next = full[(i + 1) % full.length];
    if (next.on) {
      segments.push({ from, to: next });
      i += 1;
    } else {
      segments.push({ from, control: next, to: full[(i + 2) % full.length] });
      i += 2;
    }
  }
  return segments.filter(({ from, to, control }) => control || Math.hypot(to.x - from.x, to.y - from.y) > 0.5);
}

const between = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const spanOf = ({ from, control, to }) =>
  control
    ? Math.hypot(control.x - from.x, control.y - from.y) + Math.hypot(to.x - control.x, to.y - control.y)
    : Math.hypot(to.x - from.x, to.y - from.y);

function cut(segment, start, end) {
  let { from, control, to } = segment;
  if (!control) return { from: between(from, to, start), to: between(from, to, end) };
  const part = (a, c, b, t) => [between(a, c, t), between(c, b, t)];
  if (end < 1) {
    const [p, q] = part(from, control, to, end);
    to = between(p, q, end);
    control = p;
  }
  if (start > 0) {
    const t = start / end;
    const [p, q] = part(from, control, to, t);
    from = between(p, q, t);
    control = q;
  }
  return { from, control, to };
}

/** Sudut tajam diganti lengkung pendek; lengkung yang sudah mulus dibiarkan. */
function soften(contour, radius) {
  const segments = toSegments(contour);
  const corner = segments.map((segment, i) => {
    const next = segments[(i + 1) % segments.length];
    const tail = segment.control ?? segment.from;
    const lead = next.control ?? next.to;
    const a = Math.atan2(segment.to.y - tail.y, segment.to.x - tail.x);
    const b = Math.atan2(lead.y - next.from.y, lead.x - next.from.x);
    let turn = Math.abs(b - a);
    if (turn > Math.PI) turn = Math.PI * 2 - turn;
    if (turn < 0.42) return 0;
    return Math.min(radius, spanOf(segment) * 0.46, spanOf(next) * 0.46);
  });
  const out = [];
  segments.forEach((segment, i) => {
    const before = corner[(i - 1 + segments.length) % segments.length];
    const after = corner[i];
    const span = spanOf(segment);
    const piece = cut(segment, before / span, 1 - after / span);
    out.push({ ...piece.from, on: true });
    if (piece.control) out.push({ ...piece.control, on: false });
    if (after > 0) {
      out.push({ ...piece.to, on: true });
      out.push({ ...segment.to, on: false });
    }
  });
  return out;
}

function circle(cx, cy, radius) {
  // Delapan lengkung kuadrat; arahnya searah jarum jam seperti garis luar TrueType lainnya.
  const reach = radius / Math.cos(Math.PI / 8);
  return Array.from({ length: 16 }, (_, i) => {
    const angle = -(i * Math.PI) / 8;
    const r = i % 2 === 0 ? radius : reach;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, on: i % 2 === 0 };
  });
}

const bounds = (contour) => {
  const xs = contour.map((p) => p.x);
  const ys = contour.map((p) => p.y);
  return { left: Math.min(...xs), right: Math.max(...xs), bottom: Math.min(...ys), top: Math.max(...ys) };
};

/** Kotak kecil berisi titik "i", "j", "!", ".", ":" menjadi lingkaran. */
function roundDot(contour, em) {
  const box = bounds(contour);
  const width = box.right - box.left;
  const height = box.top - box.bottom;
  if (width > em * 0.2 || height > em * 0.2 || Math.abs(width - height) > em * 0.03) return contour;
  return circle((box.left + box.right) / 2, (box.bottom + box.top) / 2, ((width + height) / 4) * 1.09);
}

// ---------- Menulis WOFF2 ----------

class Writer {
  constructor() {
    this.parts = [];
    this.length = 0;
  }
  push(size, write) {
    const part = Buffer.alloc(size);
    write(part);
    this.parts.push(part);
    this.length += size;
    return this;
  }
  u8(value) {
    return this.push(1, (b) => b.writeUInt8(value));
  }
  u16(value) {
    return this.push(2, (b) => b.writeUInt16BE(value & 0xffff));
  }
  i16(value) {
    return this.push(2, (b) => b.writeInt16BE(Math.round(value)));
  }
  u32(value) {
    return this.push(4, (b) => b.writeUInt32BE(value >>> 0));
  }
  bytes(value) {
    this.parts.push(value);
    this.length += value.length;
    return this;
  }
  done() {
    return Buffer.concat(this.parts);
  }
}

function writeGlyph(contours) {
  if (contours.length === 0) return Buffer.alloc(0);
  const points = contours.flat().map((p) => ({ x: Math.round(p.x), y: Math.round(p.y), on: p.on }));
  const box = bounds(points);
  const out = new Writer().i16(contours.length).i16(box.left).i16(box.bottom).i16(box.right).i16(box.top);
  let last = -1;
  for (const contour of contours) out.u16((last += contour.length));
  out.u16(0);
  const flags = [];
  const xs = new Writer();
  const ys = new Writer();
  let px = 0;
  let py = 0;
  points.forEach((point, i) => {
    let flag = (point.on ? 1 : 0) | (i === 0 ? 0x40 : 0);
    const axis = (delta, short, same, stream) => {
      if (delta === 0) flag |= same;
      else if (Math.abs(delta) < 256) {
        flag |= short | (delta > 0 ? same : 0);
        stream.u8(Math.abs(delta));
      } else stream.i16(delta);
    };
    axis(point.x - px, 2, 16, xs);
    axis(point.y - py, 4, 32, ys);
    flags.push(flag);
    px = point.x;
    py = point.y;
  });
  out.bytes(Buffer.from(flags)).bytes(xs.done()).bytes(ys.done());
  const glyph = out.done();
  return glyph.length % 2 ? Buffer.concat([glyph, Buffer.alloc(1)]) : glyph;
}

function writeCmap(map) {
  const codes = [...map.keys()].sort((a, b) => a - b);
  const segments = codes.map((code) => [code, code, (map.get(code) - code) & 0xffff]);
  segments.push([0xffff, 0xffff, 1]);
  const count = segments.length;
  const range = 2 ** Math.floor(Math.log2(count)) * 2;
  const body = new Writer().u16(4).u16(16 + count * 8).u16(0).u16(count * 2).u16(range).u16(Math.log2(range / 2)).u16(count * 2 - range);
  segments.forEach(([, end]) => body.u16(end));
  body.u16(0);
  segments.forEach(([start]) => body.u16(start));
  segments.forEach(([, , delta]) => body.u16(delta));
  segments.forEach(() => body.u16(0));
  return new Writer().u16(0).u16(1).u16(3).u16(1).u32(12).bytes(body.done()).done();
}

function writeNames(entries) {
  const table = new Writer().u16(0).u16(entries.length).u16(6 + entries.length * 12);
  const text = new Writer();
  for (const [id, value] of entries) {
    const encoded = Buffer.from(value, "utf16le").swap16();
    table.u16(3).u16(1).u16(0x409).u16(id).u16(encoded.length).u16(text.length);
    text.bytes(encoded);
  }
  return table.bytes(text.done()).done();
}

function checksum(table) {
  const padded = Buffer.concat([table, Buffer.alloc((4 - (table.length % 4)) % 4)]);
  let sum = 0;
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
}

function writeWoff2(tables) {
  const tags = Object.keys(tables).sort();
  // `checkSumAdjustment` di `head` dihitung dari susunan TTF biasa.
  const directory = new Writer().u32(0x00010000).u16(tags.length);
  const range = 2 ** Math.floor(Math.log2(tags.length)) * 16;
  directory.u16(range).u16(Math.log2(range / 16)).u16(tags.length * 16 - range);
  let offset = 12 + tags.length * 16;
  let total = 0;
  for (const tag of tags) {
    const sum = checksum(tables[tag]);
    directory.bytes(Buffer.from(tag, "latin1")).u32(sum).u32(offset).u32(tables[tag].length);
    offset += Math.ceil(tables[tag].length / 4) * 4;
    total = (total + sum) >>> 0;
  }
  tables.head.writeUInt32BE((0xb1b0afba - ((total + checksum(directory.done())) >>> 0)) >>> 0, 8);

  const variable = (value) => {
    const bytes = [value & 0x7f];
    while ((value = Math.floor(value / 128)) > 0) bytes.unshift((value & 0x7f) | 0x80);
    return Buffer.from(bytes);
  };
  // `loca` harus tepat sesudah `glyf`.
  const order = tags.filter((tag) => tag !== "loca").flatMap((tag) => (tag === "glyf" ? ["glyf", "loca"] : [tag]));
  const entries = new Writer();
  for (const tag of order) {
    const known = KNOWN_TAGS.indexOf(tag);
    entries.u8(known | (tag === "glyf" || tag === "loca" ? 0xc0 : 0)).bytes(variable(tables[tag].length));
  }
  const data = Buffer.concat(order.map((tag) => tables[tag]));
  const packed = brotliCompressSync(data, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_SIZE_HINT]: data.length },
  });
  const length = 48 + entries.length + packed.length;
  const padding = (4 - (length % 4)) % 4;
  const header = new Writer().bytes(Buffer.from("wOF2", "latin1")).u32(0x00010000).u32(length + padding).u16(order.length).u16(0);
  header.u32(offset).u32(packed.length).u16(1).u16(0);
  for (let i = 0; i < 5; i++) header.u32(0);
  return Buffer.concat([header.done(), entries.done(), packed, Buffer.alloc(padding)]);
}

// ---------- Merangkai ----------

const tables = readWoff2(SOURCE);
const em = tables.head.readUInt16BE(18);
const sources = readGlyphs(tables.glyf);
const metricCount = tables.hhea.readUInt16BE(34);
const advanceOf = (glyph) => tables.hmtx.readUInt16BE(Math.min(glyph, metricCount - 1) * 4);
const at = normalizedWeight(tables, WEIGHT);

const cmap = new Map();
{
  const subtables = tables.cmap.readUInt16BE(2);
  for (let i = 0; i < subtables; i++) {
    const start = tables.cmap.readUInt32BE(4 + i * 8 + 4);
    if (tables.cmap.readUInt16BE(start) !== 4) continue;
    const count = tables.cmap.readUInt16BE(start + 6) / 2;
    for (let s = 0; s < count; s++) {
      const end = tables.cmap.readUInt16BE(start + 14 + s * 2);
      const first = tables.cmap.readUInt16BE(start + 16 + count * 2 + s * 2);
      const delta = tables.cmap.readUInt16BE(start + 16 + count * 4 + s * 2);
      const rangeAt = start + 16 + count * 6 + s * 2;
      const range = tables.cmap.readUInt16BE(rangeAt);
      for (let code = first; code <= end && code < 0xffff; code++) {
        const raw = range === 0 ? code + delta : tables.cmap.readUInt16BE(rangeAt + range + (code - first) * 2);
        const glyph = range === 0 ? raw & 0xffff : raw === 0 ? 0 : (raw + delta) & 0xffff;
        if (glyph) cmap.set(code, glyph);
      }
    }
  }
}

/** Garis luar dan lebar satu huruf pada ketebalan yang dipilih, dengan bagian-bagiannya sudah digabung. */
function shape(glyph) {
  const source = sources[glyph];
  if (source.parts) {
    const deltas = readDeltas(tables.gvar, glyph, source.parts.length, [], [], at);
    const contours = source.parts.flatMap(({ glyph: part, dx, dy, matrix: [a, b, c, d] }, i) =>
      shape(part).contours.map((contour) =>
        contour.map((p) => ({ x: p.x * a + p.y * c + dx + deltas[i][0], y: p.x * b + p.y * d + dy + deltas[i][1], on: p.on }))
      )
    );
    const n = source.parts.length;
    return { contours, advance: advanceOf(glyph) + deltas[n + 1][0] - deltas[n][0] };
  }
  const n = source.points.length;
  const deltas = readDeltas(tables.gvar, glyph, n, source.ends, source.points, at);
  const points = source.points.map((p, i) => ({ x: p.x + deltas[i][0], y: p.y + deltas[i][1], on: p.on }));
  return { contours: splitContours(points, source.ends), advance: advanceOf(glyph) + deltas[n + 1][0] - deltas[n][0] };
}

const xHeight = bounds(shape(cmap.get("x".codePointAt(0))).contours.flat()).top;
const kept = new Map();
for (const character of TEXT) {
  const code = character.codePointAt(0);
  const glyph = cmap.get(code);
  if (glyph) kept.set(code, glyph);
}

const outlines = sources.map(() => ({ contours: [], advance: 0 }));
outlines.forEach((outline, glyph) => (outline.advance = advanceOf(glyph)));
const drawn = new Set([0, ...kept.values()]);
for (const glyph of drawn) outlines[glyph] = shape(glyph);

// "a" satu tingkat: "d" yang batangnya dipotong setinggi huruf kecil.
{
  const d = shape(cmap.get("d".codePointAt(0)));
  const ascender = bounds(d.contours.flat()).top;
  outlines[cmap.get("a".codePointAt(0))] = {
    advance: d.advance,
    contours: d.contours.map((contour) => contour.map((p) => (p.y > ascender - em * 0.05 ? { ...p, y: xHeight } : p))),
  };
}
for (const glyph of drawn) {
  outlines[glyph].contours = outlines[glyph].contours.map((contour) => {
    const dotted = roundDot(contour, em);
    return dotted === contour ? soften(contour, em * SOFTNESS) : dotted;
  });
}

const glyphs = outlines.map(({ contours }) => writeGlyph(contours));
const loca = new Writer();
let offset = 0;
for (const glyph of glyphs) {
  loca.u32(offset);
  offset += glyph.length;
}
loca.u32(offset);
const all = outlines.flatMap(({ contours }) => contours.flat());
const box = bounds(all);

const head = Buffer.from(tables.head);
[box.left, box.bottom, box.right, box.top].forEach((value, i) => head.writeInt16BE(Math.round(value), 36 + i * 2));
head.writeInt16BE(1, 50);
head.writeUInt32BE(0, 8);
const hhea = Buffer.from(tables.hhea);
hhea.writeUInt16BE(glyphs.length, 34);
hhea.writeUInt16BE(Math.round(Math.max(...outlines.map((o) => o.advance))), 10);
const hmtx = new Writer();
for (const { contours, advance } of outlines) hmtx.u16(Math.round(advance)).i16(contours.length ? bounds(contours.flat()).left : 0);
const maxp = Buffer.from(tables.maxp);
maxp.writeUInt16BE(Math.max(...outlines.map((o) => o.contours.flat().length)), 6);
maxp.writeUInt16BE(Math.max(...outlines.map((o) => o.contours.length)), 8);
maxp.writeUInt16BE(0, 10);
maxp.writeUInt16BE(0, 12);
maxp.writeUInt16BE(0, 28);
maxp.writeUInt16BE(0, 30);
const os2 = Buffer.from(tables["OS/2"]);
os2.writeUInt16BE(WEIGHT, 4);
// GDEF tanpa simpanan variasi: huruf ini satu ketebalan, jadi jarak antarhuruf memakai nilai dasarnya.
const gdef = Buffer.from(tables.GDEF);
if (gdef.readUInt32BE(0) === 0x00010003) gdef.writeUInt32BE(0x00010002, 0);

const file = writeWoff2({
  "OS/2": os2,
  GDEF: gdef,
  GPOS: Buffer.from(tables.GPOS),
  cmap: writeCmap(kept),
  glyf: Buffer.concat(glyphs),
  head,
  hhea,
  hmtx: hmtx.done(),
  loca: loca.done(),
  maxp,
  name: writeNames([
    [0, "Berdasarkan Inter, Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)"],
    [1, FAMILY],
    [2, "Regular"],
    [3, `${FAMILY} ${WEIGHT}`],
    [4, FAMILY],
    [5, "Version 1.000"],
    [6, FAMILY.replaceAll(" ", "")],
    [13, "SIL Open Font License, Version 1.1"],
    [14, "https://openfontlicense.org"],
  ]),
  post: new Writer().u32(0x00030000).bytes(Buffer.from(tables.post.subarray(4, 32))).done(),
});
writeFileSync(OUTPUT, file);
console.log(`${OUTPUT}: ${file.length} byte, ${kept.size} huruf, ketebalan ${WEIGHT} (${at.toFixed(4)})`);
