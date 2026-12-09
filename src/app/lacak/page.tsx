import type { Metadata } from "next";
import { LacakPage } from "@/components/features/pelapor/lacak-page";

// Cek status laporan dengan kode lacak (LP-5), tanpa akun dan tanpa RoleGate. Kode tidak pernah dibaca dari alamat,
// karena alamat tercatat di riwayat browser.
export const metadata: Metadata = { title: "Cek Laporan" };

export default function Page() {
  return <LacakPage />;
}
