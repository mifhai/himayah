"use client";

import { Combobox } from "@/components/ui/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Nilai pilihan "semua" pada filter. */
export const FILTER_ALL = "all" as const;
export type FilterValue<T extends string> = T | typeof FILTER_ALL;

export interface FilterSelectProps<T extends string> {
  value: FilterValue<T>;
  onChange: (value: FilterValue<T>) => void;
  options: readonly { value: T; label: string }[];
  /** Teks pilihan "semua", mis. "Semua provinsi" */
  allLabel: string;
  /** Label untuk pembaca layar */
  label: string;
  /** Tambahkan kolom pencarian, untuk daftar panjang seperti wilayah */
  searchable?: boolean;
  className?: string;
}

/** Dropdown filter dengan pilihan "semua" di posisi pertama. */
export function FilterSelect<T extends string>({
  value,
  onChange,
  options,
  allLabel,
  label,
  searchable = false,
  // Di ponsel dua saringan sebaris.
  className = "w-[calc(50%-0.375rem)] sm:w-48",
}: FilterSelectProps<T>) {
  if (searchable) {
    return (
      <Combobox<FilterValue<T>>
        value={value}
        onChange={onChange}
        options={[{ value: FILTER_ALL, label: allLabel }, ...options]}
        label={label}
        searchPlaceholder={`Cari ${label.toLowerCase()}…`}
        emptyText={`${label} tidak ditemukan.`}
        className={cn("w-full sm:shrink-0", className)}
      />
    );
  }

  return (
    <Select
      value={value}
      onValueChange={(next) => onChange(next as FilterValue<T>)}
    >
      <SelectTrigger className={cn("w-full sm:shrink-0", className)} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={FILTER_ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
