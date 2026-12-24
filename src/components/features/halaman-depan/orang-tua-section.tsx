import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { ORANG_TUA } from "./isi";
import { OrangTuaTabs } from "./orang-tua-tabs";
import { Window } from "./window";

export function OrangTuaSection() {
  return (
    <section id="orang-tua" aria-labelledby="orang-tua-judul" className={cn(styles.section, styles.mendung)}>
      <Window view="orang-tua" />
      <div className={styles.sheet} data-cover="">
        <h2 id="orang-tua-judul" className={styles.heading}>
          {ORANG_TUA.title}
        </h2>
        <OrangTuaTabs tabs={ORANG_TUA.tabs} />
      </div>
    </section>
  );
}
