"use client";

import Link from "next/link";
import { forwardRef, useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { CharacterCount } from "@/components/form";
import { AlertCircleIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon, type IconComponent } from "@/components/icons";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber } from "@/lib/formatters";
import { textLength } from "@/lib/text-limits";
import { cn } from "@/lib/utils";
import styles from "./pelapor.module.css";

/*
 * Kontrol berukuran anak untuk halaman publik pelapor. Pilihan memakai radio dan kotak centang asli (tersembunyi di
 * balik kartu), jadi panah, Spasi, dan pembaca layar bekerja seperti isian biasa. Ukurannya sengaja besar: target
 * sentuh paling kecil 44 px, kartu 72 px, huruf 16–17 px.
 */

// ---------- Tombol besar ----------

export type BigButtonVariant = "primary" | "outline" | "quiet";

/** Kelas tombol besar, juga untuk `Link` yang tampil sebagai tombol. */
export function bigButtonClass(variant: BigButtonVariant = "primary", className?: string) {
  return cn(
    "judul inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-7 py-3 text-center text-lg leading-snug tracking-[-0.02em] transition-colors sm:w-auto",
    "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
    "disabled:cursor-progress disabled:opacity-70 [&_svg]:shrink-0",
    variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary-700",
    variant === "outline" && "border-2 border-foreground/70 text-foreground hover:bg-foreground/8",
    variant === "quiet" && "text-foreground hover:bg-foreground/8",
    className
  );
}

export const BigButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BigButtonVariant }
>(({ variant = "primary", className, type = "button", ...props }, ref) => (
  <button ref={ref} type={type} className={bigButtonClass(variant, className)} {...props} />
));
BigButton.displayName = "BigButton";

/** Tautan di atas langit halaman pelapor. Warnanya tinta, karena hijau tidak cukup kontras di langit hujan. */
export function PublicLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-sm font-semibold whitespace-nowrap text-foreground underline decoration-foreground/40 decoration-2 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      {children}
    </Link>
  );
}

/** Kembali dan Lanjut di bawah tiap layar. Di ponsel tombol utama di atas, selebar layar. */
export function ScreenNav({
  onBack,
  onNext,
  nextLabel = "Lanjut",
  nextIcon: NextIcon = ArrowRightIcon,
  busy = false,
}: {
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextIcon?: IconComponent;
  busy?: boolean;
}) {
  return (
    <div className="mt-12 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      {onBack ? (
        <BigButton variant="outline" onClick={onBack}>
          <ArrowLeftIcon size={20} />
          Kembali
        </BigButton>
      ) : (
        <span aria-hidden className="hidden sm:block" />
      )}
      <BigButton onClick={onNext} disabled={busy} aria-busy={busy || undefined}>
        {nextLabel}
        <NextIcon size={20} />
      </BigButton>
    </div>
  );
}

// ---------- Kelompok pertanyaan ----------

/** Penanda pertanyaan yang tidak wajib. Anak tidak mengenal tanda bintang, jadi yang ditandai justru yang boleh kosong. */
export function OptionalTag({ kind = "pilihan" }: { kind?: "pilihan" | "isian" }) {
  return (
    <span className="ml-1.5 font-sans text-sm font-normal tracking-normal text-depan-tinta-lembut">
      {kind === "pilihan" ? "(boleh dilewati)" : "(boleh dikosongkan)"}
    </span>
  );
}

/** Id judul layar (h2). Pertanyaan yang sama dengan judul layarnya dinamai judul itu. */
export const SCREEN_TITLE_ID = "layar-judul";

/** Aria untuk kelompok pilihan yang dinamai judul layar. */
export function screenAria(id: string, error?: string) {
  return {
    labelledBy: SCREEN_TITLE_ID,
    describedBy: error ? `${id}-error` : undefined,
    invalid: error ? true : undefined,
  };
}

