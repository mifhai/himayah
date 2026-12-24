"use client";

import styles from "./halaman-depan.module.css";
import { useHalamanDepan } from "./halaman-depan-root";
import type { Tahap } from "./isi";

/** Batas waktu penanganan. Memilih satu tahap mengisi payung di sampingnya seperti jarum jam yang berputar. */
export function TahapSatgas({ steps }: { steps: readonly Tahap[] }) {
  const { cue, updateCue } = useHalamanDepan();

  return (
    <ol className={styles.stages}>
      {steps.map((step, index) => (
        <li key={step.time}>
          <button
            type="button"
            aria-pressed={cue.stage === index}
            className={styles.stage}
            onClick={() => updateCue({ stage: index })}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") updateCue({ stage: index });
            }}
            onFocus={() => updateCue({ stage: index })}
          >
            <span className={styles.stageTime}>{step.time}</span> <span className={styles.stageText}>{step.text}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
