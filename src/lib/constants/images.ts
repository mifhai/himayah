import { withBasePath } from "@/lib/base-path";

/**
 * Alamat gambar statis di `public/`, sudah berawalan `basePath` (lihat `withBasePath`), jadi bisa langsung dipakai
 * sebagai `src` next/image maupun `url()` CSS.
 */
export const IMAGES = {
  logo: withBasePath("/images/logo.png"),
  logoOnly: withBasePath("/images/logo-only.png"),
  /** Versi vektor dari dua berkas di atas, untuk tampilan yang perlu tajam di semua ukuran atau dipakai sebagai topeng CSS */
  logoVector: withBasePath("/images/logo.svg"),
  logoOnlyVector: withBasePath("/images/logo-only.svg"),
  /**
   * Logo dengan nama baru produk, HIMAYAH, dipakai landing page dan dasbor. Lambangnya sama dengan
   * `logo-only.svg`; tulisannya HIMAYAH saja, tanpa nama lengkap, dengan Inter SemiBold (600) berspasi 0,05em.
   *
   * Nama berkasnya bernomor versi karena browser menyimpan `/images/*` selama 7 hari (lihat
   * `next.config.ts`). Setiap kali isi logo berubah, naikkan nomornya supaya browser tidak memakai
   * salinan lama.
   */
  logoHimayahVector: withBasePath("/images/logo-himayah-v4.svg"),
  /** Pratinjau tautan halaman depan saat dibagikan, mis. di WhatsApp. 1200 x 630. */
  berbagi: withBasePath("/images/halaman-depan/berbagi-v1.jpg"),
} as const;

export const IMAGE_ALT = {
  logo: "SIRAMA, Sistem Informasi Ramah Anak",
  logoOnly: "Logo HIMAYAH",
  logoHimayah: "HIMAYAH",
} as const;

/**
 * Ukuran intrinsik (rasio) untuk next/image, sama dengan rasio berkasnya: logo 2600 x 662,
 * ikon 800 x 960, logo HIMAYAH 2594 x 600 (viewBox-nya). Rasio yang salah membuat logo mengecil di
 * dalam kotaknya (`w-auto`). Ganti `logoHimayah` bersama berkasnya, juga `.logo` di landing.module.css.
 */
export const IMAGE_DIMENSIONS = {
  logo: { width: 236, height: 60 },
  logoOnly: { width: 80, height: 96 },
  logoHimayah: { width: 2594, height: 600 },
} as const;
