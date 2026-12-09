/*
 * Simbol Naungan yang dibentuk partikel hero: bingkai kubah dan buaian emas dari logo HIMAYAH dengan
 * hati di tengahnya, tanpa dua figur santrinya. Jalurnya ditulis dalam koordinat logo
 * (`public/images/logo-only.svg`, kotak 800 x 960) lalu diubah ke satuan jari-jari simbol: titik
 * (400, 486) menjadi pusat dan 456 satuan logo menjadi 1. Modul ini hanya berhitung, tanpa DOM.
 */

export type Tint = "gold" | "cream" | "mint" | "coral";

export interface Point {
  x: number;
  y: number;
}

interface CurveSegment {
  kind: "curve";
  from: Point;
  c1: Point;
  c2: Point;
  to: Point;
}

export type Segment = { kind: "line"; from: Point; to: Point } | CurveSegment;

/** Bagian simbol yang siap digambar sebagai garis tipis di bawah partikel. */
export interface SymbolPart {
  segments: readonly Segment[];
  /** Bidang yang diisi partikel, bukan hanya garis tepinya. */
  fill: boolean;
  /** Ikut berdenyut bersama hati. */
  pulse: boolean;
}

/** Titik tujuan satu partikel, dalam satuan jari-jari simbol. */
export interface SymbolTarget extends Point {
  pulse: boolean;
  tint: Tint;
}

interface PartSpec {
  /** Jalur SVG dengan perintah absolut M, L, C, dan Z saja. */
  d: string;
  /** Bagian dari seluruh partikel simbol. */
  weight: number;
  /** Peluang tiap warna partikel, jumlahnya 1. */
  tints: readonly (readonly [Tint, number])[];
  fill?: boolean;
  pulse?: boolean;
}

interface PreparedPart {
  spec: PartSpec;
  segments: Segment[];
  pieces: Piece[];
  length: number;
}

/** Potongan lurus hasil pemecahan jalur, untuk mengambil titik menurut panjang jalur. */
interface Piece {
  from: Point;
  to: Point;
  /** Panjang jalur sebelum potongan ini. */
  start: number;
  length: number;
}

const ORIGIN_X = 400;
const ORIGIN_Y = 486;
const UNIT = 456;
/** Banyak potongan lurus per kurva saat menghitung panjang jalur. */
const CURVE_STEPS = 24;
/** Sebaran acak titik di sekitar garis, supaya garis partikel tidak terlalu kaku. */
const JITTER = 0.012;

const HEART =
  "M 400 571 C 348 536 309 497 314 457 C 318 425 344 409 367 412 C 384 413 395 425 400 438 " +
  "C 405 425 416 413 433 412 C 456 409 482 425 486 457 C 491 497 452 536 400 571 Z";

const SPECS: readonly PartSpec[] = [
  // Bingkai kubah luar dan dalam, terbuka di bawah seperti pada logo.
  {
    d:
      "M 85 720 L 85 470 C 85 420 120 385 172 368 C 146 330 136 290 160 240 C 200 150 345 100 400 30 " +
      "C 455 100 600 150 640 240 C 664 290 654 330 628 368 C 680 385 715 420 715 470 L 715 720",
    weight: 0.3,
    tints: [
      ["gold", 0.55],
      ["cream", 0.33],
      ["mint", 0.12],
    ],
  },
  {
    d:
      "M 150 790 L 150 488 C 150 452 178 428 238 412 C 214 370 204 322 226 272 C 260 200 350 158 400 108 " +
      "C 450 158 540 200 574 272 C 596 322 586 370 562 412 C 622 428 650 452 650 488 L 650 790",
    weight: 0.2,
    tints: [
      ["cream", 0.5],
      ["gold", 0.35],
      ["mint", 0.15],
    ],
  },
  // Buaian emas berbentuk sabit yang menopang kubah.
  {
    d: "M 35 568 C 55 790 215 940 410 942 C 600 944 745 800 775 545",
    weight: 0.15,
    tints: [
      ["gold", 0.88],
      ["cream", 0.12],
    ],
  },
  {
    d: "M 35 568 C 100 770 250 878 410 880 C 580 882 715 770 775 545",
    weight: 0.11,
    tints: [
      ["gold", 0.88],
      ["cream", 0.12],
    ],
  },
  // Hati koral di tengah: garis tepinya lalu isinya.
  {
    d: HEART,
    weight: 0.16,
    tints: [
      ["coral", 0.72],
      ["cream", 0.28],
    ],
    pulse: true,
  },
  {
    d: HEART,
    weight: 0.08,
    tints: [
      ["coral", 0.8],
      ["cream", 0.2],
    ],
    fill: true,
    pulse: true,
  },
];

function toUnit(x: number, y: number): Point {
  return { x: (x - ORIGIN_X) / UNIT, y: (y - ORIGIN_Y) / UNIT };
}

/** Pusat denyut hati, dalam satuan jari-jari simbol. */
export const PULSE_CENTER: Point = toUnit(400, 490);

