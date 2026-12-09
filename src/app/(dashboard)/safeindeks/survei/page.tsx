import type { Metadata } from "next";
import { SurveiPage } from "@/components/features/safeindeks/survei-page";

export const metadata: Metadata = { title: "Survei Rasa Aman Santri" };

export default function Page() {
  return <SurveiPage />;
}
