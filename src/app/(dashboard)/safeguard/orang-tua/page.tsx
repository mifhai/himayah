import type { Metadata } from "next";
import { OrangTuaPage } from "@/components/features/pembinaan/orang-tua-page";

export const metadata: Metadata = { title: "Keterlibatan Orang Tua" };

export default function Page() {
  return <OrangTuaPage />;
}
