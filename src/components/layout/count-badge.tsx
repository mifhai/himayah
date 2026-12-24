import { formatCount } from "@/lib/formatters";
import { cn } from "@/lib/utils";

/** Angka kecil di menu: jumlah yang menunggu tindakan. Gelap di atas kuning, supaya terbaca di kedua tema. */
export function CountBadge({ count, label, className }: { count: number; label: string; className?: string }) {
  // 100 ke atas: "99+" (hitungan admin bertutup 100, `contract-v0.24.0`).
  const shown = formatCount(count);
  const spoken = count >= 100 ? `lebih dari 99 ${label}` : `${count} ${label}`;
  // `aria-label` di `span` tanpa peran tidak dibacakan pembaca layar (B-9 audit operator), jadi
  // kalimat lengkapnya ditulis sebagai teks tersembunyi dan angkanya hanya untuk mata.
  return (
    <span
      className={cn(
        "inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-warning-solid px-1.5 text-xs font-bold tabular-nums text-warning-solid-foreground",
        className
      )}
    >
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
