"use client";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  hint?: React.ReactNode;
  error?: string;
  required?: boolean;
  /** Tampil di kanan baris hint atau galat, mis. `CharacterCount` */
  counter?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/**
 * Galat di luar `Field`, mis. di bawah daftar foto, berkas, atau baris berulang (UN5-01). Diumumkan (`role="alert"`) dan
 * bertanda `data-field-error`, jadi FormDialog menggulir dan memfokuskan kelompoknya saat simpan ditolak.
 */
export function FormErrorText({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p data-field-error role="alert" className={cn("text-sm text-destructive", className)}>
      {children}
    </p>
  );
}

/** Label + kontrol + hint/error, dengan htmlFor dan aria yang terhubung. */
export function Field({
  id,
  label,
  hint,
  error,
  required,
  counter,
  className,
  children,
}: FieldProps) {
  const message = error ? (
    <p id={`${id}-error`} data-field-error className="text-xs font-medium text-destructive" role="alert">
      {error}
    </p>
  ) : hint ? (
    <p id={`${id}-hint`} className="text-xs text-muted-foreground">
      {hint}
    </p>
  ) : null;

  return (
    // `data-field` dan `data-field-error` dipakai FormDialog untuk melompat ke isian pertama yang salah.
    <div data-field className={cn("space-y-2", className)}>
      {/* Id label dipakai kelompok pilihan (radio, centang) lewat aria-labelledby (X-21). */}
      <Label id={`${id}-label`} htmlFor={id} className="font-semibold">
        {label}
        {required ? (
          <span className="ml-0.5 text-destructive" aria-hidden>
            *
          </span>
        ) : null}
      </Label>
      {children}
      {counter ? (
        <div className="flex items-start justify-between gap-3">
          {message ?? <span />}
          {counter}
        </div>
      ) : (
        message
      )}
    </div>
  );
}

/**
 * `extraDescribedBy` menambah id lain ke `aria-describedby`, mis. id penghitung karakter.
 * `required` menjadi `aria-required`: bintang di label disembunyikan dari pembaca layar, jadi
 * wajibnya disampaikan lewat kontrolnya (X-21).
 */
export function fieldAria(
  id: string,
  error?: string,
  hint?: unknown,
  extraDescribedBy?: string,
  required?: boolean
) {
  const describedBy = [error ? `${id}-error` : hint ? `${id}-hint` : undefined, extraDescribedBy]
    .filter(Boolean)
    .join(" ");
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy || undefined,
    "aria-required": required || undefined,
  } as const;
}
