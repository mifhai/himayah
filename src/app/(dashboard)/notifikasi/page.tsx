import type { Metadata } from "next";
import { NotifikasiPage } from "@/components/features/pengaturan/notifikasi-page";

export const metadata: Metadata = { title: "Notifikasi" };

export default function Page() {
  return <NotifikasiPage />;
}
