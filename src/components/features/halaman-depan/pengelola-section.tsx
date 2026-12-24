import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { PENGELOLA } from "./isi";
import { LangkahPesantren } from "./langkah-pesantren";
import { Window } from "./window";

export function PengelolaSection() {
  return (
    <section id="pengelola" aria-labelledby="pengelola-judul" className={cn(styles.section, styles.cerah)}>
      <div className={cn(styles.sheet, styles.sheetIntro)} data-cover="">
        <h2 id="pengelola-judul" className={styles.heading}>
          {PENGELOLA.title}
        </h2>
        <p className={styles.lead}>{PENGELOLA.lead}</p>
      </div>
      <Window view="pengelola" className={styles.windowPaired} />
      <div className={cn(styles.sheet, styles.sheetControls)} data-cover="">
        <LangkahPesantren steps={PENGELOLA.steps} closing={PENGELOLA.done} />
      </div>
    </section>
  );
}
