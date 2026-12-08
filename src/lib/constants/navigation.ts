import { DashboardIcon, type IconComponent } from "@/components/icons";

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

/**
 * Menu samping SIRAMA. Tambahkan modul baru di sini; ikon diambil dari `@/components/icons`.
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      {
        title: "Dasbor",
        href: "/dashboard",
        icon: DashboardIcon,
      },
    ],
  },
];
