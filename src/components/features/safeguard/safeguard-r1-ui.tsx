"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";
import { CheckCircleIcon, ClockIcon, WarningIcon, XCircleIcon, type IconComponent } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button, type ButtonProps } from "@/components/ui/button";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { cn } from "@/lib/utils";

/**
 * Tombol yang belum boleh dipakai pengguna ini tetap bisa difokus dan diklik, lalu menjelaskan alasannya, seperti
 * `ExportButton`: tombol `disabled` tidak menampilkan `title` di layar sentuh.
 */
export function GuardedButton({
  blockedReason,
  onClick,
  children,
  ...props
}: Omit<ButtonProps, "onClick"> & { blockedReason?: string | null; onClick: () => void }) {
  return (
    <Button
      type="button"
      {...props}
      aria-disabled={blockedReason ? true : undefined}
      title={blockedReason ?? undefined}
      onClick={() => {
        if (blockedReason) toast.info(blockedReason);
        else onClick();
      }}
    >
      {children}
    </Button>
  );
}

export type CheckState = "ok" | "warning" | "fail" | "pending";

const CHECK_STYLE: Record<CheckState, { icon: IconComponent; className: string; label: string; tone: "success" | "warning" | "danger" | "muted" }> = {
  ok: { icon: CheckCircleIcon, className: "text-success", label: "Terpenuhi", tone: "success" },
  warning: { icon: WarningIcon, className: "text-warning", label: "Perlu perhatian", tone: "warning" },
  fail: { icon: XCircleIcon, className: "text-danger", label: "Belum terpenuhi", tone: "danger" },
  pending: { icon: ClockIcon, className: "text-muted-foreground", label: "Belum diperiksa", tone: "muted" },
};

/** Satu butir pemeriksaan atau daftar periksa: ikon status, judul, keterangan, dan aksi opsional. Penanda huruf ditulis kecil, seperti juknis. */
export function CheckRow({
  state,
  title,
  detail,
  label,
  action,
  marker,
  className,
}: {
  state: CheckState;
  title: ReactNode;
  detail?: ReactNode;
  /** Nama status di lencana; bawaannya menurut `state` */
  label?: string;
  action?: ReactNode;
  /** Penanda di depan judul, mis. huruf langkah "a" */
  marker?: string;
  className?: string;
}) {
  const style = CHECK_STYLE[state];
  const Icon = style.icon;
  return (
    <li className={cn("flex items-start gap-3 px-4 py-3", className)}>
      <Icon size={18} className={cn("mt-0.5 shrink-0", style.className)} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-medium">
          {marker ? <span className="mr-1.5 font-semibold text-muted-foreground">{marker}.</span> : null}
          {title}
        </p>
        {detail ? <div className="text-xs text-muted-foreground">{detail}</div> : null}
        {action ? <div className="pt-1">{action}</div> : null}
      </div>
      <Badge variant={style.tone} className="shrink-0">
        {label ?? style.label}
      </Badge>
    </li>
  );
}

/** Wadah daftar `CheckRow` bergaris. */
export function CheckList({ children, label, className }: { children: ReactNode; label: string; className?: string }) {
  return (
    <ul aria-label={label} className={cn("divide-y divide-border/60 rounded-xl border border-border/60", className)}>
      {children}
    </ul>
  );
}

/**
 * Dokumen yang dicetak. Tersembunyi di layar; saat mencetak hanya isi ini yang tampil (`.print-area` di
 * `globals.css`), dan isi halaman lain di modul ini memakai `print:hidden`.
 */
export function PrintArea({ children }: { children: ReactNode }) {
  return <div className="print-area hidden print:block">{children}</div>;
}

/**
 * Membuka dialog cetak browser. Jeda singkat memberi waktu dialog atau laci yang terbuka untuk menutup, supaya
 * kunci gulir halaman tidak memotong hasil cetak.
 */
export function printDocument(delayMs = 0) {
  if (delayMs > 0) window.setTimeout(() => window.print(), delayMs);
  else window.print();
}

/** Lembar dokumen di layar: kertas putih bergaris tepi, tanpa bingkai saat dicetak. */
export function DocumentPaper({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <article
      className={cn(
        "mx-auto w-full max-w-3xl space-y-5 rounded-xl border border-border/60 bg-card p-5 text-sm leading-relaxed text-card-foreground sm:p-8",
        "print:max-w-none print:rounded-none print:border-0 print:p-10",
        className
      )}
    >
      {children}
    </article>
  );
}

/** Kop surat pesantren contoh untuk dokumen cetak. */
export function KopPesantren() {
  const p = DEMO_PESANTREN;
  return (
    <header className="border-b-2 border-foreground pb-3 text-center">
      <p className="text-base font-bold uppercase tracking-wide">{p.nama}</p>
      <p className="text-xs">{p.yayasan}</p>
      <p className="text-xs">
        {p.alamat}, Kec. {p.kecamatan}, {p.kabupaten}, {p.provinsi} · Telp. {p.telepon} · NSPP {p.nspp}
      </p>
    </header>
  );
}

/** Paragraf dari teks yang dipisah baris kosong. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  const parts = text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    <div className={cn("space-y-2", className)}>
      {parts.map((part, index) => (
        <p key={index} className="whitespace-pre-line">
          {part}
        </p>
      ))}
    </div>
  );
}

/** Tanggal ISO (`YYYY-MM-DD` atau lengkap) ditambah sejumlah bulan, sebagai `YYYY-MM-DD`. */
export function addMonthsIso(iso: string, months: number): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1 + months, day ?? 1));
  return date.toISOString().slice(0, 10);
}

/** Tanggal ISO ditambah (atau dikurangi) sejumlah hari kalender, sebagai `YYYY-MM-DD`. */
export function addDaysIso(iso: string, days: number): string {
  const base = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  return new Date(base + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Selisih hari kalender dari `fromIso` ke `toIso` (positif bila `toIso` sesudahnya). */
export function daysBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso.slice(0, 10)}T00:00:00Z`);
  const to = Date.parse(`${toIso.slice(0, 10)}T00:00:00Z`);
  return Math.round((to - from) / (24 * 60 * 60 * 1000));
}

/** Tanggal "hari ini" prototipe sebagai `YYYY-MM-DD` (WIB). */
export const DEMO_TODAY = DEMO_NOW_ISO.slice(0, 10);
