/**
 * Data tambahan SAFELAPOR yang belum ada di model kasus (`CaseRecord`): rincian asesmen, kronologi dan
 * berita acara (Lampiran 4), rekomendasi dan keputusan sanksi, pemulihan lingkungan, dan isi formulir
 * laporan awal yang tidak masuk register. Selama demo bidang ini disimpan bersama perubahan kasus lewat
 * `updateCase`, jadi ikut terhapus saat data contoh diatur ulang. Juga log pembukaan kotak pengaduan.
 * Semua isi rekaan; identitas korban hanya berupa inisial atau nomor kasus.
 */
import { demoAt } from "@/lib/himayah/clock";
import type { RanahPemulihanId } from "@/lib/himayah/juknis";

export type TingkatRisiko = "rendah" | "sedang" | "tinggi";

export const TINGKAT_RISIKO_LABEL: Record<TingkatRisiko, string> = {
  rendah: "Rendah",
  sedang: "Sedang",
  tinggi: "Tinggi",
};

export type KebutuhanKorbanId = "keamanan" | "medis" | "psikologis" | "hukum" | "pendidikan" | "spiritual" | "sosial" | "ekonomi";

export const KEBUTUHAN_KORBAN_LABEL: Record<KebutuhanKorbanId, string> = {
  keamanan: "Keamanan dan pemisahan dari terlapor",
  medis: "Medis",
  psikologis: "Psikologis",
  hukum: "Pendampingan hukum",
  pendidikan: "Pendidikan",
  spiritual: "Spiritual",
  sosial: "Sosial",
  ekonomi: "Ekonomi",
};

/** Asesmen awal (juknis Bab VI B): risiko keberulangan, kebutuhan korban, korban lain, kualifikasi. */
export interface AsesmenDetail {
  risiko: TingkatRisiko;
  kebutuhan: KebutuhanKorbanId[];
  catatan?: string;
  /**
   * Alasan memilih pelanggaran etik berat untuk cedera fisik. Tabel 6.1 belum membedakan "hukuman fisik
   * yang menimbulkan cedera" (etik berat) dari "penganiayaan yang menimbulkan luka" (dugaan pidana).
   */
  alasanEtikBerat?: string;
  /** Korban dan keluarga sudah diberi tahu haknya melapor ke kepolisian */
  hakMelaporDisampaikan?: boolean;
  at: string;
  oleh: string;
}

/** Satu baris kronologi dan berita acara penanganan (Lampiran 4). */
export interface KronologiEntry {
  id: string;
  at: string;
  kegiatan: string;
  pelaksana: string;
  hasil?: string;
}

export type TingkatSanksi = "ringan" | "sedang" | "berat" | "tidak-terbukti";

export const TINGKAT_SANKSI_LABEL: Record<TingkatSanksi, string> = {
  ringan: "Sanksi ringan",
  sedang: "Sanksi sedang",
  berat: "Sanksi berat",
  "tidak-terbukti": "Tidak terbukti: pemulihan nama baik",
};

export interface KeputusanSanksi {
  tingkat: TingkatSanksi;
  /** Rincian sanksi yang dijatuhkan, berpangkal pada Tabel 6.3 */
  sanksi: string;
  alasan: string;
  at: string;
  oleh: string;
}

/**
 * Satgas menyampaikan rekomendasi (Bab V D2g); pimpinan memutuskan. Bila terlapor pimpinan, keputusan
 * diambil yayasan bersama Kankemenag dan dicatat Ketua Satgas.
 */
export interface KeputusanState {
  rekomendasi?: KeputusanSanksi;
  putusan?: KeputusanSanksi & { pemutus: "pimpinan" | "yayasan-kankemenag"; laranganDibaca: true };
}

/** Tinjauan pascakasus (Bab VII C6) yang menjadi RTL perbaikan sistem di SAFEINDEKS. */
export interface TinjauanPascakasus {
  celah: string;
  perbaikan: string;
  penanggungJawab: string;
  /** YYYY-MM-DD */
  tenggat: string;
  at: string;
  rtlAt?: string;
}

/** Pemulihan lingkungan pesantren (Bab VII C): langkah yang sudah dilakukan, menurut id `PEMULIHAN_LINGKUNGAN`. */
export interface LingkunganState {
  langkah: Record<string, { at: string; catatan?: string }>;
  tinjauan?: TinjauanPascakasus;
}

