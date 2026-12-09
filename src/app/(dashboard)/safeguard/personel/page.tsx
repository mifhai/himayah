import type { Metadata } from "next";
import { PersonelPage } from "@/components/features/safeguard/personel-page";

export const metadata: Metadata = { title: "Personel dan Pihak Ketiga" };

export default function Page() {
  return <PersonelPage />;
}
