import type { Metadata, Viewport } from "next";
import { LoginPage } from "@/components/features/login/login-page";

// Halaman masuk memakai nama baru produk, HIMAYAH, seperti halaman depan, jadi judulnya ditulis lengkap
// tanpa pola `APP_NAME` dari layout akar.
export const metadata: Metadata = {
  title: { absolute: "Masuk — HIMAYAH" },
  description:
    "Masuk ke HIMAYAH untuk petugas satgas yang menangani laporan kekerasan di pesantren. Melapor tidak memerlukan akun.",
};

/** Bilah peramban di ponsel ikut warna malam halaman ini (`--depan-malam`). */
export const viewport: Viewport = { themeColor: "#0b3b2b" };

export default function Page() {
  return <LoginPage />;
}
