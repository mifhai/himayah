import type { Cue } from "./cue";
import { clamp01, lerp, smoothstep } from "./math";
import type { SceneState } from "./state";

/** Pemandangan payung untuk tiap bagian halaman depan, berurutan seperti di halaman, dan satu untuk halaman masuk. */
export type ViewId = "pembuka" | "santri" | "tiga-orang" | "orang-tua" | "pengelola" | "satgas" | "tegas" | "bersama" | "masuk";

const TOP = Math.PI / 2;

const BASE: SceneState = {
  azimuth: 0.16,
  elevation: 0.055,
  distance: 10.6,
  fov: 0.42,
  roll: 0,
  targetX: 0,
  targetY: 1.6,
  targetZ: 0,
  shiftX: 0,
  shiftY: 0,
  open: 1,
  tilt: 0,
  heading: 0,
  spin: 0,
  umbrellaX: 0,
  lift: 0,
  rain: 1,
  rainAlpha: 0.5,
  pool: 0.85,
  mirror: 0.16,
  child: 1,
  childX: 0.44,
  childZ: 0.42,
  childFacing: 1.2,
  childLean: 0,
  friend: 0,
  friendX: -0.42,
  friendZ: 0.52,
  adult1: 0,
  adult2: 0,
  adult3: 0,
  parent: 0,
  parentX: -0.46,
  parentZ: 0.4,
  crowd: 0,
  pointerX: 0,
  pointerY: 0,
  gust: 0,
  dial: 0,
  day1: 0,
  day2: 0,
  day3: 0,
  workdays: 0,
  eyeX: 0,
  eyeY: 0,
  eyeZ: 0,
  time: 0,
};

/** Ruang di layar untuk payung, dalam piksel. */
export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface View {
  scene: Partial<SceneState>;
  /** Di tata letak dua kolom payung selalu di kanan teks, kecuali yang memenuhi layar. */
  full?: boolean;
  /** Bagian tinggi layar yang dipakai payung di tata letak dua kolom; bawaannya 0,86 */
  wideHeight?: number;
  /**
   * Lebar dan tinggi benda dalam satuan adegan. Jarak kamera dihitung darinya supaya payung selalu muat di ruangnya.
   * Kosong: jarak kamera tetap dan gambarnya boleh melewati ruang itu.
   */
  fit?: readonly [width: number, height: number];
  wide?: Partial<SceneState>;
  tall?: Partial<SceneState>;
}

/** Payung dilihat dari atas sebagai jam 24 rusuk. */
const JAM: View = {
  fit: [3.3, 3.3],
  scene: { azimuth: 0, elevation: 1.47, targetY: 2.55, child: 0, spin: TOP, dial: 1, rain: 0.55, pool: 0.6, mirror: 0, rainAlpha: 0.4 },
};

const VIEWS: Record<ViewId, View> = {
  pembuka: { fit: [3.35, 3.5], scene: {} },
  santri: {
    scene: { azimuth: 0.24, elevation: -0.95, targetY: 2.35, distance: 2.1, child: 0, spin: 0.35, pool: 0 },
    wide: { fov: 1.45, shiftY: 0.3 },
    tall: { fov: 1.32, shiftY: 0.04 },
  },
  "tiga-orang": {
    fit: [3.35, 3.85],
    scene: { azimuth: 0.1, elevation: 0.1, targetY: 1.5, childX: 0.16, childZ: 0.72, childFacing: 1.5, spin: 0.6, pool: 0.55 },
  },
  "orang-tua": {
    fit: [3.6, 3.8],
    scene: { azimuth: 0.2, targetX: 0.18, targetY: 1.54, childX: 0.5, childZ: 0.5, childFacing: 2.2, parent: 1, tilt: 0.19, heading: 0.1, spin: 0.9, rain: 0.85 },
  },
  pengelola: {
    fit: [3.35, 3.5],
    scene: { azimuth: 0.3, open: 0, child: 0, rain: 0, pool: 0, spin: 1.2, childX: 0.46, childZ: 0.55 },
  },
  satgas: JAM,
  masuk: { ...JAM, wideHeight: 0.68 },
  tegas: {
    scene: { azimuth: 0, elevation: 1.32, targetY: 2.55, child: 0, spin: TOP + 1.1, dial: 1, day1: 1, day2: 1, day3: 1, workdays: 1, rain: 0.2, pool: 0.9, mirror: 0, rainAlpha: 0.4 },
    wide: { shiftX: 0.34, distance: 7.2 },
    tall: { distance: 8 },
  },
  bersama: {
    full: true,
    scene: { azimuth: -0.35, elevation: 0.98, targetY: 1.6, child: 0, spin: TOP + 2, rain: 0, pool: 0, mirror: 0, crowd: 1 },
    wide: { distance: 19, fov: 0.48 },
    tall: { distance: 21, fov: 0.42 },
  },
};

