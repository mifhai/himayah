import { formatCount } from "@/lib/formatters";

/**
 * Angka kecil di menu samping dan pemilih lembaga: jumlah yang menunggu tindakan. Satu rupa di
 * kedua tempat, supaya terbaca sebagai hal yang sama. Angkanya gelap di atas kuning: putih di atas
 * warna itu hanya berkontras 2,2:1.
 */
export function CountBadge({ count, label }: { count: number; label: string }) {
  // 100 ke atas: "99+" (hitungan admin bertutup 100, `contract-v0.24.0`).
  const shown = formatCount(count);
  const spoken = count >= 100 ? `lebih dari 99 ${label}` : `${count} ${label}`;
  // `aria-label` di `span` tanpa peran tidak dibacakan pembaca layar (B-9 audit operator), jadi
  // kalimat lengkapnya ditulis sebagai teks tersembunyi dan angkanya hanya untuk mata.
  return (
    <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-warning-solid px-1.5 text-xs font-semibold tabular-nums text-warning-solid-foreground!">
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
