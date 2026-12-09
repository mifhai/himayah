"use client";

import { useEffect, useRef } from "react";
import { useLandingMotion } from "@/components/features/landing/landing-motion";
import {
  createParticleField,
  type ParticleField,
  type PlaceSymbol,
} from "@/components/features/landing/particle-field";

/** Tinggi bilah logo di atas panel dan bagian bawah pita yang tertutup lembar form di ponsel (px). */
const BAR_HEIGHT = 72;
const SHEET_OVERLAP = 28;

/**
 * Di layar lebar panelnya setinggi layar: simbol di bagian atas, kalimat di bawahnya. Di ponsel panelnya
 * pita pendek di atas form, jadi simbol mengisi ruang di antara bilah logo dan lembar form.
 */
const placeInPanel: PlaceSymbol = ({ width, height }) => {
  if (window.matchMedia("(min-width: 1024px)").matches) {
    return { cx: width * 0.5, cy: height * 0.4, radius: Math.min(width * 0.3, height * 0.26) };
  }
  const room = height - BAR_HEIGHT - SHEET_OVERLAP;
  return { cx: width * 0.5, cy: BAR_HEIGHT + room / 2, radius: Math.max(40, Math.min(width * 0.3, room / 2 - 6)) };
};

/** Kanvas partikel di panel halaman masuk. Kursor dibaca dari induknya, jadi kanvas tidak menghalangi klik. */
export function LoginSymbol({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<ParticleField | null>(null);
  const { animate } = useLandingMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const field = createParticleField(canvas, host, placeInPanel);
    fieldRef.current = field;
    return () => {
      field?.destroy();
      fieldRef.current = null;
    };
  }, []);

  useEffect(() => {
    fieldRef.current?.setAnimate(animate);
  }, [animate]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
