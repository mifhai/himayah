"use client";

import type { PesantrenPublik } from "@/lib/himayah/demo/pelapor";
import { ExitButton, LeavingNotice, PublicFrame } from "./public-frame";
import { SurveiForm } from "./survei-form";
import { useQuickExit } from "./use-quick-exit";

/** `/survei`: Survei Rasa Aman Santri tanpa nama (IX-4). Tanpa `FeatureTag` di layar santri. */
export function SurveiPage({ token, pesantren }: { token: string; pesantren: PesantrenPublik }) {
  const { leaving, leave } = useQuickExit();
  return (
    <PublicFrame
      mode="daring"
      eyebrow={pesantren.nama}
      title="Survei Rasa Aman"
      description="Survei tanpa nama tentang rasa amanmu di pesantren."
      action={<ExitButton mode="daring" onExit={leave} />}
      submission="Jawaban survei"
    >
      {leaving ? <LeavingNotice /> : <SurveiForm initialToken={token} pesantren={pesantren} />}
    </PublicFrame>
  );
}
