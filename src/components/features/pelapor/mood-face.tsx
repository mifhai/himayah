import { cn } from "@/lib/utils";

/** Mulut per tingkat rasa aman, dari cemberut sampai senyum lebar. */
const MOUTH: Record<1 | 2 | 3 | 4, string> = {
  1: "M8 17.2c1.1-1.6 2.5-2.4 4-2.4s2.9.8 4 2.4",
  2: "M8.6 16.4c.9-.8 2.1-1.2 3.4-1.2s2.5.4 3.4 1.2",
  3: "M8.6 14.6c.9.8 2.1 1.2 3.4 1.2s2.5-.4 3.4-1.2",
  4: "M8 14c1.1 1.9 2.5 2.8 4 2.8s2.9-.9 4-2.8",
};

/** Warna token per tingkat: merah, kuning, biru, hijau. Tulisannya tetap ada di samping wajah. */
const TONE: Record<1 | 2 | 3 | 4, string> = {
  1: "text-danger",
  2: "text-warning",
  3: "text-info",
  4: "text-success",
};

/**
 * Wajah ekspresi sederhana untuk skala rasa aman survei santri (IX-4), seperti skala wajah di survei anak. Sengaja
 * hanya lingkaran, dua titik mata, dan garis mulut, dan selalu didampingi tulisan. Bukan ikon pustaka: pedoman ikon
 * HIMAYAH melarang gambar wajah di `components/icons`, jadi gambar ini hanya dipakai di sini.
 */
export function MoodFace({ level, size = 44, className }: { level: 1 | 2 | 3 | 4; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      className={cn(TONE[level], className)}
    >
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity={0.14} />
      <circle cx="9" cy="10" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="1.1" fill="currentColor" stroke="none" />
      <path d={MOUTH[level]} />
    </svg>
  );
}
