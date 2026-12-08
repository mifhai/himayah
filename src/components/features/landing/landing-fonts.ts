import localFont from "next/font/local";

/**
 * Huruf judul landing page: Instrument Serif, dihos sendiri seperti Inter supaya build tidak butuh
 * internet. Berkasnya subset latin dari Google Fonts (Instrument Serif v5, reguler dan miring);
 * lisensi SIL OFL 1.1 di `src/app/fonts/OFL-instrument-serif.txt`. Hanya dimuat di landing page,
 * jadi tidak ikut di layout akar.
 */
export const instrumentSerif = localFont({
  src: [
    { path: "../../../app/fonts/instrument-serif-latin.woff2", weight: "400", style: "normal" },
    { path: "../../../app/fonts/instrument-serif-italic-latin.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
