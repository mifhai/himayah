/**
 * Pesantren contoh untuk prototipe. Semua nama, nomor, dan angka adalah data contoh, bukan data
 * pesantren sungguhan.
 */
import { NATIONAL_HOLIDAYS, type WorkCalendar, type Weekday } from "@/lib/himayah/workdays";

export interface PesantrenProfile {
  id: string;
  nama: string;
  nspp: string;
  alamat: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  yayasan: string;
  telepon: string;
  /** Nomor pengaduan khusus yang dikelola Satgas, bukan nomor pribadi pengasuh (Tabel 5.1) */
  nomorPengaduan: string;
  santri: { putra: number; putri: number; mukim: number };
  /** Sebaran usia santri, untuk materi dan formulir yang sesuai usia */
  usia: { label: string; jumlah: number }[];
  jenjang: string[];
  asrama: { putra: number; putri: number };
  /** Pengasuh asrama (musyrif/musyrifah) yang bertugas */
  pengasuhAsrama: { putra: number; putri: number };
  liburPekanan: Weekday[];
  /** Tanggal akun HIMAYAH aktif: awal hitungan 30 hari langkah awal */
  akunAktif: string;
  pilotSejak: string;
  /** Level PRA awal hasil impor baseline (PR-2) */
  levelAwal: number;
}

export const DEMO_PESANTREN: PesantrenProfile = {
  id: "pp-darul-hikmah",
  nama: "Pondok Pesantren Darul Hikmah",
  nspp: "510032010187",
  alamat: "Jl. Raya Cibungbulang No. 41",
  kecamatan: "Cibungbulang",
  kabupaten: "Kabupaten Bogor",
  provinsi: "Jawa Barat",
  yayasan: "Yayasan Darul Hikmah Cibungbulang",
  telepon: "0251-864-2207",
  nomorPengaduan: "0812-8800-4417",
  santri: { putra: 412, putri: 386, mukim: 742 },
  usia: [
    { label: "7–12 tahun", jumlah: 96 },
    { label: "13–15 tahun", jumlah: 341 },
    { label: "16–18 tahun", jumlah: 298 },
    { label: "Di atas 18 tahun", jumlah: 63 },
  ],
  jenjang: ["Madrasah Diniyah Takmiliyah", "SMP", "MA", "Tahfiz"],
  asrama: { putra: 6, putri: 5 },
  pengasuhAsrama: { putra: 9, putri: 8 },
  liburPekanan: [5],
  akunAktif: "2026-11-11T08:00:00+07:00",
  pilotSejak: "2026-11-11T08:00:00+07:00",
  levelAwal: 2,
};

/** Kalender hari kerja pesantren contoh: libur Jumat, ditambah libur nasional. */
export const PESANTREN_CALENDAR: WorkCalendar = {
  weeklyOff: DEMO_PESANTREN.liburPekanan,
  holidays: NATIONAL_HOLIDAYS,
};

export const DEMO_WILAYAH = {
  kankemenag: "Kankemenag Kabupaten Bogor",
  kanwil: "Kanwil Kemenag Provinsi Jawa Barat",
  ditjen: "Direktorat Jenderal Pesantren",
} as const;
