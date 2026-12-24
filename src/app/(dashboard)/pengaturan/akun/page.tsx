import type { Metadata } from "next";
import { AkunPage } from "@/components/features/pengaturan/akun-page";

export const metadata: Metadata = { title: "Lembaga dan Akun" };

export default function Page() {
  return <AkunPage />;
}
