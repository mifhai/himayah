import type { Vec3 } from "./math";

/** Keadaan adegan payung. Semuanya angka, supaya dua keadaan bisa dicampur begitu saja saat halaman digulir. */
export interface SceneState {
  // Kamera: berputar mengelilingi titik `target`; sudut dalam radian.
  azimuth: number;
  /** Negatif: dari bawah payung. Nol: dari samping. Mendekati π/2: dari atas. */
  elevation: number;
  distance: number;
  /** Sudut pandang untuk sisi layar yang lebih pendek */
  fov: number;
  roll: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  /** Geseran gambar di layar, -1 sampai 1 */
  shiftX: number;
  shiftY: number;

  // Payung
  open: number;
  tilt: number;
  heading: number;
  spin: number;
  umbrellaX: number;
  /** Terangkat dari lantai: payung turun dari atas di pembuka halaman */
  lift: number;

  // Cuaca
  rain: number;
  rainAlpha: number;
  /** Terangnya lantai kering di bawah payung */
  pool: number;
  /** Kuatnya pantulan di lantai basah */
  mirror: number;

  // Orang-orangan: 0 tidak ada, 1 ada
  child: number;
  childX: number;
  childZ: number;
  childFacing: number;
  childLean: number;
  friend: number;
  friendX: number;
  friendZ: number;
  adult1: number;
  adult2: number;
  adult3: number;
  parent: number;
  parentX: number;
  parentZ: number;

  /** Payung-payung lain di sekitarnya */
  crowd: number;
  /** Letak kursor di layar (-1 sampai 1) dan kuatnya sapuan pada kerumunan payung */
  pointerX: number;
  pointerY: number;
  gust: number;

  // Payung sebagai jam
  dial: number;
  day1: number;
  day2: number;
  day3: number;
  workdays: number;

  // Dihitung saat menggambar
  eyeX: number;
  eyeY: number;
  eyeZ: number;
  time: number;
}

interface PersonLook {
  top: Vec3;
  bottom: Vec3;
  cover: Vec3;
}

export interface SceneColors {
  /** Lima warna untuk tiap corak payung: dasar, gelap, kelopak, cincin, aksen */
  palette: Float32Array;
  inner: Vec3;
  innerGlow: Vec3;
  shade: Vec3;
  strut: Float32Array;
  dial: Float32Array;
  wood: Vec3;
  handle: Vec3;
  skin: Vec3;
  rain: Vec3;
  pool: Vec3;
  shadow: Vec3;
  people: Record<"child" | "friend" | "mother" | "teacher" | "outsider" | "father", PersonLook>;
}
