import type { Metadata } from "next";
import { LaporanSemesteranPage } from "@/components/features/safeindeks/laporan-semesteran-page";

export const metadata: Metadata = { title: "Laporan Semesteran" };

export default function Page() {
  return <LaporanSemesteranPage />;
}
