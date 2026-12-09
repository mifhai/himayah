import type { Metadata } from "next";
import { LaporanLangsungPage } from "@/components/features/pantauan/laporan-langsung-page";

export const metadata: Metadata = { title: "Laporan Langsung" };

export default function Page() {
  return <LaporanLangsungPage />;
}
