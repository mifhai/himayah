"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ABBREVIATION, splitAbbreviation, type Abbreviation } from "@/lib/abbreviation";
import { cn } from "@/lib/utils";

/**
 * Singkatan yang kepanjangannya bisa dibaca di tempat: disorot, difokus lalu Enter, atau disentuh.
 * `<abbr title>` saja tidak terbuka di layar sentuh dan tidak terjangkau papan ketik, jadi
 * kepanjangannya juga tampil di panel kecil.
 *
 * Untuk penyebutan pertama di sebuah layar tulis nama lengkapnya (`withExpansion` dari
 * `@/lib/abbreviation`). Komponen ini untuk tempat yang sempit, seperti kepala halaman dan lencana.
 */
export function Abbr({ term, className }: { term: Abbreviation; className?: string }) {
  const name = ABBREVIATION[term];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${term}, singkatan dari ${name}`}
          className={cn(
            "cursor-help rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className
          )}
          // Di dalam baris atau kartu yang bisa diklik, membuka kepanjangan tidak ikut membuka barisnya.
          onClick={(event) => event.stopPropagation()}
        >
          <abbr title={name}>{term}</abbr>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto max-w-64 px-3 py-1.5 text-xs">
        <span className="font-semibold">{term}</span>: {name}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Label yang diawali singkatan, mis. "MDT · Jenjang Ula": singkatannya bisa dibuka kepanjangannya, sisanya
 * ditulis apa adanya. Label tanpa singkatan yang dikenal tampil sebagai teks biasa.
 */
export function AbbrLabel({ label }: { label: string }) {
  const parts = splitAbbreviation(label);
  if (!parts) return <>{label}</>;
  // Dibungkus satu `span`: di dalam wadah flex seperti lencana, teks sesudah tombol menjadi butir
  // flex tersendiri dan spasi di awalnya hilang ("MDT·").
  return (
    <span>
      <Abbr term={parts.term} />
      {parts.rest}
    </span>
  );
}