/** Butir formulir laporan awal (Lampiran 3) yang tidak masuk register. */
export interface IntakeDetail {
  kondisiFisik?: string;
  kondisiEmosional?: string;
  tindakanSegera?: string;
  barangBukti?: string;
  /** Laporan dari kotak pengaduan: lokasi kotak dan dua anggota Satgas yang membukanya */
  kotak?: { kotakId: string; lokasi: string; dibukaOleh: string[] };
}

/** Pengecualian juknis Bab VI A4: orang tua tidak diberi tahu karena membahayakan korban. */
export interface PengecualianOrangTua {
  lembaga: string;
  alasan: string;
  at: string;
}

export interface CaseExtras {
  asesmenDetail?: AsesmenDetail;
  kronologi?: KronologiEntry[];
  keputusanSanksi?: KeputusanState;
  lingkungan?: LingkunganState;
  intake?: IntakeDetail;
  pengecualianOrangTua?: PengecualianOrangTua;
  /** Ranah yang pendampingnya sudah dikonfirmasi dipilih korban dan tidak berkepentingan dengan terlapor */
  pendampingDikonfirmasi?: RanahPemulihanId[];
  /** Kasus yang bukan kasus berat dilaporkan lewat laporan semesteran agregat (tahap 11) */
  laporanSemesteranAt?: string;
}

const SANKSI_BERAT_PENDIDIK =
  "Pemberhentian tetap; pencatatan dalam daftar pelanggar internal; pelaporan kepada instansi terkait; tidak diberi surat rekomendasi kerja.";

