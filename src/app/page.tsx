import type { Metadata } from "next";
import { LandingPage } from "@/components/features/landing/landing-page";
import { formatPageTitle } from "@/lib/page-title";

// Rute ini sesegmen dengan layout akar, jadi pola judulnya tidak berlaku dan judul ditulis lengkap.
export const metadata: Metadata = {
  title: formatPageTitle("Sistem Informasi Pesantren Ramah Anak"),
  description:
    "SIRAMA mendampingi pesantren membangun perlindungan santri, membuka jalan melapor yang aman, dan mengukur kemajuan menuju Pesantren Ramah Anak.",
};

export default function Page() {
  return <LandingPage />;
}
