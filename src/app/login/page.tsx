import type { Metadata } from "next";
import { LoginPage } from "@/components/features/login/login-page";

// Halaman masuk memakai nama baru produk, HIMAYAH, seperti landing page, jadi judulnya ditulis lengkap
// tanpa pola `APP_NAME` dari layout akar.
export const metadata: Metadata = {
  title: { absolute: "Masuk — HIMAYAH" },
  description:
    "Masuk ke HIMAYAH untuk petugas satgas yang menangani laporan kekerasan di pesantren. Melapor tidak memerlukan akun.",
};

export default function Page() {
  return <LoginPage />;
}
