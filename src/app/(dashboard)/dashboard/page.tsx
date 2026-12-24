import type { Metadata } from "next";
import { AngkaPage } from "@/components/features/angka/angka-page";
import { BerandaPage } from "@/components/features/beranda/beranda-page";

export const metadata: Metadata = { title: "Beranda" };

export default function DashboardPage() {
  return <BerandaPage angka={<AngkaPage />} />;
}
