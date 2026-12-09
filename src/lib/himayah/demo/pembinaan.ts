/**
 * Data contoh SAFEGUARD Rilis 2–3 untuk Pondok Pesantren Darul Hikmah: rekrutmen aman (GD-7),
 * pelatihan (GD-8), keterlibatan orang tua (GD-6), dan pemetaan titik rawan (GD-10). Angka yang juga
 * tampil di halaman lain (personel, sesi pelatihan, jumlah wali) diambil dari `people.ts` dan
 * `safeguard.ts`; berkas ini hanya menambah yang belum ada di sana. Semua nama rekaan.
 */
import type { PersonelKategori } from "@/lib/himayah/demo/people";
import type { UploadedPhoto } from "@/lib/uploads";

// ---------------------------------------------------------------------------------------------
// Rekrutmen aman (GD-7, juknis Bab IV C)
// ---------------------------------------------------------------------------------------------

/** Id sepuluh langkah, sama dengan `LANGKAH_REKRUTMEN` di `juknis.ts`. */
export type LangkahRekrutmenId =
  | "pengumuman"
  | "berkas"
  | "wawancara"
  | "rujukan"
  | "jeda"
  | "pakta"
  | "pelatihan"
  | "percobaan"
  | "orientasi"
  | "pembaruan";

export type BerkasId = "lamaran" | "identitas" | "ijazah" | "skck" | "sehat" | "pernyataan";

/** Langkah 2: berkas wajib calon personel. */
export const BERKAS_WAJIB: { id: BerkasId; title: string; detail?: string }[] = [
  { id: "lamaran", title: "Formulir lamaran dan riwayat pekerjaan", detail: "Utuh, tanpa jeda yang tidak dijelaskan" },
  { id: "identitas", title: "Kartu identitas" },
  { id: "ijazah", title: "Ijazah terakhir" },
  { id: "skck", title: "Surat Keterangan Catatan Kepolisian (SKCK)", detail: "Masa berlakunya dicatat untuk pengingat pembaruan" },
  { id: "sehat", title: "Surat keterangan sehat jasmani dan rohani" },
  { id: "pernyataan", title: "Pernyataan tidak pernah terlibat perkara kekerasan terhadap anak", detail: "Ditandatangani di atas meterai" },
];

export interface BerkasCalon {
  status: "diterima" | "belum";
  tanggal?: string;
  namaBerkas?: string;
  /** Hanya SKCK */
  berlakuSampai?: string;
}

/** Langkah 3: contoh pertanyaan situasional dari juknis Bab IV C3. */
export const PERTANYAAN_WAWANCARA: { id: string; teks: string }[] = [
  { id: "pelanggaran", teks: "Bagaimana Anda menangani santri yang melanggar aturan berat?" },
  { id: "pengungkapan", teks: "Apa yang Anda lakukan jika seorang santri menceritakan bahwa ia disakiti oleh rekan Anda?" },
  { id: "batas", teks: "Bagaimana Anda menjaga batas hubungan dengan santri?" },
];

/** Satu pertanyaan tambahan menurut jenis tugas, diturunkan dari titik rawan Tabel 4.2 dan kode etik Tabel 4.1. */
export const PERTANYAAN_PERAN: Partial<Record<PersonelKategori, { id: string; teks: string }>> = {
  pendidik: { id: "peran", teks: "Bagaimana Anda berkomunikasi dengan santri di luar jam pelajaran?" },
  pengasuh: { id: "peran", teks: "Apa yang Anda lakukan bila seorang santri meminta tidur di kamar Anda karena takut?" },
  tendik: { id: "peran", teks: "Apa yang Anda lakukan bila santri meminta bertemu berdua di ruang Anda?" },
  pendukung: { id: "peran", teks: "Apa yang Anda lakukan bila diminta mengantar satu santri sendirian?" },
  pihak_ketiga: { id: "peran", teks: "Apa yang Anda lakukan bila santri meminta nomor telepon pribadi Anda?" },
};

export type PenilaianWawancara = "memadai" | "pendalaman" | "tidak-memadai";

export const PENILAIAN_WAWANCARA_LABEL: Record<PenilaianWawancara, string> = {
  memadai: "Memadai",
  pendalaman: "Perlu pendalaman",
  "tidak-memadai": "Tidak memadai",
};

