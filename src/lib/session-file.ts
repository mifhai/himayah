/**
 * Berkas dari server (`content_path`, mis. `/api/v1/files/8812/content`) hanya terbaca dengan sesi pengguna. Pengoptimal
 * `next/image` mengambil sumbernya dari server Next tanpa cookie dan dijawab 401, jadi gambar seperti itu harus diambil
 * langsung oleh peramban (`unoptimized`). Gambar contoh, `public/`, dan alamat luar tetap lewat pengoptimal.
 */
export function isSessionFile(src: string): boolean {
  return src.startsWith("/api/");
}
