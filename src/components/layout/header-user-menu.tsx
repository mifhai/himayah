"use client";

import { AccountAvatar } from "@/components/layout/account-avatar";
import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ChevronDownIcon,
  LogoutIcon,
  MoonIcon,
  UserIcon,
} from "@/components/icons";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { useCurrentUser } from "@/lib/auth/current-user";
import { cn } from "@/lib/utils";

const MENU_ITEM_CLASS =
  "flex h-9 w-full items-center gap-2.5 rounded-sm px-2.5 text-sm text-foreground transition-colors hover:bg-muted";

/**
 * Di layar lebar lebarnya tetap supaya tombol di sebelahnya tidak bergeser. Di ponsel cukup avatar.
 */
const TRIGGER_CLASS = "flex min-w-0 shrink-0 items-center gap-3 p-1 sm:w-60 sm:pr-2";

/** Peran akun di kepala halaman ponsel; di layar lebar sudah tertulis di tombol akun. */
export function MobileAccountRole() {
  const user = useCurrentUser();
  return (
    <p className="min-w-0 text-xs leading-tight sm:hidden">
      <span className="block truncate font-semibold text-foreground">{user.name}</span>
      <span className="block truncate text-muted-foreground">{user.roleLabel}</span>
    </p>
  );
}

/** Profil pengguna di header, dengan menu profil, mode gelap, dan keluar. */
export function HeaderUserMenu({ onLogout }: { onLogout?: () => void }) {
  const user = useCurrentUser();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            TRIGGER_CLASS,
            "rounded-lg text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          )}
          aria-label={`Menu akun ${user.name}`}
        >
          <AccountAvatar avatar={user.avatar} initials={user.initials} size={40} />
          <span className="hidden min-w-0 flex-1 sm:block">
            <span className="block truncate text-sm font-semibold leading-tight text-foreground">
              {user.name}
            </span>
            <span className="block truncate text-xs leading-tight text-muted-foreground">
              {user.roleLabel}
            </span>
          </span>
          <ChevronDownIcon
            size={16}
            className={cn(
              "hidden text-muted-foreground transition-transform sm:block",
              open && "rotate-180"
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={8} className="w-64 p-1.5">
        <div className="min-w-0 px-2.5 py-2">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="truncate text-xs text-muted-foreground">{user.roleLabel}</p>
        </div>
        <div className="my-1 h-px bg-border" aria-hidden />
        <Link
          href="/profil"
          className={MENU_ITEM_CLASS}
          onClick={() => setOpen(false)}
        >
          <UserIcon size={18} className="text-muted-foreground" />
          Profil
        </Link>
        <label
          htmlFor="header-theme-switch"
          className={cn(MENU_ITEM_CLASS, "cursor-pointer")}
        >
          <MoonIcon size={18} className="text-muted-foreground" />
          <span className="flex-1">Mode gelap</span>
          <Switch
            id="header-theme-switch"
            checked={resolvedTheme === "dark"}
            onCheckedChange={(dark) => setTheme(dark ? "dark" : "light")}
          />
        </label>
        <div className="my-1 h-px bg-border" aria-hidden />
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onLogout?.();
          }}
          className={cn(
            MENU_ITEM_CLASS,
            "text-destructive hover:bg-danger-soft"
          )}
        >
          <LogoutIcon size={18} />
          Keluar
        </button>
      </PopoverContent>
    </Popover>
  );
}