export interface Wawancara {
  tanggal: string;
  jam?: string;
  pewawancara: string;
  /** Kosong selama wawancara baru dijadwalkan */
  jawaban?: { pertanyaanId: string; ringkasan: string; penilaian: PenilaianWawancara }[];
}

export type HubunganRujukan = "atasan-terakhir" | "atasan-sebelumnya" | "rekan" | "lainnya";

export const HUBUNGAN_RUJUKAN_LABEL: Record<HubunganRujukan, string> = {
  "atasan-terakhir": "Atasan di tempat kerja terakhir",
  "atasan-sebelumnya": "Atasan di tempat kerja sebelumnya",
  rekan: "Rekan kerja",
  lainnya: "Lainnya",
};

export type JawabanRujukan = "tidak-ada" | "ada" | "tidak-menjawab";

export const JAWABAN_RUJUKAN_LABEL: Record<JawabanRujukan, string> = {
  "tidak-ada": "Tidak ada keberatan",
  ada: "Ada keberatan",
  "tidak-menjawab": "Tidak bersedia menjawab",
};

/** Langkah 4: pemberi rujukan yang dihubungi langsung, bukan hanya surat rekomendasi. */
export interface Rujukan {
  id: string;
  nama: string;
  hubungan: HubunganRujukan;
  lembaga: string;
  /** Kosong bila belum dihubungi */
  dihubungi?: string;
  /** Jawaban atas pertanyaan "pernah dikenai keberatan terkait perilakunya terhadap anak?" */
  jawaban?: JawabanRujukan;
  catatan?: string;
}

export interface RiwayatKerja {
  lembaga: string;
  jabatan: string;
  /** "YYYY-MM" */
  mulai: string;
  selesai?: string;
}

/** Langkah 5: jeda riwayat pekerjaan dan pengunduran diri mendadak. */
export interface JedaRiwayat {
  dari: string;
  sampai: string;
  penjelasan?: string;
}

/**
 * Usulan di luar PRD: Kankemenag menjawab ya atau tidak apakah calon pernah dikenai sanksi berat di
 * pesantren lain, tanpa rincian kasus, supaya pelaku tidak berpindah lembaga (juknis Bab VI D butir 6).
 */
export interface CekKankemenag {
  status: "belum" | "diminta" | "dijawab";
  diminta?: string;
  dijawab?: string;
  hasil?: "tidak-ada" | "ada";
}

export interface CalonPersonel {
  id: string;
  /** Diisi bila calon sudah masuk daftar personel */
  personelId?: string;
  nama: string;
  jenisKelamin: "L" | "P";
  jabatan: string;
  kategori: PersonelKategori;
  unit?: string;
  /** Rekomendasi atau kedekatan yang perlu dicatat, karena tidak boleh menggantikan prosedur */
  rekomendasi?: string;
  pengumuman?: { tanggal: string; judul: string };
  berkas: Record<BerkasId, BerkasCalon>;
  wawancara?: Wawancara;
  rujukan: Rujukan[];
  riwayat: RiwayatKerja[];
  jeda: JedaRiwayat[];
  /** Tanggal riwayat ditelusuri; langkah 5 selesai bila semua jeda dijelaskan */
  jedaDitelusuri?: string;
  pakta?: { tanggal: string; cara: "digital" | "kertas" };
  pelatihan?: { tanggal?: string; terjadwal?: string; judul: string };
  orientasi?: { tanggal: string };
  mulaiBertugas?: string;
  /** Personel yang menyupervisi masa percobaan */
  pembimbingId?: string;
  cekKankemenag: CekKankemenag;
}

const SEMUA_BERKAS_DITERIMA = (tanggal: string, nama: string, skckSampai: string): Record<BerkasId, BerkasCalon> => ({
  lamaran: { status: "diterima", tanggal, namaBerkas: `lamaran-${nama}.pdf` },
  identitas: { status: "diterima", tanggal, namaBerkas: `ktp-${nama}.pdf` },
  ijazah: { status: "diterima", tanggal, namaBerkas: `ijazah-${nama}.pdf` },
  skck: { status: "diterima", tanggal, namaBerkas: `skck-${nama}.pdf`, berlakuSampai: skckSampai },
  sehat: { status: "diterima", tanggal, namaBerkas: `surat-sehat-${nama}.pdf` },
  pernyataan: { status: "diterima", tanggal, namaBerkas: `pernyataan-${nama}.pdf` },
});

