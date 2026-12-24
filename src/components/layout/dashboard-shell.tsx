"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { useStoredFlag } from "@/components/ui/use-stored-flag";

/**
 * Kerangka aplikasi. Di layar lebar menunya di samping (lebar atau ciut, diingat browser) dengan akun di kakinya. Di
 * ponsel dan tablet logo dan akun ada di atas, menunya di bilah bawah.
 */
export function DashboardShell({
  children,
  headerActions,
  sidebarActions,
}: {
  children: ReactNode;
  /** Tombol di kepala halaman ponsel, sebelum menu akun; diisi rute karena kerangka tidak mengenal domain */
  headerActions?: ReactNode;
  /** Tombol di menu samping, di atas akun */
  sidebarActions?: ReactNode;
}) {
  const [collapsed, setCollapsed] = useStoredFlag("himayah/menu-ciut", false);
  const pathname = usePathname();

  // Reset scroll ke atas saat pindah halaman — layout ini persist antar rute.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      {/* Pengguna papan ketik melompati menu samping dan kepala halaman. */}
      <a
        href="#isi-halaman"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-secondary focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-secondary-foreground"
      >
        Lewati ke isi
      </a>
      <div className="flex min-h-svh bg-background">
        <div className="sticky top-0 hidden h-svh shrink-0 self-start lg:block">
          <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} actions={sidebarActions} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader actions={headerActions} className="lg:hidden" />
          <main
            id="isi-halaman"
            tabIndex={-1}
            className="mx-auto w-full max-w-[92rem] flex-1 space-y-8 px-4 pt-4 pb-32 outline-none sm:px-6 lg:px-10 lg:pt-10 lg:pb-16"
          >
            {children}
          </main>
          <MobileNav className="lg:hidden" />
        </div>
      </div>
    </>
  );
}
