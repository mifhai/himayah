/** Central registry for static image paths under /public */
export const IMAGES = {
  logo: "/images/logo.png",
  logoOnly: "/images/logo-only.png",
  /** Versi vektor dari dua berkas di atas, untuk tampilan yang perlu tajam di semua ukuran atau dipakai sebagai topeng CSS */
  logoVector: "/images/logo.svg",
  logoOnlyVector: "/images/logo-only.svg",
  /**
   * Logo dengan nama baru produk, HIMAYAH, sementara baru dipakai landing page. Lambangnya sama dengan
   * `logo-only.svg`; tulisannya HIMAYAH saja, tanpa nama lengkap.
   *
   * Nama berkasnya bernomor versi karena browser menyimpan `/images/*` selama 7 hari (lihat
   * `next.config.ts`). Setiap kali isi logo berubah, naikkan nomornya supaya browser tidak memakai
   * salinan lama.
   */
  logoHimayahVector: "/images/logo-himayah-v2.svg",
} as const;

export const IMAGE_ALT = {
  logo: "SIRAMA, Sistem Informasi Ramah Anak",
  logoOnly: "Logo SIRAMA",
  logoHimayah: "HIMAYAH",
} as const;

/**
 * Ukuran intrinsik (rasio) untuk next/image, sama dengan rasio berkasnya: logo 2600 x 662,
 * ikon 800 x 960. Rasio yang salah membuat logo mengecil di dalam kotaknya (`w-auto`).
 */
export const IMAGE_DIMENSIONS = {
  logo: { width: 236, height: 60 },
  logoOnly: { width: 80, height: 96 },
} as const;
