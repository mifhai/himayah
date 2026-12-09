import type { Metadata } from "next";
import { KalenderPage } from "@/components/features/pengaturan/kalender-page";

export const metadata: Metadata = { title: "Kalender Hari Kerja" };

export default function Page() {
  return <KalenderPage />;
}
