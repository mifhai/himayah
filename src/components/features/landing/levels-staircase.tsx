"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import type { Level } from "./content";
import { cssVars } from "./css-vars";
import { OCTAGRAM_24 } from "./geometry";
import styles from "./landing.module.css";
import { useLandingMotion } from "./landing-motion";

/** Tinggi tiap anak tangga, persen dari tinggi panggung. */
const STEP_HEIGHTS = [28, 43, 58, 73, 88] as const;
/** Puncak anak tangga digambar bergeser ke kanan sejauh ini (px), jadi bintang ikut bergeser separuhnya. */
const TOP_FACE_SHIFT = 14;
/** Seberapa tinggi bintang melompat di atas anak tangga tertinggi yang dilewatinya (px). */
const HOP_HEIGHT = 56;

/**
 * Lima jenjang sebagai anak tangga yang bisa dipilih (pola tab). Bintang emas melompat ke anak
 * tangga yang dipilih, dan panel di sampingnya menjelaskan jenjang itu. Panah kanan atau atas
 * naik satu jenjang, kiri atau bawah turun, Home dan End ke ujung.
 */
export function LevelsStaircase({ levels }: { levels: readonly Level[] }) {
  const [selected, setSelected] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const placedRef = useRef<{ x: number; y: number } | null>(null);
  const { animate } = useLandingMotion();
  const level = levels[selected];

  function select(index: number, focus: boolean) {
    const next = (index + levels.length) % levels.length;
    setSelected(next);
    if (focus) stepRefs.current[next]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowRight: selected + 1,
      ArrowUp: selected + 1,
      ArrowLeft: selected - 1,
      ArrowDown: selected - 1,
      Home: 0,
      End: levels.length - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next, true);
  }

  useEffect(() => {
    const stage = stageRef.current;
    const orb = orbRef.current;
    if (!stage || !orb) return;

    const place = (hop: boolean) => {
      const step = stepRefs.current[selected];
      if (!step) return;
      const x = step.offsetLeft + step.offsetWidth / 2 + TOP_FACE_SHIFT / 2;
      const y = step.offsetTop;
      const from = placedRef.current;
      const to = `translate3d(${x}px, ${y}px, 0)`;
      orb.style.transform = to;
      orb.dataset.ready = "true";
      if (hop && animate && from && (from.x !== x || from.y !== y) && typeof orb.animate === "function") {
        // Lompatan sebelumnya yang belum selesai dibatalkan, supaya tidak bertumpuk saat jenjang dipilih cepat.
        orb.getAnimations().forEach((animation) => animation.cancel());
        const peak = Math.min(from.y, y) - HOP_HEIGHT;
        orb.animate(
          [
            { transform: `translate3d(${from.x}px, ${from.y}px, 0)`, easing: "cubic-bezier(0.22, 0.8, 0.36, 1)" },
            { transform: `translate3d(${(from.x + x) / 2}px, ${peak}px, 0)`, offset: 0.5, easing: "cubic-bezier(0.64, 0, 0.78, 0.2)" },
            { transform: to },
          ],
          { duration: 640 }
        );
      }
      placedRef.current = { x, y };
    };

    place(true);
    const observer = new ResizeObserver(() => place(false));
    observer.observe(stage);
    return () => observer.disconnect();
  }, [selected, animate]);

  return (
    <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:items-end lg:gap-16">
      <div className="lg:col-span-7">
        <div ref={stageRef} className={styles.stairs} data-reveal="">
          <div
            role="tablist"
            aria-label="Lima jenjang Pesantren Ramah Anak"
            className={styles.stairsRow}
            onKeyDown={handleKeyDown}
          >
            {levels.map((item, index) => (
              <button
                key={item.name}
                ref={(node) => {
                  stepRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`jenjang-tab-${index}`}
                aria-selected={index === selected}
                aria-controls="jenjang-panel"
                tabIndex={index === selected ? 0 : -1}
                className={styles.stairStep}
                style={cssVars({
                  "--i": index,
                  "--h": `${STEP_HEIGHTS[index] ?? 88}%`,
                  "--step-mix": `${92 - index * 10}%`,
                })}
                onClick={() => select(index, false)}
              >
                <span aria-hidden="true" className={styles.stairTop} />
                {index === levels.length - 1 ? <span aria-hidden="true" className={styles.stairSide} /> : null}
                <span className={styles.stairFace}>
                  <span aria-hidden="true" className={styles.stairNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.stairName}>{item.name}</span>
                </span>
              </button>
            ))}
          </div>
          <div ref={orbRef} aria-hidden="true" className={styles.stairOrb}>
            <span className={styles.stairOrbFloat}>
              <svg viewBox="0 0 24 24" className={styles.stairOrbStar} focusable="false">
                <path d={OCTAGRAM_24} />
              </svg>
            </span>
          </div>
        </div>
        <p className={styles.stairsHint}>Pilih anak tangga untuk melihat setiap jenjang.</p>
      </div>

      <div className="lg:col-span-5">
        <div
          role="tabpanel"
          id="jenjang-panel"
          aria-labelledby={`jenjang-tab-${selected}`}
          tabIndex={0}
          className={styles.levelPanel}
        >
          <div key={selected} className={styles.levelPanelContent}>
            <p className={styles.levelCount}>
              Jenjang {selected + 1} dari {levels.length}
            </p>
            <h3 className={styles.levelName}>{level?.name}</h3>
            <p className={styles.levelText}>{level?.description}</p>
          </div>
          <div aria-hidden="true" className={styles.levelMeter}>
            {levels.map((item, index) => (
              <span key={item.name} data-on={index <= selected ? "true" : "false"} />
            ))}
          </div>
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              className={styles.roundButton}
              onClick={() => select(selected - 1, false)}
              aria-label="Jenjang sebelumnya"
            >
              <ArrowLeftIcon size={18} />
            </button>
            <button
              type="button"
              className={styles.roundButton}
              onClick={() => select(selected + 1, false)}
              aria-label="Jenjang berikutnya"
            >
              <ArrowRightIcon size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
