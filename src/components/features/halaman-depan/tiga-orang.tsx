"use client";

import styles from "./halaman-depan.module.css";
import { useHalamanDepan } from "./halaman-depan-root";
import type { TigaOrangIsi } from "./isi";
import { MiniPayung } from "./mini-payung";

/**
 * Latihan mengenali tiga orang dewasa yang dipercaya. Yang ditekan hanya "sudah terpikir": tidak ada nama yang
 * diketik, disimpan, atau dikirim.
 */
export function TigaOrang({ isi, helpHref }: { isi: TigaOrangIsi; helpHref: string }) {
  const { cue, updateCue } = useHalamanDepan();
  const count = cue.people.filter(Boolean).length;
  const complete = count === isi.people.length;

  function toggle(index: number) {
    const [first, second, third] = cue.people.map((on, i) => (i === index ? !on : on));
    updateCue({ people: [first ?? false, second ?? false, third ?? false] });
  }

  return (
    <>
      <ul className={styles.people}>
        {isi.people.map((label, index) => (
          <li key={label}>
            <button type="button" aria-pressed={cue.people[index]} className={styles.person} onClick={() => toggle(index)}>
              <MiniPayung />
              {label}
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className={styles.answer} data-on={complete ? "" : undefined}>
        {complete ? isi.done : `${count} dari ${isi.people.length} orang`}
      </p>
      <p className={styles.note}>
        <a href={helpHref} className={styles.inlineLink}>
          {isi.otherwise}
        </a>{" "}
        {isi.privacy}
      </p>
    </>
  );
}
