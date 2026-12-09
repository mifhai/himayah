import type { Metadata } from "next";
import { RaporPraPage } from "@/components/features/rapor-pra/rapor-pra-page";

export const metadata: Metadata = { title: "Rapor PRA" };

export default function Page() {
  return <RaporPraPage />;
}
