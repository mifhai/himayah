"use client";

import { useEffect, useRef } from "react";
import { OCTAGRAM_24 } from "./geometry";
import styles from "./landing.module.css";
import { useLandingMotion } from "./landing-motion";

/** Kecepatan tambahan marquee terhadap kecepatan gulir (px/ms), dan batasnya. */
const SCROLL_BOOST = 2.4;
const MAX_BOOST = 4;

function PrincipleList({ items, hidden = false }: { items: readonly string[]; hidden?: boolean }) {
  return (
    <ul className={styles.marqueeGroup} aria-hidden={hidden || undefined}>
      {items.map((text) => (
        <li key={text} className={styles.marqueeItem}>
          <span>{text}</span>
          <svg viewBox="0 0 24 24" className={styles.marqueeStar} aria-hidden="true" focusable="false">
            <path d={OCTAGRAM_24} />
          </svg>
        </li>
      ))}
    </ul>
  );
}

/**
 * Marquee prinsip perlindungan. Geraknya animasi CSS; saat halaman digulir, lajunya dipercepat
 * sebentar lewat `playbackRate` lalu kembali pelan. Daftar kedua hanya salinan untuk sambungan
 * tanpa putus, jadi disembunyikan dari pembaca layar.
 */
export function PrinciplesMarquee({ items }: { items: readonly string[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { animate } = useLandingMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !animate || typeof track.getAnimations !== "function") return;

    let frame = 0;
    let visible = false;
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let rate = 1;
    let applied = 1;

    const apply = (value: number) => {
      const animation = track.getAnimations()[0];
      if (animation) animation.playbackRate = value;
      applied = value;
    };
    const loop = (now: number) => {
      const y = window.scrollY;
      const speed = Math.abs(y - lastY) / Math.max(now - lastTime, 1);
      lastY = y;
      lastTime = now;
      rate += (1 + Math.min(speed * SCROLL_BOOST, MAX_BOOST) - rate) * 0.08;
      if (Math.abs(rate - 1) < 0.01) {
        if (applied !== 1) apply(1);
        frame = 0;
        return;
      }
      if (Math.abs(rate - applied) > 0.02) apply(rate);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    const handleScroll = () => {
      if (visible && !frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) visible = entry.isIntersecting;
      if (!visible) lastY = window.scrollY;
    });

    observer.observe(track);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(frame);
      apply(1);
    };
  }, [animate]);

  return (
    <div className={styles.marquee}>
      <div ref={trackRef} className={styles.marqueeTrack}>
        <PrincipleList items={items} />
        <PrincipleList items={items} hidden />
      </div>
    </div>
  );
}
