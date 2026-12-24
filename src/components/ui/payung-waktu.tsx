import { useId } from "react";
import { juring, panelPayung, rusukPayung, tepiPayung } from "@/components/ui/payung-bentuk";
import { cn } from "@/lib/utils";

/**
 * `tenang`: masih longgar. `segera`: hampir habis. `lewat`: melewati batas. `selesai`: sudah dikerjakan. `kosong`:
 * belum dimulai atau tidak berbatas waktu. `berlubang`: ukuran ketepatan waktu yang belum mencapai target.
 */
export type PayungNada = "tenang" | "segera" | "lewat" | "selesai" | "kosong" | "berlubang";

const NADA: Record<PayungNada, { alas: string; nyala: string }> = {
  tenang: { alas: "fill-primary-100 stroke-payung-hijau", nyala: "fill-payung-hijau" },
  segera: { alas: "fill-warning-soft stroke-payung-emas", nyala: "fill-payung-emas" },
  lewat: { alas: "fill-danger-soft stroke-payung-koral", nyala: "fill-payung-koral" },
  selesai: { alas: "fill-primary-100 stroke-payung-hijau", nyala: "fill-payung-hijau" },
  kosong: { alas: "fill-muted stroke-border", nyala: "fill-border" },
  berlubang: { alas: "fill-danger-soft stroke-payung-koral", nyala: "fill-payung-hijau" },
};

const UKURAN = { xs: "size-6", sm: "size-9", md: "size-14", lg: "size-24", xl: "size-36" } as const;

const RUSUK = 8;
const LEKUK = 0.045;
const JARI = 45;
const PANEL = Array.from({ length: RUSUK }, (_, i) => panelPayung(RUSUK, i, 0, JARI, LEKUK));
const TEPI = tepiPayung(RUSUK, JARI, LEKUK);
const GARIS = rusukPayung(RUSUK, 0, JARI);
/** Panel selang-seling sedikit lebih gelap, seperti lipatan kain. */
const LIPATAN = PANEL.filter((_, i) => i % 2 === 1).join("");

export interface PayungWaktuProps {
  /** Bagian waktu yang masih tersisa, 0 sampai 1. Kosong berarti penuh, mis. sudah selesai atau lewat batas */
  sisa?: number;
  nada: PayungNada;
  ukuran?: keyof typeof UKURAN;
  className?: string;
}

/**
 * Payung dilihat dari atas sebagai penunjuk waktu: yang menyala adalah waktu yang tersisa, dan nyalanya habis searah
 * jarum jam. Hanya gambar, jadi sisa waktunya selalu ditulis juga di sampingnya.
 */
export function PayungWaktu({ sisa = 1, nada, ukuran = "md", className }: PayungWaktuProps) {
  const id = useId();
  const { alas, nyala } = NADA[nada];
  const penuh = Math.min(Math.max(sisa, 0), 1);
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false" className={cn("shrink-0", UKURAN[ukuran], className)}>
      <clipPath id={id}>
        <path d={juring(360 * (1 - penuh), 360, 60)} />
      </clipPath>
      <path d={TEPI} className={alas} strokeWidth={5} strokeLinejoin="round" />
      {penuh > 0 ? <path d={TEPI} className={nyala} clipPath={`url(#${id})`} /> : null}
      <path d={LIPATAN} className="fill-kubah" opacity={0.08} />
      <path d={GARIS} className="stroke-kubah" strokeWidth={1.8} strokeLinecap="round" opacity={0.4} />
      <circle r={6.5} className="fill-payung-kayu" />
      <circle r={3} className="fill-payung-kertas" />
    </svg>
  );
}
