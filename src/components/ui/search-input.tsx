import { SearchIcon } from "@/components/icons";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Label untuk pembaca layar */
  label: string;
  className?: string;
}

/** Kolom pencarian dengan ikon, mengisi sisa lebar baris filter. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Cari…",
  label,
  className,
}: SearchInputProps) {
  return (
    <div className={cn("relative w-full min-w-48 flex-1", className)}>
      <SearchIcon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="pl-9"
        aria-label={label}
        // Teks pencarian bukan isian yang dijaga saat dialog atau laci ditutup (`hasTypedText`).
        data-search-input
      />
    </div>
  );
}
