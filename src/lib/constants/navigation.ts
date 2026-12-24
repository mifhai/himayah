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

/** Butir menu sebelum disaring. `route` menentukan siapa yang melihatnya. */
interface NavEntry extends Omit<NavItem, "href" | "children"> {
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
      { route: "/dashboard", title: "Beranda", icon: HomeIcon, hidden: (viewer) => viewer.role === "pemantau" },
      { route: "/laporan", title: "Laporan Masuk", icon: InboxIcon, badgeKey: "laporan" },
      { route: "/kasus", title: "Kasus", icon: FolderIcon, badgeKey: "kasus" },
      { route: "/pesantren", title: "Pesantren", icon: MosqueIcon },
      { route: "/angka", title: "Angka", icon: ChartBarIcon, sameAs: (viewer) => (viewer.role === "pemantau" ? ["/dashboard"] : []) },
    ],
  },
  {
    label: "Pengaturan",
    items: [
      { route: "/pengaturan/akun", title: "Lembaga dan Akun", icon: UsersIcon },
      { route: "/pengaturan/jejak-akses", title: "Jejak Akses", icon: HistoryIcon },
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
        href: entry.route,
        icon: entry.icon,
        relatedHrefs: entry.sameAs?.(viewer),
        badge: entry.badgeKey ? badges[entry.badgeKey] || undefined : entry.badge,
      })),
  })).filter((section) => section.items.length > 0);
}
