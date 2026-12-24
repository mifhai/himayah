import localFont from "next/font/local";

/**
 * Huruf judul halaman depan: potongan khusus dari Inter, dibuat oleh `scripts/huruf-judul.mjs`. Hanya memuat huruf
 * Latin dasar, angka, dan tanda baca; huruf lain jatuh ke Inter. Lisensi SIL OFL 1.1 di `src/app/fonts/OFL.txt`.
 */
export const hurufJudul = localFont({
  src: "../../../app/fonts/himayah-judul.woff2",
  variable: "--font-himayah-judul",
  weight: "660",
  style: "normal",
  display: "swap",
  // Cadangannya Inter yang sudah dimuat di layout akar, bukan Arial.
  adjustFontFallback: false,
});
