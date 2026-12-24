"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { INITIAL_CUE, type Cue } from "./payung/cue";

/** `auto` mengikuti pengaturan perangkat; `on` dan `off` pilihan pembaca lewat tombol jeda. */
type MotionChoice = "auto" | "on" | "off";

interface HalamanDepan {
  animate: boolean;
  toggleMotion: () => void;
  /** Pilihan pembaca yang ikut mengubah payung */
  cue: Cue;
  updateCue: (change: Partial<Cue>) => void;
  /** Adegan 3D tidak bisa dijalankan di peramban ini */
  sceneFailed: boolean;
  setSceneFailed: (failed: boolean) => void;
}

const HalamanDepanContext = createContext<HalamanDepan | null>(null);

/**
 * Akar halaman depan. `data-motion` dibaca CSS, jadi pengaturan gerak perangkat berlaku sejak HTML pertama tampil,
 * sebelum JavaScript berjalan.
 */
export function HalamanDepanRoot({ className, children }: { className?: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<MotionChoice>("auto");
  const [cue, setCue] = useState<Cue>(INITIAL_CUE);
  const [sceneFailed, setSceneFailed] = useState(false);
  const animate = choice === "on" || (choice === "auto" && !reduced);
  const toggleMotion = useCallback(() => setChoice(animate ? "off" : "on"), [animate]);
  const updateCue = useCallback((change: Partial<Cue>) => setCue((current) => ({ ...current, ...change })), []);
  const value = useMemo(
    () => ({ animate, toggleMotion, cue, updateCue, sceneFailed, setSceneFailed }),
    [animate, toggleMotion, cue, updateCue, sceneFailed]
  );

  return (
    <HalamanDepanContext.Provider value={value}>
      <div data-halaman-depan="" data-motion={choice} className={cn(styles.root, className)}>
        {children}
      </div>
    </HalamanDepanContext.Provider>
  );
}

export function useHalamanDepan(): HalamanDepan {
  const value = useContext(HalamanDepanContext);
  if (!value) throw new Error("useHalamanDepan harus dipakai di dalam HalamanDepanRoot");
  return value;
}
