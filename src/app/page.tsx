import type { Metadata } from "next";
import { LandingPage } from "@/components/features/landing/landing-page";

// Rute ini sesegmen dengan layout akar, jadi pola judulnya tidak berlaku dan judul ditulis lengkap.
// Polanya sama dengan `formatPageTitle`, tetapi memakai nama baru produk, HIMAYAH; bagian aplikasi
// lain masih memakai `APP_NAME`.
export const metadata: Metadata = {
  title: "Sistem Informasi Perlindungan Santri dan Pesantren Ramah Anak — HIMAYAH",
  description:
    "Laporkan kekerasan di pesantren dengan aman, tanpa nama pun boleh. Laporan langsung diterima satgas dan ditangani sampai korban pulih.",
};

export default function Page() {
  return <LandingPage />;
}
