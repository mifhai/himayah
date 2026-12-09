import type { Metadata } from "next";
import { PesantrenPilotPage } from "@/components/features/pantauan/pesantren-page";

export const metadata: Metadata = { title: "Pesantren Pilot" };

export default function Page() {
  return <PesantrenPilotPage />;
}
