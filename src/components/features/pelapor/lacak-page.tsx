"use client";

import { LacakPanel } from "./lacak-panel";
import { ExitButton, LeavingNotice, PublicFrame } from "./public-frame";
import { useQuickExit } from "./use-quick-exit";

/** `/lacak`: cek status laporan dengan kode lacak, tanpa akun (PRD fitur 2). Tanpa `FeatureTag` di layar pelapor. */
export function LacakPage() {
  const { leaving, leave } = useQuickExit();
  return (
    <PublicFrame
      mode="daring"
      title="Cek Laporan"
      description="Masukkan kode lacakmu untuk melihat kabar laporan dan membaca pesan dari petugas."
      action={<ExitButton mode="daring" onExit={leave} />}
    >
      {leaving ? <LeavingNotice /> : <LacakPanel mode="daring" />}
    </PublicFrame>
  );
}
