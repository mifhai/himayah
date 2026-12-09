import type { Metadata } from "next";
import { PenilaianPage } from "@/components/features/safeindeks/penilaian-page";

export const metadata: Metadata = { title: "Penilaian Mandiri SAFEINDEKS" };

export default function Page() {
  return <PenilaianPage />;
}
