/**
 * Awalan alamat aplikasi, sama dengan `basePath` di `next.config.ts` dan dihitung dengan rumus yang sama: kosong bila
 * aplikasi di akar domain (lokal), `/himayah` di server (`NEXT_PUBLIC_BASE_PATH` di `.env.production`).
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? "";

/**
 * Alamat berkas di `public/` beserta awalannya. `next/link` dan router Next menambahkan awalan sendiri, tetapi `src`
 * next/image, `fetch`, dan `url()` di CSS tidak: tanpa fungsi ini alamatnya jatuh ke aplikasi lain di domain yang sama.
 */
export function withBasePath(path: `/${string}`): string {
  return `${BASE_PATH}${path}`;
}
