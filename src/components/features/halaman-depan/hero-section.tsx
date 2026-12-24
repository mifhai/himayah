import { ArrowDownIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { PEMBACA, PEMBUKA } from "./isi";
import { Window } from "./window";

export function HeroSection() {
  return (
    <section id="atas" aria-labelledby="judul" className={cn(styles.section, styles.hero)}>
      <div className={styles.heroText}>
        <h1 id="judul" className={styles.title}>
          {PEMBUKA.title.map((line) => (
            <span key={line} className={styles.titleLine}>
              {line}{" "}
            </span>
          ))}
        </h1>
        <p className={styles.heroLead}>
          {PEMBUKA.lead} <span className={styles.heroMeaning}>{PEMBUKA.meaning}</span>
        </p>
      </div>
      <Window view="pembuka" className={styles.heroWindow} />
      <nav aria-labelledby="pembaca" className={cn(styles.sheet, styles.readers)} data-cover="">
        <h2 id="pembaca" className={styles.readersTitle}>
          Kamu datang sebagai
        </h2>
        <ul className={styles.readersList}>
          {PEMBACA.map((reader) => (
            <li key={reader.id}>
              <a href={`#${reader.id}`} className={styles.reader}>
                <span className={styles.readerLabel}>{reader.label}</span>{" "}
                <span className={styles.readerHint}>{reader.hint}</span>
                <ArrowDownIcon size={20} className={styles.readerArrow} />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
