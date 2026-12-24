"use client";

import { useState } from "react";
import { CharacterCount } from "@/components/form/character-count";
import { Field, fieldAria } from "@/components/form/field";
import {
  CheckboxGroup,
  CurrencyInput,
  DateControl,
  DigitInput,
  NumberInput,
  PhoneInput,
  RadioGroup,
  useDateTyping,
  type ChoiceOption,
} from "@/components/form/inputs";
import { MapPicker, type MapCoordinate } from "@/components/form/map-picker";
import { RichTextEditor } from "@/components/form/rich-text-editor";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { Combobox, type ComboboxProps } from "@/components/ui/combobox";
import { useMarkFormDirty } from "@/components/ui/form-dirty";
import { Input } from "@/components/ui/input";
import { TextLink } from "@/components/ui/text-link";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DigitKind } from "@/lib/form-validation";
import { textLength, validateTextLength } from "@/lib/text-limits";

/**
 * Field berlabel siap pakai: Label + kontrol + hint/error dengan aria terhubung.
 * Semua menerima `id`, `label`, `required`, `error`, `hint`, `className`.
 */

interface CommonFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

/** Aria kelompok pilihan: dinamai label `Field`, bukan `htmlFor`, karena kelompok bukan satu kontrol. */
function groupAria(id: string, error: string | undefined, hint: unknown, required: boolean | undefined) {
  const { "aria-invalid": invalid, "aria-describedby": describedBy, "aria-required": ariaRequired } = fieldAria(
    id,
    error,
    hint,
    undefined,
    required
  );
  return {
    "aria-labelledby": `${id}-label`,
    "aria-invalid": invalid,
    "aria-describedby": describedBy,
    "aria-required": ariaRequired,
  } as const;
}

/** Isian satu baris baru menampilkan penghitung saat panjangnya sudah 80 persen dari batas. */
const COUNTER_THRESHOLD = 0.8;

/**
 * Batas panjang isian teks (`@/lib/text-limits`). Nilai yang terlalu panjang langsung bergalat
 * dengan pesan per isian, kecuali form sudah mengirim galat lain. Penghitung selalu tampil di
 * isian panjang, dan di isian satu baris hanya saat mendekati batas.
 */
function textLimitState({
  id,
  label,
  value,
  maxLength,
  error,
  alwaysCount,
}: {
  id: string;
  label: string;
  value: string;
  maxLength: number | undefined;
  error: string | undefined;
  alwaysCount: boolean;
}) {
  if (!maxLength) return { error, counter: null, counterId: undefined };
  const length = textLength(value);
  const counterId = `${id}-count`;
  const showCounter = alwaysCount || length >= maxLength * COUNTER_THRESHOLD;
  return {
    error: error || (validateTextLength(value, maxLength, label) ?? undefined),
    counter: showCounter ? <CharacterCount id={counterId} length={length} limit={maxLength} /> : null,
    counterId: showCounter ? counterId : undefined,
  };
}

export function TextField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  type = "text",
  placeholder,
  className,
  disabled,
  list,
  autoComplete,
  maxLength,
  inputMode,
}: CommonFieldProps & {
  value: string;
  onChange: (value: string) => void;
  /** `password` untuk kata sandi, mis. saat membuat akun di halaman aktivasi */
  type?: "text" | "email" | "url" | "search" | "password";
  /** `numeric` untuk angka yang panjangnya tidak tetap, mis. RT dan kode pos: papan angka di ponsel */
  inputMode?: "numeric" | "tel";
  placeholder?: string;
  list?: string;
  autoComplete?: string;
  /** Batas karakter dari `TEXT_LIMITS`; penghitung tampil saat mendekati batas */
  maxLength?: number;
}) {
  const limit = textLimitState({ id, label, value, maxLength, error, alwaysCount: false });
  return (
    <Field
      id={id}
      label={label}
      required={required}
      error={limit.error}
      hint={hint}
      counter={limit.counter}
      className={className}
    >
      <Input
        {...fieldAria(id, limit.error, hint, limit.counterId, required)}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        list={list}
        disabled={disabled}
        autoComplete={autoComplete}
        maxLength={maxLength}
        inputMode={inputMode ?? (type === "email" ? "email" : type === "url" ? "url" : undefined)}
      />
    </Field>
  );
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  min,
  max,
  suffix,
  placeholder,
  className,
  disabled,
}: CommonFieldProps & {
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  suffix?: React.ReactNode;
  placeholder?: string;
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <NumberInput
        {...fieldAria(id, error, hint, undefined, required)}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        suffix={suffix}
        placeholder={placeholder}
        disabled={disabled}
      />
    </Field>
  );
}

