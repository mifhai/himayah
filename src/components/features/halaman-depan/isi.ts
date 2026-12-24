/**
 * Isi halaman depan. Sumbernya Keputusan Dirjen Pesantren Nomor 13 Tahun 2026 (juknis) lewat `@/lib/himayah/juknis`;
 * bab atau tabelnya ditulis di atas tiap bagian. Kalimatnya disederhanakan tanpa mengubah maksud. Tidak ada angka
 * statistik, testimoni, atau nama orang di halaman ini.
 *
 * Hanya untuk komponen server. Komponen klien menerima teksnya lewat props dan cukup memakai `import type`, supaya
 * seluruh acuan juknis tidak ikut terkirim ke peramban pengunjung.
 */

import { JUKNIS, KONTAK_NASIONAL } from "@/lib/himayah/juknis";

/** Tagline HIMAYAH. */
export const TAGLINE = "Menjaga santri, menjaga amanah.";

export const PEMBUKA = {
  /** Barisnya tetap di semua layar: lebarnya hampir sama, jadi judulnya membentuk satu balok. */
  title: ["Jangan ada", "santri yang", "kehujanan", "sendirian."],
  lead: "HIMAYAH adalah sistem Kementerian Agama untuk melindungi santri dari kekerasan.",
  meaning: "Namanya berarti perlindungan.",
} as const;

export type BagianId = "santri" | "orang-tua" | "pengelola" | "satgas";

/** Empat pembaca halaman ini, dengan yang akan mereka temukan di bagiannya. */
export const PEMBACA: readonly { id: BagianId; label: string; hint: string }[] = [
  { id: "santri", label: "Santri", hint: "Kalau ada yang menyakitimu" },
  { id: "orang-tua", label: "Orang tua", hint: "Kalau anak mulai bercerita" },
  { id: "pengelola", label: "Pengelola pesantren", hint: "Lima langkah pertama" },
  { id: "satgas", label: "Satgas", hint: "Batas waktu penanganan" },
];

/** Bab III F (langkah 2), Bab IV G (keterampilan mengatakan tidak), dan Bab V E1 (pelindungan pelapor). */
export const SANTRI = {
  title: "Ini bukan salahmu.",
  paragraphs: [
    "Kalau ada yang menyakiti kamu, kamu boleh menolak dan boleh bercerita. Menolak perbuatan salah bukan durhaka, walaupun yang meminta orang yang dihormati.",
    "Kamu tidak boleh dihukum atau dikeluarkan karena melapor. Itu aturan Kementerian Agama.",
  ],
} as const;

export interface TigaOrangIsi {
  people: readonly string[];
  done: string;
  otherwise: string;
  privacy: string;
}

/** Bab IV G: tiga orang dewasa yang dipercaya, sekurang-kurangnya satu di luar pesantren. */
export const TIGA_ORANG = {
  title: "Siapa payungmu?",
  prompt: "Sebutkan dalam hati tiga orang dewasa yang kamu percaya, lalu tekan satu per satu. Paling sedikit satu orang di luar pesantren.",
  people: ["Orang pertama", "Orang kedua", "Orang di luar pesantren"],
  done: "Ceritakan kepada salah satunya hari ini.",
  otherwise: "Kalau belum berani, telepon SAPA 129. Gratis, 24 jam.",
  privacy: "Halaman ini tidak menyimpan jawabanmu.",
} as const;

export interface Baris {
  title: string;
  text: string;
}

export interface TabIsi {
  id: string;
  label: string;
  /** Langkah berurutan ditampilkan bernomor */
  ordered: boolean;
  items: readonly Baris[];
}

/** Bab III F: lima langkah aman ketika santri mulai bercerita. */
const LIMA_LANGKAH: readonly Baris[] = [
  { title: "Dengarkan dengan tenang.", text: "Jangan memotong. Jangan menunjukkan kaget atau marah berlebihan." },
  { title: "Percayai dan tenangkan.", text: "Katakan, “Terima kasih sudah bercerita. Ini bukan salahmu.”" },
  { title: "Jangan menggali.", text: "Tanyakan hanya yang perlu untuk keselamatannya sekarang." },
  { title: "Jangan berjanji merahasiakan.", text: "Sampaikan bahwa ceritanya akan diteruskan kepada orang yang bertugas menolong." },
  { title: "Catat, lalu laporkan.", text: "Tulis dengan kata-kata anak sendiri, lalu segera hubungi salah satu nomor di bawah." },
];

/** Tabel 3.5: tanda perubahan pada santri. */
const TANDA: readonly Baris[] = [
  { title: "Badan.", text: "Luka atau lebam yang penjelasannya tidak cocok, atau sering mengeluh nyeri." },
  { title: "Perasaan.", text: "Mendadak menarik diri, mudah menangis atau terkejut, sulit tidur, atau melukai diri." },
  { title: "Pergaulan.", text: "Menghindari orang atau tempat tertentu, atau takut ditinggal bersama seseorang." },
  { title: "Belajar.", text: "Nilai turun tajam, sering tidak masuk kelas, atau sulit berkonsentrasi." },
  { title: "Ucapan.", text: "Tahu hal seksual yang tidak sesuai usianya, atau menyebut ada orang yang “nakal”." },
  { title: "Barang.", text: "Punya uang atau barang yang tidak jelas asalnya, atau berulang kali kehilangan barang." },
];

