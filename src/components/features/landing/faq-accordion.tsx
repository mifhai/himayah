"use client";

import { useId, useState } from "react";
import { PlusIcon } from "@/components/icons";
import type { Faq } from "./content";
import styles from "./landing.module.css";

/** Nomor telepon bertanda hubung, mis. 0822-2666-1854. */
const PHONE_NUMBER = /(\d{3,4}(?:-\d{3,4})+)/;

/** Nomor telepon di dalam kalimat tidak dipotong di tanda hubungnya. */
function keepNumbersTogether(text: string) {
  return text
    .split(PHONE_NUMBER)
    .map((part, index) =>
      index % 2 === 1 ? (
        <span key={index} className="whitespace-nowrap">
          {part}
        </span>
      ) : (
        part
      )
    );
}

/** Tanya jawab yang bisa dibuka lebih dari satu sekaligus. Jawaban pertama terbuka sejak awal. */
export function FaqAccordion({ items }: { items: readonly Faq[] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const baseId = useId();

  function toggle(index: number) {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  return (
    <div className={styles.faq}>
      {items.map((item, index) => {
        const isOpen = open.has(index);
        const buttonId = `${baseId}-tanya-${index}`;
        const panelId = `${baseId}-jawab-${index}`;
        return (
          <div key={item.question} className={styles.faqItem} data-open={isOpen ? "true" : "false"}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className={styles.faqButton}
                onClick={() => toggle(index)}
              >
                <span>{item.question}</span>
                <span aria-hidden="true" className={styles.faqIcon}>
                  <PlusIcon size={20} />
                </span>
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} className={styles.faqPanel}>
              <div className={styles.faqPanelInner}>
                <p className={styles.faqAnswer}>{keepNumbersTogether(item.answer)}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
