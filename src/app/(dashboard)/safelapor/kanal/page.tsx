import type { Metadata } from "next";
import { KanalPage } from "@/components/features/safelapor/kanal-page";

export const metadata: Metadata = { title: "Kanal Pelaporan" };

export default function Page() {
  return <KanalPage />;
}
