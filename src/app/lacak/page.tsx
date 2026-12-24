import type { Metadata } from "next";
import { LacakPage } from "@/components/features/pelapor/lacak-page";

// Cek status laporan dengan kode lacak (PRD fitur 2), tanpa akun. Kode tidak pernah dibaca dari alamat,
// karena alamat tercatat di riwayat browser.
export const metadata: Metadata = { title: "Cek Laporan" };

export default function Page() {
  return <LacakPage />;
}
