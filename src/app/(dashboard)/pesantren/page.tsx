import type { Metadata } from "next";
import { PesantrenPage } from "@/components/features/pesantren/pesantren-page";

export const metadata: Metadata = { title: "Pesantren" };

export default function Page() {
  return <PesantrenPage />;
}
