/**
 * Rencana tindak lanjut (RTL) pesantren contoh dalam format Lampiran 7 juknis: temuan atau celah, kegiatan
 * perbaikan, penanggung jawab, kebutuhan sumber daya, dan tenggat (juga Bab VIII B). RTL lahir dari jawaban
 * Belum dan Sebagian di penilaian mandiri (IX-3), dari tinjauan pascakasus di SAFELAPOR (LP-19), dan dari
 * hasil survei santri. Satu temuan boleh mencakup beberapa pernyataan yang celahnya sama, supaya tim tidak
 * menulis kegiatan yang sama berulang kali.
 *
 * Keadaan awalnya sama dengan `RTL_RINGKAS` (9 RTL, 4 lengkap) yang dipakai bukti VI.4. RTL dari tinjauan
 * pascakasus hanya menyebut nomor kasus dan celah sistemnya, tidak pernah isi kasus. Semua isi rekaan.
 */
import type { SafeindeksDimensiId } from "@/lib/himayah/juknis";

export type RtlStatus = "belum" | "berjalan" | "selesai";

export const RTL_STATUS_LABEL: Record<RtlStatus, string> = {
  belum: "Belum dimulai",
  berjalan: "Berjalan",
  selesai: "Selesai",
};

export const RTL_STATUS_TONE: Record<RtlStatus, "muted" | "info" | "done"> = {
  belum: "muted",
  berjalan: "info",
  selesai: "done",
};

export type RtlSumber =
  | { jenis: "safeindeks"; pernyataan: string[] }
  | { jenis: "pascakasus"; nomorKasus: string }
  /** `kunci`: temuan survei yang melahirkan RTL ini, supaya temuan yang sama tidak dibuatkan RTL dua kali */
  | { jenis: "survei"; semester: string; kunci?: string };

export interface RencanaTindakLanjut {
  /** Mis. "RTL-01" */
  id: string;
  /** Temuan atau celah (kolom pertama Lampiran 7) */
  temuan: string;
  kegiatan?: string;
  /** Id personel dari `PERSONEL` */
  penanggungJawabId?: string;
  sumberDaya?: string;
  /** Tanggal ISO `YYYY-MM-DD` */
  tenggat?: string;
  status: RtlStatus;
  sumber: RtlSumber;
  /** Dibuat otomatis dari jawaban penilaian dan belum disentuh tim; dihapus lagi bila jawabannya menjadi Sudah */
  otomatis?: boolean;
  /** Kegiatan diambil dari draf AI yang sudah ditinjau tim (IX-6) */
  dariDrafAi?: boolean;
}