export function YearField(
  props: Omit<Parameters<typeof NumberField>[0], "min" | "max" | "placeholder">
) {
  return <NumberField {...props} min={1900} max={2100} placeholder="mis. 2015" />;
}

export function CurrencyField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  className,
  disabled,
}: CommonFieldProps & {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <CurrencyInput {...fieldAria(id, error, hint, undefined, required)} value={value} onChange={onChange} disabled={disabled} />
    </Field>
  );
}

/**
 * Kata sandi dengan tombol tampilkan. Syaratnya ditulis sebagai keterangan sejak awal lewat `hint`,
 * supaya tidak baru diketahui dari galat (F-20).
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  className,
  disabled,
  autoComplete = "current-password",
}: CommonFieldProps & {
  value: string;
  onChange: (value: string) => void;
  /** `new-password` saat membuat atau mengganti kata sandi */
  autoComplete?: "current-password" | "new-password";
}) {
  const [shown, setShown] = useState(false);
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <div className="relative">
        <Input
          {...fieldAria(id, error, hint, undefined, required)}
          type={shown ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          disabled={disabled}
          className="pr-11"
        />
        <button
          type="button"
          onClick={() => setShown((current) => !current)}
          disabled={disabled}
          aria-label={shown ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          aria-pressed={shown}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {shown ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
        </button>
      </div>
    </Field>
  );
}

export function PhoneField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  className,
  disabled,
  autoComplete,
}: CommonFieldProps & {
  value: string;
  onChange: (value: string) => void;
  /**
   * "off" untuk nomor orang lain (ayah, ibu, wali, ustadz), supaya browser tidak menawarkan nomor
   * operator sendiri (FS-12). Bawaannya "tel".
   */
  autoComplete?: "off" | "tel";
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <PhoneInput
        {...fieldAria(id, error, hint, undefined, required)}
        value={value}
        onChange={onChange}
        disabled={disabled}
        autoComplete={autoComplete}
      />
    </Field>
  );
}

export function DigitField({
  id,
  label,
  kind,
  value,
  onChange,
  required,
  error,
  hint,
  className,
  disabled,
}: CommonFieldProps & {
  kind: DigitKind;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <DigitInput {...fieldAria(id, error, hint, undefined, required)} kind={kind} value={value} onChange={onChange} disabled={disabled} />
    </Field>
  );
}

export function DateField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  className,
  disabled,
  placeholder,
  minYear,
  maxYear,
  maxDate,
  minDate,
  lenient,
}: CommonFieldProps & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minYear?: number;
  maxYear?: number;
  minDate?: Date | null;
  maxDate?: Date | null;
  /** Ketikan hanya dibatasi bentuk tanggal dan `minDate`/`maxDate` (isian tersambung, UN7-01) */
  lenient?: boolean;
}) {
  const typing = useDateTyping({ value, onChange, minYear, maxYear, minDate, maxDate, lenient });
  // Salah ketik lebih tepat daripada galat form, yang hanya tahu isiannya kosong.
  const shownError = typing.problem ?? error;
  const aria = fieldAria(id, shownError, hint, undefined, required);
  return (
    <Field
      id={id}
      label={label}
      required={required}
      error={shownError}
      hint={hint}
      className={className}
    >
      <DateControl
        id={id}
        typing={typing}
        aria-invalid={aria["aria-invalid"]}
        aria-describedby={aria["aria-describedby"]}
        aria-required={aria["aria-required"]}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        minYear={minYear}
        maxYear={maxYear}
        minDate={minDate}
        maxDate={maxDate}
        calendarLabel={`Buka kalender ${label}`}
      />
    </Field>
  );
}

