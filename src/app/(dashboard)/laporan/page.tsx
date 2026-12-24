import type { Metadata } from "next";
import { LaporanMasukPage } from "@/components/features/laporan/laporan-masuk-page";

export const metadata: Metadata = { title: "Laporan Masuk" };

export default function Page() {
  return <LaporanMasukPage />;
}
