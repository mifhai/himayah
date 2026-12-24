import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_NAME, PAGE_TITLE_TEMPLATE } from "@/lib/page-title";
import { Providers } from "@/providers/app-providers";
import "./globals.css";

/*
 * Huruf Inter dihos sendiri (putusan 7.189), supaya build tidak butuh internet. Berkasnya sama dengan yang dulu
 * diambil pemuat huruf Google saat build (Google Fonts, Inter v20, sumbu `wght` 100–900, `display: swap`), subset latin
 * dan latin-ext, ditambah vietnamese untuk tanda gabung (mis. U+0323 titik bawah pada transliterasi berbentuk NFD,
 * BO65-09); lisensi SIL OFL 1.1 di `fonts/OFL.txt`. Satu `localFont` hanya bisa satu `unicode-range`, jadi tiap subset satu panggilan dengan
 * `font-family` yang sama dan `unicode-range` dari CSS Google, seperti yang dulu disajikan Google. Hanya latin yang
 * dimuat lebih dulu dan menjadi dasar huruf cadangan, sama dengan `subsets: ["latin"]` dulu.
 */
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  style: "normal",
  display: "swap",
  declarations: [
    { prop: "font-family", value: "Inter" },
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const interLatinExt = localFont({
  src: "./fonts/inter-latin-ext.woff2",
  variable: "--font-inter-latin-ext",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false,
  // Berkas ini tanpa huruf Latin dasar, jadi tidak dipakai menghitung huruf cadangan (cadangannya dari `inter`).
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "Inter" },
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const interVietnamese = localFont({
  src: "./fonts/inter-vietnamese.woff2",
  variable: "--font-inter-vietnamese",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "Inter" },
    {
      prop: "unicode-range",
      value:
        "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB",
    },
  ],
});

/**
 * Huruf judul seluruh HIMAYAH: potongan khusus dari Inter, dibuat oleh `scripts/huruf-judul.mjs`. Hanya memuat huruf
 * Latin dasar, angka, dan tanda baca; huruf lain jatuh ke Inter. Dipakai lewat kelas `judul`.
 */
const hurufJudul = localFont({
  src: "./fonts/himayah-judul.woff2",
  variable: "--font-himayah-judul",
  weight: "660",
  style: "normal",
  display: "swap",
  // Cadangannya Inter yang dimuat di atas, bukan Arial.
  adjustFontFallback: false,
});

// Tiap rute memberi judulnya sendiri; pola ini menambahkan nama aplikasi di belakangnya. Pola hanya
// berlaku untuk segmen di bawah layout ini, jadi halaman masuk, yang sesegmen dengannya, menulis
// judul lengkapnya sendiri.
export const metadata: Metadata = {
  title: { template: PAGE_TITLE_TEMPLATE, default: APP_NAME },
  description:
    "HIMAYAH, Direktorat Jenderal Pesantren, Kementerian Agama RI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${interLatinExt.variable} ${interVietnamese.variable} ${hurufJudul.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
