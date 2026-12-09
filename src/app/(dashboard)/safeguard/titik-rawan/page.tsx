import type { Metadata } from "next";
import { TitikRawanPage } from "@/components/features/pembinaan/titik-rawan-page";

export const metadata: Metadata = { title: "Pemetaan Titik Rawan" };

export default function Page() {
  return <TitikRawanPage />;
}
