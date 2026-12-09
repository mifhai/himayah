import type { Metadata } from "next";
import { KodeEtikPage } from "@/components/features/safeguard/kode-etik-page";

export const metadata: Metadata = { title: "Kode Etik dan Pakta Komitmen" };

export default function Page() {
  return <KodeEtikPage />;
}
