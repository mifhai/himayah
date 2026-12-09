/**
 * Data tambahan SAFEGUARD Rilis 1 (GD-1 sampai GD-4, FD-3): templat kalimat kebijakan, kata kunci tinjauan tata
 * tertib, tugas Satgas, dan pratinjau impor EMIS. Hanya data; tampilannya di `features/safeguard`.
 */
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import type { PasalTataTertib } from "@/lib/himayah/demo/safeguard";
import type { PersonelKategori } from "@/lib/himayah/demo/people";
import { KONTAK_NASIONAL, type RefItem } from "@/lib/himayah/juknis";

/**
 * Batas panjang isian teks modul ini. Belum ada di `TEXT_LIMITS` (`@/lib/text-limits`) karena batas database HIMAYAH
 * belum ditetapkan; pindahkan ke sana begitu kontrak backend ada.
 */
export const SAFEGUARD_TEXT_LIMITS = {
  "kebijakan.isi_unsur": 6000,
  "kebijakan.nomor_sk": 80,
  "tata_tertib.usulan": 1000,
  "tata_tertib.alasan_aman": 500,
  "tata_tertib.nama_dokumen": 150,
  "personel.nama": 150,
  "personel.jabatan": 150,
  "personel.unit": 100,
  "satgas.nama": 150,
  "satgas.kompetensi": 150,
} as const;

const P = DEMO_PESANTREN;

/**
 * GD-1: templat kalimat kebijakan per unsur Bab IV A (kunci = id `UNSUR_KEBIJAKAN`), ditulis untuk pesantren contoh.
 * Paragraf dipisah baris kosong. Templat ini titik awal yang disesuaikan tim penyusun, bukan teks wajib.
 */
