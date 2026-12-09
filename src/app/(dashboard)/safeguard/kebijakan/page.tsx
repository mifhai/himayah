import type { Metadata } from "next";
import { KebijakanPage } from "@/components/features/safeguard/kebijakan-page";

export const metadata: Metadata = { title: "Kebijakan Pelindungan Santri" };

export default function Page() {
  return <KebijakanPage />;
}
