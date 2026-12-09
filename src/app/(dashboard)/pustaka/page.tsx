import type { Metadata } from "next";
import { PustakaPage } from "@/components/features/pustaka/pustaka-page";

export const metadata: Metadata = { title: "Pustaka Panduan" };

export default function Page() {
  return <PustakaPage />;
}
