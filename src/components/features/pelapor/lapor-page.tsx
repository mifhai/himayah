"use client";

import type { Pesantren } from "@/lib/himayah/demo/pesantren";
import { ExitButton, LeavingNotice, PublicFrame } from "./public-frame";
import { ReportForm } from "./report-form";
import { useQuickExit } from "./use-quick-exit";

/**
 * `/lapor`: formulir lapor ramah anak tanpa akun (PRD fitur 1), lewat tautan umum atau kode QR papan informasi
 * pesantren. Tanpa `FeatureTag` di layar, supaya tidak membingungkan anak.
 */
export function LaporPage({ pesantren }: { pesantren?: Pesantren }) {
  const { leaving, leave } = useQuickExit();
  return (
    <PublicFrame
      mode="daring"
      eyebrow={pesantren?.nama}
      title="Laporkan"
      description="Ceritakan apa yang terjadi di pesantren. Tanpa nama juga boleh."
      action={<ExitButton mode="daring" onExit={leave} />}
    >
      {leaving ? <LeavingNotice /> : <ReportForm mode="daring" pesantren={pesantren} onFinish={leave} />}
    </PublicFrame>
  );
}
