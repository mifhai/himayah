/**
 * Fitur HIMAYAH (`docs/prd-himayah-satgas.md` bagian 5). Halaman menandai fitur yang diwujudkannya dengan `FeatureTag`,
 * supaya prototipe bisa dicocokkan dengan PRD.
 */
export const PRD_FEATURES = {
  1: "Formulir lapor",
  2: "Lacak laporan",
  3: "Catat laporan",
  4: "Terima dan tugaskan",
  5: "Berkas kasus",
  6: "Tenggat dan pengingat",
  7: "Tim kasus",
  8: "Pelindungan dan rujukan",
  9: "Keputusan dan penutupan",
  10: "Kartu pesantren dan satpen",
  11: "Angka wilayah",
  12: "Akun dan jejak akses",
} as const;

export type FeatureId = keyof typeof PRD_FEATURES;
