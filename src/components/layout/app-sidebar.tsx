"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { navSectionsFor } from "@/lib/constants/navigation";
import { useCurrentUser } from "@/lib/auth/current-user";
import { useNavBadges } from "@/lib/himayah/nav-badges";
import { SidebarBrand } from "@/components/layout/sidebar-brand";
import { SidebarToggle } from "@/components/layout/sidebar-toggle";
import { SidebarNavItem } from "@/components/layout/sidebar-nav-item";
import {
  SIDEBAR_TRANSITION_CLASS,
} from "@/components/layout/sidebar-collapsible-text";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Kerangka menu selagi parameter alamat dibaca (Suspense). */
function SidebarNavSkeleton() {
  return (
    <div className="flex flex-col gap-1" aria-hidden>
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full rounded-lg" />
      ))}
    </div>
  );
}

interface AppSidebarProps {
  collapsed?: boolean;
  mobile?: boolean;
  onToggle?: () => void;
}

/**
 * Deretan menu. Dipisah dari kerangka sidebar karena membaca parameter alamat (`useSearchParams`),
 * yang harus berada di dalam Suspense supaya halaman statis tetap bisa di-prerender.
 */
function SidebarNav({ collapsed, mobile }: { collapsed: boolean; mobile: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { role } = useCurrentUser();
  const badges = useNavBadges(role);
  const navSections = navSectionsFor(role, badges);

  return navSections.map((section, sectionIndex) => (
    <div key={section.label ?? `section-${sectionIndex}`}>
      {section.label ? (
        <div className="relative mb-1 mt-2 h-5 first:mt-0">
          <p
            className={cn(
              "absolute inset-x-0 px-3 text-2xs font-medium uppercase tracking-wide text-muted-foreground transition-opacity duration-300 ease-in-out motion-reduce:transition-none md:text-[13px]",
              collapsed && !mobile ? "pointer-events-none opacity-0" : "opacity-100"
            )}
          >
            {section.label}
          </p>
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-in-out motion-reduce:transition-none",
              collapsed && !mobile ? "opacity-100" : "pointer-events-none opacity-0"
            )}
            aria-hidden={!collapsed || mobile}
          >
            <div className="h-px w-6 bg-border" />
          </div>
        </div>
      ) : null}
      <div className="flex flex-col gap-1">
        {section.items.map((item) => (
          <SidebarNavItem
            key={item.href ?? item.title}
            item={item}
            pathname={pathname}
            search={searchParams}
            collapsed={collapsed}
            mobile={mobile}
          />
        ))}
      </div>
    </div>
  ));
}

export function AppSidebar({
  collapsed = false,
  mobile = false,
  onToggle,
}: AppSidebarProps) {
  return (
    <TooltipProvider>
      <aside
        className={cn(
          "relative z-30 flex h-full max-h-screen flex-col overflow-hidden border-r border-border bg-sidebar",
          SIDEBAR_TRANSITION_CLASS,
          mobile && "h-screen max-h-screen border-r-0",
          !mobile && (collapsed ? "w-[72px]" : "w-[300px]")
        )}
      >
        {!mobile && onToggle && (
          <SidebarToggle collapsed={collapsed} onToggle={onToggle} />
        )}

      <SidebarBrand collapsed={collapsed && !mobile} />

      <div
        className="mx-auto h-px w-full bg-gradient-to-l from-transparent via-border to-transparent my-2"
        aria-hidden
      />

      <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overflow-x-hidden",
            SIDEBAR_TRANSITION_CLASS,
            collapsed && !mobile ? "px-2" : "pl-3 pr-2 md:pl-4"
          )}
        >
          <nav className="flex flex-col gap-2 py-4" aria-label="Menu utama">
            <Suspense fallback={<SidebarNavSkeleton />}>
              <SidebarNav collapsed={collapsed} mobile={mobile} />
            </Suspense>
          </nav>
        </div>
      </aside>
    </TooltipProvider>
  );
}
