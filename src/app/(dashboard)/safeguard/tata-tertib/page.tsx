import type { Metadata } from "next";
import { TataTertibPage } from "@/components/features/safeguard/tata-tertib-page";

export const metadata: Metadata = { title: "Tinjauan Tata Tertib" };

export default function Page() {
  return <TataTertibPage />;
}
