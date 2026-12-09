import type { Metadata } from "next";
import { PelatihanPage } from "@/components/features/pembinaan/pelatihan-page";

export const metadata: Metadata = { title: "Pelatihan Safeguarding" };

export default function Page() {
  return <PelatihanPage />;
}
