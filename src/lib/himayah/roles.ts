/**
 * Peran di HIMAYAH. Akses mengikuti kebutuhan penanganan (need-to-know, juknis Bab II C5), bukan
 * jabatan: peran pesantren hanya melihat pesantrennya sendiri, peran wilayah hanya melihat angka
 * agregat, kecuali laporan langsung dan laporan kasus berat (PRD bagian 8).
 *
 * Santri, orang tua, dan pelapor lain tidak punya akun: mereka memakai halaman publik `/lapor`,
 * `/lacak`, dan `/survei`.
 */
export const ROLES = [
  "pimpinan",
  "operator",
  "ketua_satgas",
  "anggota_satgas",
  "personel",
  "kankemenag",
  "kanwil",
  "ditjen",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  pimpinan: "Pimpinan Pesantren",
  operator: "Operator Pesantren",
  ketua_satgas: "Ketua Satgas PPK",
  anggota_satgas: "Anggota Satgas PPK",
  personel: "Personel",
  kankemenag: "Kankemenag Kab/Kota",
  kanwil: "Kanwil Kemenag",
  ditjen: "Ditjen Pesantren",
};

/** Satu kalimat tentang yang boleh dilihat peran ini, untuk pemilih peran di mode prototipe. */
export const ROLE_SCOPE_NOTE: Record<Role, string> = {
  pimpinan: "Semua modul pesantren; register kasus kecuali kasus yang melibatkan dirinya.",
  operator: "Data kelembagaan, SAFEGUARD, SAFEINDEKS, dan Rapor PRA. Tanpa akses ke kasus.",
  ketua_satgas: "Seluruh register kasus pesantren, kanal pelaporan, dan SAFEINDEKS.",
  anggota_satgas: "Hanya kasus yang ditugaskan kepadanya.",
  personel: "Pakta komitmen sendiri dan formulir penerusan laporan 1 × 24 jam.",
  kankemenag: "Angka agregat wilayah, laporan langsung, laporan kasus berat, dan verifikasi.",
  kanwil: "Angka agregat provinsi dan laporan kasus berat dengan nomor kasus.",
  ditjen: "Angka agregat nasional, instrumen PRA, dan penetapan level.",
};

export type RoleScope = "pesantren" | "wilayah";

export const ROLE_SCOPE: Record<Role, RoleScope> = {
  pimpinan: "pesantren",
  operator: "pesantren",
  ketua_satgas: "pesantren",
  anggota_satgas: "pesantren",
  personel: "pesantren",
  kankemenag: "wilayah",
  kanwil: "wilayah",
  ditjen: "wilayah",
};

export const ALL_ROLES: readonly Role[] = ROLES;
export const PESANTREN_ROLES: readonly Role[] = ROLES.filter((role) => ROLE_SCOPE[role] === "pesantren");
export const WILAYAH_ROLES: readonly Role[] = ROLES.filter((role) => ROLE_SCOPE[role] === "wilayah");
/** Peran yang boleh membuka isi kasus di pesantren. */
export const CASE_ROLES: readonly Role[] = ["pimpinan", "ketua_satgas", "anggota_satgas"];

export function isPesantrenRole(role: Role): boolean {
  return ROLE_SCOPE[role] === "pesantren";
}

/**
 * Peran yang boleh membuka tiap halaman. Menu samping dan `RoleGate` membaca daftar yang sama,
 * supaya halaman yang tidak ada di menu juga tertutup bila alamatnya diketik langsung.
 */
export const ROUTE_ROLES = {
  "/dashboard": ALL_ROLES,
  "/notifikasi": ALL_ROLES,
  "/pustaka": ALL_ROLES,

  "/safeguard/kebijakan": ["pimpinan", "operator", "ketua_satgas"],
  "/safeguard/tata-tertib": ["pimpinan", "operator", "ketua_satgas"],
  "/safeguard/kode-etik": ["pimpinan", "operator", "ketua_satgas", "anggota_satgas", "personel"],
  "/safeguard/satgas": ["pimpinan", "operator", "ketua_satgas", "anggota_satgas"],
  "/safeguard/personel": ["pimpinan", "operator"],
  "/safeguard/rekrutmen": ["pimpinan", "operator"],
  "/safeguard/pelatihan": ["pimpinan", "operator", "ketua_satgas"],
  "/safeguard/orang-tua": ["pimpinan", "operator", "ketua_satgas"],
  "/safeguard/titik-rawan": ["pimpinan", "operator", "ketua_satgas", "anggota_satgas"],

  "/safelapor": CASE_ROLES,
  "/safelapor/kasus": CASE_ROLES,
  "/safelapor/catat": ["ketua_satgas", "anggota_satgas", "personel"],
  "/safelapor/kanal": ["pimpinan", "operator", "ketua_satgas"],
  "/safelapor/rujukan": ["pimpinan", "ketua_satgas", "anggota_satgas"],

  "/safeindeks": ["pimpinan", "operator", "ketua_satgas"],
  "/safeindeks/rtl": ["pimpinan", "operator", "ketua_satgas"],
  "/safeindeks/survei": ["pimpinan", "operator", "ketua_satgas"],
  "/safeindeks/laporan-semesteran": ["pimpinan", "operator", "ketua_satgas"],

  "/rapor-pra": ["pimpinan", "operator"],

  "/pengaturan/profil": ["pimpinan", "operator"],
  "/pengaturan/akun": ["pimpinan", "operator"],
  "/pengaturan/jejak-akses": ["pimpinan", "ketua_satgas", "kankemenag"],
  "/pengaturan/instrumen": ["ditjen"],
  "/pengaturan/kalender": ["ditjen"],

  "/pantauan/pesantren": WILAYAH_ROLES,
  "/pantauan/laporan-langsung": ["kankemenag"],
  "/pantauan/kasus-berat": WILAYAH_ROLES,
  "/pantauan/laporan-semesteran": ["kankemenag", "kanwil"],
  "/pantauan/verifikasi": ["kankemenag", "ditjen"],
  "/pantauan/pesantren-sahabat": WILAYAH_ROLES,
  "/pantauan/rujukan": ["kankemenag"],
} as const satisfies Record<string, readonly Role[]>;

export type AppRoute = keyof typeof ROUTE_ROLES;

export function canOpen(role: Role, route: AppRoute): boolean {
  return (ROUTE_ROLES[route] as readonly Role[]).includes(role);
}
