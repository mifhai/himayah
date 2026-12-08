"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./landing.module.css";
import { useLandingMotion } from "./landing-motion";
import { createParticleField, type ParticleField } from "./particle-field";

/** Lama animasi pembuka teks hero (ms): jeda terpanjang di hero.tsx ditambah durasi animasinya. */
const INTRO_DURATION = 3200;

/**
 * Bingkai hero: kanvas partikel dan `--hero-progress` (0 sampai 1 selama hero digulir keluar)
 * untuk paralaks siluet dan teks. Isinya dirender di server.
 */
export function HeroScene({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<ParticleField | null>(null);
  const { animate } = useLandingMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const field = createParticleField(canvas, section);
    fieldRef.current = field;
    return () => {
      field?.destroy();
      fieldRef.current = null;
    };
  }, []);

  useEffect(() => {
    fieldRef.current?.setAnimate(animate);
  }, [animate]);

  // Animasi pembuka teks hanya sekali. Setelah selesai, atau begitu gerak dijeda, tandai hero supaya
  // tombol Putar animasi tidak memutar ulang pembukanya dari awal.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!animate) {
      section.dataset.intro = "done";
      return;
    }
    const timer = window.setTimeout(() => {
      section.dataset.intro = "done";
    }, INTRO_DURATION);
    return () => window.clearTimeout(timer);
  }, [animate]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!animate) {
      section.style.removeProperty("--hero-progress");
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(Math.max(window.scrollY / (section.offsetHeight || 1), 0), 1);
      section.style.setProperty("--hero-progress", progress.toFixed(4));
    };
    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(frame);
    };
  }, [animate]);

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className={styles.hero}>
      <canvas ref={canvasRef} className={styles.heroCanvas} aria-hidden="true" />
      {children}
    </section>
  );
}
