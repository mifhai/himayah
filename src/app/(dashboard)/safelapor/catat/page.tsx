import type { Metadata } from "next";
import { CatatPage } from "@/components/features/safelapor/catat-page";

export const metadata: Metadata = { title: "Catat Laporan" };

export default function Page() {
  return <CatatPage />;
}
