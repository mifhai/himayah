import type { Metadata } from "next";
import { CaseDetailPage } from "@/components/features/safelapor/case-detail-page";

/** Judul umum tanpa nomor kasus: judul tab tersimpan di riwayat browser. */
export const metadata: Metadata = { title: "Detail kasus" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CaseDetailPage id={decodeURIComponent(id)} />;
}
