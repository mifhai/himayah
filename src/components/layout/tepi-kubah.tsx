import { cn } from "@/lib/utils";

const TEPI = "radial-gradient(ellipse 50% 100% at 50% 0, var(--kubah) calc(100% - 0.5px), transparent) 50% 0 / 1.5rem 100%";

/** Tepi payung polos di bawah bidang gelap `bg-kubah`, untuk kepala halaman tanpa langkah. */
export function TepiKubah({ className }: { className?: string }) {
  return <div aria-hidden className={cn("-mt-px h-3 shrink-0 sm:h-4", className)} style={{ background: TEPI }} />;
}
