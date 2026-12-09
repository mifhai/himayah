import type { Metadata } from "next";
import { InstrumenPage } from "@/components/features/rapor-pra/instrumen-page";

export const metadata: Metadata = { title: "Instrumen PRA" };

export default function Page() {
  return <InstrumenPage />;
}