export const RTL_AWAL: RencanaTindakLanjut[] = [
  {
    id: "RTL-01",
    temuan:
      "Kebijakan Pelindungan Santri masih draf (8 dari 10 unsur) dan belum ber-SK, sehingga belum bisa disosialisasikan dan belum punya jadwal peninjauan.",
    kegiatan:
      "Musyawarah personel atas draf 2, penetapan kebijakan dengan SK pimpinan, sosialisasi kepada personel, santri, dan orang tua disertai konfirmasi penerimaan wali, lalu penjadwalan peninjauan dua tahunan.",
    penanggungJawabId: "p-01",
    sumberDaya: "Rapat seluruh personel; cetak ringkasan kebijakan untuk empat papan informasi; pesan WhatsApp ke 768 wali.",
    tenggat: "2026-12-31",
    status: "berjalan",
    sumber: { jenis: "safeindeks", pernyataan: ["I.1", "I.2", "I.5", "VI.5"] },
  },
  {
    id: "RTL-02",
    temuan:
      "Tiga pasal tata tertib yang sudah ditandai belum disahkan, dan Pasal 14 ayat (2) masih memberi pengurus kamar wewenang menjatuhkan sanksi.",
    kegiatan:
      "Pengesahan revisi Pasal 9, 14, dan 21; batas kewenangan pengurus santri ditulis (mencatat dan melaporkan, bukan menghukum); sosialisasi kepada pengurus kamar.",
    penanggungJawabId: "p-03",
    sumberDaya: "Rapat dewan pengasuh; pertemuan pengurus santri putra dan putri.",
    tenggat: "2026-12-20",
    status: "berjalan",
    sumber: { jenis: "safeindeks", pernyataan: ["I.3", "V.4"] },
  },
  {
    id: "RTL-03",
    temuan:
      "Tujuh personel belum menandatangani kode etik, termasuk tiga pihak ketiga; aturan tamu dan pihak ketiga belum mewajibkan kode etik.",
    kegiatan:
      "Sesi penandatanganan kode etik dengan penjelasan lisan untuk tenaga pendukung dan pihak ketiga; kode etik dijadikan syarat izin masuk pihak ketiga.",
    penanggungJawabId: "p-13",
    sumberDaya: "Formulir kertas untuk yang tidak memakai ponsel; satu jam per kelompok.",
    status: "berjalan",
    sumber: { jenis: "safeindeks", pernyataan: ["I.4", "IV.5"] },
  },
  {
    id: "RTL-04",
    temuan:
      "Baru 13 dari 26 personel terlatih dalam 12 bulan terakhir, personel baru Desember belum mendapat orientasi, dan pendisiplinan positif baru dilatihkan kepada musyrif putra.",
    kegiatan:
      "Orientasi juknis untuk seluruh personel pada 14 Desember, termasuk personel baru; pelatihan pendisiplinan positif untuk musyrifah putri; penuntasan rekrutmen aman sebelum masa percobaan berakhir.",
    penanggungJawabId: "p-04",
    sumberDaya: "Narasumber UPTD PPA Kabupaten Bogor; aula utama; konsumsi 30 orang.",
    tenggat: "2026-12-14",
    status: "berjalan",
    sumber: { jenis: "safeindeks", pernyataan: ["II.1", "II.2", "II.3", "II.5"] },
  },
  {
    id: "RTL-05",
    temuan:
      "Dua kamar mandi asrama putra belum berkunci dari dalam, penerangan asrama pada malam hari belum memadai, dan pemetaan titik rawan bersama santri belum dilakukan.",
    status: "belum",
    sumber: { jenis: "safeindeks", pernyataan: ["IV.1", "IV.2", "IV.3"] },
  },
  {
    id: "RTL-06",
    temuan:
      "Pendidikan hak, batas tubuh, dan cara melapor belum menjangkau semua kelompok usia; survei berjalan menunjukkan baru 41% santri dapat menyebut tiga orang dewasa yang dipercaya.",
    status: "belum",
    sumber: { jenis: "safeindeks", pernyataan: ["V.1", "V.2"] },
  },
  {
    id: "RTL-07",
    temuan:
      "Hasil survei rasa aman belum ditindaklanjuti, penilaian mandiri 2026 belum dikirim, laporan semesteran belum pernah disampaikan, dan sebagian RTL belum punya penanggung jawab dan tenggat.",
    kegiatan: "Laporan semesteran ganjil dikirim sebelum 15 Januari 2027.",
    status: "belum",
    sumber: { jenis: "safeindeks", pernyataan: ["VI.1", "VI.2", "VI.3", "VI.4"] },
  },
  {
    id: "RTL-08",
    temuan: "Belum ada jadwal kunjungan klinik ke asrama dan alur pelaporan santri sakit kepada klinik dan orang tua.",
    kegiatan:
      "Perawat klinik mengunjungi tiap asrama pagi dan malam; santri sakit dicatat dan dilaporkan ke klinik pada hari yang sama, dan orang tua dikabari paling lama 1 × 24 jam.",
    penanggungJawabId: "p-21",
    sumberDaya: "Buku kunjungan klinik per asrama; satu musyrif piket sebagai pendamping.",
    tenggat: "2026-11-30",
    status: "selesai",
    sumber: { jenis: "pascakasus", nomorKasus: "K-2026-006" },
  },
  {
    id: "RTL-09",
    temuan:
      "Pengawasan kamar oleh musyrif belum terjadwal pada jam dan hari rawan, dan santri baru belum punya pendamping selain pengurus kamar senior.",
    status: "belum",
    sumber: { jenis: "pascakasus", nomorKasus: "K-2026-007" },
  },
];

