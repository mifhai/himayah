/**
 * Isi landing page. Angka, testimoni, dan bunyi pasal tidak dikarang; batas waktu di alur berasal dari juknis Tabel 5.2.
 * Tidak ada ormas atau kementerian mitra yang disebut namanya sebelum perjanjiannya ditandatangani.
 */

export const LANDING_NAV = [
  { id: "satgas", label: "Satgas" },
  { id: "alur", label: "Alur" },
  { id: "tanya-jawab", label: "Tanya Jawab" },
  { id: "bantuan", label: "Bantuan" },
] as const;

/** Tagline HIMAYAH, tepat di bawah judul hero. */
export const HERO_TAGLINE = "Menjaga santri, menjaga amanah.";

export const HERO_LEAD =
  "Laporkan kekerasan di pesantren dengan aman, tanpa nama pun boleh. Laporannya langsung diterima satgas dan ditangani sampai korban pulih.";

export const PRINCIPLES = [
  "Kepentingan terbaik anak",
  "Tanpa kekerasan",
  "Berpihak pada korban",
  "Kerahasiaan",
  "Partisipasi santri",
] as const;

export const SATGAS_INTRO =
  "Setiap laporan punya satu penanggung jawab dan satu pendamping korban. Satgas lain membantu bila diundang, dan hanya melihat yang perlu dikerjakannya.";

export type SatgasVisualKind = "guard" | "lapor" | "indeks";

export interface LandingSatgas {
  key: string;
  visual: SatgasVisualKind;
  /** Andilnya dalam kasus */
  role: string;
  name: string;
  description: string;
  link: { href: string; label: string };
}

export const SATGAS: readonly LandingSatgas[] = [
  {
    key: "kemenag",
    visual: "guard",
    role: "Penanggung jawab",
    name: "Satgas Kementerian Agama",
    description:
      "Menerima laporan, menunjuk satu petugas yang bertanggung jawab, menjaga batas waktunya, dan menindak lembaga yang melanggar.",
    link: { href: "#alur", label: "Lihat alurnya" },
  },
  {
    key: "pendamping",
    visual: "lapor",
    role: "Pendamping korban",
    name: "UPTD PPA",
    description:
      "Layanan pemerintah daerah untuk perempuan dan anak. Memastikan korban aman dan didampingi, termasuk saat melapor ke polisi, tanpa perlu mengulang ceritanya ke banyak orang.",
    link: { href: "#bantuan", label: "Hubungi layanannya" },
  },
  {
    key: "ormas",
    visual: "indeks",
    role: "Pembina pesantren",
    name: "Satgas Ormas",
    description:
      "Mendekati pengasuh dan yayasan, memulihkan suasana pesantren, dan membinanya supaya tidak terulang. Nama korban hanya dibuka bila benar-benar perlu.",
    link: { href: "#tanya-jawab", label: "Siapa melihat apa" },
  },
];

export const RECOVERY_INTRO =
  "Setiap laporan adalah amanah. Inilah yang terjadi sesudah seseorang berani bercerita, dengan batas waktu di tiap langkahnya.";

export interface RecoveryStep {
  /** Batas waktunya */
  label: string;
  title: string;
  text: string;
}

export const RECOVERY_STEPS: readonly RecoveryStep[] = [
  {
    label: "Hari yang sama",
    title: "Laporan diterima",
    text: "Petugas membaca laporan dan menunjuk satu penanggung jawab. Tidak ada laporan yang ditolak.",
  },
  {
    label: "1 × 24 jam",
    title: "Korban dipastikan aman",
    text: "Keselamatan didahulukan tanpa menunggu bukti: korban dipisahkan dari terlapor dan mendapat pertolongan yang dibutuhkan.",
  },
  {
    label: "3 × 24 jam",
    title: "Dinilai dan dirujuk",
    text: "Petugas menilai seberapa berat kasusnya. Dugaan tindak pidana dirujuk ke UPTD PPA dan kepolisian.",
  },
  {
    label: "14 hari kerja tiap langkah",
    title: "Diperiksa dan diputuskan",
    text: "Pemeriksaan, lalu keputusan yang berpihak pada korban. Kekerasan seksual tidak diselesaikan secara damai.",
  },
  {
    label: "Sampai pulih",
    title: "Didampingi, lalu ditutup",
    text: "Pendampingan berlanjut sampai korban pulih dan pesantren berbenah. Pelapor diberi tahu hasilnya.",
  },
];

