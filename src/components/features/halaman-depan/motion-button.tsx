"use client";

import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { useHalamanDepan } from "./halaman-depan-root";

/** Menjeda hujan dan semua gerak lain. Namanya tetap "Jeda gerak"; keadaannya dibacakan lewat `aria-pressed`. */
export function MotionButton({ className }: { className?: string }) {
  const { animate, toggleMotion } = useHalamanDepan();
  return (
    <button
      type="button"
      className={cn(styles.motionButton, className)}
      onClick={toggleMotion}
      aria-pressed={!animate}
      title={animate ? "Jeda gerak" : "Jalankan gerak"}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        {animate ? (
          <path d="M8 6v12M16 6v12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path d="M8.5 5.8v12.4L18.5 12z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        )}
      </svg>
      <span className="sr-only">Jeda gerak</span>
    </button>
  );
}