/** Ruang payung di tata letak dua kolom: separuh kanan layar. */
function wideFrame({ full, wideHeight = 0.86 }: View, width: number, height: number): Frame {
  if (full) return { left: 0, top: 0, width, height };
  return { left: width * 0.53, top: height * 0.07, width: width * 0.45, height: height * wideHeight };
}

/**
 * Keadaan adegan untuk satu bagian. `tallFrame` adalah celah yang terlihat di tata letak satu kolom; `null` berarti
 * tata letak dua kolom.
 */
export function viewState(id: ViewId, width: number, height: number, tallFrame: Frame | null): SceneState {
  const view = VIEWS[id];
  const state: SceneState = { ...BASE, ...view.scene, ...(tallFrame ? view.tall : view.wide) };
  const frame = tallFrame ?? wideFrame(view, width, height);
  state.shiftX += ((frame.left + frame.width / 2) / width) * 2 - 1;
  state.shiftY += 1 - ((frame.top + frame.height / 2) / height) * 2;
  if (view.fit) {
    // Satuan adegan per piksel pada jarak 1, untuk sisi layar yang lebih pendek (lihat `fov` di state.ts).
    const unit = (2 * Math.tan(state.fov / 2)) / Math.min(width, height);
    state.distance = Math.max(view.fit[0] / (frame.width * unit), view.fit[1] / (frame.height * unit));
  }
  return state;
}

const KEYS = Object.keys(BASE) as (keyof SceneState)[];

export function mix(out: SceneState, from: SceneState, to: SceneState, t: number): SceneState {
  for (const key of KEYS) out[key] = lerp(from[key], to[key], t);
  return out;
}

export function approach(state: SceneState, target: SceneState, amount: number): void {
  for (const key of KEYS) state[key] = lerp(state[key], target[key], amount);
}

/** Berapa banyak putaran jam yang terisi untuk tiap tahap penanganan. */
const STAGE_FILL: readonly (readonly [day1: number, day2: number, day3: number, workdays: number])[] = [
  [1 / 24, 0, 0, 0],
  [1, 0, 0, 0],
  [1, 1, 1, 0],
  [1, 1, 1, 1],
  [1, 1, 1, 1],
];

/** Menerapkan pilihan pembaca pada pemandangan yang sedang dibuka. */
export function applyCue(state: SceneState, id: ViewId, cue: Cue): void {
  if (id === "tiga-orang") {
    const count = cue.people.filter(Boolean).length;
    state.adult1 = cue.people[0] ? 1 : 0;
    state.adult2 = cue.people[1] ? 1 : 0;
    state.adult3 = cue.people[2] ? 1 : 0;
    state.pool = 0.45 + count * 0.18;
    state.rain = 1 - count * 0.12;
  } else if (id === "pengelola") {
    state.open = cue.steps / 5;
    // Payung lengkap: hujan boleh datang, santri di bawahnya tetap kering.
    const ready = cue.steps >= 5 ? 1 : 0;
    state.child = ready;
    state.friend = ready;
    state.rain = ready * 0.7;
    state.pool = ready * 0.85;
  } else if (id === "satgas") {
    const [day1, day2, day3, workdays] = STAGE_FILL[cue.stage] ?? [0, 0, 0, 0];
    state.day1 = day1;
    state.day2 = day2;
    state.day3 = day3;
    state.workdays = workdays;
    if (cue.stage >= 4) {
      // Sampai pulih: hujan reda dan lukisan payungnya kembali.
      state.dial = 0;
      state.rain = 0.05;
      state.pool = 1;
    }
  } else if (id === "masuk") {
    state.day1 = state.day2 = state.day3 = cue.day ?? 0;
  }
}

/**
 * Pembuka: santri kecil sendirian di tengah hujan, lalu payung datang dan terbuka di atasnya. `progress` 0 sampai 1.
 * Di layar lebar payungnya turun dari atas. Di tata letak satu kolom judulnya ada di atas, jadi payungnya meluncur dari
 * samping supaya tidak lewat di belakang tulisan.
 */
export function applyIntro(state: SceneState, progress: number, wide: boolean): void {
  if (progress >= 1) return;
  const arrive = 1 - Math.pow(1 - clamp01((progress - 0.16) / 0.42), 3);
  const bloom = clamp01((progress - 0.44) / 0.5);
  // Terbuka sedikit melewati penuh, lalu kembali, seperti payung sungguhan yang dihentakkan.
  const open = bloom <= 0 ? 0 : 1 - Math.pow(2, -9 * bloom) * Math.cos(bloom * Math.PI * 2.1);
  if (wide) {
    state.lift = lerp(3.4, 0, arrive);
  } else {
    state.umbrellaX = lerp(3.2, 0, arrive);
    state.tilt = lerp(0.34, 0, arrive);
  }
  state.open = Math.max(state.open * open, 0);
  state.pool *= smoothstep(0.55, 0.95, progress);
  state.childLean = lerp(0.12, 0, smoothstep(0.5, 0.8, progress));
  state.spin -= (1 - smoothstep(0.1, 0.95, progress)) * 0.9;
}
