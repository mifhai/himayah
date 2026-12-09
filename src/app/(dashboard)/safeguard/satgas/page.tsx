import type { Metadata } from "next";
import { SatgasPage } from "@/components/features/safeguard/satgas-page";

export const metadata: Metadata = { title: "Satgas PPK" };

export default function Page() {
  return <SatgasPage />;
}
