import type { Metadata } from "next";
import { KasusDetailPage } from "@/components/features/kasus/kasus-detail-page";

/** Judul umum tanpa nomor kasus: judul tab tersimpan di riwayat browser. */
export const metadata: Metadata = { title: "Detail kasus" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <KasusDetailPage id={decodeURIComponent(id)} />;
}
