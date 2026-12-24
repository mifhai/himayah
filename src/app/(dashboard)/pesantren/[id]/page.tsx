import type { Metadata } from "next";
import { PesantrenDetailPage } from "@/components/features/pesantren/pesantren-detail-page";

export const metadata: Metadata = { title: "Detail pesantren" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PesantrenDetailPage id={decodeURIComponent(id)} />;
}
