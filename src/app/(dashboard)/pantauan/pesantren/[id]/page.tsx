import type { Metadata } from "next";
import { PesantrenDetailPage } from "@/components/features/pantauan/pesantren-detail-page";

export const metadata: Metadata = { title: "Pesantren Pilot" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PesantrenDetailPage id={id} />;
}