/** Pembungkus pertanyaan yang dinamai judul layar, supaya galatnya bisa dituju fokus. */
export function ScreenQuestion({ id, error, children }: { id: string; error?: string; children: ReactNode }) {
  return (
    <div data-field className="scroll-mt-32">
      <FieldError id={id} error={error} className="mb-4" />
      {children}
    </div>
  );
}

/** Aria untuk kelompok pilihan yang dinamai label kelompok `id`. */
export function groupAria(id: string, { hint, error }: { hint?: boolean; error?: string }) {
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ");
  return {
    labelledBy: `${id}-label`,
    describedBy: describedBy || undefined,
    invalid: error ? true : undefined,
  };
}

/**
 * Satu pertanyaan di dalam layar: label besar, keterangan, isi, dan galat. `data-field` dan `data-field-error` dipakai
 * `useFieldErrorFocus` untuk memindahkan fokus ke pertanyaan pertama yang belum dijawab.
 */
export function QuestionGroup({
  id,
  label,
  optional,
  hint,
  error,
  children,
  as: Heading = "h3",
}: {
  id: string;
  label: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  as?: "h3" | "p";
}) {
  return (
    <div data-field className="scroll-mt-32">
      <Heading id={`${id}-label`} className="judul text-2xl leading-tight tracking-[-0.03em] text-foreground">
        {label}
        {optional ? <OptionalTag /> : null}
      </Heading>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
          {hint}
        </p>
      ) : null}
      <FieldError id={id} error={error} className="mt-4" />
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** Pesan galat. Untuk pilihan letaknya di atas pilihannya, karena daftarnya bisa lebih tinggi dari layar ponsel. */
export function FieldError({ id, error, className }: { id: string; error?: string; className?: string }) {
  if (!error) return null;
  return (
    <p
      id={`${id}-error`}
      data-field-error
      role="alert"
      className={cn("flex items-start gap-2.5 rounded-2xl bg-danger-soft px-4 py-3 text-base font-semibold text-pretty text-danger", className)}
    >
      <AlertCircleIcon size={22} className="mt-px shrink-0" />
      {error}
    </p>
  );
}

// ---------- Kartu pilihan ----------

export interface ChoiceItem<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: IconComponent;
}

interface GroupProps {
  labelledBy: string;
  describedBy?: string;
  invalid?: boolean;
}

function Indicator({ checked, shape }: { checked: boolean; shape: "radio" | "checkbox" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center border-2 transition-colors",
        shape === "radio" ? "rounded-full" : "rounded-md",
        checked ? "border-transparent bg-primary-foreground text-primary" : "border-input bg-card"
      )}
    >
      {checked ? <CheckIcon size={18} strokeWidth={3} /> : null}
    </span>
  );
}

function OptionCard<T extends string>({
  type,
  name,
  item,
  checked,
  onToggle,
  tile,
  invalid,
}: {
  type: "radio" | "checkbox";
  name: string;
  item: ChoiceItem<T>;
  checked: boolean;
  onToggle: () => void;
  /** Ikon di atas tulisan, untuk pilihan pendek yang disusun berkotak */
  tile: boolean;
  /** Kotak centang di kelompok yang belum dijawab */
  invalid?: boolean;
}) {
  const id = useId();
  const Icon = item.icon;
  return (
    <label
      className={cn(
        "relative flex cursor-pointer rounded-3xl transition-colors",
        tile
          ? "min-h-32 flex-col items-center justify-center gap-2.5 px-3 pt-5 pb-4 text-center"
          : "min-h-18 items-center gap-4 p-4 text-left",
        "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-transparent",
        checked ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-primary-50"
      )}
    >
      <input
        type={type}
        name={name}
        value={item.value}
        checked={checked}
        onChange={onToggle}
        aria-labelledby={`${id}-label`}
        aria-describedby={item.description ? `${id}-description` : undefined}
        aria-invalid={invalid || undefined}
        className="sr-only"
      />
      {Icon ? (
        <span
          aria-hidden
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full transition-colors",
            checked ? "bg-primary-foreground/18" : "bg-primary-50 text-primary"
          )}
        >
          <Icon size={26} />
        </span>
      ) : null}
      <span className={cn("min-w-0", !tile && "flex-1")}>
        <span id={`${id}-label`} className="block text-base leading-snug font-semibold">
          {item.label}
        </span>
        {item.description ? (
          <span id={`${id}-description`} className={cn("mt-1 block text-sm leading-snug", checked ? "text-primary-foreground/90" : "text-muted-foreground")}>
            {item.description}
          </span>
        ) : null}
      </span>
      {tile ? (
        <span className="absolute right-2.5 top-2.5">
          <Indicator checked={checked} shape={type} />
        </span>
      ) : (
        <Indicator checked={checked} shape={type} />
      )}
    </label>
  );
}

