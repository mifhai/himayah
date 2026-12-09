"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BellIcon, CheckIcon, ExternalLinkIcon, ResetIcon, ToggleIcon } from "@/components/icons";
import { CountBadge } from "@/components/layout/count-badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { NOTIFICATIONS } from "@/lib/himayah/demo/notifications";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { resetDemo, setDemoRole } from "@/lib/himayah/demo-store";
import { PESANTREN_ROLES, ROLE_LABEL, ROLE_SCOPE_NOTE, WILAYAH_ROLES, type Role } from "@/lib/himayah/roles";
import { formatDateId } from "@/lib/formatters";
import { cn } from "@/lib/utils";

function RoleOption({ role, active, onSelect }: { role: Role; active: boolean; onSelect: (role: Role) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(role)}
      aria-pressed={active}
      className={cn(
        "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active && "bg-primary-50 hover:bg-primary-50"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
          active ? "border-primary bg-primary text-primary-foreground" : "border-border"
        )}
      >
        {active ? <CheckIcon size={12} strokeWidth={3} /> : null}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{ROLE_LABEL[role]}</span>
        <span className="block text-xs text-muted-foreground">
          {DEMO_USERS[role].name} · {ROLE_SCOPE_NOTE[role]}
        </span>
      </span>
    </button>
  );
}

/**
 * Pemilih peran mode prototipe di kepala halaman. Mengganti akun contoh supaya demo bisa menunjukkan
 * akses yang berbeda per peran, dan membuka halaman publik pelapor. Hilangkan begitu autentikasi ada.
 */
export function PrototypeSwitcher() {
  const router = useRouter();
  const { role } = useCurrentUser();
  const [open, setOpen] = useState(false);

  function select(next: Role) {
    setOpen(false);
    if (next === role) return;
    setDemoRole(next);
    router.push("/dashboard");
    toast.success(`Sekarang sebagai ${ROLE_LABEL[next]}.`);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="max-w-56" aria-label={`Mode prototipe, peran ${ROLE_LABEL[role]}`}>
          <ToggleIcon size={16} />
          <span className="hidden truncate md:inline">Prototipe · {ROLE_LABEL[role]}</span>
          <span className="md:hidden">Prototipe</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="max-h-[80vh] w-[22rem] overflow-y-auto p-2">
        <div className="space-y-1 px-2.5 py-2">
          <p className="text-sm font-semibold">Mode prototipe</p>
          <p className="text-xs text-muted-foreground">
            Semua isi adalah data contoh per {formatDateId(DEMO_NOW_ISO, true)}. Pilih peran untuk melihat
            akses yang berbeda.
          </p>
        </div>
        <p className="px-2.5 pt-2 text-2xs font-medium uppercase tracking-wide text-muted-foreground">Pesantren</p>
        {PESANTREN_ROLES.map((item) => (
          <RoleOption key={item} role={item} active={item === role} onSelect={select} />
        ))}
        <p className="px-2.5 pt-2 text-2xs font-medium uppercase tracking-wide text-muted-foreground">Kementerian Agama</p>
        {WILAYAH_ROLES.map((item) => (
          <RoleOption key={item} role={item} active={item === role} onSelect={select} />
        ))}
        <div className="my-2 h-px bg-border" aria-hidden />
        <p className="px-2.5 text-2xs font-medium uppercase tracking-wide text-muted-foreground">Halaman pelapor (tanpa akun)</p>
        <div className="grid gap-0.5 py-1">
          {[
            { href: "/lapor", label: "Formulir pengaduan santri" },
            { href: "/lapor/tablet", label: "Mode tablet bersama" },
            { href: "/lacak", label: "Cek status dengan kode lacak" },
            { href: "/survei", label: "Survei anonim santri" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              target="_blank"
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              {item.label}
              <ExternalLinkIcon size={14} className="text-muted-foreground" />
            </Link>
          ))}
        </div>
        <div className="my-2 h-px bg-border" aria-hidden />
        <button
          type="button"
          onClick={() => {
            resetDemo();
            setOpen(false);
            toast.success("Data contoh dikembalikan ke keadaan awal.");
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-muted"
        >
          <ResetIcon size={16} className="text-muted-foreground" />
          Atur ulang data contoh
        </button>
      </PopoverContent>
    </Popover>
  );
}

/** Lonceng notifikasi di kepala halaman (FD-4). */
export function NotificationBell() {
  const { role } = useCurrentUser();
  const unread = NOTIFICATIONS[role].filter((item) => item.unread).length;
  return (
    <Button variant="ghost" size="icon" asChild className="relative">
      <Link href="/notifikasi" aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}>
        <BellIcon size={20} />
        {unread ? (
          <span className="absolute -right-1 -top-1">
            <CountBadge count={unread} label="belum dibaca" />
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
