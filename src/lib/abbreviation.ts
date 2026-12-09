/**
 * Kepanjangan singkatan yang tampil di layar. Sumbernya glosarium proyek (keputusan K-130 di paket
 * laporan database) dan istilah resmi Kementerian Agama untuk NSPP.
 *
 * SPSA sengaja tidak ada: artinya masih ditanyakan ke Ditjen (K-08), jadi ditulis singkatannya
 * saja. Jangan menebak kepanjangan; singkatan baru masuk ke sini sesudah artinya dipastikan.
 */
export const ABBREVIATION = {
  // Anak usia sekolah yang tercatat di pesantren tetapi tidak di sekolah formal (rekap Santri).
  ATS: "Anak Tidak Sekolah",
  BAP: "Berita Acara Pendataan",
  // Istilah perizinan nasional (PP 16/2021 dan OSS), dipakai di tab Sarpras dan Unit Usaha (X-2 audit
  // produk). Kepanjangan resmi, bukan tebakan; NSDT belum masuk karena artinya belum dipastikan.
  NIB: "Nomor Induk Berusaha",
  PBG: "Persetujuan Bangunan Gedung",
  PIRT: "Pangan Industri Rumah Tangga",
  SLF: "Sertifikat Laik Fungsi",
  SLHS: "Sertifikat Laik Higiene Sanitasi",
  // Juknis HIMAYAH Bab IV C butir 2 menulisnya lengkap: surat keterangan catatan kepolisian.
  SKCK: "Surat Keterangan Catatan Kepolisian",
  LPQ: "Lembaga Pendidikan Al-Qur'an",
  MDT: "Madrasah Diniyah Takmiliyah",
  NSPP: "Nomor Statistik Pondok Pesantren",
  PDF: "Pendidikan Diniyah Formal",
  PKPPS: "Pendidikan Kesetaraan Pondok Pesantren Salafiyah",
  // Akronim yang ditulis seperti kata. Kepanjangannya sudah dipakai di rekap Ustadz.
  Rombel: "Rombongan Belajar",
  Satminkal: "Satuan Administrasi Pangkal",
  Satpen: "Satuan Pendidikan",
  SPM: "Satuan Pendidikan Muadalah",
  Tendik: "Tenaga Kependidikan",
  // Bentuk LPQ. Disetujui Miftah 20 November 2026 (keputusan 19 audit admin); ejaannya mengikuti LPQ.
  TKQ: "Taman Kanak-Kanak Al-Qur'an",
  TPQ: "Taman Pendidikan Al-Qur'an",
} as const;

export type Abbreviation = keyof typeof ABBREVIATION;

export const isAbbreviation = (text: string): text is Abbreviation => text in ABBREVIATION;

/**
 * Nama lengkap diikuti singkatannya, mis. "Berita Acara Pendataan (BAP)". Dipakai pada penyebutan
 * pertama di sebuah layar; sesudahnya cukup singkatannya.
 */
export const withExpansion = (term: Abbreviation) => `${ABBREVIATION[term]} (${term})`;

/**
 * Singkatan di awal sebuah label beserta sisanya, mis. "MDT Ula" menjadi MDT dan " Ula". Kosong
 * bila labelnya tidak diawali singkatan yang dikenal, mis. "SPSA Wustha".
 */
export function splitAbbreviation(label: string): { term: Abbreviation; rest: string } | null {
  const [first = ""] = label.split(" ");
  return isAbbreviation(first) ? { term: first, rest: label.slice(first.length) } : null;
}
