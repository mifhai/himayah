import type { Metadata } from "next";
import { KasusBeratPage } from "@/components/features/pantauan/kasus-berat-page";

export const metadata: Metadata = { title: "Laporan Kasus Berat" };

export default function Page() {
  return <KasusBeratPage />;
}
