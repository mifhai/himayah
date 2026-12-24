"use client";

import * as React from "react";
import { CalendarIcon, CheckIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Calendar, parseIsoDate, toIsoDate } from "@/components/ui/calendar";
import { REVEAL_UNREAD_EVENT, useMarkFormDirty } from "@/components/ui/form-dirty";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatDateInput, formatDateTyping, readTypedDate, type TypedDate } from "@/lib/date-input";
import {
  DIGIT_LENGTHS,
  formatCurrencyInput,
  isAlphanumericKind,
  normalizeDigits,
  normalizePhone,
  parseCurrency,
  type DigitKind,
} from "@/lib/form-validation";
import { appToday } from "@/lib/today";
import { cn } from "@/lib/utils";

type BaseInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type"
>;

/* ------------------------------------------------------------------ */
/* Input dengan awalan / akhiran (adornment)                            */
/* ------------------------------------------------------------------ */

export function AdornedInput({
  prefix,
  suffix,
  className,
  inputClassName,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  inputClassName?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      {prefix ? (
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-muted-foreground">
          {prefix}
        </span>
      ) : null}
      <Input
        {...props}
        className={cn(prefix && "pl-11", suffix && "pr-10", inputClassName)}
      />
      {suffix ? (
        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-sm text-muted-foreground">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Nomor HP (+62)                                                       */
/* ------------------------------------------------------------------ */

export function PhoneInput({
  value,
  onChange,
  className,
  ...props
}: BaseInputProps & {
  /** Digit ternormalisasi tanpa 0/62, mis. "81234567890" */
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <AdornedInput
      {...props}
      type="tel"
      inputMode="tel"
      autoComplete={props.autoComplete ?? "tel"}
      prefix="+62"
      className={className}
      value={value}
      placeholder={props.placeholder ?? "812-3456-7890"}
      onChange={(event) => onChange(normalizePhone(event.target.value))}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Nomor identitas berpanjang tetap (NIK, NISN, NPSN, NSPP)            */
/* ------------------------------------------------------------------ */

export function DigitInput({
  kind,
  value,
  onChange,
  ...props
}: BaseInputProps & {
  kind: DigitKind;
  value: string;
  onChange: (value: string) => void;
}) {
  const length = DIGIT_LENGTHS[kind];
  // NPSN boleh berhuruf, mis. P9960123, dan hurufnya disimpan besar.
  const alphanumeric = isAlphanumericKind(kind);
  return (
    <AdornedInput
      {...props}
      type="text"
      inputMode={alphanumeric ? "text" : "numeric"}
      autoCapitalize={alphanumeric ? "characters" : undefined}
      autoComplete="off"
      value={value}
      maxLength={length}
      placeholder={props.placeholder ?? `${length} ${alphanumeric ? "karakter" : "digit"}`}
      suffix={
        <span className="tabular-nums text-xs">
          {normalizeDigits(kind, value).length}/{length}
        </span>
      }
      onChange={(event) => onChange(normalizeDigits(kind, event.target.value).slice(0, length))}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Mata uang (Rp)                                                       */
/* ------------------------------------------------------------------ */

export function CurrencyInput({
  value,
  onChange,
  ...props
}: BaseInputProps & {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <AdornedInput
      {...props}
      type="text"
      inputMode="numeric"
      prefix="Rp"
      value={formatCurrencyInput(value)}
      placeholder={props.placeholder ?? "0"}
      onChange={(event) => onChange(parseCurrency(event.target.value))}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Angka bulat                                                          */
/* ------------------------------------------------------------------ */

export function NumberInput({
  value,
  onChange,
  min,
  max,
  suffix,
  ...props
}: BaseInputProps & {
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  suffix?: React.ReactNode;
}) {
  return (
    <AdornedInput
      {...props}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      suffix={suffix}
      value={value == null ? "" : String(value)}
      onChange={(event) => {
        const raw = event.target.value;
        if (raw === "") return onChange(null);
        const n = Number(raw);
        onChange(Number.isFinite(n) ? n : null);
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Tanggal (ketik hari/bulan/tahun, kalender sebagai pelengkap)         */
/* ------------------------------------------------------------------ */

interface DateLimits {
  minYear?: number;
  maxYear?: number;
  minDate?: Date | null;
  maxDate?: Date | null;
  /**
   * Ketikan hanya dibatasi bentuk tanggal dan `minDate`/`maxDate`, bukan rentang tahun buatan layar (UN7-01): untuk isian
   * tersambung yang tanggalnya tidak dibatasi kontrak. Rentang tahun tetap dipakai daftar tahun kalender.
   */
  lenient?: boolean;
}

/** Batas yang sama dengan kalender: tahun di daftar pilihannya, dipersempit `minDate` dan `maxDate`. */
function dateBounds({ minYear, maxYear, minDate, maxDate, lenient }: DateLimits) {
  if (lenient) return { min: minDate ? toIsoDate(minDate) : null, max: maxDate ? toIsoDate(maxDate) : null };
  const thisYear = appToday().getFullYear();
  const firstDay = `${minYear ?? thisYear - 100}-01-01`;
  const lastDay = `${maxYear ?? thisYear + 10}-12-31`;
  const min = minDate ? toIsoDate(minDate) : firstDay;
  const max = maxDate ? toIsoDate(maxDate) : lastDay;
  return { min: min > firstDay ? min : firstDay, max: max < lastDay ? max : lastDay };
}

/**
 * Teks isian tanggal dan nilainya. Teks yang belum terbaca sebagai tanggal belum menjadi nilai:
 * nilainya dikosongkan dan isiannya ditandai `data-unread-input`, supaya form tidak menyimpan
 * tanggal yang berbeda dari yang tampil. Galatnya baru ditampilkan sesudah isian ditinggalkan atau
 * dikirim, bukan di tengah mengetik.
 */
export function useDateTyping({
  value,
  onChange,
  ...limits
}: DateLimits & { value: string; onChange: (value: string) => void }) {
  // Kalender tidak memicu event `change`, jadi form diberi tahu langsung.
  const markDirty = useMarkFormDirty();
  const { min, max } = dateBounds(limits);
  const [text, setText] = React.useState(() => formatDateInput(value));
  const [revealed, setRevealed] = React.useState(false);
  // Nilai yang tersimpan saat isian dibuka selalu boleh dikirim kembali (UN7-01): batas layar hanya untuk tanggal baru.
  const [stored] = React.useState(value);
  const read = (raw: string): TypedDate => {
    const result = readTypedDate(raw, { min, max });
    if (result.kind !== "invalid" || !stored) return result;
    const loose = readTypedDate(raw);
    return loose.kind === "date" && loose.iso === stored ? loose : result;
  };
  const typed = read(text);

  // Nilai yang berganti dari luar (form dikosongkan, isian otomatis) mengganti teksnya. Pergantian
  // karena ketikan di sini sendiri tidak, supaya teks yang sedang diketik tidak ditulis ulang.
  const [seenValue, setSeenValue] = React.useState(value);
  if (value !== seenValue) {
    setSeenValue(value);
    if ((typed.kind === "date" ? typed.iso : "") !== value) {
      setText(formatDateInput(value));
      setRevealed(false);
    }
  }

  return {
    text,
    /** Teksnya terisi tetapi belum terbaca sebagai tanggal */
    unread: typed.kind === "invalid",
    problem: revealed && typed.kind === "invalid" ? typed.message : null,
    type(raw: string) {
      // Isian sudah berisi tanggal lengkap dan ketikan hanya menambah di ujungnya (kursor di akhir, tanpa memilih
      // teks): ketikan itu memulai tanggal baru. Sebelumnya tahun dipotong empat angka sehingga ketikan dibuang
      // diam-diam dan nilai lama tersimpan (uji nyata 1, tanggal masuk tambah santri).
      // Hanya bila tambahannya memuat angka (BO35-01): huruf, spasi, atau "/" di ujung tanggal berisi diabaikan seperti
      // dulu, bukan mengosongkan nilainya.
      const appended = typed.kind === "date" && raw.length > text.length && raw.startsWith(text) && /\d/.test(raw.slice(text.length));
      const next = appended ? formatDateTyping(raw.slice(text.length), "") : formatDateTyping(raw, text);
      const result = read(next);
      setText(next);
      if (result.kind !== "invalid") setRevealed(false);
      const iso = result.kind === "date" ? result.iso : "";
      if (iso !== value) onChange(iso);
    },
    /** Isian ditinggalkan: teks yang terbaca dirapikan, yang belum terbaca dijelaskan. */
    leave() {
      if (typed.kind === "date") setText(formatDateInput(typed.iso));
      else if (typed.kind === "invalid") setRevealed(true);
    },
    reveal() {
      if (typed.kind === "invalid") setRevealed(true);
    },
    /** Tanggal dari kalender, atau kosong. */
    pick(iso: string) {
      setText(formatDateInput(iso));
      setRevealed(false);
      markDirty();
      onChange(iso);
    },
  };
}

type DateTyping = ReturnType<typeof useDateTyping>;

interface DateControlProps extends DateLimits {
  id?: string;
  /** ISO "YYYY-MM-DD" atau kosong */
  value: string;
  placeholder?: string;
  disabled?: boolean;
  /** Nama tombol kalender untuk pembaca layar, mis. "Buka kalender Tanggal lahir" */
  calendarLabel?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

/** Kotak teks dan tombol kalendernya, tanpa pesan galat. */
export function DateControl({
  id,
  value,
  typing,
  placeholder = "hh/bb/tttt",
  disabled,
  minYear,
  maxYear,
  minDate,
  maxDate,
  calendarLabel = "Buka kalender",
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  "aria-required": ariaRequired,
}: DateControlProps & { typing: DateTyping }) {
  const [open, setOpen] = React.useState(false);
  const invalid = Boolean(ariaInvalid || typing.problem);
  // Daftar tahun kalender menyertakan tahun nilai yang tersimpan (BO50-06), mis. SLF berlaku sampai 2039 di luar rentang
  // bawaan; tanpa itu kalender tidak bisa menampilkan nilai isiannya sendiri.
  const calendarYears = React.useMemo(() => {
    const valueYear = parseIsoDate(value)?.getFullYear();
    if (valueYear === undefined) return { min: minYear, max: maxYear };
    const thisYear = appToday().getFullYear();
    return { min: Math.min(minYear ?? thisYear - 100, valueYear), max: Math.max(maxYear ?? thisYear + 10, valueYear) };
  }, [value, minYear, maxYear]);
  // FormDialog meminta galat teks yang belum terbaca ditampilkan saat Simpan (UN7-02).
  const inputRef = React.useRef<HTMLInputElement>(null);
  const { reveal } = typing;
  React.useEffect(() => {
    const node = inputRef.current;
    if (!node) return;
    node.addEventListener(REVEAL_UNREAD_EVENT, reveal);
    return () => node.removeEventListener(REVEAL_UNREAD_EVENT, reveal);
  }, [reveal]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className={cn("relative", className)}>
          <Input
            ref={inputRef}
            id={id}
            type="text"
            // Papan angka di ponsel; garis miringnya ditambahkan sendiri selagi mengetik.
            inputMode="numeric"
            autoComplete="off"
            value={typing.text}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-describedby={ariaDescribedBy}
            aria-required={ariaRequired}
            data-unread-input={typing.unread ? "" : undefined}
            className={cn("pr-10 tabular-nums", invalid && "border-destructive")}
            onChange={(event) => typing.type(event.target.value)}
            onBlur={typing.leave}
            onKeyDown={(event) => {
              // Enter mengirim form; teks yang belum terbaca dijelaskan dulu.
              if (event.key === "Enter") typing.reveal();
            }}
          />
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              aria-label={calendarLabel}
              className={cn(
                "absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                "disabled:pointer-events-none disabled:opacity-50"
              )}
            >
              <CalendarIcon size={16} />
            </button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent className="w-auto p-3">
        <Calendar
          value={parseIsoDate(value)}
          minYear={calendarYears.min}
          maxYear={calendarYears.max}
          minDate={minDate}
          maxDate={maxDate}
          onSelect={(date) => {
            typing.pick(toIsoDate(date));
            setOpen(false);
          }}
        />
        <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              typing.pick("");
              setOpen(false);
            }}
          >
            Kosongkan
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-primary"
            onClick={() => {
              typing.pick(toIsoDate(appToday()));
              setOpen(false);
            }}
          >
            Hari ini
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Isian tanggal: diketik sebagai hari/bulan/tahun (garis miringnya muncul sendiri, jadi cukup
 * delapan angka), atau dipilih dari kalender lewat tombol di ujungnya. Dipakai langsung hanya di
 * luar `Field`; form memakai `DateField`, yang menaruh pesan salah ketiknya di tempat galat.
 */
export function DatePicker({
  onChange,
  ...props
}: DateControlProps & { onChange: (value: string) => void }) {
  const typing = useDateTyping({ ...props, onChange });
  return (
    <div>
      <DateControl {...props} typing={typing} />
      {typing.problem ? (
        <p className="mt-1.5 text-xs text-destructive" role="alert">
          {typing.problem}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Radio & checkbox group                                               */
/* ------------------------------------------------------------------ */

export interface ChoiceOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

/** Pilihan berbentuk pil. Yang terpilih penuh berwarna, jadi terbaca tanpa mencari tanda kecilnya. */
function chipClass(checked: boolean): string {
  return cn(
    "min-h-10 items-center rounded-full border px-4 py-1.5 font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card",
    checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:border-foreground/60"
  );
}

export function RadioGroup<T extends string>({
  name,
  value,
  onChange,
  options,
  disabled,
  layout = "inline",
  className,
  ...aria
}: {
  name: string;
  value: T | "";
  onChange: (value: T) => void;
  options: ChoiceOption<T>[];
  disabled?: boolean;
  /** `chips`: pilihan berbentuk pil, untuk jawaban pendek */
  layout?: "inline" | "stack" | "chips";
  className?: string;
  /** Nama kelompok dari label `Field`, plus wajib dan galatnya (X-21) */
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}) {
  const textId = React.useId();
  return (
    <div
      {...aria}
      role="radiogroup"
      className={cn(
        layout === "inline" && "flex flex-wrap gap-x-6 gap-y-2.5",
        layout === "stack" && "flex flex-col gap-2.5",
        layout === "chips" && "flex flex-wrap gap-2",
        className
      )}
    >
      {options.map((option, index) => {
        const checked = value === option.value;
        return (
          <label
            key={option.value}
            className={cn(
              "inline-flex cursor-pointer items-start gap-2.5 text-sm",
              layout === "chips" && chipClass(checked),
              disabled && "cursor-not-allowed opacity-60"
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              // Nama aksesibel eksplisit = teks yang terlihat (uji nyata 4 UN4-04): tanpa itu sebagian pembaca layar dan
              // alat otomasi menamai radio dengan nilainya ("6", "catalog").
              aria-labelledby={`${textId}-${index}`}
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                layout === "chips" && "hidden",
                checked ? "border-primary" : "border-input"
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full bg-primary transition-transform",
                  checked ? "scale-100" : "scale-0"
                )}
              />
            </span>
            <span className="leading-snug" id={`${textId}-${index}`}>
              {option.label}
              {option.description ? (
                <span className="block text-xs text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function CheckboxGroup<T extends string>({
  value,
  onChange,
  options,
  disabled,
  layout = "stack",
  className,
  "aria-required": required,
  "aria-describedby": describedBy,
  ...aria
}: {
  value: T[];
  onChange: (value: T[]) => void;
  options: ChoiceOption<T>[];
  disabled?: boolean;
  /** `chips`: pilihan berbentuk pil, supaya daftar pendek terlihat sekaligus */
  layout?: "stack" | "chips";
  className?: string;
  /** Nama kelompok dari label `Field`, plus wajib dan galatnya (X-21) */
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}) {
  const textId = React.useId();
  // `aria-required` tidak berlaku untuk role group, jadi wajibnya dibacakan lewat keterangan.
  const requiredId = `${textId}-wajib`;
  return (
    <div
      {...aria}
      aria-describedby={[required ? requiredId : null, describedBy].filter(Boolean).join(" ") || undefined}
      role={aria["aria-labelledby"] ? "group" : undefined}
      className={cn(layout === "chips" ? "flex flex-wrap gap-2" : "flex flex-col gap-2.5", className)}
    >
      {required ? (
        <span id={requiredId} className="sr-only">
          Wajib dipilih
        </span>
      ) : null}
      {options.map((option, index) => {
        const checked = value.includes(option.value);
        return (
          <label
            key={option.value}
            className={cn(
              "inline-flex cursor-pointer items-start gap-2.5 text-sm",
              layout === "chips" && chipClass(checked),
              disabled && "cursor-not-allowed opacity-60"
            )}
          >
            <input
              type="checkbox"
              // Nama aksesibel eksplisit = teks yang terlihat (UN4-04): tanpa itu kotak centang terbaca "on".
              aria-labelledby={`${textId}-${index}`}
              checked={checked}
              disabled={disabled}
              onChange={() =>
                onChange(
                  checked ? value.filter((v) => v !== option.value) : [...value, option.value]
                )
              }
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                layout === "chips" && (checked ? "size-4 border-0 peer-focus-visible:ring-0" : "hidden"),
                layout === "chips" ? "bg-transparent" : checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card"
              )}
            >
              {checked ? <CheckIcon size={14} strokeWidth={3.5} /> : null}
            </span>
            <span className="leading-snug" id={`${textId}-${index}`}>
              {option.label}
            </span>
          </label>
        );
      })}
    </div>
  );
}