export const TEMPLAT_UNSUR_KEBIJAKAN: Record<string, string> = {
  komitmen: `${P.nama} berkomitmen melindungi setiap santri dari segala bentuk kekerasan. Pimpinan pesantren menyatakan tidak ada toleransi terhadap kekerasan fisik, psikis, seksual, perundungan, penelantaran, eksploitasi, dan diskriminasi terhadap santri, dengan alasan apa pun, termasuk alasan pendidikan, tradisi, atau kedisiplinan.

Setiap keputusan yang menyangkut santri diambil demi kepentingan terbaik anak. Pimpinan bertanggung jawab memastikan kebijakan ini dijalankan, disosialisasikan kepada seluruh warga pesantren dan orang tua, dan ditinjau secara berkala.`,

  "ruang-lingkup": `Kebijakan ini berlaku bagi seluruh pengasuh, pendidik, tenaga kependidikan, tenaga pendukung, pengurus santri, santri, relawan, mitra, tamu, dan pihak ketiga yang berada atau berkegiatan di lingkungan ${P.nama}, termasuk dalam kegiatan di luar pesantren dan di ruang digital yang melibatkan santri.

Pihak ketiga, seperti pengelola kantin, teknisi, dan pengajar tamu, terikat kebijakan ini melalui perjanjian kerja sama dan menandatangani pakta komitmen sebelum berkegiatan di pesantren.`,

  definisi: `Kekerasan adalah setiap perbuatan terhadap santri yang menimbulkan atau dapat menimbulkan penderitaan fisik, psikis, atau seksual, termasuk ancaman dan pembiaran. Bentuk kekerasan yang dilarang meliputi kekerasan fisik, kekerasan psikis, perundungan, kekerasan seksual dengan atau tanpa kontak (termasuk yang berkedok pengobatan atau amalan), penelantaran, eksploitasi, diskriminasi dan intoleransi, serta kekerasan berbasis kebijakan, yaitu aturan yang membolehkan hukuman fisik, melarang santri mengadu, atau mengancam pelapor.

Pembalasan terhadap pelapor, korban, atau saksi diperlakukan sebagai pelanggaran berat tersendiri. Definisi operasional dan contoh setiap bentuk kekerasan mengikuti Tabel 3.1 dan 3.2 juknis.`,

  "kode-etik": `Setiap orang dewasa di pesantren wajib menaati Kode Etik Perilaku yang mengatur kontak fisik, ruang dan kesendirian, waktu, komunikasi, bahasa dan sikap, pendisiplinan, pemberian, privasi dan citra, serta kewajiban melapor (Tabel 4.1 juknis). Kode etik ditandatangani sebagai Pakta Komitmen Pelindungan Santri oleh seluruh personel dan pihak ketiga sebelum bertugas.

Santri menaati aturan perilaku santri dalam tata tertib. Tata tertib tidak memuat hukuman fisik atau perlakuan merendahkan dan tidak memberi kewenangan menjatuhkan sanksi kepada pengurus santri.`,

  rekrutmen: `Setiap calon pengasuh, pendidik, tenaga kependidikan, tenaga pendukung, dan relawan direkrut melalui sepuluh langkah rekrutmen aman: pengumuman jabatan yang menyatakan komitmen pelindungan anak; kelengkapan berkas wajib, termasuk riwayat pekerjaan utuh, SKCK, surat keterangan sehat, dan pernyataan tidak pernah terlibat perkara kekerasan terhadap anak; wawancara berbasis pelindungan anak; pemeriksaan sekurang-kurangnya dua pemberi rujukan, termasuk atasan terakhir; penelusuran jeda riwayat pekerjaan; penandatanganan kode etik dan pakta komitmen sebelum mulai bertugas; pelatihan child safeguarding; masa percobaan sekurang-kurangnya tiga bulan dengan supervisi; orientasi pada hari pertama; serta pembaruan berkala.

Pernyataan diri diperbarui setiap tahun dan SKCK diperbarui sebelum masa berlakunya habis. Tidak ada personel yang mulai bertugas sebelum menandatangani pakta komitmen.`,

  pelaporan: `Pesantren menyediakan kanal pelaporan internal: petugas penerima laporan Satgas laki-laki dan perempuan, kotak pengaduan tertutup, nomor pengaduan ${P.nomorPengaduan} yang dikelola Satgas, formulir pengaduan daring yang boleh diisi tanpa nama, serta wali kamar, guru bimbingan konseling, dan perawat klinik yang wajib meneruskan laporan. Santri, orang tua, dan masyarakat juga dapat melapor ke ${KONTAK_NASIONAL.sapa.title}, kepolisian ${KONTAK_NASIONAL.polisi.kontak}, UPTD PPA, ${DEMO_WILAYAH.kankemenag}, dan ${KONTAK_NASIONAL.telepontren.title} ${KONTAK_NASIONAL.telepontren.kontak}.

Setiap laporan dicatat dalam register kasus tanpa penyaringan dan ditangani sesuai tenggat Tabel 5.2 juknis: tindakan pelindungan segera paling lama 1 × 24 jam, pemberitahuan kepada pimpinan dan orang tua paling lama 2 × 24 jam, asesmen awal paling lama 3 × 24 jam, dan pemeriksaan internal paling lama 14 hari kerja. Setiap personel yang mengetahui dugaan kekerasan wajib melapor kepada Satgas paling lama 1 × 24 jam.`,

  "pelindungan-pelapor": `Pelapor, korban, dan saksi dijamin tidak dikenai sanksi disiplin, tidak dikeluarkan, tidak dipindahkan tanpa persetujuannya, dan tidak dipersulit dalam pendidikan atau pengabdiannya. Identitas mereka dirahasiakan; dokumen yang tidak bersifat rahasia memakai inisial atau nomor kasus. Pesantren mengatur ulang kamar, kelas, dan jadwal supaya mereka tidak bertemu terduga pelaku, dan menyediakan pendampingan psikologis dan spiritual sejak laporan diterima.

Segala bentuk intimidasi, penyalahan korban, penyebaran cerita, dan penyudutan lewat mimbar atau pengajian dilarang. Pembalasan terhadap pelapor, korban, atau saksi adalah pelanggaran berat yang dikenai sanksi tersendiri, terlepas dari hasil pemeriksaan atas laporan pokoknya.`,

  sanksi: `Sanksi dijatuhkan menurut kedudukan pelaku dan tingkat pelanggaran (ringan, sedang, berat) sesuai Tabel 6.3 juknis. Bagi pendidik, pengasuh, dan tenaga kependidikan, sanksi berkisar dari teguran tertulis dan pembinaan sampai pemberhentian tetap dan pelaporan kepada instansi terkait. Bagi tenaga pendukung dan pihak ketiga, sampai pemutusan hubungan kerja atau kerja sama dan larangan permanen memasuki pesantren. Bagi pengurus santri dan santri, sanksi mengutamakan pembinaan dengan pelibatan orang tua; kekerasan berat oleh santri ditangani sesuai sistem peradilan pidana anak dengan mengutamakan diversi.

Dugaan tindak pidana wajib dilaporkan kepada aparat penegak hukum. Pesantren tidak menyelesaikan kasus kekerasan seksual melalui perdamaian kekeluargaan dan tidak memberhentikan terduga pelaku secara diam-diam tanpa pencatatan.`,

  kerahasiaan: `Data korban, pelapor, dan saksi bersifat rahasia. Akses hanya diberikan kepada Satgas yang menangani dan pimpinan sesuai kebutuhan penanganan, dan setiap pembukaan data tercatat. Dokumen fisik disimpan di lemari terkunci; dokumen elektronik disimpan di HIMAYAH dan tidak dibagikan lewat kanal pesan umum. Dokumen kerja dan laporan memakai inisial atau nomor kasus.

Foto, rekaman suara, dan rekaman video korban tidak diambil kecuali untuk proses hukum atas permintaan pihak berwenang. Membuka atau membocorkan data di luar kewenangan adalah pelanggaran berat yang dikenai sanksi tersendiri.`,

  peninjauan: `Pelaksanaan kebijakan dipantau Satgas PPK dan dilaporkan kepada pimpinan setiap semester, bersama hasil survei anonim santri dan kemajuan rencana tindak lanjut. Pesantren melakukan penilaian mandiri SAFEINDEKS sekurang-kurangnya satu kali setahun.

Kebijakan ini ditinjau dan diperbarui paling sedikit satu kali dalam dua tahun sejak ditetapkan, dan lebih awal bila terjadi kasus berat, perubahan peraturan, atau temuan penilaian mandiri. Peninjauan melibatkan perwakilan santri dan orang tua, dan hasilnya ditetapkan kembali dengan surat keputusan pimpinan.`,
};

