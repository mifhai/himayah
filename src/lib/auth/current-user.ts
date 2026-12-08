/**
 * Akun yang tampil di kepala halaman. Masih contoh statis sampai autentikasi SIRAMA tersedia;
 * ganti sumbernya di `useCurrentUser` tanpa mengubah komponen layout.
 */
export interface CurrentUser {
  name: string;
  email: string;
  /** Peran dan cakupan singkat, mis. "Admin Pusat · Nasional" */
  roleLabel: string;
  /** Alamat foto; kosong berarti inisial */
  avatar: string;
  initials: string;
}

export const DEMO_USER: CurrentUser = {
  name: "Pengguna SIRAMA",
  email: "pengguna@example.com",
  roleLabel: "Admin · Nasional",
  avatar: "",
  initials: "PS",
};

export function useCurrentUser(): CurrentUser {
  return DEMO_USER;
}
