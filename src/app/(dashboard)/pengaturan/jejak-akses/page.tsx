import type { Metadata } from "next";
import { JejakAksesPage } from "@/components/features/pengaturan/jejak-akses-page";

export const metadata: Metadata = { title: "Jejak Akses" };

export default function Page() {
  return <JejakAksesPage />;
}