/** RTL lengkap bila kegiatan, penanggung jawab, dan tenggatnya terisi (pernyataan VI.4, Lampiran 7). */
export function rtlLengkap(rtl: RencanaTindakLanjut): boolean {
  return !!rtl.kegiatan?.trim() && !!rtl.penanggungJawabId && !!rtl.tenggat;
}

/** Bagian yang belum terisi, untuk keterangan baris, mis. ["penanggung jawab", "tenggat"]. */
export function rtlKekurangan(rtl: RencanaTindakLanjut): string[] {
  const kurang: string[] = [];
  if (!rtl.kegiatan?.trim()) kurang.push("kegiatan");
  if (!rtl.penanggungJawabId) kurang.push("penanggung jawab");
  if (!rtl.tenggat) kurang.push("tenggat");
  return kurang;
}

/** Batas panjang isian RTL di prototipe, sampai batas kolom database ditetapkan di `TEXT_LIMITS`. */
export const RTL_BATAS_TEKS = { temuan: 500, kegiatan: 1000, sumberDaya: 500 } as const;

/**
 * Saran asisten RTL (IX-6). Saran hanya contoh kegiatan dan selalu ditinjau manusia: penanggung jawabnya
 * berupa jabatan, bukan orang, karena memilih orang adalah keputusan tim. `dibaca` menyebut data yang
 * dibaca asisten; semuanya data kelembagaan, tidak pernah isi kasus.
 */
export interface SaranAi {
  kegiatan: string;
  sumberDaya: string;
  /** Jabatan yang disarankan, mis. "Koordinator sarana" */
  penanggungJawab: string;
  /** Tanggal ISO `YYYY-MM-DD` */
  tenggat: string;
  dibaca: string[];
}

export const SARAN_AI: Record<string, SaranAi> = {
  "RTL-03": {
    kegiatan:
      "Dua sesi penandatanganan: tenaga pendukung sesudah apel pagi, pihak ketiga saat perpanjangan izin masuk. Pihak ketiga yang belum menandatangani tidak diberi izin masuk area santri. Buku tamu diberi kolom kode etik.",
    sumberDaya: "Formulir kertas kode etik; papan aturan tamu di pos keamanan.",
    penanggungJawab: "Operator pesantren bersama petugas keamanan",
    tenggat: "2026-12-23",
    dibaca: ["Jawaban I.4 dan IV.5 beserta buktinya", "SAFEGUARD · Kode Etik: jumlah penanda tangan", "Juknis Tabel 4.1 dan Lampiran 2"],
  },
  "RTL-05": {
    kegiatan:
      "Pasang kunci dari dalam di dua kamar mandi asrama putra; tambah lampu di koridor asrama dan jalur ke kamar mandi; petakan titik rawan bersama perwakilan santri putra dan putri memakai Tabel 4.2, lalu catat perbaikannya di SAFEGUARD · Titik Rawan.",
    sumberDaya: "Dua kunci pintu, 12 lampu LED, teknisi sarana dua hari; satu sesi pemetaan bersama 10 santri.",
    penanggungJawab: "Koordinator sarana bersama Ketua Satgas",
    tenggat: "2027-01-31",
    dibaca: ["Jawaban IV.1 sampai IV.3 dan catatan tim", "SAFEGUARD · Titik Rawan", "Juknis Tabel 4.2"],
  },
  "RTL-06": {
    kegiatan:
      "Sesi hak dan batas tubuh per kelompok usia (7–12, 13–15, 16–18 tahun); latihan tiga orang dewasa yang dipercaya, sekurang-kurangnya satu di luar pesantren; pertanyaan yang sama diulang di survei semester genap.",
    sumberDaya: "Guru BK dan wali kamar sebagai fasilitator; tiga sesi 60 menit; kartu tiga orang dewasa.",
    penanggungJawab: "Guru bimbingan konseling",
    tenggat: "2027-02-28",
    dibaca: ["Jawaban V.1 dan V.2", "Hasil agregat survei santri, tanpa jawaban perorangan", "Juknis Bab IV G dan Tabel 4.4"],
  },
  "RTL-07": {
    kegiatan:
      "Susun RTL dari hasil survei sesudah survei ditutup 20 Desember; kirim penilaian mandiri 2026 begitu semua jawaban dikonfirmasi; setujui dan kirim laporan semesteran sebelum 15 Januari 2027; tinjau kemajuan RTL di rapat Satgas bulanan.",
    sumberDaya: "Rapat Satgas bulanan; operator untuk pengiriman.",
    penanggungJawab: "Ketua Satgas PPK",
    tenggat: "2027-01-15",
    dibaca: ["Jawaban VI.1 sampai VI.4", "Jadwal survei dan laporan semesteran", "Juknis Bab VIII B dan C"],
  },
  "RTL-09": {
    kegiatan:
      "Piket pengawasan kamar oleh dua musyrif pada malam hari dan akhir pekan, dengan ronda tidak terjadwal; santri baru didampingi musyrif, bukan hanya pengurus kamar senior; pengurus kamar dilatih batas kewenangannya.",
    sumberDaya: "Jadwal piket sembilan musyrif putra; buku ronda.",
    penanggungJawab: "Koordinator musyrif asrama putra",
    tenggat: "2027-01-10",
    dibaca: ["Temuan celah sistem yang ditulis tim pada tinjauan pascakasus", "Juknis Tabel 4.2: asrama malam dan masa orientasi"],
  },
};