/**
 * Unsur yang isinya dikelola modul lain. `href` ke halaman modul; `ref` ke ringkasan acuan juknis di halaman
 * kebijakan.
 */
export const UNSUR_MODUL: Record<string, { href: string; label: string } | { ref: "sanksi" | "kerahasiaan"; label: string }> = {
  "kode-etik": { href: "/safeguard/kode-etik", label: "Kode Etik dan Pakta Komitmen" },
  rekrutmen: { href: "/safeguard/rekrutmen", label: "Rekrutmen Aman" },
  pelaporan: { href: "/safelapor/kanal", label: "Kanal Pelaporan" },
  sanksi: { ref: "sanksi", label: "Ringkasan Tabel 6.3" },
  kerahasiaan: { ref: "kerahasiaan", label: "Ringkasan Bab VIII D" },
};

export type TemuanTataTertib = Exclude<PasalTataTertib["temuan"], "aman">;

/**
 * GD-2: kata kunci penanda pasal per kategori. Pasal yang memuat salah satunya ditandai otomatis, lalu diperiksa
 * tim: kata kunci hanya menyaring, keputusan tetap di tangan manusia.
 */
export const KATA_KUNCI_TATA_TERTIB: Record<TemuanTataTertib, { label: string; acuan: string; kataKunci: string[] }> = {
  "hukuman-fisik": {
    label: "Hukuman fisik",
    acuan: "Tabel 4.1 Pendisiplinan; Tabel 4.3",
    kataKunci: ["dijemur", "dipukul", "dijewer", "ditampar", "ditendang", "berdiri", "push up", "lari keliling", "jongkok", "direndam", "tidak diberi makan"],
  },
  merendahkan: {
    label: "Perlakuan merendahkan",
    acuan: "Tabel 4.1 Bahasa dan sikap; Tabel 4.3",
    kataKunci: ["diumumkan", "dipermalukan", "di depan umum", "di depan apel", "digundul", "kalung papan", "julukan", "dihukum bersama"],
  },
  "kewenangan-senior": {
    label: "Sanksi oleh santri senior",
    acuan: "Tabel 4.1 Pendisiplinan; Tabel 4.3; SAFEINDEKS V.4",
    kataKunci: ["pengurus kamar", "ketua kamar", "santri senior", "kakak kelas", "bagian keamanan santri"],
  },
  komunikasi: {
    label: "Pembatasan komunikasi",
    acuan: "Bab IV H1; Tabel 3.1 kekerasan berbasis kebijakan; SAFEINDEKS V.5",
    kataKunci: ["disita", "dilarang menghubungi", "tidak boleh menelepon", "dilarang dijenguk", "surat dibuka", "dilarang mengadu"],
  },
};

