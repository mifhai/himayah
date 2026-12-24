import { LOGO } from "@/components/layout/logo-bentuk";
import { cn } from "@/lib/utils";

/** Payung dan tulisannya punya dua warna, untuk latar terang dan latar gelap. Anaknya selalu kuning. */
const WARNA = {
  auto: { payung: "fill-logo-payung dark:fill-logo-payung-terang", tulisan: "fill-logo-tulisan dark:fill-logo-tulisan-terang" },
  color: { payung: "fill-logo-payung", tulisan: "fill-logo-tulisan" },
  reversed: { payung: "fill-logo-payung-terang", tulisan: "fill-logo-tulisan-terang" },
} as const;

export interface AppLogoProps {
  /** `color` untuk latar terang, `reversed` untuk latar gelap, `auto` mengikuti tema. */
  tone?: keyof typeof WARNA;
  /** Ikonnya saja, tanpa tulisan */
  mark?: boolean;
  className?: string;
  /** Namanya sudah diberikan induknya, mis. tautan berlabel */
  decorative?: boolean;
}

/**
 * Logo HIMAYAH di semua halaman, digambar langsung dari `LOGO`. Tingginya 2,5rem kecuali diatur lewat `className`.
 * Gayanya sengaja kelas Tailwind, bukan modul CSS, supaya CSS antarhalaman tidak saling terbawa.
 */
export function AppLogo({ tone = "auto", mark = false, className, decorative = false }: AppLogoProps) {
  const { lebar, tinggi } = mark ? LOGO.ikon : LOGO.lengkap;
  const warna = WARNA[tone];
  const nama = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": mark ? "Logo HIMAYAH" : "HIMAYAH" };
  return (
    <svg
      viewBox={`0 0 ${lebar} ${tinggi}`}
      focusable="false"
      className={cn("inline-block h-10 w-auto flex-none", className)}
      style={{ aspectRatio: `${lebar} / ${tinggi}` }}
      {...nama}
    >
      <path d={LOGO.payung} className={warna.payung} />
      <path d={LOGO.anak} className="fill-logo-anak" />
      {mark ? null : <path d={LOGO.tulisan} className={cn(warna.tulisan, "forced-colors:fill-[CanvasText]")} />}
    </svg>
  );
}
