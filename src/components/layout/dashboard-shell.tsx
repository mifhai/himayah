"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { PageHeaderActions } from "@/components/layout/page-header";

/**
 * Kerangka aplikasi: menu samping (lebar dan ciut), kepala halaman, dan area isi. Tombol aksi di
 * kepala halaman bisa dipasang lewat `PageHeaderActions`.
 */
export function DashboardShell({
  children,
  headerActions,
}: {
  children: React.ReactNode;
  /** Tombol di kepala halaman sebelum menu akun, diisi rute karena kerangka tidak mengenal domain */
  headerActions?: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg focus:ring-2 focus:ring-ring"
      >
        Lewati ke isi
      </a>
      <div className="flex min-h-screen bg-background">
        <div className="sticky top-0 hidden h-screen max-h-screen shrink-0 self-start overflow-hidden lg:block">
          <AppSidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((c) => !c)}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader actions={headerActions} />
          <PageHeaderActions actions={null}>
            <main id="isi-halaman" tabIndex={-1} className="flex-1 space-y-6 p-4 outline-none lg:p-6">
              {children}
            </main>
          </PageHeaderActions>
        </div>
      </div>
    </>
  );
}
