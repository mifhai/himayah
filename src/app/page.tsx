import type { Metadata, Viewport } from "next";
import { HalamanDepanPage } from "@/components/features/halaman-depan/halaman-depan-page";
import { IMAGES } from "@/lib/constants/images";

// Rute ini sesegmen dengan layout akar, jadi pola judulnya tidak berlaku dan judul ditulis lengkap.
// Polanya sama dengan `formatPageTitle`, tetapi memakai nama baru produk, HIMAYAH; bagian aplikasi
// lain masih memakai `APP_NAME`.
const TITLE = "Sistem Informasi Perlindungan Santri dan Pesantren Ramah Anak — HIMAYAH";
const DESCRIPTION =
  "Sistem Kementerian Agama untuk melindungi santri dari kekerasan. Nomor pertolongan, langkah untuk orang tua dan pesantren, dan batas waktu penanganan.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // Pratinjau tautan butuh alamat lengkap. Domainnya sama dengan yang tertulis di README bagian Deploy.
  metadataBase: new URL("https://pesantren.kemenag.go.id"),
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "HIMAYAH",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: IMAGES.berbagi, width: 1200, height: 630, alt: "Seorang santri berdiri di bawah payung hijau di tengah hujan." }],
  },
  twitter: { card: "summary_large_image" },
};

/** Bilah peramban di ponsel ikut warna langit di bagian pembuka (`--depan-hujan`). */
export const viewport: Viewport = { themeColor: "#d2dfda" };

export default function Page() {
  return <HalamanDepanPage />;
}
