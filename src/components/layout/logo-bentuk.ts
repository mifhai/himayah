/**
 * Bentuk logo HIMAYAH: payung yang condong ke satu anak.
 *
 * Coakan di kanopinya sepusat dengan kepala anak dan berjarak sama di sekelilingnya, jadi ruang itu memang disiapkan
 * untuknya. Ikonnya seluruhnya dari lingkaran. Hurufnya digambar khusus dari goresan berujung bulat: tiangnya setebal
 * gagang payung (11), palang H dan A sedikit lebih tipis (10,2) supaya tampak sama berat.
 *
 * Ini sumber satu-satunya: `AppLogo` menggambar dari sini, dan `scripts/logo.mjs` membuat favicon serta berkas di
 * `docs/logo` dari sini. Sesudah mengubahnya, jalankan `node scripts/logo.mjs`.
 */
export const LOGO = {
  /** Kotak ikonnya saja */
  ikon: { lebar: 112, tinggi: 126 },
  /** Kotak ikon dengan tulisan HIMAYAH */
  lengkap: { lebar: 523, tinggi: 126 },
  payung:
    "M0.56 38.76A57 57 0 1 1 101.71 89.2A1.57 1.57 0 0 1 99.15 87.39A24 24 0 1 0 57.68 64.03L37.49 114" +
    "A18.5 18.5 0 0 1 3.18 100.14A5.5 5.5 0 0 1 13.38 104.26A7.5 7.5 0 0 0 27.29 109.88L48.33 57.8" +
    "A8 8 0 0 0 48.09 51.27A30.5 30.5 0 0 0 2.56 40.23A1.3 1.3 0 0 1 0.56 38.76Z",
  anak:
    "M61.92 73.02A18 18 0 1 1 97.92 73.02A18 18 0 1 1 61.92 73.02ZM59.92 117.02A20 20 0 0 1 99.92 117.02" +
    "V123.03A1.8 1.8 0 0 1 98.12 124.83H61.72A1.8 1.8 0 0 1 59.92 123.03Z",
  tulisan:
    "M140 36A5.5 5.5 0 0 1 151 36V57.4H180.3V36A5.5 5.5 0 0 1 191.3 36V90A5.5 5.5 0 0 1 180.3 90V67.6H151V90" +
    "A5.5 5.5 0 0 1 140 90ZM204.3 36A5.5 5.5 0 0 1 215.3 36V90A5.5 5.5 0 0 1 204.3 90ZM228.3 36" +
    "A5.5 5.5 0 0 1 238.38 32.95L260.15 65.67L281.92 32.95A5.5 5.5 0 0 1 292 36V90A5.5 5.5 0 0 1 281 90V53.52" +
    "L264.25 77.56A5 5 0 0 1 256.05 77.56L239.3 53.52V90A5.5 5.5 0 0 1 228.3 90ZM300.26 87.79L323.96 33.79" +
    "A5.5 5.5 0 0 1 334.04 33.79L357.74 87.79A5.5 5.5 0 0 1 354.91 95.04A5.5 5.5 0 0 1 347.66 92.21" +
    "L341.69 78.6H316.31L310.34 92.21A5.5 5.5 0 0 1 303.09 95.04A5.5 5.5 0 0 1 300.26 87.79ZM329 49.69" +
    "L320.79 68.4H337.21ZM354.82 39.33A5.5 5.5 0 0 1 355.87 31.62A5.5 5.5 0 0 1 363.58 32.67L381.6 56.41" +
    "L399.62 32.67A5.5 5.5 0 0 1 407.33 31.62A5.5 5.5 0 0 1 408.38 39.33L387.1 67.35V90" +
    "A5.5 5.5 0 0 1 381.6 95.5A5.5 5.5 0 0 1 376.1 90V67.35ZM405.46 87.79L429.16 33.79" +
    "A5.5 5.5 0 0 1 439.24 33.79L462.94 87.79A5.5 5.5 0 0 1 460.11 95.04A5.5 5.5 0 0 1 452.86 92.21" +
    "L446.89 78.6H421.51L415.54 92.21A5.5 5.5 0 0 1 408.29 95.04A5.5 5.5 0 0 1 405.46 87.79ZM434.2 49.69" +
    "L425.99 68.4H442.41ZM471.2 36A5.5 5.5 0 0 1 482.2 36V57.4H511.5V36A5.5 5.5 0 0 1 522.5 36V90" +
    "A5.5 5.5 0 0 1 511.5 90V67.6H482.2V90A5.5 5.5 0 0 1 471.2 90Z",
} as const;

/** Potongan untuk ukuran sangat kecil, seperti favicon: gagang lebih tebal, sela lebih lebar. Kotaknya persegi. */
export const LOGO_KECIL = {
  sisi: 128,
  payung:
    "M7.32 36.16A60 60 0 1 1 114.83 89.17A0.1 0.1 0 0 1 114.66 89.07A26.5 26.5 0 1 0 68.28 64.09L48.05 114.16" +
    "A22 22 0 0 1 7.25 97.68A7 7 0 0 1 20.23 102.92A8 8 0 0 0 35.07 108.92L55.29 58.86A8 8 0 0 0 55.38 53.08" +
    "A31 31 0 0 0 9.37 37.89A1.4 1.4 0 0 1 7.32 36.16Z",
  anak:
    "M74.35 74.02A18.5 18.5 0 1 1 111.35 74.02A18.5 18.5 0 1 1 74.35 74.02ZM71.35 122.02" +
    "A21.5 21.5 0 0 1 114.35 122.02V126.88A1 1 0 0 1 113.35 127.88H72.35A1 1 0 0 1 71.35 126.88Z",
} as const;