export const BERKAS_KOSONG: Record<BerkasId, BerkasCalon> = {
  lamaran: { status: "belum" },
  identitas: { status: "belum" },
  ijazah: { status: "belum" },
  skck: { status: "belum" },
  sehat: { status: "belum" },
  pernyataan: { status: "belum" },
};

/**
 * Calon dan personel baru dalam alur sepuluh langkah. Ustadz Rizki Pratama (p-16) sudah bertugas sejak
 * 1 Desember tanpa pakta komitmen (langkah 6), sama dengan notifikasi operator; 7 dari 10 langkah.
 */
export const CALON_PERSONEL: CalonPersonel[] = [
  {
    id: "r-01",
    personelId: "p-16",
    nama: "Ustadz Rizki Pratama",
    jenisKelamin: "L",
    jabatan: "Ustadz bahasa Inggris",
    kategori: "pendidik",
    unit: "SMP",
    pengumuman: { tanggal: "2026-10-14", judul: "Lowongan ustadz bahasa Inggris SMP" },
    berkas: SEMUA_BERKAS_DITERIMA("2026-11-12", "rizki-pratama", "2027-05-05"),
    wawancara: {
      tanggal: "2026-11-16",
      jam: "09.00",
      pewawancara: "Ustadz Abdul Karim, Lc. dan Rina Marlina",
      jawaban: [
        { pertanyaanId: "pelanggaran", penilaian: "memadai", ringkasan: "Mengajak bicara berdua di ruang terbuka untuk mencari sebab, melibatkan wali kelas dan orang tua, tanpa hukuman fisik." },
        { pertanyaanId: "pengungkapan", penilaian: "memadai", ringkasan: "Mendengarkan tanpa menggali, tidak menjanjikan rahasia, dan meneruskan ke Satgas pada hari yang sama." },
        { pertanyaanId: "batas", penilaian: "memadai", ringkasan: "Tidak menemui santri berdua di ruang tertutup; pintu kelas tetap terbuka saat bimbingan." },
        { pertanyaanId: "peran", penilaian: "pendalaman", ringkasan: "Terbiasa memakai WhatsApp pribadi untuk tugas siswa di sekolah sebelumnya. Sudah dijelaskan bahwa komunikasi hanya lewat kanal resmi pesantren." },
      ],
    },
    rujukan: [
      { id: "rj-01", nama: "Andi Saputra, M.Pd.", hubungan: "atasan-terakhir", lembaga: "Lembaga kursus Bright English, Bogor", dihubungi: "2026-11-18", jawaban: "tidak-ada", catatan: "Dihubungi lewat telepon; tidak pernah ada keluhan dari orang tua peserta." },
      { id: "rj-02", nama: "Dra. Yuliani Rahman", hubungan: "atasan-sebelumnya", lembaga: "SMP IT Nurul Ilmi, Kota Bogor", dihubungi: "2026-11-19", jawaban: "tidak-ada", catatan: "Berhenti atas permintaan sendiri untuk melanjutkan kursus; bukan pengunduran diri mendadak." },
    ],
    riwayat: [
      { lembaga: "SMP IT Nurul Ilmi, Kota Bogor", jabatan: "Guru bahasa Inggris", mulai: "2022-07", selesai: "2024-12" },
      { lembaga: "Lembaga kursus Bright English, Bogor", jabatan: "Pengajar", mulai: "2025-07", selesai: "2026-10" },
    ],
    jeda: [{ dari: "2025-01", sampai: "2025-06", penjelasan: "Kursus lanjutan bahasa Inggris di Pare, Kediri; sertifikat dilampirkan." }],
    jedaDitelusuri: "2026-11-19",
    pelatihan: { terjadwal: "2026-12-14", judul: "Orientasi juknis untuk seluruh personel" },
    mulaiBertugas: "2026-12-01",
    pembimbingId: "p-04",
    cekKankemenag: { status: "belum" },
  },
  {
    id: "r-02",
    nama: "Salma Nabila, S.Pd.",
    jenisKelamin: "P",
    jabatan: "Calon musyrifah asrama putri",
    kategori: "pengasuh",
    unit: "Asrama Saudah",
    pengumuman: { tanggal: "2026-11-23", judul: "Lowongan musyrifah asrama putri" },
    berkas: SEMUA_BERKAS_DITERIMA("2026-12-03", "salma-nabila", "2027-05-28"),
    wawancara: { tanggal: "2026-12-09", jam: "13.00", pewawancara: "Nyai Hj. Siti Maryam dan Dewi Lestari, S.Psi." },
    rujukan: [
      { id: "rj-03", nama: "Ustadzah Laili Fauziyah", hubungan: "rekan", lembaga: "Pondok Pesantren Al-Ma'wa, Kabupaten Sukabumi", dihubungi: "2026-12-07", jawaban: "tidak-ada", catatan: "Rekan sesama musyrifah selama tiga tahun." },
      { id: "rj-04", nama: "Nyai Hj. Rofiqoh", hubungan: "atasan-terakhir", lembaga: "Pondok Pesantren Al-Ma'wa, Kabupaten Sukabumi", catatan: "Dijadwalkan ditelepon 10 Desember." },
    ],
    riwayat: [{ lembaga: "Pondok Pesantren Al-Ma'wa, Kabupaten Sukabumi", jabatan: "Musyrifah asrama putri", mulai: "2021-07", selesai: "2026-11" }],
    jeda: [],
    jedaDitelusuri: "2026-12-04",
    cekKankemenag: { status: "dijawab", diminta: "2026-12-03", dijawab: "2026-12-07", hasil: "tidak-ada" },
  },
  {
    id: "r-03",
    nama: "Dedi Kurniawan",
    jenisKelamin: "L",
    jabatan: "Calon pengemudi",
    kategori: "pendukung",
    unit: "Transportasi",
    rekomendasi: "Direkomendasikan kerabat pengurus yayasan",
    pengumuman: { tanggal: "2026-11-23", judul: "Lowongan pengemudi" },
    berkas: {
      lamaran: { status: "diterima", tanggal: "2026-12-05", namaBerkas: "lamaran-dedi-kurniawan.pdf" },
      identitas: { status: "diterima", tanggal: "2026-12-05", namaBerkas: "ktp-dedi-kurniawan.pdf" },
      ijazah: { status: "diterima", tanggal: "2026-12-05", namaBerkas: "ijazah-sma-dedi-kurniawan.pdf" },
      skck: { status: "belum" },
      sehat: { status: "belum" },
      pernyataan: { status: "belum" },
    },
    rujukan: [],
    riwayat: [
      { lembaga: "CV Sinar Jaya Travel, Bogor", jabatan: "Pengemudi", mulai: "2019-03", selesai: "2023-07" },
      { lembaga: "Pengemudi ojek daring (mandiri)", jabatan: "Pengemudi", mulai: "2024-10" },
    ],
    jeda: [{ dari: "2023-08", sampai: "2024-09" }],
    cekKankemenag: { status: "belum" },
  },
];

