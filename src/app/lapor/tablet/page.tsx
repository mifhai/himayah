import type { Metadata } from "next";
import { TabletKiosk } from "@/components/features/pelapor/tablet-kiosk";
import { pesantrenFromKode } from "@/lib/himayah/demo/pelapor";

// Tablet bersama di tempat netral (LP-3), tanpa akun dan tanpa RoleGate. Petugas membuka `/lapor/tablet?p=<NSPP>` sekali
// saat memasang tablet; sesudahnya santri tidak berpindah halaman, jadi riwayat browser tidak bertambah.
export const metadata: Metadata = { title: "Mode Tablet" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { p } = await searchParams;
  return <TabletKiosk pesantren={pesantrenFromKode(typeof p === "string" ? p : undefined)} />;
}
