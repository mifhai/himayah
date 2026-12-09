import type { Metadata } from "next";
import { UiKitPage } from "@/components/features/ui-kit/ui-kit-page";

export const metadata: Metadata = {
  title: "Katalog komponen",
  description: "Katalog komponen dasar HIMAYAH",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <UiKitPage />;
}
