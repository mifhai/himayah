"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CheckIcon, ExternalLinkIcon, ResetIcon, ToggleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { AKUN_DEMO, AKUN_DEMO_NOTE, type AkunDemoId } from "@/lib/himayah/demo/lembaga";
import { resetDemo, setDemoAkun, useDirektori } from "@/lib/himayah/demo-store";
import { ROLE_LABEL } from "@/lib/himayah/roles";
import { cn } from "@/lib/utils";

const HALAMAN_PELAPOR = [
  { href: "/lapor", label: "Formulir lapor" },
  { href: "/lapor/tablet", label: "Mode tablet bersama" },
  { href: "/lacak", label: "Lacak laporan" },
];

/**
 * Pemilih akun mode prototipe, supaya satu kasus bisa dilihat dari tiap satgas: di menu samping, dan di kepala halaman
 * ponsel. Hilangkan begitu autentikasi ada.
 */
export function PrototypeSwitcher({ variant }: { variant: "samping" | "kepala" }) {
  const router = useRouter();
  const user = useCurrentUser();
  const { akunById, lembagaById } = useDirektori();
  const [open, setOpen] = useState(false);

  function pilih(id: AkunDemoId) {
    setOpen(false);
    if (id === user.id) return;
    setDemoAkun(id);
    router.push("/dashboard");
    toast.success(`Sekarang sebagai ${akunById(id)?.nama ?? "akun lain"}.`);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={variant === "samping" ? "kubah" : "outline"}
          size={variant === "samping" ? "default" : "sm"}
          className={variant === "samping" ? "w-full" : undefined}
          aria-label={`Mode prototipe, masuk sebagai ${user.name}. Ganti akun`}
        >
          <ToggleIcon size={18} />
          {/* Di ponsel tersempit tinggal gambarnya, supaya kepala halaman tidak melebar. */}
          {variant === "samping" ? "Prototipe: ganti akun" : <span className="max-[22.5rem]:hidden">Prototipe</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align={variant === "samping" ? "start" : "end"} side={variant === "samping" ? "top" : "bottom"} sideOffset={10} collisionPadding={12} className="max-h-[80vh] w-96 max-w-[calc(100vw-1.5rem)] overflow-y-auto p-2">
        <div className="space-y-1 px-3 pb-3 pt-2">
          <p className="judul text-xl">Mode prototipe</p>
          <p className="text-xs text-muted-foreground">
            Semua isi adalah data contoh per {formatDateId(DEMO_NOW_ISO, true)}. Pilih akun untuk melihat kasus yang sama
            dari satgas lain.
          </p>
        </div>
        {AKUN_DEMO.map((id) => {
          const akun = akunById(id);
          if (!akun) return null;
          const aktif = id === user.id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => pilih(id)}
              aria-pressed={aktif}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                aktif && "bg-primary-50 hover:bg-primary-50"
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px]",
                  aktif ? "border-primary bg-primary text-primary-foreground" : "border-input"
                )}
              >
                {aktif ? <CheckIcon size={14} strokeWidth={3} /> : null}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{akun.role === "admin" ? ROLE_LABEL.admin : lembagaById(akun.lembagaId)?.singkat}</span>
                <span className="block text-xs text-muted-foreground">
                  {akun.nama}
                  {akun.role === "admin" ? "" : ` · ${ROLE_LABEL[akun.role]}`}. {AKUN_DEMO_NOTE[id]}
                </span>
              </span>
            </button>
          );
        })}
        <div className="my-2 h-px bg-border" aria-hidden />
        <p className="px-3 text-xs font-medium text-muted-foreground">Halaman pelapor, tanpa akun</p>
        <div className="grid gap-0.5 py-1">
          {HALAMAN_PELAPOR.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              target="_blank"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              {item.label}
              <ExternalLinkIcon size={16} className="text-muted-foreground" />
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
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
        >
          <ResetIcon size={18} className="text-muted-foreground" />
          Atur ulang data contoh
        </button>
      </PopoverContent>
    </Popover>
  );
}
