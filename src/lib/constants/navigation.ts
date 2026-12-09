import {
  AwardIcon,
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  ChartPieIcon,
  ChecklistIcon,
  CheckCircleIcon,
  ClipboardIcon,
  DashboardIcon,
  FileChartIcon,
  FileCheckIcon,
  FileTextIcon,
  FlagIcon,
  FolderIcon,
  HeartIcon,
  HistoryIcon,
  InboxIcon,
  LinkIcon,
  MapPinIcon,
  MosqueIcon,
  PencilIcon,
  PersonnelIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TeacherIcon,
  UserCheckIcon,
  UsersIcon,
  WarningIcon,
  type IconComponent,
} from "@/components/icons";
import { canOpen, type AppRoute, type Role } from "@/lib/himayah/roles";

export interface NavChildItem {
  title: string;
  href: string;
  placeholder?: boolean;
  /** Angka kecil di kanan judul sub-menu */
  badge?: number;
}

export interface NavItem {
  title: string;
  /** Href induk; boleh kosong bila item hanya grup */
  href?: string;
  icon: IconComponent;
  placeholder?: boolean;
  danger?: boolean;
  /** Sub-menu */
  children?: NavChildItem[];
  /** Grup terbuka sejak awal */
  defaultOpen?: boolean;
  /** Angka kecil di kanan judul */
  badge?: number;
  /** Alamat lain yang termasuk menu ini */
  relatedHrefs?: string[];
  /** Alamat di bawah menu ini yang punya menu sendiri */
  excludedHrefs?: string[];
  /** Parameter alamat yang harus cocok supaya menu ini aktif */
  query?: Record<string, string>;
  /** Parameter alamat milik menu lain di halaman yang sama */
  excludedQueries?: Record<string, string>[];
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

export function normalizeNavPath(pathname: string): string {
  const base = pathname.split("?")[0]?.split("#")[0] ?? "/";
  if (base === "/") return "/";
  return base.replace(/\/$/, "") || "/";
}

function isWithinPath(current: string, href: string): boolean {
  const base = normalizeNavPath(href);
  return current === base || current.startsWith(`${base}/`);
}

function matchesQuery(search: URLSearchParams | undefined, query: Record<string, string>): boolean {
  return Object.entries(query).every(([key, value]) => search?.get(key) === value);
}

export function isNavItemActive(
  pathname: string,
  item: NavItem,
  search?: URLSearchParams
): boolean {
  const current = normalizeNavPath(pathname);
  if (item.excludedHrefs?.some((href) => isWithinPath(current, href))) return false;
  if (item.excludedQueries?.some((query) => matchesQuery(search, query))) return false;
  if (item.query) {
    return (
      !!item.href && current === normalizeNavPath(item.href) && matchesQuery(search, item.query)
    );
  }
  if (item.relatedHrefs?.some((href) => isWithinPath(current, href))) return true;
  if (item.href && current === normalizeNavPath(item.href)) return true;
  if (item.href && item.href !== "/dashboard") {
    return current.startsWith(`${normalizeNavPath(item.href)}/`);
  }
  return item.children?.some((child) => isNavChildActive(pathname, child)) ?? false;
}

export function isNavChildActive(pathname: string, child: NavChildItem): boolean {
  const current = normalizeNavPath(pathname);
  const href = normalizeNavPath(child.href);
  if (current === href) return true;
  if (href === "/") return false;
  return current.startsWith(`${href}/`);
}

/** Butir menu sebelum disaring menurut peran. `route` menentukan siapa yang melihatnya. */
interface NavEntry extends Omit<NavItem, "title" | "children"> {
  route: AppRoute;
  title: string;
  /** Judul lain untuk peran tertentu, mis. "Kasus Saya" bagi anggota Satgas */
  titleByRole?: Partial<Record<Role, string>>;
  /** Kunci angka lencana, diisi `navSectionsFor` */
  badgeKey?: NavBadgeKey;
  children?: (NavChildItem & { route: AppRoute })[];
}

interface NavEntrySection {
  label?: string;
  items: NavEntry[];
}

export type NavBadgeKey = "kasus" | "laporan-langsung" | "kasus-berat" | "notifikasi";

/**
 * Menu samping HIMAYAH. Satu daftar untuk semua peran; tiap butir tampil hanya bagi peran yang boleh
 * membuka rutenya (`ROUTE_ROLES` di `@/lib/himayah/roles`). Beranda untuk peran pesantren, Dasbor untuk
 * peran wilayah (lihat Bahasa di layar).
 */
const NAV_ENTRIES: NavEntrySection[] = [
  {
    items: [
      { route: "/dashboard", title: "Beranda", titleByRole: { kankemenag: "Dasbor", kanwil: "Dasbor", ditjen: "Dasbor" }, href: "/dashboard", icon: DashboardIcon },
      { route: "/notifikasi", title: "Notifikasi", href: "/notifikasi", icon: BellIcon, badgeKey: "notifikasi" },
    ],
  },
  {
    label: "SAFEGUARD",
    items: [
      { route: "/safeguard/kebijakan", title: "Kebijakan", href: "/safeguard/kebijakan", icon: FileTextIcon },
      { route: "/safeguard/tata-tertib", title: "Tata Tertib", href: "/safeguard/tata-tertib", icon: ClipboardIcon },
      { route: "/safeguard/kode-etik", title: "Kode Etik", titleByRole: { personel: "Pakta Saya", anggota_satgas: "Pakta Saya" }, href: "/safeguard/kode-etik", icon: FileCheckIcon },
      { route: "/safeguard/satgas", title: "Satgas PPK", href: "/safeguard/satgas", icon: ShieldCheckIcon },
      { route: "/safeguard/personel", title: "Personel", href: "/safeguard/personel", icon: PersonnelIcon },
      { route: "/safeguard/rekrutmen", title: "Rekrutmen Aman", href: "/safeguard/rekrutmen", icon: UserCheckIcon },
      { route: "/safeguard/pelatihan", title: "Pelatihan", href: "/safeguard/pelatihan", icon: TeacherIcon },
      { route: "/safeguard/orang-tua", title: "Orang Tua", href: "/safeguard/orang-tua", icon: UsersIcon },
      { route: "/safeguard/titik-rawan", title: "Titik Rawan", href: "/safeguard/titik-rawan", icon: MapPinIcon },
    ],
  },
  {
    label: "SAFELAPOR",
    items: [
      {
        route: "/safelapor",
        title: "Register Kasus",
        titleByRole: { anggota_satgas: "Kasus Saya" },
        href: "/safelapor",
        icon: FolderIcon,
        badgeKey: "kasus",
        excludedHrefs: ["/safelapor/catat", "/safelapor/kanal", "/safelapor/rujukan"],
      },
      { route: "/safelapor/catat", title: "Catat Laporan", titleByRole: { personel: "Teruskan Laporan" }, href: "/safelapor/catat", icon: PencilIcon },
      { route: "/safelapor/kanal", title: "Kanal Pelaporan", href: "/safelapor/kanal", icon: InboxIcon },
      { route: "/safelapor/rujukan", title: "Layanan Rujukan", href: "/safelapor/rujukan", icon: LinkIcon },
    ],
  },
  {
    label: "SAFEINDEKS",
    items: [
      {
        route: "/safeindeks",
        title: "Penilaian Mandiri",
        href: "/safeindeks",
        icon: ChecklistIcon,
        excludedHrefs: ["/safeindeks/rtl", "/safeindeks/survei", "/safeindeks/laporan-semesteran"],
      },
      { route: "/safeindeks/rtl", title: "Rencana Tindak Lanjut", href: "/safeindeks/rtl", icon: FlagIcon },
      { route: "/safeindeks/survei", title: "Survei Santri", href: "/safeindeks/survei", icon: ChartPieIcon },
      { route: "/safeindeks/laporan-semesteran", title: "Laporan Semesteran", href: "/safeindeks/laporan-semesteran", icon: FileChartIcon },
    ],
  },
  {
    label: "Rapor PRA",
    items: [{ route: "/rapor-pra", title: "Rapor PRA", href: "/rapor-pra", icon: AwardIcon }],
  },
  {
    label: "Pantauan",
    items: [
      { route: "/pantauan/pesantren", title: "Pesantren Pilot", href: "/pantauan/pesantren", icon: MosqueIcon },
      { route: "/pantauan/laporan-langsung", title: "Laporan Langsung", href: "/pantauan/laporan-langsung", icon: InboxIcon, badgeKey: "laporan-langsung" },
      { route: "/pantauan/kasus-berat", title: "Laporan Kasus Berat", href: "/pantauan/kasus-berat", icon: WarningIcon, badgeKey: "kasus-berat" },
      { route: "/pantauan/laporan-semesteran", title: "Laporan Semesteran", href: "/pantauan/laporan-semesteran", icon: FileChartIcon },
      { route: "/pantauan/verifikasi", title: "Verifikasi", href: "/pantauan/verifikasi", icon: CheckCircleIcon },
      { route: "/pantauan/pesantren-sahabat", title: "Pesantren Sahabat", href: "/pantauan/pesantren-sahabat", icon: HeartIcon },
      { route: "/pantauan/rujukan", title: "Direktori Rujukan", href: "/pantauan/rujukan", icon: LinkIcon },
    ],
  },
  {
    label: "Lainnya",
    items: [
      { route: "/pustaka", title: "Pustaka Panduan", href: "/pustaka", icon: BookOpenIcon },
      { route: "/pengaturan/instrumen", title: "Instrumen PRA", href: "/pengaturan/instrumen", icon: SettingsIcon },
      { route: "/pengaturan/kalender", title: "Kalender Hari Kerja", href: "/pengaturan/kalender", icon: CalendarIcon },
      { route: "/pengaturan/jejak-akses", title: "Jejak Akses", href: "/pengaturan/jejak-akses", icon: HistoryIcon },
      {
        route: "/pengaturan/profil",
        title: "Pengaturan",
        icon: SettingsIcon,
        children: [
          { route: "/pengaturan/profil", title: "Profil Pesantren", href: "/pengaturan/profil" },
          { route: "/pengaturan/akun", title: "Akun dan Peran", href: "/pengaturan/akun" },
        ],
      },
    ],
  },
];

/** Menu untuk satu peran: butir yang tidak boleh dibuka hilang, judul dan lencana disesuaikan. */
export function navSectionsFor(role: Role, badges: Partial<Record<NavBadgeKey, number>> = {}): NavSection[] {
  return NAV_ENTRIES.map((section) => ({
    label: section.label,
    items: section.items
      .filter((entry) => canOpen(role, entry.route))
      .map((entry): NavItem => ({
        title: entry.titleByRole?.[role] ?? entry.title,
        href: entry.href,
        icon: entry.icon,
        badge: entry.badgeKey ? badges[entry.badgeKey] || undefined : entry.badge,
        excludedHrefs: entry.excludedHrefs,
        relatedHrefs: entry.relatedHrefs,
        defaultOpen: entry.defaultOpen,
        children: entry.children
          ?.filter((child) => canOpen(role, child.route))
          .map((child) => ({ title: child.title, href: child.href, badge: child.badge })),
      })),
  })).filter((section) => section.items.length > 0);
}
