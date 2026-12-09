import type { Metadata } from "next";
import { BerandaPage } from "@/components/features/beranda/beranda-page";
import { WilayahDashboard } from "@/components/features/pantauan/wilayah-dashboard";

export const metadata: Metadata = { title: "Beranda" };

export default function DashboardPage() {
  return <BerandaPage wilayah={<WilayahDashboard />} />;
}
