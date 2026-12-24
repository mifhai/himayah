"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";

/** `auto` mengikuti pengaturan perangkat; `on` dan `off` pilihan pengguna lewat tombol di kepala halaman. */
type MotionChoice = "auto" | "on" | "off";

interface LandingMotion {
  /** Gerak yang berjalan sendiri (partikel, marquee, gambar satgas) boleh diputar */
  animate: boolean;
  toggle: () => void;
}

const LandingMotionContext = createContext<LandingMotion>({ animate: false, toggle: () => {} });

/**
 * Akar landing page. `data-motion` dibaca CSS, jadi pilihan gerak berlaku sejak HTML pertama
 * tampil, sebelum JavaScript berjalan.
 */
export function LandingMotionRoot({ className, children }: { className?: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<MotionChoice>("auto");
  const animate = choice === "on" || (choice === "auto" && !reduced);
  const toggle = useCallback(() => setChoice(animate ? "off" : "on"), [animate]);
  const value = useMemo(() => ({ animate, toggle }), [animate, toggle]);

  return (
    <LandingMotionContext.Provider value={value}>
      <div data-landing="" data-motion={choice} className={cn(styles.root, className)}>
        {children}
      </div>
    </LandingMotionContext.Provider>
  );
}

export function useLandingMotion(): LandingMotion {
  return useContext(LandingMotionContext);
}
