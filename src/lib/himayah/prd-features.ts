/**
 * Daftar 54 fitur PRD (bagian 6) beserta usulan rilisnya. Halaman menandai fitur yang diwujudkannya
 * dengan `FeatureTag`, supaya product owner bisa mencocokkan prototipe dengan PRD. Rilis 1 adalah yang
 * di PRD disebut "Bulan Pertama".
 */
export type Release = 1 | 2 | 3;

export const RELEASE_LABEL: Record<Release, string> = {
  1: "Rilis 1",
  2: "Rilis 2",
  3: "Rilis 3",
};

export const PRD_FEATURES = {
  "FD-1": { title: "Profil dan data induk pesantren", release: 1 },
  "FD-2": { title: "Akun dan peran berjenjang; verifikasi dua langkah", release: 1 },
  "FD-3": { title: "Daftar personel dan pihak ketiga", release: 1 },
  "FD-4": { title: "Notifikasi aplikasi, email, dan WhatsApp", release: 1 },
  "FD-5": { title: "Jejak akses data kasus", release: 1 },
  "GD-1": { title: "Penyusun Kebijakan Pelindungan Santri", release: 1 },
  "GD-2": { title: "Tinjauan tata tertib", release: 1 },
  "GD-3": { title: "Kode etik dan pakta komitmen digital", release: 1 },
  "GD-4": { title: "Pembentukan Satgas dengan pemeriksaan komposisi", release: 1 },
  "GD-5": { title: "Pengingat peninjauan kebijakan dua tahunan", release: 2 },
  "GD-6": { title: "Konfirmasi penerimaan kebijakan oleh orang tua", release: 2 },
  "GD-7": { title: "Rekrutmen aman sepuluh langkah", release: 2 },
  "GD-8": { title: "Rencana dan rekap pelatihan", release: 2 },
  "GD-9": { title: "Pustaka panduan", release: 2 },
  "GD-10": { title: "Pemetaan titik rawan bersama santri", release: 3 },
  "GD-11": { title: "Materi edukasi santri sesuai usia", release: 3 },
  "LP-1": { title: "Publikasi petugas penerima laporan", release: 1 },
  "LP-2": { title: "Formulir pengaduan daring ramah anak", release: 1 },
  "LP-3": { title: "Mode tablet bersama", release: 1 },
  "LP-4": { title: "Pencatatan laporan langsung, telepon, dan kotak", release: 1 },
  "LP-5": { title: "Kode lacak dan status laporan", release: 1 },
  "LP-6": { title: "Papan informasi kanal siap cetak", release: 1 },
  "LP-7": { title: "Penerusan wajib oleh personel 1 × 24 jam", release: 1 },
  "LP-8": { title: "Jalur langsung ke Kankemenag", release: 1 },
  "LP-9": { title: "Register kasus rahasia", release: 1 },
  "LP-10": { title: "Alur penanganan dengan tenggat dan eskalasi", release: 1 },
  "LP-11": { title: "Daftar periksa pelindungan segera", release: 1 },
  "LP-12": { title: "Deklarasi konflik kepentingan", release: 1 },
  "LP-13": { title: "Laporan kasus berat 7 hari kerja", release: 1 },
  "LP-14": { title: "Asesmen dan kualifikasi peristiwa", release: 2 },
  "LP-15": { title: "Kronologi dan berita acara", release: 2 },
  "LP-16": { title: "Direktori dan pencatatan rujukan", release: 2 },
  "LP-17": { title: "Pilihan sanksi dan sembilan larangan", release: 2 },
  "LP-18": { title: "Rencana pemulihan korban", release: 2 },
  "LP-19": { title: "Pemulihan lingkungan dan tinjauan pascakasus", release: 2 },
  "LP-20": { title: "Integrasi Telepontren", release: 3 },
  "LP-21": { title: "Panduan komunikasi publik", release: 3 },
  "IX-1": { title: "Penilaian mandiri 30 pernyataan", release: 1 },
  "IX-2": { title: "Bukti otomatis dari modul lain", release: 1 },
  "IX-3": { title: "RTL otomatis untuk jawaban Belum dan Sebagian", release: 1 },
  "IX-4": { title: "Survei anonim santri per semester", release: 2 },
  "IX-5": { title: "Laporan berkala semesteran", release: 2 },
  "IX-6": { title: "Asisten RTL berbantuan AI", release: 3 },
  "PR-1": { title: "Dasbor Kankemenag, Kanwil, dan Ditjen", release: 1 },
  "PR-2": { title: "Daftar pesantren pilot dan level awal", release: 1 },
  "PR-3": { title: "Instrumen PRA berversi", release: 2 },
  "PR-4": { title: "Penilaian, verifikasi, dan penetapan level", release: 2 },
  "PR-5": { title: "Jalan Naik Level", release: 2 },
  "PR-6": { title: "Peringatan dini", release: 2 },
  "PR-7": { title: "Indikator keberhasilan per wilayah", release: 2 },
  "PR-8": { title: "Pesantren Sahabat", release: 3 },
  "PR-9": { title: "Kalibrasi verifikator", release: 3 },
  "PR-10": { title: "Visitasi luring", release: 3 },
  "PR-11": { title: "Ringkasan bulanan berbantuan AI", release: 3 },
} as const satisfies Record<string, { title: string; release: Release }>;

export type FeatureId = keyof typeof PRD_FEATURES;