export function SelectField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  required,
  error,
  hint,
  placeholder = "Pilih…",
  className,
  disabled,
}: CommonFieldProps & {
  value: T | "";
  onChange: (value: T) => void;
  options: ChoiceOption<T>[];
  placeholder?: string;
}) {
  // Pilihan bernilai kosong (mis. "Belum diisi") yang sedang terpilih ditulis dengan labelnya, bukan "Pilih…" (UN5-02).
  const emptyLabel = options.find((option) => option.value === "")?.label;
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <Select value={value} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
        <SelectTrigger {...fieldAria(id, error, hint, undefined, required)}>
          <SelectValue placeholder={value === "" && emptyLabel !== undefined ? emptyLabel : placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/** Pilihan dengan pencarian untuk daftar panjang. Tambahkan `multiple` untuk memilih lebih dari satu. */
export function ComboboxField<T extends string>(
  props: CommonFieldProps & ComboboxProps<T>
) {
  const { id, label, required, error, hint, className } = props;

  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <Combobox
        {...props}
        label={undefined}
        className={undefined}
        invalid={Boolean(error)}
        required={required}
        describedBy={fieldAria(id, error, hint)["aria-describedby"]}
      />
    </Field>
  );
}

export function RadioField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  required,
  error,
  hint,
  className,
  disabled,
  layout,
  onClear,
}: CommonFieldProps & {
  value: T | "";
  onChange: (value: T) => void;
  options: ChoiceOption<T>[];
  layout?: "inline" | "stack" | "chips";
  /**
   * Untuk isian yang tidak wajib: pilihan bisa dikembalikan ke belum diisi lewat "Kosongkan
   * pilihan", karena radio yang sudah dipilih tidak bisa dilepas (FS-5).
   */
  onClear?: () => void;
}) {
  // Tombol Kosongkan tidak memicu event change, jadi form diberi tahu sendiri bahwa isinya berubah.
  const markDirty = useMarkFormDirty();
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <RadioGroup
        name={id}
        value={value}
        onChange={onChange}
        options={options}
        disabled={disabled}
        layout={layout}
        // Kelompok pilihan dinamai labelnya, dan wajib serta galatnya ikut terbaca (X-21).
        {...groupAria(id, error, hint, required)}
      />
      {onClear && value !== "" && !disabled ? (
        <div className="mt-1">
          <TextLink
            onClick={() => {
              markDirty();
              onClear();
            }}
          >
            Kosongkan pilihan
          </TextLink>
        </div>
      ) : null}
    </Field>
  );
}

export const YES_NO_OPTIONS: ChoiceOption<"ya" | "tidak">[] = [
  { value: "ya", label: "Ya" },
  { value: "tidak", label: "Tidak" },
];

export function YesNoField(
  props: Omit<Parameters<typeof RadioField<"ya" | "tidak">>[0], "options" | "layout">
) {
  return <RadioField {...props} options={YES_NO_OPTIONS} layout="inline" />;
}

export function CheckboxGroupField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  required,
  error,
  hint,
  className,
  disabled,
  layout,
}: CommonFieldProps & {
  value: T[];
  onChange: (value: T[]) => void;
  options: ChoiceOption<T>[];
  layout?: "stack" | "chips";
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <CheckboxGroup
        value={value}
        onChange={onChange}
        options={options}
        disabled={disabled}
        layout={layout}
        {...groupAria(id, error, hint, required)}
      />
    </Field>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  placeholder,
  className,
  disabled,
  rows = 3,
  maxLength,
}: CommonFieldProps & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  /** Batas karakter dari `TEXT_LIMITS`; penghitungnya selalu tampil */
  maxLength?: number;
}) {
  const limit = textLimitState({ id, label, value, maxLength, error, alwaysCount: true });
  return (
    <Field
      id={id}
      label={label}
      required={required}
      error={limit.error}
      hint={hint}
      counter={limit.counter}
      className={className}
    >
      <Textarea
        {...fieldAria(id, limit.error, hint, limit.counterId, required)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        maxLength={maxLength}
      />
    </Field>
  );
}

/** Teks panjang berformat, nilainya berupa HTML. */
export function RichTextField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  placeholder,
  className,
  disabled,
}: CommonFieldProps & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const markDirty = useMarkFormDirty();
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <RichTextEditor
        id={id}
        label={label}
        value={value}
        onChange={(next) => {
          // Editor menormalkan HTML saat dimuat; itu bukan perubahan oleh pengguna.
          if (next !== value) markDirty();
          onChange(next);
        }}
        placeholder={placeholder}
        disabled={disabled}
        invalid={Boolean(error)}
      />
    </Field>
  );
}

/** Titik lokasi yang dipilih di peta. */
export function MapPickerField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  hint,
  className,
  disabled,
}: CommonFieldProps & {
  value: MapCoordinate | null;
  onChange: (value: MapCoordinate | null) => void;
}) {
  const markDirty = useMarkFormDirty();
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <MapPicker
        id={id}
        label={label}
        value={value}
        onChange={(next) => {
          markDirty();
          onChange(next);
        }}
        disabled={disabled}
        invalid={Boolean(error)}
      />
    </Field>
  );
}
