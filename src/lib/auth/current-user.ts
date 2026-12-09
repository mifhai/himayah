import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { useDemoRole } from "@/lib/himayah/demo-store";
import type { Role } from "@/lib/himayah/roles";

/**
 * Akun yang tampil di kepala halaman. Masih akun contoh per peran (mode prototipe, dipilih lewat menu
 * Prototipe atau email akun contoh di halaman masuk) sampai autentikasi HIMAYAH tersedia; ganti
 * sumbernya di `useCurrentUser` tanpa mengubah komponen layout.
 */
export interface CurrentUser {
  name: string;
  email: string;
  /** Peran dan cakupan singkat, mis. "Ketua Satgas PPK · PP Darul Hikmah" */
  roleLabel: string;
  /** Alamat foto; kosong berarti inisial */
  avatar: string;
  initials: string;
  role: Role;
  /** Personel pesantren yang memegang akun ini, untuk pakta dan penerusan laporan */
  personelId?: string;
  /** Anggota Satgas yang memegang akun ini, untuk kasus yang ditugaskan */
  satgasMemberId?: string;
}

export function useCurrentUser(): CurrentUser {
  const role = useDemoRole();
  const user = DEMO_USERS[role];
  return {
    name: user.name,
    email: user.email,
    roleLabel: user.roleLabel,
    avatar: "",
    initials: user.initials,
    role,
    personelId: user.personelId,
    satgasMemberId: user.satgasMemberId,
  };
}
