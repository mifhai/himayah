import { ArrowRightIcon } from "@/components/icons";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { SATGAS, TIDAK_DITAWAR } from "./isi";
import { TahapSatgas } from "./tahap-satgas";
import { Window } from "./window";

export function SatgasSection() {
  return (
    <>
      <section id="satgas" aria-labelledby="satgas-judul" className={cn(styles.section, styles.malam)}>
        <div className={cn(styles.sheet, styles.sheetIntro)} data-cover="">
          <h2 id="satgas-judul" className={styles.heading}>
            {SATGAS.title}
          </h2>
          <p className={styles.lead}>{SATGAS.lead}</p>
        </div>
        <Window view="satgas" className={styles.windowPaired} />
        <div className={cn(styles.sheet, styles.sheetControls)} data-cover="">
          <TahapSatgas steps={SATGAS.steps} />
          <p className={styles.note}>
            <HoverPrefetchLink href="/login" className={styles.button}>
              Masuk untuk petugas
              <ArrowRightIcon size={18} />
            </HoverPrefetchLink>
            <span>Dasbornya masih percobaan dan berisi data contoh.</span>
          </p>
        </div>
      </section>

      <section aria-label="Yang tidak ditawar" className={cn(styles.section, styles.malam, styles.firm)}>
        <Window view="tegas" />
        <div className={styles.sheet} data-cover="">
          <p className={styles.statement}>{TIDAK_DITAWAR.text}</p>
          <p className={styles.source}>{TIDAK_DITAWAR.source}</p>
        </div>
      </section>
    </>
  );
}
