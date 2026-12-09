"use client";

import { cn } from "@/lib/utils";
import styles from "./landing.module.css";
import { PauseIcon, PlayIcon } from "./landing-icons";
import { useLandingMotion } from "./landing-motion";

/**
 * Tombol jeda dan putar untuk semua gerak yang berjalan sendiri, di kepala landing page dan di panel
 * halaman masuk. Namanya tetap "Jeda animasi"; keadaannya dibacakan lewat `aria-pressed`.
 */
export function MotionToggle({ className }: { className?: string }) {
  const { animate, toggle } = useLandingMotion();

  return (
    <button
      type="button"
      className={cn(styles.iconButton, className)}
      onClick={toggle}
      aria-pressed={!animate}
      title={animate ? "Jeda animasi" : "Putar animasi"}
    >
      {animate ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
      <span className="sr-only">Jeda animasi</span>
    </button>
  );
}
