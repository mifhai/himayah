import type { Metadata } from "next";
import { LoginPage } from "@/components/features/login/login-page";

// Halaman masuk memakai nama baru produk, HIMAYAH, seperti landing page, jadi judulnya ditulis lengkap
// tanpa pola `APP_NAME` dari layout akar.
export const metadata: Metadata = {
  title: { absolute: "Masuk — HIMAYAH" },
  description:
    "Masuk ke HIMAYAH, Sistem Informasi Perlindungan Santri dan Pesantren Ramah Anak, untuk pengelola pesantren dan petugas Kementerian Agama.",
};

export default function Page() {
  return <LoginPage />;
}
