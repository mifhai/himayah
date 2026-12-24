"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import styles from "./halaman-depan.module.css";
import { useHalamanDepan } from "./halaman-depan-root";
import type { Stage } from "./payung/stage";

/**
 * Kanvas payung di belakang seluruh halaman. Hanya hiasan: semua isinya sudah ada di teks. Penggambarnya dimuat
 * sesudah halaman tampil; bila tidak bisa dijalankan, gambar diam (`PayungStill`) yang tampil.
 */
export function PayungCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const { animate, cue, sceneFailed, setSceneFailed } = useHalamanDepan();
  const latest = useEffectEvent(() => ({ animate, cue }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.closest<HTMLElement>("[data-halaman-depan]");
    if (!canvas || !root) return;
    let gone = false;

    import("./payung/stage")
      .then(({ createStage }) => {
        if (gone) return;
        stageRef.current = createStage(canvas, root, { ...latest(), onLost: () => setSceneFailed(true) });
        if (!stageRef.current) setSceneFailed(true);
      })
      .catch(() => {
        if (!gone) setSceneFailed(true);
      });

    return () => {
      gone = true;
      stageRef.current?.destroy();
      stageRef.current = null;
    };
  }, [setSceneFailed]);

  useEffect(() => stageRef.current?.setAnimate(animate), [animate]);
  useEffect(() => stageRef.current?.setCue(cue), [cue]);

  return <canvas ref={canvasRef} className={styles.canvas} hidden={sceneFailed} aria-hidden="true" />;
}
