import type { Metadata } from "next";
import { RujukanWilayahPage } from "@/components/features/pantauan/rujukan-page";

export const metadata: Metadata = { title: "Direktori Rujukan Wilayah" };

export default function Page() {
  return <RujukanWilayahPage />;
}
