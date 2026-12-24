"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons";
import { AccountMenu } from "@/components/layout/account-menu";
import { AppLogo } from "@/components/layout/app-logo";
import { CountBadge } from "@/components/layout/count-badge";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCurrentUser } from "@/lib/auth/current-user";
import { isNavItemActive, navSectionsFor, type NavItem } from "@/lib/constants/navigation";
import { useNavBadges } from "@/lib/himayah/nav-badges";
import { cn } from "@/lib/utils";

function NavLink({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  const link = (
    <HoverPrefetchLink
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-11 items-center rounded-full text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas",
        collapsed ? "w-11 justify-center" : "gap-3 pl-3.5 pr-2.5",
        active ? "bg-kubah-pilih font-semibold text-kubah-pilih-teks" : "text-kubah-teks hover:bg-kubah-naik"
      )}
    >
      <Icon size={22} variant={active ? "duotone" : "twotone"} />
      <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{item.title}</span>
      {item.badge ? (
        <CountBadge count={item.badge} label="perlu perhatian" className={collapsed ? "absolute -right-1 -top-1 h-5 min-w-5" : undefined} />
      ) : null}
    </HoverPrefetchLink>
  );
  if (!collapsed) return link;
  return (
    <Tooltip delayDuration={200}>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={12}>
        {item.title}
      </TooltipContent>
    </Tooltip>
  );
}

/** Menu samping di layar lebar, dengan akun di kakinya. Di ponsel dan tablet menunya ada di `MobileNav`. */
export function AppSidebar({
  collapsed,
  onToggle,
  actions,
}: {
  collapsed: boolean;
  onToggle: () => void;
  /** Tombol di atas akun, mis. pemilih akun mode prototipe */
  actions?: ReactNode;
}) {
  const pathname = usePathname();
  const user = useCurrentUser();
  const sections = navSectionsFor(user, useNavBadges(user));

  return (
    <aside
      className={cn(
        "flex h-full flex-col bg-kubah text-kubah-teks transition-[width] duration-300 ease-keluar motion-reduce:transition-none",
        collapsed ? "w-[4.75rem]" : "w-[17rem]"
      )}
    >
      <div className={cn("flex shrink-0 items-center px-4 pt-6 pb-7", collapsed ? "flex-col gap-4" : "justify-between gap-2")}>
        <Link href="/dashboard" aria-label="HIMAYAH, ke halaman awal" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas">
          <AppLogo tone="reversed" mark={collapsed} eager decorative className={collapsed ? "h-10" : "h-9"} />
        </Link>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Lebarkan menu" : "Ciutkan menu"}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-kubah-lembut transition-colors hover:bg-kubah-naik hover:text-kubah-teks focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas"
        >
          <ChevronLeftIcon size={20} className={cn("transition-transform duration-300 motion-reduce:transition-none", collapsed && "rotate-180")} />
        </button>
      </div>

      <nav aria-label="Menu utama" className="min-h-0 flex-1 space-y-7 overflow-y-auto overflow-x-hidden px-4 pt-1 pb-6">
        {sections.map((section) => (
          <div key={section.label ?? "utama"}>
            {section.label ? (
              <p className={cn("mb-2 px-3.5 text-xs text-kubah-lembut", collapsed && "sr-only")}>{section.label}</p>
            ) : null}
            <ul className="space-y-1">
              {section.items.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} active={isNavItemActive(pathname, item)} collapsed={collapsed} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-2 px-4 pb-5">
        {collapsed ? null : actions}
        <AccountMenu variant={collapsed ? "avatar" : "sidebar"} className={collapsed ? "mx-auto" : undefined} />
      </div>
    </aside>
  );
}
