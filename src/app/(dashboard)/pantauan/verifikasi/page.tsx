import type { Metadata } from "next";
import { VerifikasiPage } from "@/components/features/pantauan/verifikasi-page";

export const metadata: Metadata = { title: "Verifikasi" };

export default function Page() {
  return <VerifikasiPage />;
}
