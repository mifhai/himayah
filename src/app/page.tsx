import type { Metadata } from "next";
import { LandingPage } from "@/components/features/landing/landing-page";

// Rute ini sesegmen dengan layout akar, jadi pola judulnya tidak berlaku dan judul ditulis lengkap.
// Polanya sama dengan `formatPageTitle`, tetapi memakai nama baru produk, HIMAYAH; bagian aplikasi
// lain masih memakai `APP_NAME`.
export const metadata: Metadata = {
  title: "Sistem Informasi Perlindungan Santri dan Pesantren Ramah Anak — HIMAYAH",
  description:
    "HIMAYAH mendampingi pesantren membangun perlindungan santri, membuka jalan melapor yang aman, dan mengukur kemajuan menuju Pesantren Ramah Anak.",
};

export default function Page() {
  return <LandingPage />;
}
