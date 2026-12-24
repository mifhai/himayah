import { panelPayung, rusukPayung, tepiPayung } from "@/components/ui/payung-bentuk";
import { cn } from "@/lib/utils";

const JARI = 46;
const LEKUK = 0.05;
/** Pusat kecil yang tidak pernah kosong, supaya panel bernilai 0 tetap terbaca sebagai lubang, bukan panel hilang. */
const PUSAT = 9;

const UKURAN = { sm: "size-9", md: "size-14", lg: "size-24", xl: "size-40", penuh: "w-full" } as const;

/**
 * Payung dilihat dari atas dengan satu panel untuk satu butir: penuh bila butirnya terpenuhi, berlubang bila belum.
 * `isi` 0 sampai 1 untuk tiap panel, urut searah jarum jam dari atas; nilai di antaranya terisi dari tengah ke tepi.
 * Hanya gambar, jadi nilainya selalu ditulis juga di sampingnya.
 */
export function PayungPanel({
  isi,
  jenjang,
  nada = "tenang",
  ukuran = "md",
  className,
}: {
  isi: readonly number[];
  /** Banyaknya garis jenjang di tiap panel, mis. 5 untuk nilai 0 sampai 5 */
  jenjang?: number;
  nada?: "tenang" | "segera" | "lewat";
  ukuran?: keyof typeof UKURAN;
  className?: string;
}) {
  const rusuk = isi.length;
  const kosong = nada === "lewat" ? "fill-danger-soft stroke-payung-koral" : nada === "segera" ? "fill-warning-soft stroke-payung-emas" : "fill-muted stroke-border";
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false" className={cn("shrink-0", UKURAN[ukuran], className)}>
      <path d={tepiPayung(rusuk, JARI, LEKUK)} className={kosong} strokeWidth={2} strokeLinejoin="round" />
      {isi.map((nilai, i) => {
        const penuh = Math.min(Math.max(nilai, 0), 1);
        return penuh > 0 ? <path key={i} d={panelPayung(rusuk, i, 0, PUSAT + (JARI - PUSAT) * penuh, LEKUK)} className="fill-payung-hijau" /> : null;
      })}
      {jenjang
        ? Array.from({ length: jenjang - 1 }, (_, i) => (
            <path key={i} d={tepiPayung(rusuk, PUSAT + ((JARI - PUSAT) * (i + 1)) / jenjang, LEKUK)} fill="none" className="stroke-kubah" strokeWidth={0.5} opacity={0.3} />
          ))
        : null}
      <path d={rusukPayung(rusuk, 0, JARI)} className="stroke-kubah" strokeWidth={1.5} strokeLinecap="round" opacity={0.4} />
      <circle r={5} className="fill-payung-kayu" />
      <circle r={2.3} className="fill-payung-kertas" />
    </svg>
  );
}