/** Baris Tabel 4.3 (`PENDISIPLINAN_POSITIF`) yang menjadi acuan usulan revisi tiap pasal contoh. */
export const ACUAN_PASAL_TATA_TERTIB: Record<string, string> = {
  "tt-09": "terlambat-salat",
  "tt-14": "berulang",
  "tt-21": "barang-terlarang",
  "tt-33": "berulang",
};

/** Hasil pindai berkas tata tertib yang diunggah ulang (simulasi). */
export const HASIL_PINDAI_ULANG = { jumlahPasal: 48, pasalBaru: 0 };

/** Bab V D2: tugas Satgas PPK. `pencegahan`: ikut dikerjakan perwakilan santri. */
export const TUGAS_SATGAS: (RefItem & { bidang: "pencegahan" | "penanganan" | "umum" })[] = [
  { id: "a", title: "Menyusun dan mengusulkan program pencegahan kekerasan kepada pimpinan pesantren", bidang: "pencegahan" },
  { id: "b", title: "Menyelenggarakan sosialisasi kebijakan, kode etik, dan pendidikan pencegahan bagi seluruh warga pesantren", bidang: "pencegahan" },
  { id: "c", title: "Menerima, mencatat, dan menindaklanjuti laporan dugaan kekerasan", bidang: "penanganan" },
  { id: "d", title: "Melakukan asesmen risiko dan kebutuhan korban", bidang: "penanganan" },
  { id: "e", title: "Melaksanakan pemeriksaan atas dugaan pelanggaran etik dan disiplin", bidang: "penanganan" },
  { id: "f", title: "Mendampingi korban dan memfasilitasi rujukan kepada layanan yang berwenang", bidang: "penanganan" },
  { id: "g", title: "Menyampaikan rekomendasi sanksi dan pemulihan kepada pimpinan pesantren", bidang: "penanganan" },
  { id: "h", title: "Menyelenggarakan pemantauan, termasuk proses hukum yang dijalani pelaku, mengelola register kasus, dan menyusun laporan berkala", bidang: "penanganan" },
  { id: "i", title: "Menjaga kerahasiaan seluruh informasi yang diperolehnya", bidang: "umum" },
];

/** GD-3: kode OTP contoh untuk simulasi tanda tangan digital. */
export const PAKTA_OTP_CONTOH = "482913";

/** Tautan tanda tangan pakta per orang (contoh). Pesan pengingat hanya memuat tautan ini, tanpa data lain. */
export function tautanPakta(personelId: string): string {
  const kode = personelId.replace(/\D/g, "").padStart(3, "0");
  return `https://himayah.example/p/DH${kode}K7`;
}

/** Nomor tanda terima pakta, mis. "PKT-DH-2611-006". */
export function nomorTandaTerima(personelId: string, tanggal: string): string {
  const kode = personelId.replace(/\D/g, "").padStart(3, "0");
  return `PKT-DH-${tanggal.slice(2, 4)}${tanggal.slice(5, 7)}-${kode}`;
}

export interface CalonImporEmis {
  id: string;
  nama: string;
  jenisKelamin: "L" | "P";
  jabatan: string;
  kategori: PersonelKategori;
  unit: string;
  mulaiBertugas: string;
}

/**
 * FD-3: pratinjau impor dari EMIS Pesantren (simulasi). EMIS memuat pendidik dan tenaga kependidikan; tenaga
 * pendukung dan pihak ketiga tidak tercatat di sana.
 */
export const EMIS_PRATINJAU = {
  nspp: P.nspp,
  diambil: "2026-12-09T08:55:00+07:00",
  cocok: 19,
  baru: [
    { id: "emis-01", nama: "Ustadzah Rahmawati, S.Pd.", jenisKelamin: "P", jabatan: "Ustadzah matematika", kategori: "pendidik", unit: "MA", mulaiBertugas: "2024-07-15" },
    { id: "emis-02", nama: "Ustadz Ilham Maulidi", jenisKelamin: "L", jabatan: "Ustadz tahsin", kategori: "pendidik", unit: "Tahfiz", mulaiBertugas: "2025-01-06" },
  ] satisfies CalonImporEmis[],
  berbeda: [
    { personelId: "p-04", bidang: "Jabatan", diHimayah: "Kepala Madrasah Diniyah", diEmis: "Kepala Madrasah Diniyah Takmiliyah Wustha" },
  ],
};
