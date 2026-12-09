import type { Metadata } from "next";
import { PesantrenSahabatPage } from "@/components/features/pantauan/pesantren-sahabat-page";

export const metadata: Metadata = { title: "Pesantren Sahabat" };

export default function Page() {
  return <PesantrenSahabatPage />;
}
