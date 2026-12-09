import type { Metadata } from "next";
import { AkunPage } from "@/components/features/pengaturan/akun-page";

export const metadata: Metadata = { title: "Akun dan Peran" };

export default function Page() {
  return <AkunPage />;
}
