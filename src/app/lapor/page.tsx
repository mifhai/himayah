import type { Metadata } from "next";
import { LaporPage } from "@/components/features/pelapor/lapor-page";
import { pesantrenFromKode } from "@/lib/himayah/demo/pelapor";

// Halaman publik tanpa akun dan tanpa RoleGate (LP-2, LP-8). Kode pesantren dibaca dari tautan QR, mis.
// `/lapor?p=510032010187` (NSPP); tanpa kode, prototipe memakai PP Darul Hikmah.
export const metadata: Metadata = { title: "Laporkan" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { p } = await searchParams;
  return <LaporPage pesantren={pesantrenFromKode(typeof p === "string" ? p : undefined)} />;
}