/** Pengingat pembaruan SKCK yang sudah dikirim (notifikasi operator dan anggota Satgas 8 Desember). */
export const PENGINGAT_SKCK_TERKIRIM: Record<string, string> = { "p-05": "2026-12-08" };

/** Pengingat SKCK dikirim sekian hari sebelum masa berlakunya habis. */
export const PENGINGAT_SKCK_HARI = 30;

// ---------------------------------------------------------------------------------------------
// Pelatihan (GD-8, Tabel 4.4)
// ---------------------------------------------------------------------------------------------

/** Penyelenggara dan tempat sesi di `SESI_PELATIHAN`. Pelatihan Satgas dari mitra (Bab V D1g). */
export const KETERANGAN_SESI: Record<string, { penyelenggara: string; tempat?: string }> = {
  "pl-01": { penyelenggara: "Internal pesantren", tempat: "Aula utama" },
  "pl-02": { penyelenggara: "Internal, narasumber Dewi Lestari, S.Psi.", tempat: "Aula utama" },
  "pl-03": { penyelenggara: "UPTD PPA Kabupaten Bogor", tempat: "Daring" },
  "pl-04": { penyelenggara: "Satgas PPK bersama Kankemenag Kabupaten Bogor", tempat: "Aula utama, 08.00 WIB" },
};

