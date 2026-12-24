import type { Metadata } from "next";
import { AngkaPage } from "@/components/features/angka/angka-page";

export const metadata: Metadata = { title: "Angka" };

export default function Page() {
  return <AngkaPage />;
}
