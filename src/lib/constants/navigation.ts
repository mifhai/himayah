import {
  ChartBarIcon,
  FolderIcon,
  HistoryIcon,
  HomeIcon,
  InboxIcon,
  MosqueIcon,
  UsersIcon,
  type IconComponent,
} from "@/components/icons";
import { canOpen, type AppRoute, type Viewer } from "@/lib/himayah/roles";

export interface NavItem {
  title: string;
  /** Nama pendek untuk bilah menu di ponsel */
  short: string;
  href: string;
  icon: IconComponent;
  /** Angka kecil di kanan judul */
  badge?: number;
  /** Alamat lain yang termasuk menu ini */
  relatedHrefs?: string[];
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

function isWithinPath(current: string, href: string): boolean {
  return current === href || current.startsWith(`${href}/`);
}

export function isNavItemActive(pathname: string, item: NavItem): boolean {
  return [item.href, ...(item.relatedHrefs ?? [])].some((href) => isWithinPath(pathname, href));
}

/** Butir menu sebelum disaring. `route` menentukan siapa yang melihatnya. */
interface NavEntry extends Omit<NavItem, "href"> {
  route: AppRoute;
  /** Kunci angka lencana, diisi `navSectionsFor` */
  badgeKey?: NavBadgeKey;
  /** Halaman yang tetap terbuka tetapi tidak ditulis di menu akun ini */
  hidden?: (viewer: Viewer) => boolean;
  /** Alamat lain yang isinya sama bagi akun ini, supaya menunya tetap menyala di sana */
  sameAs?: (viewer: Viewer) => string[];
}

interface NavEntrySection {
  label?: string;
  items: NavEntry[];
}

export type NavBadgeKey = "laporan" | "kasus";

/**
 * Menu samping HIMAYAH. Satu daftar untuk semua akun; tiap butir tampil hanya bagi yang boleh membuka rutenya
 * (`canOpen` di `@/lib/himayah/roles`).
 */
const NAV_ENTRIES: NavEntrySection[] = [
  {
    items: [
      // Beranda Pemantau berisi Angka, jadi menunya cukup satu.
      { route: "/dashboard", title: "Beranda", short: "Beranda", icon: HomeIcon, hidden: (viewer) => viewer.role === "pemantau" },
      { route: "/laporan", title: "Laporan Masuk", short: "Laporan", icon: InboxIcon, badgeKey: "laporan" },
      { route: "/kasus", title: "Kasus", short: "Kasus", icon: FolderIcon, badgeKey: "kasus" },
      { route: "/pesantren", title: "Pesantren", short: "Pesantren", icon: MosqueIcon },
      { route: "/angka", title: "Angka", short: "Angka", icon: ChartBarIcon, sameAs: (viewer) => (viewer.role === "pemantau" ? ["/dashboard"] : []) },
    ],
  },
  {
    label: "Pengaturan",
    items: [
      { route: "/pengaturan/akun", title: "Lembaga dan Akun", short: "Akun", icon: UsersIcon },
      { route: "/pengaturan/jejak-akses", title: "Jejak Akses", short: "Jejak", icon: HistoryIcon },
    ],
  },
];

/** Menu untuk satu akun: butir yang tidak boleh dibuka hilang, dan lencananya diisi. */
export function navSectionsFor(viewer: Viewer, badges: Partial<Record<NavBadgeKey, number>> = {}): NavSection[] {
  return NAV_ENTRIES.map((section) => ({
    label: section.label,
    items: section.items
      .filter((entry) => canOpen(viewer, entry.route) && !entry.hidden?.(viewer))
      .map((entry): NavItem => ({
        title: entry.title,
        short: entry.short,
        href: entry.route,
        icon: entry.icon,
        relatedHrefs: entry.sameAs?.(viewer),
        badge: entry.badgeKey ? badges[entry.badgeKey] || undefined : entry.badge,
      })),
  })).filter((section) => section.items.length > 0);
}