/** `list`: satu kolom. `grid`: dua kolom mulai layar sedang. `tiles`: kotak kecil, dua kolom di ponsel. */
export type ChoiceLayout = "list" | "grid" | "tiles";

const LAYOUT: Record<ChoiceLayout, string> = {
  list: "grid gap-3",
  grid: "grid gap-3 sm:grid-cols-2",
  tiles: "grid grid-cols-2 gap-3 sm:grid-cols-3",
};

/** Satu pilihan berbentuk kartu besar. Isi `onClear` untuk pertanyaan yang boleh dilewati. */
export function RadioCards<T extends string>({
  name,
  items,
  value,
  onChange,
  onClear,
  layout = "list",
  labelledBy,
  describedBy,
  invalid,
}: GroupProps & {
  name: string;
  items: ChoiceItem<T>[];
  value: T | "";
  onChange: (value: T) => void;
  onClear?: () => void;
  layout?: ChoiceLayout;
}) {
  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        className={LAYOUT[layout]}
      >
        {items.map((item) => (
          <OptionCard
            key={item.value}
            type="radio"
            name={name}
            item={item}
            checked={value === item.value}
            onToggle={() => onChange(item.value)}
            tile={layout === "tiles"}
          />
        ))}
      </div>
      {onClear && value !== "" ? <ClearChoice onClear={onClear} /> : null}
    </div>
  );
}

/** Beberapa pilihan berbentuk kartu besar. */
export function CheckCards<T extends string>({
  name,
  items,
  value,
  onChange,
  layout = "list",
  labelledBy,
  describedBy,
  invalid,
}: GroupProps & {
  name: string;
  items: ChoiceItem<T>[];
  value: readonly T[];
  onChange: (value: T[]) => void;
  layout?: ChoiceLayout;
}) {
  return (
    // `aria-invalid` tidak berlaku untuk role group, jadi dipasang di tiap kotak centang.
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className={LAYOUT[layout]}>
      {items.map((item) => {
        const checked = value.includes(item.value);
        return (
          <OptionCard
            key={item.value}
            type="checkbox"
            name={name}
            item={item}
            checked={checked}
            onToggle={() =>
              onChange(checked ? value.filter((entry) => entry !== item.value) : [...value, item.value])
            }
            tile={layout === "tiles"}
            invalid={invalid}
          />
        );
      })}
    </div>
  );
}

/** Satu pilihan berbentuk pil, untuk jawaban pendek seperti waktu atau kelompok usia. */
export function RadioChips<T extends string>({
  name,
  items,
  value,
  onChange,
  onClear,
  labelledBy,
  describedBy,
  invalid,
}: GroupProps & {
  name: string;
  items: { value: T; label: string }[];
  value: T | "";
  onChange: (value: T) => void;
  onClear?: () => void;
}) {
  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        className="flex flex-wrap gap-2.5"
      >
        {items.map((item) => {
          const checked = value === item.value;
          return (
            <label
              key={item.value}
              className={cn(
                "inline-flex min-h-13 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-base font-semibold transition-colors",
                "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-transparent",
                checked ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-primary-50"
              )}
            >
              <input
                type="radio"
                name={name}
                value={item.value}
                checked={checked}
                onChange={() => onChange(item.value)}
                className="sr-only"
              />
              {checked ? <CheckIcon size={18} strokeWidth={3} /> : null}
              {item.label}
            </label>
          );
        })}
      </div>
      {onClear && value !== "" ? <ClearChoice onClear={onClear} /> : null}
    </div>
  );
}