export const ORANG_TUA = {
  title: "Condongkan payungnya ke anak.",
  tabs: [
    { id: "bercerita", label: "Anak bercerita", ordered: true, items: LIMA_LANGKAH },
    { id: "berubah", label: "Anak berubah", ordered: false, items: TANDA },
  ] satisfies readonly TabIsi[],
};

/** Bab IX huruf a sampai e: langkah yang dapat dimulai pada bulan pertama. Kalimat penutupnya dari Lampiran 1 butir VI.2. */
export const PENGELOLA = {
  title: "Sedia payung sebelum hujan.",
  lead: "Lima langkah ini bisa dimulai pada bulan pertama. Tekan yang sudah dikerjakan pesantrenmu.",
  steps: [
    { title: "Tinjau tata tertib", text: "Hapus semua hukuman fisik dan perlakuan merendahkan." },
    { title: "Bentuk Satgas", text: "Dengan surat keputusan pimpinan." },
    { title: "Pasang nomor pengaduan", text: "Di tempat yang dibaca santri setiap hari." },
    { title: "Tanda tangani kode etik", text: "Oleh seluruh personel, termasuk tenaga pendukung." },
    { title: "Adakan pelatihan", text: "Daring atau tatap muka, sesuai kemampuan." },
  ],
  done: "Payungnya sudah terbuka. Nilai lagi paling sedikit sekali setahun.",
} as const;

export interface Tahap {
  time: string;
  text: string;
}

/** Bab V A (tanpa penyaringan, laporan anonim), Bab VI A, dan Tabel 5.2 tahap 1, 2, 4, 5, 6, dan 10. */
export const SATGAS = {
  title: "Amankan korban dulu.",
  lead: "Tanpa menunggu pembuktian. Satu putaran payung ini 24 jam.",
  steps: [
    { time: "Segera", text: "Catat setiap laporan, termasuk yang tanpa nama." },
    { time: "1 × 24 jam", text: "Pastikan korban aman, terpisah dari terduga pelaku, dan kebutuhan medis mendesaknya terpenuhi." },
    { time: "3 × 24 jam", text: "Nilai risikonya. Rujuk dugaan pidana ke kepolisian dan UPTD PPA." },
    { time: "14 hari kerja", text: "Selesaikan pemeriksaan etik dan disiplin." },
    { time: "Sampai pulih", text: "Dampingi korban, sejak laporan diterima." },
  ],
} as const;

/** Bab VI D butir 1 dan 2. */
export const TIDAK_DITAWAR = {
  text: "Kekerasan seksual tidak diselesaikan dengan damai, santunan, atau pernikahan.",
  source: `Bab VI huruf D, ${JUKNIS.nomor}`,
} as const;

/** Bab II C prinsip 6: tanggung jawab bersama. */
export const PENUTUP = {
  title: "Payung ini dipegang bersama.",
  lead: "Melindungi santri adalah kewajiban setiap orang dewasa di pesantren. Kalau hari ini ada yang kehujanan, hubungi salah satu nomor ini.",
} as const;

export interface Kontak {
  id: "polisi" | "sapa" | "telepontren";
  /** Nama pendek di bilah pertolongan */
  short: string;
  name: string;
  number: string;
  when: string;
  href: string;
  whatsapp: boolean;
}

const telepon = (nomor: string) => `tel:${nomor}`;
const whatsapp = (nomor: string) => `https://wa.me/62${nomor.replace(/\D/g, "").replace(/^0/, "")}`;

// Tabel 5.1 dan Lampiran 6. Nomornya diambil dari `KONTAK_NASIONAL`, jangan ditulis ulang di sini.

const POLISI: Kontak = {
  id: "polisi",
  short: "Polisi",
  name: "Polisi",
  number: KONTAK_NASIONAL.polisi.kontak,
  when: "Ada bahaya sekarang. Gratis, 24 jam.",
  href: telepon(KONTAK_NASIONAL.polisi.kontak),
  whatsapp: false,
};

export const SAPA: Kontak = {
  id: "sapa",
  short: "SAPA",
  name: "SAPA, Kementerian PPPA",
  number: KONTAK_NASIONAL.sapa.kontak,
  when: "Mengadu atau bertanya soal kekerasan. Gratis, 24 jam.",
  href: telepon(KONTAK_NASIONAL.sapa.kontak),
  whatsapp: false,
};

const TELEPONTREN: Kontak = {
  id: "telepontren",
  short: "Telepontren",
  name: "Telepontren, Kementerian Agama",
  number: KONTAK_NASIONAL.telepontren.kontak,
  when: "Melaporkan kekerasan di pesantren lewat WhatsApp.",
  href: whatsapp(KONTAK_NASIONAL.telepontren.kontak),
  whatsapp: true,
};

/** Urut dari yang paling mendesak. */
export const KONTAK: readonly Kontak[] = [POLISI, SAPA, TELEPONTREN];

export const DASAR = {
  meaning: "Nama HIMAYAH diambil dari Himayatu Tholabah, perlindungan santri.",
  owner: "Direktorat Jenderal Pesantren, Kementerian Agama Republik Indonesia",
  basis: `Mengacu pada ${JUKNIS.nomor}.`,
} as const;
