/*
 * Bentuk benda di adegan payung, dihitung saat adegan dibuat supaya tidak ada berkas model yang diunduh. Tudung dan
 * rangkanya hanya menyimpan koordinat pada payung (rusuk ke berapa, seberapa jauh dari puncak); letaknya di ruang
 * dihitung di shader dari seberapa lebar payung terbuka.
 */

/** Rusuk payung. Dua puluh empat, sebanyak jam dalam sehari: di bagian Satgas payung dibaca sebagai jam. */
export const RIBS = 24;

export interface Mesh {
  data: Float32Array;
  index: Uint16Array;
}

const CANOPY_RINGS = 18;
const CANOPY_STEPS = 4;

/** Tudung: tiap panel di antara dua rusuk. Isi tiap titik: panel, letak melintang (-1 sampai 1), jarak dari puncak. */
export function canopyMesh(): Mesh {
  const data: number[] = [];
  const index: number[] = [];
  const row = CANOPY_STEPS + 1;
  for (let panel = 0; panel < RIBS; panel++) {
    const base = data.length / 3;
    for (let ring = 0; ring <= CANOPY_RINGS; ring++) {
      for (let step = 0; step <= CANOPY_STEPS; step++) {
        data.push(panel, (step / CANOPY_STEPS) * 2 - 1, ring / CANOPY_RINGS);
      }
    }
    for (let ring = 0; ring < CANOPY_RINGS; ring++) {
      for (let step = 0; step < CANOPY_STEPS; step++) {
        const a = base + ring * row + step;
        index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
      }
    }
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

/** Jenis batang di `strutMesh`, dibaca shader. */
const KIND = { rib: 0, thread: 1, stretcher: 2 } as const;

/**
 * Rangka di sisi dalam payung: rusuk, penyangga ke gagang, dan benang yang menyilang antar-rusuk. Isi tiap titik:
 * jenis, letak sepanjang batang, sudut penampang (x, y); rusuk dan jarak di pangkal, rusuk dan jarak di ujung; setengah
 * lebar, warna.
 */
export function strutMesh(): Mesh {
  const data: number[] = [];
  const index: number[] = [];

  const strut = (
    kind: number,
    from: readonly [number, number],
    to: readonly [number, number],
    width: number,
    color: number,
    segments: number
  ) => {
    // Penampang tiga sisi: dua sisi samping dan satu sisi bawah, karena sisi atasnya menempel di kertas.
    const corners = [
      [-1, 0],
      [-0.8, -1],
      [0.8, -1],
      [1, 0],
    ] as const;
    const base = data.length / 10;
    for (let segment = 0; segment <= segments; segment++) {
      for (const [cx, cy] of corners) {
        data.push(kind, segment / segments, cx, cy, from[0], from[1], to[0], to[1], width, color);
      }
    }
    for (let segment = 0; segment < segments; segment++) {
      for (let side = 0; side < 3; side++) {
        const a = base + segment * 4 + side;
        index.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
      }
    }
    // Tutup di ujung luar.
    const end = base + segments * 4;
    index.push(end, end + 1, end + 2, end, end + 2, end + 3);
  };

  for (let rib = 0; rib < RIBS; rib++) {
    strut(KIND.rib, [rib, 0.015], [rib, 1.018], 0.0072, 0, 12);
    strut(KIND.stretcher, [rib, 0.5], [rib, 0], 0.0054, 0, 1);
    // Benang: tiap cincin menyilang ke rusuk berikutnya, naik lalu turun, sehingga membentuk bintang.
    strut(KIND.thread, [rib, 0.15], [rib + 1, 0.22], 0.0032, 1, 1);
    strut(KIND.thread, [rib, 0.22], [rib + 1, 0.15], 0.0032, 1, 1);
    strut(KIND.thread, [rib, 0.24], [rib + 1, 0.33], 0.0036, 2, 1);
    strut(KIND.thread, [rib, 0.33], [rib + 1, 0.24], 0.0036, 2, 1);
    strut(KIND.thread, [rib, 0.36], [rib + 1, 0.36], 0.003, 3, 1);
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

type Profile = readonly (readonly [radius: number, height: number])[];

/** Menghaluskan profil dengan lengkung Catmull-Rom lewat semua titiknya. */
export function smoothProfile(points: Profile, steps: number): Profile {
  const at = (i: number) => points[Math.min(Math.max(i, 0), points.length - 1)] ?? ([0, 0] as const);
  const out: (readonly [number, number])[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let step = 0; step < steps; step++) {
      const t = step / steps;
      const curve = (axis: 0 | 1) =>
        0.5 *
        (2 * p1[axis] +
          (p2[axis] - p0[axis]) * t +
          (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t * t +
          (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * t * t * t);
      out.push([Math.max(curve(0), 0), curve(1)]);
    }
  }
  out.push(at(points.length - 1));
  return out;
}

/** Benda putar, mis. gagang dan orang-orangan. Isi tiap titik: letak, arah permukaan, urutan sepanjang profil. */
export function latheMesh(profile: Profile, segments: number): Mesh {
  const data: number[] = [];
  const index: number[] = [];
  const row = segments + 1;
  profile.forEach(([radius, height], i) => {
    const before = profile[Math.max(i - 1, 0)] ?? [radius, height];
    const after = profile[Math.min(i + 1, profile.length - 1)] ?? [radius, height];
    const dr = after[0] - before[0];
    const dy = after[1] - before[1];
    const length = Math.hypot(dr, dy) || 1;
    for (let segment = 0; segment <= segments; segment++) {
      const angle = (segment / segments) * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      data.push(c * radius, height, s * radius, (c * dy) / length, -dr / length, (s * dy) / length, i / (profile.length - 1));
    }
  });
  for (let i = 0; i < profile.length - 1; i++) {
    for (let segment = 0; segment < segments; segment++) {
      const a = i * row + segment;
      index.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

/** Pipa sepanjang lintasan di bidang xy, untuk kait gagang payung. */
export function tubeMesh(path: Profile, radius: number, segments: number): Mesh {
  const data: number[] = [];
  const index: number[] = [];
  const row = segments + 1;
  path.forEach(([x, y], i) => {
    const before = path[Math.max(i - 1, 0)] ?? [x, y];
    const after = path[Math.min(i + 1, path.length - 1)] ?? [x, y];
    const tx = after[0] - before[0];
    const ty = after[1] - before[1];
    const length = Math.hypot(tx, ty) || 1;
    const nx = -ty / length;
    const ny = tx / length;
    // Ujungnya membulat.
    const round = i === path.length - 1 ? 0.55 : 1;
    for (let segment = 0; segment <= segments; segment++) {
      const angle = (segment / segments) * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      data.push(x + nx * c * radius * round, y + ny * c * radius * round, s * radius * round, nx * c, ny * c, s, i / (path.length - 1));
    }
  });
  for (let i = 0; i < path.length - 1; i++) {
    for (let segment = 0; segment < segments; segment++) {
      const a = i * row + segment;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

/** Bola atau elips dari kutub ke kutub, sebagai profil `latheMesh`. */
export function ellipseProfile(radius: number, height: number, centerY: number, steps: number): Profile {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = Math.PI - (i / steps) * Math.PI;
    return [Math.sin(angle) * radius, centerY + Math.cos(angle) * height] as const;
  });
}
