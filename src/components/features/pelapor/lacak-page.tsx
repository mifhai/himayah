"use client";

import { LacakPanel } from "./lacak-panel";
import { ExitButton, LeavingNotice, PublicFrame } from "./public-frame";
import { useQuickExit } from "./use-quick-exit";

/** `/lacak`: cek status laporan dengan kode lacak, tanpa akun (PRD fitur 2). Tanpa `FeatureTag` di layar pelapor. */
export function LacakPage() {
  const { leaving, leave } = useQuickExit();
  return (
    <PublicFrame mode="daring" action={<ExitButton mode="daring" onExit={leave} />}>
      {leaving ? <LeavingNotice /> : <LacakPanel mode="daring" />}
    </PublicFrame>
  );
}
