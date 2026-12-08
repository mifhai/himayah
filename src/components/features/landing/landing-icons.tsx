import { createIcon } from "@/components/icons";

/* Ikon yang baru dipakai landing page, digambar dengan aturan set ikon. */

export const PauseIcon = createIcon("PauseIcon", {
  body: (
    <>
      <rect x="5.5" y="4" width="4.5" height="16" rx="1.75" />
      <rect x="14" y="4" width="4.5" height="16" rx="1.75" />
    </>
  ),
});

export const PlayIcon = createIcon("PlayIcon", {
  body: (
    <path d="M7 5.35v13.3a1.6 1.6 0 0 0 2.42 1.37l10.6-6.65a1.6 1.6 0 0 0 0-2.74L9.42 3.98A1.6 1.6 0 0 0 7 5.35z" />
  ),
});
