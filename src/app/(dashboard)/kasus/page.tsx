import type { Metadata } from "next";
import { KasusPage } from "@/components/features/kasus/kasus-page";

export const metadata: Metadata = { title: "Kasus" };

export default function Page() {
  return <KasusPage />;
}