/** Saran umum per dimensi untuk RTL yang baru dibuat otomatis selama penilaian berjalan. */
export const SARAN_AI_PER_DIMENSI: Record<SafeindeksDimensiId, Omit<SaranAi, "dibaca">> = {
  kebijakan: {
    kegiatan:
      "Lengkapi ketentuan yang kurang, tetapkan lewat SK pimpinan, lalu sosialisasikan kepada personel, santri, dan orang tua.",
    sumberDaya: "Rapat dewan pengasuh; cetak ringkasan untuk papan informasi.",
    penanggungJawab: "Pimpinan pesantren",
    tenggat: "2027-01-31",
  },
  sdm: {
    kegiatan: "Jadwalkan orientasi atau pelatihan penyegaran untuk personel yang belum, dan catat daftar hadirnya di SAFEGUARD · Pelatihan.",
    sumberDaya: "Narasumber UPTD PPA atau Kankemenag; ruang pertemuan.",
    penanggungJawab: "Koordinator pelatihan",
    tenggat: "2027-01-31",
  },
  prosedur: {
    kegiatan: "Tinjau prosedur bersama Satgas memakai alur Tabel 5.2, perbarui dokumennya, dan latih ulang anggota yang belum memahaminya.",
    sumberDaya: "Rapat Satgas; salinan SOP di ruang Satgas.",
    penanggungJawab: "Ketua Satgas PPK",
    tenggat: "2027-01-31",
  },
  lingkungan: {
    kegiatan: "Periksa lokasi bersama perwakilan santri, catat perbaikan yang perlu di SAFEGUARD · Titik Rawan, lalu kerjakan perbaikan fisiknya.",
    sumberDaya: "Biaya perbaikan sarana; teknisi.",
    penanggungJawab: "Koordinator sarana",
    tenggat: "2027-02-28",
  },
  partisipasi: {
    kegiatan: "Adakan sesi bersama santri sesuai kelompok usia dan dengarkan masukan mereka lewat forum santri.",
    sumberDaya: "Guru BK dan wali kamar sebagai fasilitator.",
    penanggungJawab: "Guru bimbingan konseling",
    tenggat: "2027-02-28",
  },
  pemantauan: {
    kegiatan: "Tetapkan jadwal pemantauan berkala di rapat Satgas bulanan dan catat hasilnya di SAFEINDEKS.",
    sumberDaya: "Rapat Satgas bulanan.",
    penanggungJawab: "Ketua Satgas PPK",
    tenggat: "2027-01-31",
  },
};
