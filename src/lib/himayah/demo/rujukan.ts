/**
 * Direktori layanan rujukan Kabupaten Bogor untuk pesantren contoh (LP-16; juknis Lampiran 6 dan
 * Tabel 6.2). Keputusan 4 PRD: direktori per kab/kota dikelola Kankemenag dan otomatis dipakai pesantren
 * di wilayahnya; pesantren boleh menambah kontaknya sendiri. Nama lembaga mengikuti jenis layanan di
 * wilayah itu, tetapi alamat, nomor telepon, dan nama petugas penghubung adalah data contoh rekaan.
 * Nomor nasional (129, 110, Telepontren) diambil dari juknis.
 */
import type { LayananRujukanId } from "@/lib/himayah/juknis";

/**
 * Baris Lampiran 6 ditambah LPSK dan KPAI dari Tabel 6.2. Lampiran 6 memuat dinas sosial/dinas PPPA yang
 * tidak ada di Tabel 6.2, sedangkan Tabel 6.2 memuat LPSK dan KPAI yang tidak ada di Lampiran 6.
 */
export type JenisRujukanId =
  | "puskesmas"
  | "rumah-sakit"
  | "uptd-kab"
  | "uptd-prov"
  | "polisi"
  | "psikolog"
  | "bantuan-hukum"
  | "dinas"
  | "kankemenag"
  | "kanwil"
  | "lpsk"
  | "kpai"
  | "sapa"
  | "darurat"
  | "telepontren";

export const JENIS_RUJUKAN: { id: JenisRujukanId; title: string; layanan: LayananRujukanId; lampiran6: boolean }[] = [
  { id: "puskesmas", title: "Puskesmas terdekat", layanan: "kesehatan", lampiran6: true },
  { id: "rumah-sakit", title: "Rumah sakit rujukan / pusat pelayanan terpadu", layanan: "kesehatan", lampiran6: true },
  { id: "uptd-kab", title: "UPTD PPA kabupaten/kota", layanan: "uptd", lampiran6: true },
  { id: "uptd-prov", title: "UPTD PPA provinsi", layanan: "uptd", lampiran6: true },
  { id: "polisi", title: "Kepolisian — Unit PPA", layanan: "polisi", lampiran6: true },
  { id: "psikolog", title: "Psikolog / layanan kesehatan jiwa", layanan: "psikolog", lampiran6: true },
  { id: "bantuan-hukum", title: "Lembaga bantuan hukum", layanan: "hukum", lampiran6: true },
  { id: "dinas", title: "Dinas sosial / dinas PPPA", layanan: "uptd", lampiran6: true },
  { id: "kankemenag", title: "Kantor Kemenag kabupaten/kota", layanan: "kemenag", lampiran6: true },
  { id: "kanwil", title: "Kanwil Kemenag provinsi", layanan: "kemenag", lampiran6: true },
  { id: "lpsk", title: "Lembaga Perlindungan Saksi dan Korban", layanan: "lpsk", lampiran6: false },
  { id: "kpai", title: "KPAI / komisi perlindungan anak daerah", layanan: "kpai", lampiran6: false },
  { id: "sapa", title: "Layanan nasional SAPA 129", layanan: "sapa", lampiran6: true },
  { id: "darurat", title: "Nomor darurat kepolisian", layanan: "polisi", lampiran6: true },
  { id: "telepontren", title: "Telepontren Kementerian Agama", layanan: "kemenag", lampiran6: true },
];

export function jenisRujukan(id: JenisRujukanId) {
  return JENIS_RUJUKAN.find((item) => item.id === id) ?? JENIS_RUJUKAN[0]!;
}

/** Asal entri: direktori wilayah Kankemenag (keputusan 4 PRD), tambahan pesantren, atau layanan nasional. */
export type SumberDirektori = "kankemenag" | "pesantren" | "nasional";

export const SUMBER_DIREKTORI_LABEL: Record<SumberDirektori, string> = {
  kankemenag: "Direktori Kankemenag",
  pesantren: "Ditambahkan pesantren",
  nasional: "Layanan nasional",
};

export interface DirektoriRujukan {
  id: string;
  jenis: JenisRujukanId;
  nama: string;
  alamat: string;
  kontak: string;
  /** Nama petugas penghubung (Tabel 6.2: catat nama petugas penghubung UPTD PPA) */
  penghubung?: string;
  /** Tanggal terakhir diverifikasi (YYYY-MM-DD); paling sedikit setahun sekali (Lampiran 6) */
  diverifikasi: string;
  sumber: SumberDirektori;
}

