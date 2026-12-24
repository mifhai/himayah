import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { PayungStill } from "./payung-still";
import type { ViewId } from "./payung/views";

/**
 * Celah tempat adegan payung terlihat. `data-view` memberi tahu panggung pemandangan mana yang tampil saat celah ini
 * di tengah layar. Di layar lebar celahnya menutupi seluruh bagian, di belakang teks.
 */
export function Window({ view, className }: { view: ViewId; className?: string }) {
  return (
    <div data-view={view} aria-hidden="true" className={cn(styles.window, className)}>
      <PayungStill view={view} />
    </div>
  );
}
