"use client";

import { useState } from "react";
import { MenuIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { HeaderUserMenu, MobileAccountRole } from "@/components/layout/header-user-menu";
import { useSignOut } from "@/lib/auth/sign-out";

/** Kepala halaman dashboard. `actions` tampil di kiri menu akun, mis. pemilih peran mode prototipe. */
export function AppHeader({ actions }: { actions?: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const signOut = useSignOut();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-sidebar/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Sheet side="left" open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-ml-3 h-10 w-10 shrink-0 lg:hidden [&_svg]:size-6"
                aria-label="Buka menu"
              >
                <MenuIcon size={24} />
              </Button>
            </SheetTrigger>
            <SheetContent
              className="h-full w-72 p-0"
              onClick={(event) => {
                // Membuka grup menu tidak menutup panel, memilih halaman menutupnya.
                if ((event.target as Element).closest("a")) setMenuOpen(false);
              }}
            >
              <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
              <AppSidebar mobile />
            </SheetContent>
          </Sheet>

          <MobileAccountRole />
        </div>

        <div className="flex min-w-0 items-center gap-2">
          {actions}
          <HeaderUserMenu onLogout={signOut} />
        </div>
      </div>
    </header>
  );
}
