/**
 * Penilaian mandiri SAFEINDEKS 2026 pesantren contoh (Lampiran 1). Jawaban bersumber otomatis diisi
 * dari modul lain (IX-2) dan tetap harus dikonfirmasi tim penilai; bukti ditautkan, tidak diunggah ulang.
 */
import type { SafeindeksDimensiId } from "@/lib/himayah/juknis";
import { SAFEINDEKS_PERNYATAAN } from "@/lib/himayah/juknis";

export type SafeindeksJawaban = "sudah" | "sebagian" | "belum";

export const JAWABAN_LABEL: Record<SafeindeksJawaban, string> = {
  sudah: "Sudah",
  sebagian: "Sebagian",
  belum: "Belum",
};

export const JAWABAN_TONE: Record<SafeindeksJawaban, "success" | "warning" | "danger"> = {
  sudah: "success",
  sebagian: "warning",
  belum: "danger",
};

export const JAWABAN_SKOR: Record<SafeindeksJawaban, number> = { sudah: 1, sebagian: 0.5, belum: 0 };

export interface SafeindeksAnswer {
  id: string;
  jawaban?: SafeindeksJawaban;
  sumber: "otomatis" | "manual";
  /** Bukti dari modul lain, mis. "SK Satgas 012/SK/PP-DH/XI/2026" */
  bukti?: { modul: string; teks: string; href?: string };
  dikonfirmasi: boolean;
  catatan?: string;
}

