"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuIcon } from "@/components/icons";
import { CountBadge } from "@/components/layout/count-badge";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCurrentUser } from "@/lib/auth/current-user";
import { isNavItemActive, navSectionsFor, type NavItem } from "@/lib/constants/navigation";
import { useNavBadges } from "@/lib/himayah/nav-badges";
import { cn } from "@/lib/utils";

/** Butir yang muat di bilah sebelum sisanya masuk ke "Lainnya". */
const MAX_ITEMS = 5;

const SLOT_CLASS =
  "relative flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-[1.125rem] px-1 text-2xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas";

function slotClass(active: boolean) {
  return cn(SLOT_CLASS, active ? "bg-kubah-pilih font-semibold text-kubah-pilih-teks" : "text-kubah-teks");
}

function Slot({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className={slotClass(active)}>
      <Icon size={24} variant={active ? "duotone" : "twotone"} />
      {item.short}
      {item.badge ? (
        <CountBadge count={item.badge} label="perlu perhatian" className="absolute left-1/2 top-1 ml-1.5 h-5 min-w-5 px-1 text-2xs" />
      ) : null}
    </Link>
  );
}

/**
 * Menu di ponsel dan tablet: bilah di bawah layar, terjangkau ibu jari dan selalu terlihat, seperti bilah nomor
 * pertolongan di halaman publik. Butir yang tidak muat dibuka lewat "Lainnya".
 */
export function MobileNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const user = useCurrentUser();
  const items = navSectionsFor(user, useNavBadges(user)).flatMap((section) => section.items);
  const [open, setOpen] = useState(false);

  // Satu halaman saja (Pemantau) tidak perlu menu.
  if (items.length < 2) return null;
  const shown = items.length > MAX_ITEMS ? items.slice(0, MAX_ITEMS - 1) : items;
  const rest = items.slice(shown.length);
  const restActive = rest.some((item) => isNavItemActive(pathname, item));

  return (
    <nav
      aria-label="Menu utama"
      className={cn(
        "fixed inset-x-2.5 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-xl rounded-3xl bg-kubah p-1.5 shadow-[0_0_0_1.5px_rgb(247_240_216/0.2),0_18px_40px_-18px_rgb(0_0_0/0.5)]",
        className
      )}
    >
      <ul className="flex gap-1">
        {shown.map((item) => (
          <li key={item.href} className="min-w-0 flex-1">
            <Slot item={item} active={isNavItemActive(pathname, item)} />
          </li>
        ))}
        {rest.length ? (
          <li className="min-w-0 flex-1">
            <Sheet side="bottom" open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
              <SheetTrigger asChild>
                <button type="button" className={slotClass(restActive)}>
                  <MenuIcon size={24} />
                  Lainnya
                </button>
              </SheetTrigger>
              <SheetContent className="gap-3 bg-kubah px-4 pt-6 pb-8 text-kubah-teks" aria-describedby={undefined}>
                <SheetTitle className="px-3 text-kubah-teks">Lainnya</SheetTitle>
                <ul className="space-y-1">
                  {rest.map((item) => {
                    const Icon = item.icon;
                    const active = isNavItemActive(pathname, item);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex min-h-13 items-center gap-3.5 rounded-2xl px-3 text-base font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas",
                            active ? "bg-kubah-pilih font-semibold text-kubah-pilih-teks" : "hover:bg-kubah-naik"
                          )}
                        >
                          <Icon size={24} variant={active ? "duotone" : "twotone"} />
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </SheetContent>
            </Sheet>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
