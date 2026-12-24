import type { Metadata } from "next";
import { TabletKiosk } from "@/components/features/pelapor/tablet-kiosk";
import { pesantrenFromKode } from "@/lib/himayah/pelapor";

export const metadata: Metadata = { title: "Mode Tablet" };

/**
 * Tablet bersama untuk santri tanpa HP, tanpa akun. Petugas membuka `/lapor/tablet?p=<NSPP>` sekali saat memasangnya;
 * sesudah itu santri tidak berpindah halaman, jadi riwayat browser tidak bertambah.
 */
export default async function Page({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { p } = await searchParams;
  return <TabletKiosk pesantren={pesantrenFromKode(p)} />;
}