function parsePath(d: string): Segment[] {
  const tokens = d.match(/[MLCZ]|-?\d*\.?\d+/g) ?? [];
  const segments: Segment[] = [];
  let index = 0;
  let command = "";
  let start: Point = { x: 0, y: 0 };
  let current = start;
  const read = (): Point => {
    const x = Number(tokens[index++]);
    const y = Number(tokens[index++]);
    return toUnit(x, y);
  };

  while (index < tokens.length) {
    const token = tokens[index] ?? "";
    if (/^[MLCZ]$/.test(token)) {
      command = token;
      index++;
    }
    if (command === "M") {
      start = read();
      current = start;
      // Pasangan angka sesudah M tanpa huruf perintah dibaca sebagai L, seperti aturan SVG.
      command = "L";
    } else if (command === "L") {
      const to = read();
      segments.push({ kind: "line", from: current, to });
      current = to;
    } else if (command === "C") {
      const c1 = read();
      const c2 = read();
      const to = read();
      segments.push({ kind: "curve", from: current, c1, c2, to });
      current = to;
    } else if (command === "Z") {
      if (current.x !== start.x || current.y !== start.y) segments.push({ kind: "line", from: current, to: start });
      current = start;
      command = "";
    } else {
      break;
    }
  }
  return segments;
}

function bezier({ from, c1, c2, to }: CurveSegment, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const e = t * t * t;
  return {
    x: a * from.x + b * c1.x + c * c2.x + e * to.x,
    y: a * from.y + b * c1.y + c * c2.y + e * to.y,
  };
}

function flatten(segments: readonly Segment[]): Piece[] {
  const pieces: Piece[] = [];
  let total = 0;
  const add = (from: Point, to: Point) => {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    if (length === 0) return;
    pieces.push({ from, to, start: total, length });
    total += length;
  };
  for (const segment of segments) {
    if (segment.kind === "line") {
      add(segment.from, segment.to);
      continue;
    }
    let previous = segment.from;
    for (let step = 1; step <= CURVE_STEPS; step++) {
      const next = bezier(segment, step / CURVE_STEPS);
      add(previous, next);
      previous = next;
    }
  }
  return pieces;
}

function pointAt(pieces: readonly Piece[], distance: number): Point {
  let low = 0;
  let high = pieces.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if ((pieces[middle]?.start ?? 0) <= distance) low = middle;
    else high = middle - 1;
  }
  const piece = pieces[low];
  if (!piece) return { x: 0, y: 0 };
  const f = Math.min(Math.max((distance - piece.start) / piece.length, 0), 1);
  return { x: piece.from.x + (piece.to.x - piece.from.x) * f, y: piece.from.y + (piece.to.y - piece.from.y) * f };
}

/** Uji titik di dalam bidang tertutup dengan menghitung perpotongan sinar ke kanan. */
function contains(pieces: readonly Piece[], x: number, y: number): boolean {
  let inside = false;
  for (const { from, to } of pieces) {
    if (from.y > y !== to.y > y && x < from.x + ((y - from.y) * (to.x - from.x)) / (to.y - from.y)) inside = !inside;
  }
  return inside;
}

function pickTint(tints: PartSpec["tints"]): Tint {
  let roll = Math.random();
  for (const [tint, chance] of tints) {
    roll -= chance;
    if (roll <= 0) return tint;
  }
  return tints[0]?.[0] ?? "gold";
}

let prepared: PreparedPart[] | null = null;

/** Jalur diurai sekali saat pertama dipakai, bukan saat modul dimuat di server. */
function prepare(): PreparedPart[] {
  prepared ??= SPECS.map((spec) => {
    const segments = parsePath(spec.d);
    const pieces = flatten(segments);
    const last = pieces[pieces.length - 1];
    return { spec, segments, pieces, length: last ? last.start + last.length : 0 };
  });
  return prepared;
}

export function symbolParts(): SymbolPart[] {
  return prepare().map(({ spec, segments }) => ({
    segments,
    fill: spec.fill === true,
    pulse: spec.pulse === true,
  }));
}

/**
 * Titik tujuan partikel: tersebar rata di sepanjang garis, dan acak di dalam bidang yang diisi.
 * Jumlahnya bisa sedikit berbeda dari `count` karena dibagi per bagian lalu dibulatkan.
 */
export function symbolTargets(count: number): SymbolTarget[] {
  const parts = prepare();
  const totalWeight = parts.reduce((sum, part) => sum + part.spec.weight, 0);
  const targets: SymbolTarget[] = [];

  for (const { spec, pieces, length } of parts) {
    const share = Math.max(2, Math.round((count * spec.weight) / totalWeight));
    const pulse = spec.pulse === true;

    if (spec.fill) {
      let left = Infinity;
      let top = Infinity;
      let right = -Infinity;
      let bottom = -Infinity;
      for (const { from } of pieces) {
        left = Math.min(left, from.x);
        right = Math.max(right, from.x);
        top = Math.min(top, from.y);
        bottom = Math.max(bottom, from.y);
      }
      for (let made = 0, tries = 0; made < share && tries < share * 60; tries++) {
        const x = left + Math.random() * (right - left);
        const y = top + Math.random() * (bottom - top);
        if (!contains(pieces, x, y)) continue;
        targets.push({ x, y, pulse, tint: pickTint(spec.tints) });
        made++;
      }
      continue;
    }

    for (let index = 0; index < share; index++) {
      const point = pointAt(pieces, (length * (index + 0.2 + Math.random() * 0.6)) / share);
      targets.push({
        x: point.x + (Math.random() - 0.5) * JITTER,
        y: point.y + (Math.random() - 0.5) * JITTER,
        pulse,
        tint: pickTint(spec.tints),
      });
    }
  }
  return targets;
}
