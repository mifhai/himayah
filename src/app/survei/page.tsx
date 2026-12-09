import type { Metadata } from "next";
import { SurveiPage } from "@/components/features/pelapor/survei-page";
import { SURVEI_TOKEN, pesantrenFromKode } from "@/lib/himayah/demo/pelapor";

// Survei Rasa Aman Santri tanpa nama (IX-4), tanpa akun dan tanpa RoleGate. Token pesantren tercetak di kertas dan QR,
// mis. `/survei?t=DH26-GANJIL`; tanpa token, prototipe mengisi token contoh.
export const metadata: Metadata = { title: "Survei Rasa Aman" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { t } = await searchParams;
  return (
    <SurveiPage
      token={typeof t === "string" && t.trim() ? t.trim().toUpperCase() : SURVEI_TOKEN.kode}
      pesantren={pesantrenFromKode(SURVEI_TOKEN.pesantrenId)}
    />
  );
}