export const PENILAIAN_2026 = {
  tahun: 2026,
  dimulai: "2026-11-30",
  status: "draf" as "draf" | "dikirim" | "diverifikasi",
  tim: [
    "Ustadzah Nur Aini (Ketua Satgas)",
    "Rina Marlina (Operator)",
    "Ustadz Abdul Karim (Pendidik)",
    "Fatimah Azzahra (Perwakilan santri)",
    "Bapak Hendra (Komite orang tua)",
  ],
  answers: [
    { id: "I.1", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Kebijakan", teks: "Draf 2: 8 dari 10 unsur terisi, belum ber-SK", href: "/safeguard/kebijakan" }, dikonfirmasi: true },
    { id: "I.2", jawaban: "belum", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Orang Tua", teks: "Kebijakan belum ditetapkan; 0 dari 768 wali menerima", href: "/safeguard/orang-tua" }, dikonfirmasi: true },
    { id: "I.3", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Tata Tertib", teks: "4 pasal ditandai, 3 belum disahkan", href: "/safeguard/tata-tertib" }, dikonfirmasi: true },
    { id: "I.4", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Kode Etik", teks: "19 dari 26 personel; 0 dari 3 pihak ketiga", href: "/safeguard/kode-etik" }, dikonfirmasi: true },
    { id: "I.5", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Kebijakan", teks: "Unsur pelindungan pelapor ada di draf, belum ditetapkan", href: "/safeguard/kebijakan" }, dikonfirmasi: false },
    { id: "II.1", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Rekrutmen", teks: "1 personel baru: 7 dari 10 langkah", href: "/safeguard/rekrutmen" }, dikonfirmasi: false },
    { id: "II.2", jawaban: "sebagian", sumber: "manual", dikonfirmasi: true, catatan: "Orientasi untuk personel baru Desember belum dilakukan." },
    { id: "II.3", jawaban: "belum", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Pelatihan", teks: "13 dari 26 personel terlatih dalam 12 bulan", href: "/safeguard/pelatihan" }, dikonfirmasi: false },
    { id: "II.4", jawaban: "sudah", sumber: "otomatis", bukti: { modul: "Profil pesantren", teks: "17 pengasuh asrama untuk 742 santri mukim", href: "/pengaturan/profil" }, dikonfirmasi: true },
    { id: "II.5", jawaban: "sebagian", sumber: "manual", dikonfirmasi: true, catatan: "Pelatihan pendisiplinan positif baru untuk musyrif putra." },
    { id: "III.1", jawaban: "sudah", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Satgas", teks: "SK 012/SK/PP-DH/XI/2026, 7 anggota, tembusan terkirim", href: "/safeguard/satgas" }, dikonfirmasi: true },
    { id: "III.2", jawaban: "sudah", sumber: "otomatis", bukti: { modul: "SAFELAPOR · Kanal", teks: "5 kanal internal aktif; papan di 4 lokasi", href: "/safelapor/kanal" }, dikonfirmasi: true, catatan: "Survei berjalan: 68% santri tahu cara dan tempat melapor." },
    { id: "III.3", jawaban: "sudah", sumber: "otomatis", bukti: { modul: "SAFELAPOR", teks: "Alur Tabel 5.2 dijalankan; 5 dari 7 anggota Satgas ikut pelatihan dasar" }, dikonfirmasi: false },
    { id: "III.4", jawaban: "sudah", sumber: "otomatis", bukti: { modul: "SAFELAPOR · Rujukan", teks: "Direktori diverifikasi 26 November 2026", href: "/safelapor/rujukan" }, dikonfirmasi: true },
    { id: "III.5", jawaban: "sudah", sumber: "otomatis", bukti: { modul: "SAFELAPOR · Register", teks: "Register rahasia berjalan; setiap pembukaan tercatat" }, dikonfirmasi: true },
    { id: "IV.1", jawaban: "sebagian", sumber: "manual", dikonfirmasi: false, catatan: "Dua kamar mandi asrama putra belum berkunci dari dalam." },
    { id: "IV.2", jawaban: "belum", sumber: "manual", dikonfirmasi: false },
    { id: "IV.3", jawaban: "belum", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Titik Rawan", teks: "Pemetaan bersama santri belum dilakukan", href: "/safeguard/titik-rawan" }, dikonfirmasi: true },
    { id: "IV.4", jawaban: "sudah", sumber: "manual", dikonfirmasi: true },
    { id: "IV.5", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Kode Etik", teks: "Buku tamu ada; 0 dari 3 pihak ketiga menandatangani kode etik", href: "/safeguard/kode-etik" }, dikonfirmasi: false },
    { id: "V.1", jawaban: "sebagian", sumber: "manual", dikonfirmasi: true },
    { id: "V.2", jawaban: "belum", sumber: "otomatis", bukti: { modul: "SAFEINDEKS · Survei", teks: "Survei berjalan: 41% santri dapat menyebut tiga orang dewasa yang dipercaya", href: "/safeindeks/survei" }, dikonfirmasi: false },
    { id: "V.3", jawaban: "sudah", sumber: "manual", dikonfirmasi: true, catatan: "Forum santri bulanan per asrama." },
    { id: "V.4", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Tata Tertib", teks: "Pasal 14 ayat (2) masih memberi pengurus kamar wewenang sanksi", href: "/safeguard/tata-tertib" }, dikonfirmasi: true },
    { id: "V.5", jawaban: "sudah", sumber: "manual", dikonfirmasi: true },
    { id: "VI.1", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEINDEKS · Survei", teks: "Survei semester ganjil berjalan sejak 7 Desember: 214 jawaban, tindak lanjut belum dibuat", href: "/safeindeks/survei" }, dikonfirmasi: true },
    { id: "VI.2", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEINDEKS", teks: "Penilaian 2026 sedang diisi" }, dikonfirmasi: false },
    { id: "VI.3", jawaban: "belum", sumber: "otomatis", bukti: { modul: "SAFEINDEKS · Laporan Semesteran", teks: "Laporan semester ganjil jatuh tempo 15 Januari 2027", href: "/safeindeks/laporan-semesteran" }, dikonfirmasi: false },
    { id: "VI.4", jawaban: "sebagian", sumber: "otomatis", bukti: { modul: "SAFEINDEKS · RTL", teks: "9 RTL dibuat, 4 punya penanggung jawab dan tenggat", href: "/safeindeks/rtl" }, dikonfirmasi: false },
    { id: "VI.5", jawaban: "belum", sumber: "otomatis", bukti: { modul: "SAFEGUARD · Kebijakan", teks: "Kebijakan belum ditetapkan", href: "/safeguard/kebijakan" }, dikonfirmasi: true },
  ] satisfies SafeindeksAnswer[],
};

export function scoreByDimension(answers: SafeindeksAnswer[]): { dimensi: SafeindeksDimensiId; skor: number; terjawab: number }[] {
  const dims: SafeindeksDimensiId[] = ["kebijakan", "sdm", "prosedur", "lingkungan", "partisipasi", "pemantauan"];
  return dims.map((dimensi) => {
    const ids = SAFEINDEKS_PERNYATAAN.filter((item) => item.dimensi === dimensi).map((item) => item.id);
    const inDim = answers.filter((answer) => ids.includes(answer.id));
    const answered = inDim.filter((answer) => answer.jawaban);
    const total = answered.reduce((sum, answer) => sum + JAWABAN_SKOR[answer.jawaban!], 0);
    return { dimensi, skor: ids.length ? Math.round((total / ids.length) * 100) : 0, terjawab: answered.length };
  });
}

export function overallScore(answers: SafeindeksAnswer[]): number {
  const total = answers.reduce((sum, answer) => sum + (answer.jawaban ? JAWABAN_SKOR[answer.jawaban] : 0), 0);
  return Math.round((total / SAFEINDEKS_PERNYATAAN.length) * 100);
}

/**
 * Survei anonim santri semester ganjil 2026/2027 yang sedang berjalan (IX-4). Persentase dihitung dari
 * jawaban yang masuk; kelompok dengan kurang dari 10 jawaban tidak ditampilkan supaya tidak bisa
 * dikenali (rekomendasi tinjauan PRD).
 */
export const SURVEI_SEMESTER = {
  semester: "Ganjil 2026/2027",
  dibuka: "2026-12-07",
  ditutup: "2026-12-20",
  jawaban: 214,
  sasaran: 742,
  kelompok: [
    { label: "7–12 tahun", jawaban: 31 },
    { label: "13–15 tahun", jawaban: 102 },
    { label: "16–18 tahun", jawaban: 81 },
  ],
  hasil: {
    tahuCaraMelapor: 68,
    tigaOrangDewasa: 41,
    amanAsrama: 74,
    amanKamarMandi: 61,
    amanMalam: 58,
    pernahMengalami: 9,
    pernahMenyaksikan: 19,
  },
  batasTampil: 10,
};

/** Jumlah rencana tindak lanjut (Lampiran 7) yang dipakai bukti VI.4; halaman RTL memakai angka yang sama. */
export const RTL_RINGKAS = { total: 9, lengkap: 4 };
