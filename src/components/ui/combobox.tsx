"use client";

import { useId, useState } from "react";
import { Command } from "cmdk";
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  SearchIcon,
} from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useMarkFormDirty } from "@/components/ui/form-dirty";
import { selectTriggerClass } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  /** Teks tambahan untuk pencarian, mis. ejaan lain */
  keywords?: string;
}

/**
 * Dengan `multiple`, nilainya berupa array dan panel tetap terbuka saat memilih. Pilihan tunggal
 * yang diberi `onClear` bisa dikosongkan lewat tombol silang; `className` lalu berlaku pada
 * pembungkusnya.
 */
type ComboboxSelection<T extends string> =
  | { multiple?: false; value: T | ""; onChange: (value: T) => void; onClear?: () => void }
  | { multiple: true; value: readonly T[]; onChange: (value: T[]) => void };

export type ComboboxProps<T extends string> = ComboboxSelection<T> & {
  id?: string;
  options: readonly ComboboxOption<T>[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Nama kontrol untuk pembaca layar, kalau tidak berada di dalam `Field` */
  label?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Dari `ComboboxField`: wajib dan pesan galat/hint ikut terbaca pembaca layar (X-21) */
  required?: boolean;
  describedBy?: string;
  className?: string;
};

/** Pencarian memakai nama pilihan yang dikirim lewat `keywords`, bukan `value`. */
function filterByLabel(_value: string, search: string, keywords?: string[]) {
  const label = keywords?.[0]?.toLowerCase() ?? "";
  return label.includes(search.trim().toLowerCase()) ? 1 : 0;
}

/** Pilihan dengan kolom pencarian, untuk daftar yang terlalu panjang bagi `Select`. */
export function Combobox<T extends string>(props: ComboboxProps<T>) {
  const {
    id,
    options,
    placeholder = "Pilih…",
    searchPlaceholder = "Cari…",
    emptyText = "Tidak ada hasil.",
    label,
    disabled,
    invalid,
    required,
    describedBy,
    className,
  } = props;
  const [open, setOpen] = useState(false);
  const panelId = useId();
  // Pilihan di panel tidak memicu event `change`, jadi form diberi tahu langsung.
  const markDirty = useMarkFormDirty();

  const selectedValues: readonly T[] = props.multiple
    ? props.value
    : props.value
      ? [props.value]
      : [];
  const selectedOptions = options.filter((option) =>
    selectedValues.includes(option.value)
  );
  const clear = props.multiple ? undefined : props.onClear;
  const onClear = clear
    ? () => {
        markDirty();
        clear();
      }
    : undefined;
  const canClear = Boolean(onClear) && selectedValues.length > 0 && !disabled;

  const select = (value: T) => {
    markDirty();
    if (!props.multiple) {
      props.onChange(value);
      setOpen(false);
      return;
    }
    props.onChange(
      selectedValues.includes(value)
        ? selectedValues.filter((item) => item !== value)
        : [...selectedValues, value]
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {props.multiple ? (
        /* Tombol memenuhi kotak di belakang chip, supaya tombol hapus tidak bersarang di dalamnya. */
        <div
          className={cn(
            "relative flex min-h-10 w-full flex-wrap items-center gap-1 rounded-md border border-input bg-card py-1 pl-1.5 pr-8 text-sm text-foreground",
            disabled && "opacity-50",
            className
          )}
        >
          <PopoverTrigger asChild>
            <button
              id={id}
              type="button"
              role="combobox"
              aria-controls={panelId}
              aria-expanded={open}
              aria-invalid={invalid || undefined}
              aria-required={required || undefined}
              aria-describedby={describedBy}
              aria-label={label}
              disabled={disabled}
              className="absolute -inset-px rounded-md ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed"
            >
              <span className="sr-only">{selectedOptions.length} dipilih</span>
            </button>
          </PopoverTrigger>

          {selectedOptions.length === 0 ? (
            <span className="pointer-events-none px-1.5">{placeholder}</span>
          ) : null}

          {selectedOptions.map((option) => (
            <Badge
              key={option.value}
              className="pointer-events-none relative max-w-full gap-1 pr-1"
            >
              <span className="truncate">{option.label}</span>
              {disabled ? null : (
                <button
                  type="button"
                  onClick={() => select(option.value)}
                  aria-label={`Hapus ${option.label}`}
                  className="pointer-events-auto rounded-full p-0.5 hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CloseIcon size={12} />
                </button>
              )}
            </Badge>
          ))}

          <ChevronDownIcon
            size={16}
            className="pointer-events-none absolute right-3.5 top-[11px] text-muted-foreground"
          />
        </div>
      ) : canClear ? (
        /* Tombol silang di luar pemicu, supaya tombol tidak bersarang di dalam tombol. */
        <div className={cn("relative", className)}>
          <PopoverTrigger asChild>
            <button
              id={id}
              type="button"
              role="combobox"
              aria-controls={panelId}
              aria-expanded={open}
              aria-invalid={invalid || undefined}
              aria-required={required || undefined}
              aria-describedby={describedBy}
              aria-label={label}
              disabled={disabled}
              className={cn(selectTriggerClass, "[&>span]:pr-8")}
            >
              <span>{selectedOptions[0]?.label ?? placeholder}</span>
              <ChevronDownIcon size={18} className="shrink-0 text-muted-foreground" />
            </button>
          </PopoverTrigger>
          <button
            type="button"
            onClick={onClear}
            aria-label={`Kosongkan ${label ?? selectedOptions[0]?.label ?? "pilihan"}`}
            className="absolute inset-y-0 right-8 flex w-6 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ) : (
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            aria-controls={panelId}
            aria-expanded={open}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            aria-describedby={describedBy}
            aria-label={label}
            disabled={disabled}
            className={cn(selectTriggerClass, className)}
          >
            <span>{selectedOptions[0]?.label ?? placeholder}</span>
            <ChevronDownIcon size={18} className="shrink-0 text-muted-foreground" />
          </button>
        </PopoverTrigger>
      )}

      <PopoverContent
        id={panelId}
        className="w-[var(--radix-popover-trigger-width)] min-w-56 overflow-hidden p-0"
      >
        <Command defaultValue={selectedValues[0]} filter={filterByLabel}>
          <div className="flex items-center gap-2 border-b border-border px-3">
            <SearchIcon size={18} className="shrink-0 text-muted-foreground" />
            <Command.Input
              placeholder={searchPlaceholder}
              className="h-11 w-full bg-transparent text-base outline-none sm:text-sm placeholder:text-muted-foreground"
            />
          </div>
          <Command.List
            aria-multiselectable={props.multiple || undefined}
            className="max-h-72 overflow-y-auto p-1.5"
          >
            <Command.Empty className="px-2 py-6 text-center text-sm text-muted-foreground">
              {emptyText}
            </Command.Empty>
            {options.map((option) => (
              <Command.Item
                key={option.value}
                value={option.value}
                keywords={[`${option.label} ${option.keywords ?? ""}`]}
                onSelect={() => select(option.value)}
                className="relative flex cursor-default select-none items-center rounded-sm py-2 pl-3 pr-9 text-sm outline-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
              >
                {option.label}
                {selectedValues.includes(option.value) ? (
                  <CheckIcon size={16} className="absolute right-3 text-primary" />
                ) : null}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