/** Dasar penyelenggaraan, sesuai penyebutan dari tim HIMAYAH. */
export const LEGAL_BASIS =
  "Juknis Transformasi Tata Kelola Sistem Perlindungan Santri (Keputusan Dirjen Pesantren Nomor 13 Tahun 2026)";

export interface Faq {
  question: string;
  answer: string;
}

export const FAQS: readonly Faq[] = [
  {
    question: "Apa itu HIMAYAH?",
    answer:
      "HIMAYAH adalah sistem Kementerian Agama untuk melaporkan dan menangani kekerasan di pesantren. Siapa pun bisa melapor tanpa akun, lalu satgas menanganinya bersama sampai korban pulih.",
  },
  {
    question: "Bolehkah melapor tanpa nama?",
    answer:
      "Boleh. Sesudah mengirim laporan, pelapor mendapat kode lacak berupa nama bunga dan empat angka. Dengan kode itu pelapor bisa membaca kabar laporannya dan membalas pesan petugas tanpa menyebut nama.",
  },
  {
    question: "Siapa yang membaca laporan?",
    answer:
      "Satgas Kementerian Agama. Sesudah penanggung jawabnya ditunjuk, isi laporan hanya terbuka bagi petugas itu dan pendamping korban. Satgas lain hanya melihat ringkasan tanpa nama. Pesantren tidak menerima salinannya dan tidak diberi tahu siapa pelapornya.",
  },
  {
    question: "Bagaimana bila yang dilaporkan pimpinan pesantren?",
    answer:
      "Laporannya tetap ditangani. Petugas tidak menghubungi pimpinan lebih dulu; yayasan dihubungi sesudah korban aman.",
  },
  {
    question: "Apakah pesantren perlu akun HIMAYAH?",
    answer:
      "Tidak. Operator lembaga mengisi data pesantren dan penilaian Pesantren Ramah Anak di SIMTREN. HIMAYAH dipakai satgas untuk menangani kasus.",
  },
  {
    question: "Apa dasar penyelenggaraan HIMAYAH?",
    answer:
      "HIMAYAH mengacu pada Petunjuk Teknis (Juknis) Transformasi Tata Kelola Sistem Perlindungan Santri, yang ditetapkan melalui Keputusan Direktur Jenderal Pesantren Nomor 13 Tahun 2026.",
  },
  {
    question: "Ke mana saya menghubungi bila butuh bantuan sekarang?",
    answer:
      "Hubungi Telepontren melalui WhatsApp di 0822-2666-1854, atau layanan SAPA 129 melalui telepon di nomor 129. Bila ada bahaya saat ini, telepon polisi di 110.",
  },
];

export interface HelpContact {
  kind: "whatsapp" | "phone";
  name: string;
  channel: string;
  /** Keterangan layanan, bila perlu */
  detail?: string;
  number: string;
  href: string;
  action: string;
}

export const TELEPONTREN: HelpContact = {
  kind: "whatsapp",
  name: "Telepontren",
  channel: "WhatsApp",
  number: "0822-2666-1854",
  href: "https://wa.me/6282226661854",
  action: "Kirim pesan WhatsApp",
};

export const SAPA_129: HelpContact = {
  kind: "phone",
  name: "SAPA 129",
  channel: "Telepon",
  detail: "Sahabat Perempuan dan Anak, Kementerian Pemberdayaan Perempuan dan Perlindungan Anak",
  number: "129",
  href: "tel:129",
  action: "Telepon 129",
};

export const HELP_CONTACTS: readonly HelpContact[] = [TELEPONTREN, SAPA_129];