function ClearChoice({ onClear }: { onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="mt-3 min-h-11 rounded-full px-1 text-base font-semibold text-foreground underline decoration-foreground/40 decoration-2 underline-offset-4 hover:decoration-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      Hapus pilihan
    </button>
  );
}

// ---------- Isian teks ----------

interface KidTextProps {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  hint?: ReactNode;
  optional?: boolean;
  error?: string;
  placeholder?: string;
  /** Tablet bersama: matikan koreksi ejaan supaya kata yang diketik tidak dipelajari papan ketik */
  shared?: boolean;
  /** Label kecil untuk isian pelengkap di bawah pertanyaan lain */
  compact?: boolean;
}

/** Galat panjang dengan kata yang dimengerti anak: huruf, bukan karakter. */
function lengthError(value: string, maxLength: number): string | undefined {
  return textLength(value) > maxLength
    ? `Tulisanmu terlalu panjang. Paling banyak ${formatNumber(maxLength)} huruf.`
    : undefined;
}

function TextLabel({ id, label, optional, compact }: { id: string; label: ReactNode; optional?: boolean; compact?: boolean }) {
  return (
    <label
      htmlFor={id}
      id={`${id}-label`}
      className={cn("block text-foreground", compact ? "text-base leading-snug font-semibold" : "judul text-2xl leading-tight tracking-[-0.03em]")}
    >
      {label}
      {optional ? <OptionalTag kind="isian" /> : null}
    </label>
  );
}

export function KidTextArea({
  rows = 6,
  ...props
}: KidTextProps & { rows?: number }) {
  const { id, label, value, onChange, maxLength, hint, optional, error, placeholder, shared, compact } = props;
  const shown = error ?? lengthError(value, maxLength);
  const describedBy = [shown ? `${id}-error` : null, hint ? `${id}-hint` : null, `${id}-count`].filter(Boolean).join(" ");
  return (
    <div data-field className={cn(styles.kidField, "scroll-mt-32")}>
      <TextLabel id={id} label={label} optional={optional} compact={compact} />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
          {hint}
        </p>
      ) : null}
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-describedby={describedBy}
        aria-invalid={shown ? true : undefined}
        autoComplete="off"
        spellCheck={shared ? false : undefined}
        autoCorrect={shared ? "off" : undefined}
        className="mt-3"
      />
      <FieldError id={id} error={shown} className="mt-3" />
      <div className="mt-1.5 flex justify-end">
        <CharacterCount id={`${id}-count`} length={textLength(value)} limit={maxLength} />
      </div>
    </div>
  );
}

export function KidInput({
  inputMode,
  ...props
}: KidTextProps & { inputMode?: "text" | "tel" | "numeric" }) {
  const { id, label, value, onChange, maxLength, hint, optional, error, placeholder, shared, compact } = props;
  const shown = error ?? lengthError(value, maxLength);
  const describedBy = [shown ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ");
  return (
    <div data-field className={cn(styles.kidField, "scroll-mt-32")}>
      <TextLabel id={id} label={label} optional={optional} compact={compact} />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
          {hint}
        </p>
      ) : null}
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        placeholder={placeholder}
        inputMode={inputMode}
        aria-describedby={describedBy || undefined}
        aria-invalid={shown ? true : undefined}
        autoComplete="off"
        spellCheck={shared ? false : undefined}
        autoCorrect={shared ? "off" : undefined}
        className="mt-3"
      />
      <FieldError id={id} error={shown} className="mt-3" />
    </div>
  );
}
