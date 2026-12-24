"use client";

import { useState } from "react";
import styles from "./halaman-depan.module.css";
import { useHalamanDepan } from "./halaman-depan-root";
import type { Baris } from "./isi";
import { MiniPayung } from "./mini-payung";

/** Lima langkah pertama pesantren. Tiap langkah yang ditandai membuka payung seperlima; tidak ada yang disimpan. */
export function LangkahPesantren({ steps, closing }: { steps: readonly Baris[]; closing: string }) {
  const { updateCue } = useHalamanDepan();
  const [done, setDone] = useState<readonly boolean[]>(() => steps.map(() => false));
  const count = done.filter(Boolean).length;
  const complete = count === steps.length;

  function toggle(index: number) {
    const next = done.map((on, i) => (i === index ? !on : on));
    setDone(next);
    updateCue({ steps: next.filter(Boolean).length });
  }

  return (
    <>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={step.title}>
            <button type="button" aria-pressed={done[index]} className={styles.step} onClick={() => toggle(index)}>
              <MiniPayung />
              <span>
                <span className={styles.stepTitle}>{step.title}</span> <span className={styles.stepText}>{step.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p role="status" className={styles.answer} data-on={complete ? "" : undefined}>
        {complete ? closing : `${count} dari ${steps.length} langkah`}
      </p>
    </>
  );
}
