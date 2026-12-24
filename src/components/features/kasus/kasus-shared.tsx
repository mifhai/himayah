"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { DateField, Field, TextField } from "@/components/form";
import { ArrowLeftIcon, FolderIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { demoNow } from "@/lib/himayah/clock";
import { JALUR_LABEL, JALUR_TONE, type Jalur } from "@/lib/himayah/kasus";
import { cn } from "@/lib/utils";

export interface ChoiceCardOption<T extends string> {
  value: T;
  title: string;
  description?: ReactNode;
  /** Keterangan tambahan di bawah */
  meta?: ReactNode;
  /** Pilihan yang tidak boleh dipilih, dengan alasannya */
  disabledReason?: string;
}

/**
 * Pilihan tunggal berbentuk kartu, untuk pilihan yang perlu dibaca sebelum dipilih, mis. jalur kasus. Kelompoknya
 * dinamai label isian lewat `aria-labelledby`.
 */
export function ChoiceCards<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  required,
  error,
  hint,
  columns = 2,
}: {
  id: string;
  label: string;
  value: T | "";
  onChange: (value: T) => void;
  options: ChoiceCardOption<T>[];
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  columns?: 1 | 2;
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint}>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        className={cn("grid gap-2", columns === 2 && "sm:grid-cols-2")}
      >
        {options.map((option) => {
          const checked = value === option.value;
          const disabled = !!option.disabledReason;
          return (
            <label
              key={option.value}
              className={cn(
                "flex gap-3 rounded-xl border border-border bg-card p-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                checked && "border-primary bg-primary-50/60",
                disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-primary/50"
              )}
            >
              <input
                type="radio"
                name={id}
                value={option.value}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(option.value)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                  checked ? "border-primary" : "border-muted-foreground/40"
                )}
              >
                <span className={cn("h-2 w-2 rounded-full bg-primary transition-transform", checked ? "scale-100" : "scale-0")} />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="block font-medium leading-snug">{option.title}</span>
                {option.description ? <span className="block text-xs text-muted-foreground">{option.description}</span> : null}
                {option.meta ? <span className="block text-xs text-foreground/80">{option.meta}</span> : null}
                {option.disabledReason ? <span className="block text-xs font-medium text-warning">{option.disabledReason}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
    </Field>
  );
}

/** Tanggal dan jam WIB berdampingan. Jam diketik "09.00". */
export function DateTimeFields({
  idPrefix,
  dateLabel,
  date,
  time,
  onDate,
  onTime,
  error,
  required,
  hint,
}: {
  idPrefix: string;
  dateLabel: string;
  date: string;
  time: string;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
  error?: string;
  required?: boolean;
  hint?: ReactNode;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
      <DateField
        id={`${idPrefix}-tanggal`}
        label={dateLabel}
        value={date}
        onChange={onDate}
        required={required}
        maxDate={demoNow()}
        hint={hint}
        error={error}
      />
      <TextField
        id={`${idPrefix}-jam`}
        label="Jam (WIB)"
        value={time}
        onChange={onTime}
        required={required}
        placeholder="09.00"
        inputMode="numeric"
      />
    </div>
  );
}

/** Isi halaman kasus selagi akun pengguna dibaca di browser. */
export function KasusSkeleton() {
  return (
    <div className="space-y-4" aria-busy>
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/**
 * Kasus yang tidak ada dan kasus yang tidak boleh dibuka akun ini ditulis sama, supaya halaman tidak membocorkan
 * keberadaan kasusnya.
 */
export function KasusTidakAda() {
  return (
    <Card>
      <EmptyState
        icon={FolderIcon}
        title="Kasus tidak ditemukan atau tidak dibuka untuk Anda"
        className="p-10"
        action={
          <Button asChild variant="outline">
            <Link href="/kasus">
              <ArrowLeftIcon size={16} />
              Kembali ke daftar kasus
            </Link>
          </Button>
        }
      >
        Kasus hanya terbuka bagi yang ditunjuk atau diundang. Periksa kembali nomornya.
      </EmptyState>
    </Card>
  );
}

/** Teks kecil berwarna redup untuk keterangan di bawah nilai. */
export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-xs text-muted-foreground", className)}>{children}</p>;
}

export function JalurBadge({ jalur, size }: { jalur: Jalur | undefined; size?: "sm" | "default" }) {
  if (!jalur) return <Badge variant="muted" size={size}>Belum dinilai</Badge>;
  return (
    <Badge variant={JALUR_TONE[jalur]} size={size}>
      {JALUR_LABEL[jalur]}
    </Badge>
  );
}