export const SEED_CASE_EXTRAS: Record<string, CaseExtras> = {
  "K-2026-013": {
    kronologi: [
      { id: "kr-13-1", at: demoAt(-1, "19:30"), kegiatan: "Santri bercerita kepada musyrif sesudah isya", pelaksana: "Ustadz Yusuf Maulana", hasil: "Dicatat dengan kata-kata santri; santri tidak diminta mengulang." },
      { id: "kr-13-2", at: demoAt(-1, "22:00"), kegiatan: "Setoran hafalan besok dialihkan ke Ustadz Abdul Karim", pelaksana: "Ustadz Hasan Basri", hasil: "Sesuai kehendak santri; santri tidak bertemu terlapor." },
      { id: "kr-13-3", at: demoAt(0, "07:30"), kegiatan: "Orang tua dihubungi lewat telepon kantor asrama", pelaksana: "Dewi Lestari, S.Psi.", hasil: "Orang tua mendukung penanganan." },
      { id: "kr-13-4", at: demoAt(0, "08:00"), kegiatan: "Izin mengajar pengajar tamu dibekukan sementara", pelaksana: "KH. Ahmad Fauzan", hasil: "Pengamanan, bukan penghukuman." },
    ],
  },
  "K-2026-012": {
    kronologi: [
      { id: "kr-12-1", at: demoAt(-2, "18:00"), kegiatan: "Laporan disampaikan kepada Kankemenag Kabupaten Bogor dan ketua yayasan", pelaksana: "Ustadzah Nur Aini", hasil: "Terlapor pimpinan; petugas Kankemenag ikut menangani." },
      { id: "kr-12-2", at: demoAt(-2, "19:00"), kegiatan: "Kegiatan kerja santri dihentikan", pelaksana: "Ahmad Ridwan", hasil: "Santri kembali mengikuti belajar malam." },
      { id: "kr-12-3", at: demoAt(-1, "08:30"), kegiatan: "Daftar santri dan jadwal kerja dicatat", pelaksana: "Ahmad Ridwan", hasil: "Tempat tidak diubah." },
      { id: "kr-12-4", at: demoAt(-1, "09:00"), kegiatan: "Orang tua kelima santri diberi tahu", pelaksana: "Ustadzah Nur Aini", hasil: "Lewat telepon." },
    ],
  },
  "K-2026-011": {
    asesmenDetail: { risiko: "sedang", kebutuhan: ["psikologis", "pendidikan"], catatan: "Risiko keberulangan sedang; tidak ada korban lain yang teridentifikasi.", at: demoAt(-6, "11:00"), oleh: "Satgas PPK" },
    kronologi: [
      { id: "kr-11-1", at: demoAt(-8, "11:00"), kegiatan: "Setoran hafalan korban dialihkan ke ustadzah lain", pelaksana: "Ustadzah Nur Aini", hasil: "Atas kehendak korban." },
      { id: "kr-11-2", at: demoAt(-8, "13:00"), kegiatan: "Orang tua korban diberi tahu", pelaksana: "Ustadzah Nur Aini", hasil: "Lewat telepon." },
      { id: "kr-11-3", at: demoAt(-8, "16:00"), kegiatan: "Laporan kepada pimpinan", pelaksana: "Ustadzah Nur Aini", hasil: "Pimpinan meminta pemeriksaan internal." },
      { id: "kr-11-4", at: demoAt(-6, "11:00"), kegiatan: "Asesmen awal: pelanggaran kode etik ringan", pelaksana: "Satgas PPK", hasil: "Risiko keberulangan sedang." },
      { id: "kr-11-5", at: demoAt(-6, "11:20"), kegiatan: "Berita acara pemeriksaan dicetak", pelaksana: "Dewi Lestari, S.Psi.", hasil: "Disimpan di lemari terkunci ruang Satgas." },
      { id: "kr-11-6", at: demoAt(-3, "10:00"), kegiatan: "Keterangan dua teman sekelas dicatat", pelaksana: "Ustadz Hasan Basri dan Dewi Lestari, S.Psi.", hasil: "Keterangan sejalan dengan laporan." },
    ],
  },
  "K-2026-010": {
    asesmenDetail: { risiko: "tinggi", kebutuhan: ["keamanan", "medis", "psikologis", "hukum", "pendidikan"], catatan: "Dugaan tindak pidana: pemeriksaan internal terbatas pada aspek etik dan kepegawaian.", at: demoAt(-14, "15:00"), oleh: "Satgas PPK" },
    kronologi: [
      { id: "kr-10-1", at: demoAt(-15, "21:00"), kegiatan: "Korban dijemput orang tua", pelaksana: "Ustadzah Nur Aini", hasil: "Atas kehendak korban." },
      { id: "kr-10-2", at: demoAt(-15, "22:30"), kegiatan: "Korban diperiksa di RSUD Leuwiliang", pelaksana: "dr. Rahmat Hidayat", hasil: "Rujukan medis segera; kondisi dicatat tanpa foto." },
      { id: "kr-10-3", at: demoAt(-14, "07:00"), kegiatan: "Laporan kepada pimpinan", pelaksana: "Ustadzah Nur Aini", hasil: "Pimpinan menyetujui penonaktifan." },
      { id: "kr-10-4", at: demoAt(-14, "08:00"), kegiatan: "Terlapor dinonaktifkan dari seluruh tugas yang berhubungan dengan santri", pelaksana: "KH. Ahmad Fauzan", hasil: "Tindakan administratif sementara." },
      { id: "kr-10-5", at: demoAt(-14, "09:00"), kegiatan: "Laporan ke Unit PPA Polres Bogor", pelaksana: "Ustadzah Nur Aini dan KH. Ahmad Fauzan", hasil: "Nomor laporan polisi disimpan di berkas fisik." },
      { id: "kr-10-6", at: demoAt(-14, "15:00"), kegiatan: "Asesmen awal: dugaan tindak pidana", pelaksana: "Satgas PPK", hasil: "Pemeriksaan internal terbatas pada aspek etik dan kepegawaian." },
      { id: "kr-10-7", at: demoAt(-12, "10:00"), kegiatan: "Laporan kejadian kasus berat dikirim ke Kankemenag dan Kanwil", pelaksana: "Ustadzah Nur Aini", hasil: "Dengan nomor kasus, tanpa identitas korban." },
      { id: "kr-10-8", at: demoAt(-4, "14:00"), kegiatan: "Kepolisian menetapkan terlapor sebagai tersangka", pelaksana: "Unit PPA Polres Bogor", hasil: "Laporan perkembangan wajib dikirim dalam 7 hari." },
      { id: "kr-10-9", at: demoAt(-2, "15:00"), kegiatan: "Pemeriksaan internal selesai; hasil diserahkan kepada pimpinan", pelaksana: "Satgas PPK", hasil: "Rekomendasi sanksi berat." },
    ],
    keputusanSanksi: {
      rekomendasi: {
        tingkat: "berat",
        sanksi: SANKSI_BERAT_PENDIDIK,
        alasan: "Pemeriksaan etik dan kepegawaian menguatkan laporan; kepolisian sudah menetapkan tersangka. Sanksi administratif tidak menunggu putusan pengadilan (juknis Bab VI D).",
        at: demoAt(-2, "15:00"),
        oleh: "Ustadzah Nur Aini",
      },
    },
    lingkungan: {
      langkah: {
        "3": { at: demoAt(-10, "10:00"), catatan: "Penjangkauan ke santri Asrama Al-Fatih lewat wali kamar dan guru BK." },
        "5": { at: demoAt(-7, "13:00"), catatan: "Sesi dukungan psikologis untuk musyrif asrama dan anggota Satgas." },
      },
    },
  },
  "K-2026-009": {
    asesmenDetail: { risiko: "tinggi", kebutuhan: ["keamanan", "psikologis", "pendidikan"], catatan: "Pembalasan terhadap pelapor: pelanggaran berat tersendiri (Bab V E6).", at: demoAt(-20, "10:00"), oleh: "Satgas PPK" },
    kronologi: [
      { id: "kr-09-1", at: demoAt(-21, "11:00"), kegiatan: "Kelas dan jadwal korban diatur ulang", pelaksana: "Ustadzah Nur Aini", hasil: "Korban tidak bertemu terlapor." },
      { id: "kr-09-2", at: demoAt(-21, "13:00"), kegiatan: "Keterangan saksi di depan kantor dicatat", pelaksana: "Dewi Lestari, S.Psi.", hasil: "Satu saksi bersedia memberi keterangan." },
      { id: "kr-09-3", at: demoAt(-20, "10:00"), kegiatan: "Asesmen awal: pelanggaran kode etik berat (pembalasan)", pelaksana: "Satgas PPK", hasil: "Dikaitkan dengan K-2026-008." },
      { id: "kr-09-4", at: demoAt(-7, "10:00"), kegiatan: "Pemeriksaan diperpanjang satu kali", pelaksana: "Ustadzah Nur Aini", hasil: "Menunggu keterangan dua saksi yang sedang pulang libur." },
    ],
  },
  "K-2026-008": {
    asesmenDetail: {
      risiko: "sedang",
      kebutuhan: ["medis", "psikologis", "pendidikan"],
      catatan: "Cedera ringan dicatat perawat klinik.",
      alasanEtikBerat: "Memar di lengan tanpa luka terbuka, dicatat perawat klinik. Orang tua memilih penanganan internal lebih dulu.",
      hakMelaporDisampaikan: true,
      at: demoAt(-24, "10:00"),
      oleh: "Satgas PPK",
    },
    kronologi: [
      { id: "kr-08-1", at: demoAt(-26, "14:30"), kegiatan: "Korban diperiksa perawat klinik", pelaksana: "Ningsih, Amd.Kep.", hasil: "Memar di lengan; dicatat tanpa foto." },
      { id: "kr-08-2", at: demoAt(-26, "15:00"), kegiatan: "Orang tua diberi tahu dan diberi tahu hak melapor ke kepolisian", pelaksana: "Ustadz Hasan Basri", hasil: "Orang tua memilih penanganan internal lebih dulu." },
      { id: "kr-08-3", at: demoAt(-25, "08:00"), kegiatan: "Terlapor dinonaktifkan dari mengajar", pelaksana: "KH. Ahmad Fauzan", hasil: "Tindakan administratif sementara." },
      { id: "kr-08-4", at: demoAt(-24, "10:00"), kegiatan: "Asesmen awal: pelanggaran kode etik berat", pelaksana: "Satgas PPK", hasil: "Alasan memilih etik berat dicatat." },
      { id: "kr-08-5", at: demoAt(-20, "09:00"), kegiatan: "Laporan kejadian kasus berat dikirim ke Kankemenag dan Kanwil", pelaksana: "Ustadzah Nur Aini", hasil: "Dengan nomor kasus." },
    ],
  },
  "K-2026-007": {
    asesmenDetail: { risiko: "sedang", kebutuhan: ["sosial", "keamanan"], catatan: "Perundungan antarsantri; pendekatan restoratif dengan pengawasan.", at: demoAt(-38, "10:00"), oleh: "Satgas PPK" },
    kronologi: [
      { id: "kr-07-1", at: demoAt(-40, "09:00"), kegiatan: "Korban dipindah kamar sementara", pelaksana: "Dewi Lestari, S.Psi.", hasil: "Atas kehendak korban." },
      { id: "kr-07-2", at: demoAt(-38, "10:00"), kegiatan: "Asesmen awal: perundungan antarsantri", pelaksana: "Satgas PPK", hasil: "Ada korban lain di kamar yang sama." },
      { id: "kr-07-3", at: demoAt(-30, "15:00"), kegiatan: "Pemeriksaan selesai", pelaksana: "Satgas PPK", hasil: "Tiga santri senior terlibat." },
      { id: "kr-07-4", at: demoAt(-25, "10:00"), kegiatan: "Keputusan pimpinan", pelaksana: "KH. Ahmad Fauzan", hasil: "Keadilan restoratif dengan pengawasan." },
    ],
    keputusanSanksi: {
      putusan: {
        tingkat: "sedang",
        sanksi: "Keadilan restoratif dengan pengawasan; pemindahan kamar; pembinaan intensif bersama orang tua.",
        alasan: "Terlapor anak; korban lain teridentifikasi di kamar yang sama.",
        at: demoAt(-25, "10:00"),
        oleh: "KH. Ahmad Fauzan",
        pemutus: "pimpinan",
        laranganDibaca: true,
      },
    },
    lingkungan: {
      langkah: {
        "1": { at: demoAt(-24, "08:00") },
        "2": { at: demoAt(-24, "10:00") },
        "3": { at: demoAt(-23, "10:00"), catatan: "Dua santri lain di kamar yang sama mendapat pendampingan." },
        "6": { at: demoAt(-19, "10:00") },
      },
      tinjauan: {
        celah: "Pengawasan kamar santri baru pada hari Ahad belum terjadwal.",
        perbaikan: "Jadwal piket pengawasan kamar santri baru setiap Ahad.",
        penanggungJawab: "Koordinator musyrif putra",
        tenggat: "2026-12-31",
        at: demoAt(-19, "10:00"),
        rtlAt: demoAt(-19, "10:30"),
      },
    },
    laporanSemesteranAt: demoAt(-19, "11:00"),
  },
  "K-2026-006": {
    asesmenDetail: { risiko: "rendah", kebutuhan: ["medis"], at: demoAt(-69, "10:00"), oleh: "Satgas PPK" },
    keputusanSanksi: {
      putusan: {
        tingkat: "ringan",
        sanksi: "Teguran tertulis dan supervisi ketat; jadwal ronda klinik diperbaiki.",
        alasan: "Kelalaian tanpa niat; terlapor mengakui dan bersedia dibina.",
        at: demoAt(-50, "10:00"),
        oleh: "KH. Ahmad Fauzan",
        pemutus: "pimpinan",
        laranganDibaca: true,
      },
    },
    lingkungan: {
      langkah: { "6": { at: demoAt(-34, "10:00") } },
      tinjauan: {
        celah: "Belum ada kunjungan rutin petugas klinik ke kamar santri yang sakit.",
        perbaikan: "Ronda klinik harian ke asrama dan buku catatan santri sakit.",
        penanggungJawab: "Perawat klinik",
        tenggat: "2026-11-30",
        at: demoAt(-34, "10:00"),
        rtlAt: demoAt(-34, "10:30"),
      },
    },
    laporanSemesteranAt: demoAt(-34, "10:00"),
  },
};

