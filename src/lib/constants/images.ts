import { withBasePath } from "@/lib/base-path";

/**
 * Alamat gambar statis di `public/`, sudah berawalan `basePath` (lihat `withBasePath`), jadi bisa langsung dipakai
 * sebagai `src` next/image maupun `url()` CSS. Logo tidak ada di sini: layar memakai `AppLogo`, yang menggambarnya
 * langsung.
 *
 * Nama berkasnya bernomor versi karena browser menyimpan `/images/*` selama 7 hari (lihat `next.config.ts`). Setiap
 * kali isinya berubah, naikkan nomornya supaya browser tidak memakai salinan lama.
 */
export const IMAGES = {
  /** Pratinjau tautan halaman depan saat dibagikan, mis. di WhatsApp. 1200 x 630. */
  berbagi: withBasePath("/images/halaman-depan/berbagi-v2.jpg"),
} as const;
