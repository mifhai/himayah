import {
  BellIcon,
  ChecklistIcon,
  CommentIcon,
  DashboardIcon,
  DropletIcon,
  FilterIcon,
  MapPinIcon,
  PencilIcon,
  StarIcon,
  TagIcon,
  type IconComponent,
} from "@/components/icons";

export type CatalogSectionId =
  | "token"
  | "ikon"
  | "tombol"
  | "form"
  | "filter"
  | "khusus"
  | "kartu"
  | "data"
  | "umpan-balik"
  | "overlay";

export interface CatalogDemo {
  /** Sama persis dengan prop `name` pada `Demo` */
  name: string;
  /** Komponen yang tampil di demo ini tetapi tidak tertulis di namanya */
  keywords?: string;
}

export interface CatalogSection {
  id: CatalogSectionId;
  group: string;
  title: string;
  icon: IconComponent;
  description: string;
  demos: CatalogDemo[];
}

export const CATALOG_GROUPS = ["Fondasi", "Aksi dan Form", "Tampilan"];

/** Isi katalog sesuai urutan tampil di daftar isi. */
export const CATALOG_SECTIONS: [CatalogSection, ...CatalogSection[]] = [
  {
    id: "token",
    group: "Fondasi",
    title: "Token",
    icon: DropletIcon,
    description: "Logo, warna status, ukuran teks, dan radius yang dipakai semua komponen.",
    demos: [
      { name: "Logo", keywords: "lambang ikon payung AppLogo" },
      { name: "Warna status" },
      { name: "Arti warna status" },
      { name: "Ukuran teks" },
      { name: "Radius" },
    ],
  },
  {
    id: "ikon",
    group: "Fondasi",
    title: "Ikon",
    icon: StarIcon,
    description: "Gaya garis dua nada dengan satu gambar untuk empat gaya.",
    demos: [],
  },
  {
    id: "tombol",
    group: "Aksi dan Form",
    title: "Tombol dan Badge",
    icon: TagIcon,
    description: "Aksi, tautan, dan label status.",
    demos: [
      { name: "Button: varian" },
      { name: "Button: ukuran" },
      { name: "Button: status" },
      { name: "TextLink" },
      { name: "CopyButton" },
      { name: "ExportButton", keywords: "ekspor csv unduh disabledReason" },
      { name: "ActionMenu", keywords: "menu lainnya aksi sekunder ponsel popover" },
      { name: "Badge" },
      { name: "Abbr", keywords: "singkatan kepanjangan istilah abbr NSPP BAP MDT" },
    ],
  },
  {
    id: "form",
    group: "Aksi dan Form",
    title: "Form",
    icon: PencilIcon,
    description: "Kontrol dasar dari ui dan field berlabel dari form kit.",
    demos: [
      { name: "Kontrol dasar", keywords: "Label Input Textarea Select Checkbox Switch" },
      { name: "Field teks", keywords: "TextField TextAreaField" },
      {
        name: "Field teks berbatas",
        keywords: "maxLength CharacterCount penghitung karakter batas panjang TEXT_LIMITS",
      },
      {
        name: "Field khusus",
        keywords: "SelectField DateField DigitField PhoneField CurrencyField tanggal diketik hh/bb/tttt kalender",
      },
      {
        name: "Field pilihan dan unggah",
        keywords: "RadioField YesNoField CheckboxGroupField FileDropzone",
      },
    ],
  },
  {
    id: "filter",
    group: "Aksi dan Form",
    title: "Filter",
    icon: FilterIcon,
    description: "Baris pencarian dan pilihan untuk halaman daftar.",
    demos: [
      {
        name: "Filter halaman daftar",
        keywords: "FilterToolbar SearchInput FilterSelect useFilters",
      },
      {
        name: "Filter halaman daftar: filter lain",
        keywords: "FilterToolbar more chips chip filter aktif terlipat",
      },
    ],
  },
  {
    id: "khusus",
    group: "Aksi dan Form",
    title: "Komponen Khusus",
    icon: MapPinIcon,
    description: "Pilihan dengan pencarian, peta lokasi, dan editor teks.",
    demos: [
      { name: "ComboboxField" },
      { name: "MapPickerField" },
      { name: "MapPickerField: kosong" },
      { name: "MapPickerField: mode baca" },
      { name: "RichTextField" },
      { name: "RichTextContent" },
      { name: "RichTextField: mode baca" },
      { name: "RichTextField: error" },
    ],
  },
  {
    id: "kartu",
    group: "Tampilan",
    title: "Kartu dan Ringkasan",
    icon: DashboardIcon,
    description: "Permukaan dan tampilan data baca-saja.",
    demos: [
      { name: "Card" },
      { name: "CardHeading" },
      { name: "StatCard, StatGrid" },
      { name: "StatCard: saring", keywords: "onClick active kartu angka tombol filter" },
      { name: "IconBox" },
      { name: "InfoRow" },
      { name: "SectionHeader" },
      { name: "PageHeader" },
      { name: "Bidang kubah", keywords: "TepiKubah bg-kubah kepala halaman gelap tepi payung" },
    ],
  },
  {
    id: "data",
    group: "Tampilan",
    title: "Tabel, Tab, dan Stepper",
    icon: ChecklistIcon,
    description: "Tampilan data berjumlah banyak dan tahapan proses.",
    demos: [
      { name: "DataTable", keywords: "exportCsv ekspor defaultSorting stateKey urutan halaman diingat" },
      { name: "DataTable: catatan baris" },
      { name: "DataTable: pilih baris", keywords: "selection aksi massal checkbox" },
      { name: "DataTable: memuat" },
      { name: "Pagination" },
      { name: "LoadMore", keywords: "muat berikutnya kursor daftar panjang" },
      { name: "Tabs" },
      { name: "Tabs: garis bawah", keywords: "divider border form dialog" },
      { name: "Tabs: pil", keywords: "segmented kapsul kamar" },
      { name: "Tabs: pil dengan tombol", keywords: "TabsBar sebaris tambah" },
      {
        name: "Tabs: pil sebagai tautan",
        keywords: "tabsListVariants tabsTriggerVariants navigasi halaman",
      },
      { name: "Stepper: bisa diklik" },
      { name: "Stepper: status langkah" },
      { name: "Stepper: tepi bidang gelap", keywords: "variant kubah kepala halaman tahap" },
      { name: "PayungWaktu", keywords: "tenggat sisa waktu payung jam batas" },
      { name: "PayungPanel", keywords: "penilaian dimensi butir daftar periksa payung lubang" },
      { name: "Timeline", keywords: "linimasa riwayat kejadian" },
    ],
  },
  {
    id: "umpan-balik",
    group: "Tampilan",
    title: "Umpan Balik",
    icon: BellIcon,
    description: "Pesan status, kemajuan, keadaan kosong, dan keadaan memuat.",
    demos: [
      { name: "Alert: warna" },
      { name: "Alert: susunan" },
      { name: "EmptyState" },
      { name: "Skeleton dan toast" },
      { name: "ReminderList", keywords: "pengingat tugas daftar ordered collapsedCount storageKey" },
      { name: "ReminderList: temuan", keywords: "pengingat temuan tab" },
      { name: "Progress" },
      { name: "QrCode", keywords: "kode QR verifikasi surat pindai" },
    ],
  },
  {
    id: "overlay",
    group: "Tampilan",
    title: "Overlay",
    icon: CommentIcon,
    description: "Dialog, panel samping, popover, tooltip, penampil foto, dan pencarian.",
    demos: [
      {
        name: "Dialog",
        keywords:
          "FormDialog FormDialogTabs FormTabRequiredMark ConfirmDialog secondaryAction dirty buang perubahan onSubmitAndNew entryKey simpan tambah lagi",
      },
      { name: "Panel dan petunjuk", keywords: "DetailDrawer Popover Tooltip" },
      { name: "ImageLightbox", keywords: "foto galeri" },
      { name: "CommandDialog", keywords: "CommandGroup CommandItem Kbd pencarian" },
    ],
  },
];

/** Id jangkar demo, sekaligus hash di URL. */
export function demoId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Bagian yang dibuka hash: id bagian atau id demo di dalamnya. Bagian pertama bila tidak dikenal. */
export function findSection(hash: string): CatalogSection {
  const section = CATALOG_SECTIONS.find(
    ({ id, demos }) => id === hash || demos.some((demo) => demoId(demo.name) === hash)
  );
  return section ?? CATALOG_SECTIONS[0];
}

/** Bagian yang cocok beserta demonya. Judul bagian yang cocok menampilkan semua demonya. */
export function searchCatalog(query: string): CatalogSection[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return CATALOG_SECTIONS;

  return CATALOG_SECTIONS.flatMap((section) => {
    if (section.title.toLowerCase().includes(keyword)) return [section];
    const demos = section.demos.filter((demo) =>
      `${demo.name} ${demo.keywords ?? ""}`.toLowerCase().includes(keyword)
    );
    return demos.length > 0 ? [{ ...section, demos }] : [];
  });
}