/** Masa kepengurusan santri 2026/2027; pengurus dilatih setiap awal masa kepengurusan. */
export const KEPENGURUSAN_SANTRI = { periode: "2026/2027", mulai: "2026-08-03" };

/** Semester berjalan: sesi santri paling sedikit satu kali per semester, paling lambat hari terakhirnya. */
export const SEMESTER_BERJALAN = { nama: "semester ganjil 2026/2027", mulai: "2026-07-13", akhir: "2026-12-19" };

// ---------------------------------------------------------------------------------------------
// Keterlibatan orang tua (GD-6, Bab IV H, Tabel 8.1)
// ---------------------------------------------------------------------------------------------

export interface AsramaWali {
  id: string;
  nama: string;
  jenis: "putra" | "putri" | "nonmukim";
  wali: number;
  /** Wali yang membuka informasi kanal pengaduan 25 November */
  kanalDibaca: number;
}

/** Sebaran 768 wali per asrama, ditambah wali santri yang tidak mukim. */
export const ASRAMA_WALI: AsramaWali[] = [
  { id: "al-fatih", nama: "Asrama Al-Fatih", jenis: "putra", wali: 72, kanalDibaca: 49 },
  { id: "al-ikhlas", nama: "Asrama Al-Ikhlas", jenis: "putra", wali: 68, kanalDibaca: 47 },
  { id: "al-furqan", nama: "Asrama Al-Furqan", jenis: "putra", wali: 70, kanalDibaca: 44 },
  { id: "ar-rasyid", nama: "Asrama Ar-Rasyid", jenis: "putra", wali: 66, kanalDibaca: 41 },
  { id: "al-amin", nama: "Asrama Al-Amin", jenis: "putra", wali: 64, kanalDibaca: 40 },
  { id: "ibnu-sina", nama: "Asrama Ibnu Sina", jenis: "putra", wali: 58, kanalDibaca: 36 },
  { id: "az-zahra", nama: "Asrama Az-Zahra", jenis: "putri", wali: 72, kanalDibaca: 55 },
  { id: "khadijah", nama: "Asrama Khadijah", jenis: "putri", wali: 70, kanalDibaca: 52 },
  { id: "saudah", nama: "Asrama Saudah", jenis: "putri", wali: 68, kanalDibaca: 49 },
  { id: "ummu-salamah", nama: "Asrama Ummu Salamah", jenis: "putri", wali: 66, kanalDibaca: 47 },
  { id: "ar-rahmah", nama: "Asrama Ar-Rahmah", jenis: "putri", wali: 62, kanalDibaca: 41 },
  { id: "nonmukim", nama: "Santri tidak mukim", jenis: "nonmukim", wali: 32, kanalDibaca: 11 },
];

/**
 * Informasi kanal pengaduan sudah dibagikan sebelum kebijakan ditetapkan: kanal boleh disebarkan lebih
 * dulu. 512 dari 768 wali sudah membacanya: 490 membuka tautan WhatsApp, 22 mengembalikan lembar kertas.
 */
export const KANAL_DIBAGIKAN = {
  tanggal: "2026-11-25",
  lewatWhatsapp: 702,
  dibacaWhatsapp: 490,
  lewatKertas: 66,
  kertasKembali: 22,
};

/** Wali yang nomor WhatsApp-nya tercatat saat penerimaan santri; sisanya memakai formulir kertas. */
export const WALI_WHATSAPP = 702;

export interface PertemuanWali {
  id: string;
  tanggal: string;
  judul: string;
  tempat: string;
  undangan: number;
  hadir?: number;
  terjadwal?: boolean;
  /** Memuat agenda tetap keamanan dan kesejahteraan santri (Bab IV H3) */
  agendaKeamanan: boolean;
  agendaLain?: string[];
}

/** Agenda tetap setiap pertemuan wali (Bab IV H3). */
export const AGENDA_TETAP_WALI: string[] = [
  "Kanal pengaduan dan cara melapor tanpa melalui pengasuh",
  "Ringkasan survei rasa aman santri, tanpa identitas",
  "Perkembangan kebijakan, kode etik, dan Satgas PPK",
  "Tanya jawab keamanan dan kesejahteraan santri",
];

