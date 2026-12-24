import type { Metadata } from "next";
import { LaporPage } from "@/components/features/pelapor/lapor-page";
import { pesantrenFromKode } from "@/lib/himayah/pelapor";

export const metadata: Metadata = { title: "Laporkan" };

/** Halaman publik tanpa akun. Kode QR papan informasi memuat NSPP, mis. `/lapor?p=510032010187`; tanpa kode juga bisa. */
export default async function Page({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { p } = await searchParams;
  return <LaporPage pesantren={pesantrenFromKode(p)} />;
}
