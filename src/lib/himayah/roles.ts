/**
 * Peran akun HIMAYAH. Perannya sedikit karena yang membedakan hak lihat adalah lembaganya dan undangan per kasus
 * (`aksesKasus` di `kasus.ts`), bukan jabatan. Penanggung jawab dan pendamping korban ditunjuk per kasus, jadi bukan
 * peran akun.
 *
 * Operator dan pimpinan pesantren tidak punya akun: mereka bekerja di SIMTREN. Santri, orang tua, dan masyarakat
 * melapor di `/lapor` dan mengecek status di `/lacak`, tanpa akun.
 */
import type { LembagaKind } from "@/lib/himayah/lembaga";

export const ROLES = ["koordinator", "anggota", "pemantau", "admin"] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  koordinator: "Koordinator",
  anggota: "Anggota",
  pemantau: "Pemantau",
  admin: "Admin Ditjen",
};

export const ROLE_NOTE: Record<Role, string> = {
  koordinator: "Menerima undangan kasus, menunjuk petugas, dan mengelola akun lembaganya.",
  anggota: "Mengerjakan kasus yang ditugaskan kepadanya.",
  pemantau: "Hanya melihat angka.",
  admin: "Mengelola daftar lembaga dan akun. Tidak bisa membuka kasus.",
};

/** Yang menentukan halaman dan kasus mana yang terbuka: peran, dan lembaga beserta jenisnya. */
export interface Viewer {
  id: string;
  role: Role;
  lembagaId: string;
  kind: LembagaKind;
}

/** Bekerja di kasus: koordinator atau anggota lembaga mana pun. */
export function isSatgas(viewer: Viewer): boolean {
  return viewer.role === "koordinator" || viewer.role === "anggota";
}

/** Koordinator satgas Kemenag: menerima laporan, menunjuk penanggung jawab, dan menjaga tenggat semua kasus. */
export function isKoordinatorKemenag(viewer: Viewer): boolean {
  return viewer.role === "koordinator" && viewer.kind === "kemenag";
}

/**
 * Siapa yang boleh membuka tiap halaman. Menu samping dan `RoleGate` membaca aturan yang sama, supaya halaman yang
 * tidak ada di menu juga tertutup bila alamatnya diketik langsung.
 */
const ROUTE_RULES = {
  "/dashboard": () => true,
  "/laporan": isKoordinatorKemenag,
  "/laporan/catat": isSatgas,
  "/kasus": isSatgas,
  "/pesantren": isKoordinatorKemenag,
  "/angka": (viewer: Viewer) => isKoordinatorKemenag(viewer) || viewer.role === "pemantau",
  "/pengaturan/akun": (viewer: Viewer) => viewer.role === "admin" || viewer.role === "koordinator",
  "/pengaturan/jejak-akses": (viewer: Viewer) => viewer.role === "admin" || isKoordinatorKemenag(viewer),
} as const satisfies Record<string, (viewer: Viewer) => boolean>;

export type AppRoute = keyof typeof ROUTE_RULES;

export function canOpen(viewer: Viewer, route: AppRoute): boolean {
  return ROUTE_RULES[route](viewer);
}
