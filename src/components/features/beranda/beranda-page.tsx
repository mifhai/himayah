"use client";

import { BerandaPesantren } from "@/components/features/beranda/beranda-pesantren";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useCurrentUser } from "@/lib/auth/current-user";
import { isPesantrenRole } from "@/lib/himayah/roles";

/**
 * Halaman pertama sesudah masuk. Peran pesantren melihat Beranda lembaganya; peran Kemenag melihat
 * Dasbor wilayah (judul tab ikut berganti, lihat Bahasa di layar).
 */
export function BerandaPage({ wilayah }: { wilayah: React.ReactNode }) {
  const { role } = useCurrentUser();
  const pesantren = isPesantrenRole(role);
  useDocumentTitle(pesantren ? "Beranda" : "Dasbor", "Beranda");
  return pesantren ? <BerandaPesantren /> : <>{wilayah}</>;
}
