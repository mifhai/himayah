import type { Metadata } from "next";
import { ProfilPage } from "@/components/features/pengaturan/profil-page";

export const metadata: Metadata = { title: "Profil Pesantren" };

export default function Page() {
  return <ProfilPage />;
}
