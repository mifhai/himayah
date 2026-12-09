import type { Metadata } from "next";
import { RegisterPage } from "@/components/features/safelapor/register-page";

export const metadata: Metadata = { title: "Register Kasus" };

export default function Page() {
  return <RegisterPage />;
}