export const PERTEMUAN_WALI: PertemuanWali[] = [
  { id: "pw-01", tanggal: "2026-07-12", judul: "Pertemuan wali santri baru", tempat: "Aula utama", undangan: 251, hadir: 236, agendaKeamanan: false },
  { id: "pw-02", tanggal: "2026-09-27", judul: "Pertemuan wali awal semester ganjil", tempat: "Masjid jami", undangan: 768, hadir: 431, agendaKeamanan: false },
  {
    id: "pw-03",
    tanggal: "2026-12-20",
    judul: "Pembagian rapor dan pertemuan wali akhir semester",
    tempat: "Masjid jami dan aula utama",
    undangan: 768,
    terjadwal: true,
    agendaKeamanan: true,
    agendaLain: ["Pembagian rapor semester ganjil", "Formulir penerimaan kebijakan, bila kebijakan sudah ditetapkan"],
  },
];

// ---------------------------------------------------------------------------------------------
// Pemetaan titik rawan (GD-10, Tabel 4.2)
// ---------------------------------------------------------------------------------------------

/** Sesi pemetaan bersama santri. Santri dicatat sebagai jumlah per kelompok, tanpa nama. */
export const SESI_PEMETAAN = {
  tanggal: "2026-12-19",
  jam: "08.00–11.00 WIB",
  tempat: "Aula utama, lalu berkeliling lokasi per kelompok",
  santri: { putra: 3, putri: 3, keterangan: "Usia 13–17 tahun, dipilih forum santri tiap asrama" },
  /** Pengasuh sejenis kelamin yang mendampingi tiap kelompok */
  pendamping: [
    { kelompok: "putra" as const, personelId: "p-06" },
    { kelompok: "putri" as const, personelId: "p-08" },
  ],
  /** Anggota Satgas yang memandu: Ketua Satgas dan perwakilan santri */
  fasilitator: ["s-01", "s-06"],
};

export type SumberTemuan = "pemetaan-santri" | "penilaian-mandiri" | "survei" | "pengamatan";

export const SUMBER_TEMUAN_LABEL: Record<SumberTemuan, string> = {
  "pemetaan-santri": "Pemetaan bersama santri",
  "penilaian-mandiri": "Penilaian mandiri",
  survei: "Survei santri",
  pengamatan: "Pengamatan personel",
};

export type StatusTemuan = "ditemukan" | "ditugaskan" | "difoto" | "selesai";

export interface TemuanTitikRawan {
  id: string;
  /** Id lokasi di `TITIK_RAWAN`, atau "lainnya" */
  lokasiId: string;
  tempat: string;
  uraian: string;
  sumber: SumberTemuan;
  /** Pernyataan SAFEINDEKS yang menjadi sumbernya, mis. "IV.1" */
  rujukanPenilaian?: string;
  dicatat: string;
  status: StatusTemuan;
  penanggungJawabId?: string;
  tenggat?: string;
  /** Foto tempat sesudah diperbaiki, bukan foto orang */
  foto?: UploadedPhoto[];
  selesai?: string;
}

/** Temuan awal dari penilaian mandiri, sebelum pemetaan bersama santri. */
export const TEMUAN_TITIK_RAWAN: TemuanTitikRawan[] = [
  {
    id: "tr-01",
    lokasiId: "kamar-mandi",
    tempat: "Kamar mandi Asrama Al-Fatih, lantai 1",
    uraian: "Dua kamar mandi asrama putra belum berkunci dari dalam.",
    sumber: "penilaian-mandiri",
    rujukanPenilaian: "IV.1",
    dicatat: "2026-12-02",
    status: "ditugaskan",
    penanggungJawabId: "p-24",
    tenggat: "2026-12-17",
  },
  {
    id: "tr-02",
    lokasiId: "asrama-malam",
    tempat: "Koridor Asrama Al-Furqan dan jalur ke kamar mandi",
    uraian: "Penerangan asrama kurang pada malam hari; tiga lampu koridor mati.",
    sumber: "penilaian-mandiri",
    rujukanPenilaian: "IV.2",
    dicatat: "2026-12-02",
    status: "ditemukan",
  },
];
