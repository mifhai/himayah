import { useMemo } from "react";
import { useDemoAkunId, useDirektori } from "@/lib/himayah/demo-store";
import { AKUN, LEMBAGA } from "@/lib/himayah/demo/lembaga";
import type { Lembaga } from "@/lib/himayah/lembaga";
import { ROLE_LABEL, type Viewer } from "@/lib/himayah/roles";

/**
 * Akun yang tampil di kepala halaman. Masih akun contoh (mode prototipe, dipilih saat masuk atau lewat menu Prototipe)
 * sampai autentikasi HIMAYAH tersedia; ganti sumbernya di `useCurrentUser` tanpa mengubah komponen layout.
 */
export interface CurrentUser extends Viewer {
  name: string;
  email: string;
  /** Peran dan lembaga, mis. "Anggota · Kanwil Jawa Barat" */
  roleLabel: string;
  /** Alamat foto; kosong berarti inisial */
  avatar: string;
  initials: string;
  lembaga: Lembaga;
}

export function useCurrentUser(): CurrentUser {
  const akunId = useDemoAkunId();
  const direktori = useDirektori();
  return useMemo(() => {
    const akun = direktori.akunById(akunId) ?? AKUN[0]!;
    const lembaga = direktori.lembagaById(akun.lembagaId) ?? LEMBAGA[0]!;
    return {
      id: akun.id,
      role: akun.role,
      lembagaId: lembaga.id,
      kind: lembaga.kind,
      name: akun.nama,
      email: akun.email,
      roleLabel: akun.role === "admin" ? ROLE_LABEL.admin : `${ROLE_LABEL[akun.role]} · ${lembaga.singkat}`,
      avatar: "",
      initials: akun.initials,
      lembaga,
    };
  }, [akunId, direktori]);
}
