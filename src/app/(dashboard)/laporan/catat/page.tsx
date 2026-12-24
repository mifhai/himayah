import type { Metadata } from "next";
import { CatatLaporanPage } from "@/components/features/laporan/catat-laporan-page";

export const metadata: Metadata = { title: "Catat Laporan" };

export default function Page() {
  return <CatatLaporanPage />;
}
