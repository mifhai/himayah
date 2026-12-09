import type { Metadata } from "next";
import { RujukanPage } from "@/components/features/safelapor/rujukan-page";

export const metadata: Metadata = { title: "Layanan Rujukan" };

export default function Page() {
  return <RujukanPage />;
}
