/**
 * Isi landing page. Teksnya sengaja umum: angka, testimoni, pasal, dan ketentuan Juknis tidak
 * dikarang. Uraian modul, alur, dan jenjang hanya menjabarkan namanya; sesuaikan dengan bunyi
 * Juknis bila sudah ada teks resminya.
 */

export const LANDING_NAV = [
  { id: "modul", label: "Modul" },
  { id: "alur", label: "Alur" },
  { id: "jenjang", label: "Jenjang" },
  { id: "tanya-jawab", label: "Tanya Jawab" },
  { id: "bantuan", label: "Bantuan" },
] as const;

/** Tagline HIMAYAH, tepat di bawah judul hero. */
export const HERO_TAGLINE = "Menjaga santri, menjaga amanah.";

export const HERO_LEAD =
  "HIMAYAH mendampingi pesantren membangun perlindungan santri, membuka jalan melapor yang aman, dan mengukur kemajuan menuju Pesantren Ramah Anak.";

export const PRINCIPLES = [
  "Kepentingan terbaik anak",
  "Tanpa kekerasan",
  "Berpihak pada korban",
  "Kerahasiaan",
  "Partisipasi santri",
] as const;

export const MODULES_INTRO =
  "HIMAYAH adalah tempat pesantren menjalankan transformasi tata kelola perlindungan santri, sekaligus tempat Kementerian Agama memantau perkembangan Pesantren Ramah Anak.";

export type ModuleVisualKind = "guard" | "lapor" | "indeks";

export interface LandingModule {
  key: ModuleVisualKind;
  /** Bagian nama sesudah "SAFE" */
  suffix: string;
  tagline: string;
  description: string;
  link: { href: string; label: string };
}

export const MODULES: readonly LandingModule[] = [
  {
    key: "guard",
    suffix: "GUARD",
    tagline: "Membangun perlindungan",
    description:
      "Membantu pesantren menata perlindungan santri dalam tata kelola sehari-hari, agar rasa aman tumbuh dari kebiasaan bersama, bukan hanya dari aturan.",
    link: { href: "#prinsip", label: "Lihat prinsipnya" },
  },
  {
    key: "lapor",
    suffix: "LAPOR",
    tagline: "Melapor dengan aman",
    description:
      "Jalan untuk menyampaikan laporan kekerasan dengan aman dan rahasia. Setiap laporan ditangani dengan berpihak pada korban.",
    link: { href: "#alur", label: "Lihat alurnya" },
  },
  {
    key: "indeks",
    suffix: "INDEKS",
    tagline: "Mengukur kemajuan",
    description:
      "Membantu pesantren melihat sejauh mana perlindungan santri telah berjalan, dari jenjang Rintisan hingga Unggul, sehingga langkah berikutnya selalu jelas.",
    link: { href: "#jenjang", label: "Lihat jenjangnya" },
  },
];

export const RECOVERY_INTRO =
  "Setiap laporan adalah amanah. Inilah langkah yang dijaga, sejak seseorang berani bercerita sampai korban kembali merasa aman.";

export interface RecoveryStep {
  label: string;
  title: string;
  text: string;
}

export const RECOVERY_STEPS: readonly RecoveryStep[] = [
  {
    label: "Melapor",
    title: "Berani bercerita",
    text: "Laporan dapat disampaikan melalui SAFELAPOR. Melapor adalah langkah berani, dan identitas pelapor dijaga kerahasiaannya.",
  },
  {
    label: "Menerima",
    title: "Didengar tanpa dihakimi",
    text: "Setiap laporan diterima dengan sungguh-sungguh. Kepentingan terbaik anak menjadi pertimbangan pertama.",
  },
  {
    label: "Melindungi",
    title: "Keselamatan didahulukan",
    text: "Rasa aman korban dipulihkan lebih dulu, sebelum hal lain. Korban tidak dibiarkan menghadapi keadaannya sendirian.",
  },
  {
    label: "Menangani",
    title: "Ditangani dengan adil",
    text: "Penanganan berjalan tanpa kekerasan, menjaga kerahasiaan, dan berpihak pada korban.",
  },
  {
    label: "Memulihkan",
    title: "Didampingi sampai pulih",
    text: "Pendampingan berlanjut sampai korban pulih, dan pesantren berbenah agar kejadian serupa tidak terulang.",
  },
];

export const LEVELS_INTRO =
  "Pesantren Ramah Anak dicapai bertahap. Melalui SAFEINDEKS, pesantren mengenali jenjangnya saat ini dan langkah yang perlu diambil berikutnya.";

export interface Level {
  name: string;
  description: string;
}

export const LEVELS: readonly Level[] = [
  {
    name: "Rintisan",
    description:
      "Titik awal perjalanan. Pesantren mulai membangun komitmen dan fondasi perlindungan santri.",
  },
  {
    name: "Terkelola",
    description: "Perlindungan santri mulai dikelola secara teratur dalam keseharian pesantren.",
  },
  {
    name: "Terstandar",
    description: "Praktik perlindungan santri berjalan sesuai standar yang ditetapkan.",
  },
  {
    name: "Terukur",
    description:
      "Kemajuan perlindungan diukur secara berkala, sehingga perbaikan dapat diarahkan dengan tepat.",
  },
  {
    name: "Unggul",
    description:
      "Perlindungan santri telah menjadi budaya pesantren dan dapat menjadi teladan bagi pesantren lain.",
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
      "HIMAYAH (Sistem Informasi Perlindungan Santri dan Pesantren Ramah Anak) adalah sistem yang membantu pesantren menjalankan tata kelola perlindungan santri melalui tiga modul: SAFEGUARD untuk membangun perlindungan, SAFELAPOR untuk melapor dengan aman, dan SAFEINDEKS untuk mengukur kemajuan.",
  },
  {
    question: "Siapa yang menggunakan HIMAYAH?",
    answer:
      "Pesantren memakai HIMAYAH untuk membangun dan menilai perlindungan santrinya. Kementerian Agama memakainya untuk memantau perkembangan Pesantren Ramah Anak.",
  },
  {
    question: "Apa dasar penyelenggaraan HIMAYAH?",
    answer:
      "HIMAYAH mengacu pada Petunjuk Teknis (Juknis) Transformasi Tata Kelola Sistem Perlindungan Santri, yang ditetapkan melalui Keputusan Direktur Jenderal Pesantren Nomor 13 Tahun 2026.",
  },
  {
    question: "Apakah laporan dijaga kerahasiaannya?",
    answer:
      "Ya. Kerahasiaan termasuk prinsip perlindungan yang dipegang HIMAYAH. Laporan diperlakukan sebagai hal yang rahasia dan ditangani dengan berpihak pada korban.",
  },
  {
    question: "Bagaimana pesantren mengetahui jenjangnya?",
    answer:
      "Melalui SAFEINDEKS, pesantren mengukur kemajuan perlindungan santri dan melihat posisinya di antara lima jenjang: Rintisan, Terkelola, Terstandar, Terukur, dan Unggul.",
  },
  {
    question: "Ke mana saya menghubungi bila butuh bantuan sekarang?",
    answer:
      "Hubungi Telepontren melalui WhatsApp di 0822-2666-1854, atau layanan SAPA 129 melalui telepon di nomor 129.",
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
