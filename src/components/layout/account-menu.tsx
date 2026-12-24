"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { ChevronUpIcon, LogoutIcon, MoonIcon } from "@/components/icons";
import { AccountAvatar } from "@/components/layout/account-avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { useCurrentUser } from "@/lib/auth/current-user";
import { useSignOut } from "@/lib/auth/sign-out";
import { cn } from "@/lib/utils";

const ITEM_CLASS =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * Akun yang sedang dipakai, dengan mode gelap dan keluar. `sidebar`: baris di kaki menu samping. `avatar`: cukup
 * lingkarannya, untuk kepala halaman ponsel dan menu samping yang diciutkan.
 */
export function AccountMenu({ variant, className }: { variant: "sidebar" | "avatar"; className?: string }) {
  const user = useCurrentUser();
  const { resolvedTheme, setTheme } = useTheme();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const row = variant === "sidebar";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Menu akun ${user.name}`}
          className={cn(
            "flex items-center rounded-full text-left transition-colors focus-visible:outline-none focus-visible:ring-2",
            row
              ? "w-full gap-3 p-1.5 pr-4 text-kubah-teks hover:bg-kubah-naik focus-visible:ring-payung-emas"
              : "shrink-0 focus-visible:ring-ring",
            className
          )}
        >
          <AccountAvatar avatar={user.avatar} initials={user.initials} size={40} />
          {row ? (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold leading-tight">{user.name}</span>
                <span className="block truncate text-xs leading-snug text-kubah-lembut">{user.roleLabel}</span>
              </span>
              <ChevronUpIcon
                size={18}
                className={cn("shrink-0 text-kubah-lembut transition-transform motion-reduce:transition-none", open && "rotate-180")}
              />
            </>
          ) : null}
        </button>
      </PopoverTrigger>

      <PopoverContent align={row ? "start" : "end"} side={row ? "top" : "bottom"} sideOffset={10} className="w-72 p-2">
        <div className="min-w-0 px-3 pb-3 pt-2">
          <p className="text-base font-semibold leading-snug">{user.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{user.roleLabel}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <label htmlFor="menu-akun-tema" className={cn(ITEM_CLASS, "cursor-pointer")}>
          <MoonIcon size={20} className="text-muted-foreground" />
          <span className="flex-1">Mode gelap</span>
          <Switch id="menu-akun-tema" checked={resolvedTheme === "dark"} onCheckedChange={(dark) => setTheme(dark ? "dark" : "light")} />
        </label>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            signOut();
          }}
          className={ITEM_CLASS}
        >
          <LogoutIcon size={20} className="text-muted-foreground" />
          Keluar
        </button>
      </PopoverContent>
    </Popover>
  );
}