/** Satu kali pembukaan kotak pengaduan oleh dua anggota Satgas (Tabel 5.1). */
export interface KotakLogEntry {
  id: string;
  kotakId: string;
  at: string;
  olehAnggota: string[];
  /** Jumlah surat laporan di dalam kotak; isinya dicatat lewat Catat Laporan, bukan di sini */
  isi: number;
  catatan?: string;
}

export const KOTAK_LOG_SEED: KotakLogEntry[] = [
  { id: "kl-06", kotakId: "kotak-klinik", at: demoAt(-2, "15:30"), olehAnggota: ["s-04", "s-05"], isi: 0 },
  { id: "kl-05", kotakId: "kotak-perpus", at: demoAt(-9, "15:00"), olehAnggota: ["s-01", "s-03"], isi: 0 },
  { id: "kl-04", kotakId: "kotak-klinik", at: demoAt(-9, "15:30"), olehAnggota: ["s-04", "s-05"], isi: 0 },
  { id: "kl-03", kotakId: "kotak-perpus", at: demoAt(-16, "15:00"), olehAnggota: ["s-01", "s-03"], isi: 0 },
  { id: "kl-02", kotakId: "kotak-klinik", at: demoAt(-16, "15:30"), olehAnggota: ["s-04", "s-05"], isi: 0 },
  { id: "kl-01", kotakId: "kotak-klinik", at: demoAt(-40, "07:30"), olehAnggota: ["s-04", "s-05"], isi: 1, catatan: "Dicatat di register kertas sebelum akun aktif." },
];

/** Batas hari antarpembukaan kotak yang dipakai prototipe; juknis hanya menulis "secara berkala". */
export const KOTAK_BATAS_HARI = 7;

/** Lokasi pemasangan papan informasi yang biasa dipilih (Bab IX c: tempat yang dibaca santri setiap hari). */
export const LOKASI_PAPAN = [
  "Serambi masjid",
  "Lorong asrama putra",
  "Lorong asrama putri",
  "Klinik",
  "Ruang makan",
  "Perpustakaan putri",
  "Papan pengumuman sekolah",
];
