"use client";

import type { PesantrenPublik } from "@/lib/himayah/demo/pelapor";
import { ExitButton, LeavingNotice, PublicFrame } from "./public-frame";
import { ReportForm } from "./report-form";
import { useQuickExit } from "./use-quick-exit";

/**
 * `/lapor`: formulir pengaduan daring ramah anak tanpa akun, lewat tautan atau kode QR pesantren (LP-2), dengan pilihan
 * langsung ke Kankemenag (LP-8). Fitur PRD LP-2, LP-5, LP-8; tanpa `FeatureTag` di layar santri.
 */
export function LaporPage({ pesantren }: { pesantren: PesantrenPublik }) {
  const { leaving, leave } = useQuickExit();
  return (
    <PublicFrame
      mode="daring"
      eyebrow={pesantren.nama}
      title="Laporkan"
      description="Ceritakan apa yang terjadi. Tanpa nama juga boleh."
      action={<ExitButton mode="daring" onExit={leave} />}
    >
      {leaving ? <LeavingNotice /> : <ReportForm mode="daring" pesantren={pesantren} onFinish={leave} />}
    </PublicFrame>
  );
}
