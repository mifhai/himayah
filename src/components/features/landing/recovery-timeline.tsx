"use client";

import { useEffect, useRef } from "react";
import type { RecoveryStep } from "./content";
import styles from "./landing.module.css";
import { useLandingMotion } from "./landing-motion";

/** Garis tergambar sampai titik ini dari atas layar (bagian dari tinggi layar). */
const DRAW_LINE_AT = 0.62;

/**
 * Alur yang menggambar dirinya saat digulir: garis emas memanjang mengikuti gulir, dan tiap
 * langkah menyala saat garisnya sampai. Tanpa gerak, garis dan semua langkah tampil penuh.
 */
export function RecoveryTimeline({ steps }: { steps: readonly RecoveryStep[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { animate } = useLandingMotion();

  useEffect(() => {
    const root = rootRef.current;
    const rail = root?.querySelector<HTMLElement>("[data-timeline-rail]");
    if (!root || !rail) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-timeline-step]"));
    const lastMarker = items.at(-1)?.querySelector<HTMLElement>("[data-timeline-marker]") ?? null;
    const setActive = (item: HTMLElement, active: boolean) => {
      const value = active ? "true" : "false";
      if (item.dataset.active !== value) item.dataset.active = value;
    };
    /** Garis berhenti tepat di titik langkah terakhir. */
    const fitRail = () => {
      if (!lastMarker) return;
      const markerRect = lastMarker.getBoundingClientRect();
      const bottom = root.getBoundingClientRect().bottom - (markerRect.top + markerRect.height / 2);
      rail.style.bottom = `${Math.max(0, bottom)}px`;
    };

    if (!animate) {
      fitRail();
      root.style.setProperty("--progress", "1");
      items.forEach((item) => setActive(item, true));
      const observer = new ResizeObserver(fitRail);
      observer.observe(root);
      return () => observer.disconnect();
    }

    /** Letak titik tiap langkah di sepanjang garis, 0 sampai 1. Garis dan titik diukur dari lintasan yang sama. */
    let markers: number[] = [];
    let frame = 0;
    const measure = () => {
      const { top, height } = rail.getBoundingClientRect();
      markers = items.map((item) => {
        const marker = item.querySelector<HTMLElement>("[data-timeline-marker]");
        if (!marker) return 1;
        const rect = marker.getBoundingClientRect();
        return (rect.top + rect.height / 2 - top) / (height || 1);
      });
    };
    const update = () => {
      frame = 0;
      const rect = rail.getBoundingClientRect();
      const progress = Math.min(Math.max((window.innerHeight * DRAW_LINE_AT - rect.top) / (rect.height || 1), 0), 1);
      root.style.setProperty("--progress", progress.toFixed(4));
      items.forEach((item, index) => setActive(item, progress >= (markers[index] ?? 1) - 0.001));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resizeObserver = new ResizeObserver(() => {
      fitRail();
      measure();
      schedule();
    });

    fitRail();
    measure();
    update();
    resizeObserver.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [animate]);

  return (
    <div ref={rootRef} className={styles.timeline}>
      <div aria-hidden="true" data-timeline-rail="" className={styles.timelineRail}>
        <span className={styles.timelineFill} />
        <span className={styles.timelineHead} />
      </div>
      <ol className={styles.timelineList}>
        {steps.map((step, index) => (
          <li key={step.title} data-timeline-step="" className={styles.timelineStep}>
            <span aria-hidden="true" data-timeline-marker="" className={styles.timelineMarker}>
              {index + 1}
            </span>
            <div>
              <p className={styles.timelineLabel}>{step.label}</p>
              <h3 className={styles.timelineTitle}>{step.title}</h3>
              <p className={styles.timelineText}>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
