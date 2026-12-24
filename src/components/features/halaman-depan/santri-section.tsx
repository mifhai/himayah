import { SAPA } from "@/lib/himayah/kontak";
import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { SANTRI, TIGA_ORANG } from "./isi";
import { TigaOrang } from "./tiga-orang";
import { Window } from "./window";

export function SantriSection() {
  return (
    <>
      <section id="santri" aria-labelledby="santri-judul" className={cn(styles.section, styles.lebat)}>
        <Window view="santri" />
        <div className={styles.sheet} data-cover="">
          <h2 id="santri-judul" className={styles.heading}>
            {SANTRI.title}
          </h2>
          {SANTRI.paragraphs.map((paragraph) => (
            <p key={paragraph} className={styles.lead}>
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section aria-labelledby="payungmu-judul" className={cn(styles.section, styles.teduh)}>
        <div className={cn(styles.sheet, styles.sheetIntro)} data-cover="">
          <h2 id="payungmu-judul" className={styles.heading}>
            {TIGA_ORANG.title}
          </h2>
          <p className={styles.lead}>{TIGA_ORANG.prompt}</p>
        </div>
        <Window view="tiga-orang" className={styles.windowPaired} />
        <div className={cn(styles.sheet, styles.sheetControls)} data-cover="">
          <TigaOrang isi={TIGA_ORANG} helpHref={SAPA.href} />
        </div>
      </section>
    </>
  );
}