export const DIREKTORI_RUJUKAN: DirektoriRujukan[] = [
  { id: "dr-01", jenis: "puskesmas", nama: "Puskesmas Cibungbulang", alamat: "Jl. Raya Cibungbulang, Kecamatan Cibungbulang", kontak: "0251-000-1101", penghubung: "Bidan Euis Rahmawati", diverifikasi: "2026-11-20", sumber: "pesantren" },
  { id: "dr-02", jenis: "rumah-sakit", nama: "RSUD Leuwiliang", alamat: "Jl. Raya Leuwiliang, Kecamatan Leuwiliang", kontak: "0251-000-1102", penghubung: "Instalasi gawat darurat (24 jam)", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-03", jenis: "uptd-kab", nama: "UPTD PPA Kabupaten Bogor", alamat: "Kompleks Pemerintahan Kabupaten Bogor, Cibinong", kontak: "0811-0000-2201", penghubung: "Ratna Sari, S.Psi.", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-04", jenis: "uptd-prov", nama: "UPTD PPA Provinsi Jawa Barat", alamat: "Kota Bandung", kontak: "0811-0000-2202", penghubung: "Layanan pengaduan", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-05", jenis: "polisi", nama: "Unit PPA Satreskrim Polres Bogor", alamat: "Cibinong, Kabupaten Bogor", kontak: "0251-000-1105", penghubung: "Ipda Dedi Kurnia", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-06", jenis: "psikolog", nama: "Poli psikologi RSUD Leuwiliang", alamat: "Jl. Raya Leuwiliang, Kecamatan Leuwiliang", kontak: "0251-000-1106", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-07", jenis: "psikolog", nama: "Layanan psikologi kampus mitra", alamat: "Kecamatan Dramaga", kontak: "0811-0000-2207", penghubung: "Koordinator layanan konseling", diverifikasi: "2025-10-02", sumber: "pesantren" },
  { id: "dr-08", jenis: "bantuan-hukum", nama: "Posbakum Pengadilan Negeri Cibinong", alamat: "Cibinong, Kabupaten Bogor", kontak: "0251-000-1108", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-09", jenis: "bantuan-hukum", nama: "Lembaga bantuan hukum anak mitra pesantren", alamat: "Kota Bogor", kontak: "0811-0000-2209", penghubung: "Advokat pendamping anak", diverifikasi: "2025-09-15", sumber: "pesantren" },
  { id: "dr-10", jenis: "dinas", nama: "Dinas Pemberdayaan Perempuan dan Perlindungan Anak Kabupaten Bogor", alamat: "Kompleks Pemerintahan Kabupaten Bogor, Cibinong", kontak: "0251-000-1110", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-11", jenis: "dinas", nama: "Dinas Sosial Kabupaten Bogor", alamat: "Kompleks Pemerintahan Kabupaten Bogor, Cibinong", kontak: "0251-000-1111", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-12", jenis: "kankemenag", nama: "Kantor Kementerian Agama Kabupaten Bogor", alamat: "Cibinong, Kabupaten Bogor", kontak: "0251-000-1112", penghubung: "Dra. Siti Rohmah, Seksi PD Pontren", diverifikasi: "2026-11-21", sumber: "kankemenag" },
  { id: "dr-13", jenis: "kanwil", nama: "Kanwil Kementerian Agama Provinsi Jawa Barat", alamat: "Kota Bandung", kontak: "022-000-1113", penghubung: "Drs. Bambang Hermawan, Bidang PD Pontren", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-14", jenis: "lpsk", nama: "Lembaga Perlindungan Saksi dan Korban", alamat: "Jakarta", kontak: "021-000-1114", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-15", jenis: "kpai", nama: "Komisi Perlindungan Anak Daerah Kabupaten Bogor", alamat: "Cibinong, Kabupaten Bogor", kontak: "0811-0000-2215", diverifikasi: "2026-08-14", sumber: "kankemenag" },
  { id: "dr-16", jenis: "sapa", nama: "SAPA 129 Kemen PPPA", alamat: "Layanan nasional, 24 jam", kontak: "129", diverifikasi: "2026-11-24", sumber: "nasional" },
  { id: "dr-17", jenis: "darurat", nama: "Call center Polri", alamat: "Layanan nasional, 24 jam", kontak: "110", diverifikasi: "2026-11-24", sumber: "nasional" },
  { id: "dr-18", jenis: "telepontren", nama: "Telepontren Kementerian Agama", alamat: "WhatsApp, formulir digital", kontak: "0822-2666-1854", diverifikasi: "2026-11-24", sumber: "nasional" },
];
