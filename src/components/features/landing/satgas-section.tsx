import { ArrowRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { PRINCIPLES, SATGAS, SATGAS_INTRO } from "./content";
import { cssVars, LANDING_CONTAINER } from "./css-vars";
import styles from "./landing.module.css";
import { PrinciplesMarquee } from "./principles-marquee";
import { SatgasVisual } from "./satgas-visuals";
import { SplitWords } from "./split-words";
import { TiltCard } from "./tilt-card";

export function PrinciplesSection() {
  return (
    <section id="prinsip" aria-labelledby="prinsip-title" className={cn(styles.principles, "scroll-mt-24")}>
      <div className={cn(LANDING_CONTAINER, styles.principlesHeader)}>
        <h2 id="prinsip-title" className={cn(styles.eyebrow, styles.eyebrowOnDeep)}>
          Prinsip perlindungan
        </h2>
        <p className={styles.principlesNote}>
          Dipegang di setiap langkah, dari laporan diterima sampai korban pulih.
        </p>
      </div>
      <PrinciplesMarquee items={PRINCIPLES} />
    </section>
  );
}

export function SatgasSection() {
  return (
    <section id="satgas" aria-labelledby="satgas-title" className={cn(styles.sheet, "scroll-mt-10")}>
      <div className={LANDING_CONTAINER}>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className={cn(styles.eyebrow, styles.reveal)} data-reveal="">
              Yang menangani
            </p>
            <h2 id="satgas-title" className={cn(styles.sectionTitle, styles.revealWords)} data-reveal="">
              <SplitWords parts={[{ text: "Satu kasus," }, { text: "ditangani bersama.", emphasis: true }]} />
            </h2>
          </div>
          <p
            className={cn(styles.lead, styles.reveal, "lg:col-span-4 lg:col-start-9 lg:self-end")}
            style={cssVars({ "--i": 2 })}
            data-reveal=""
          >
            {SATGAS_INTRO}
          </p>
        </div>

        <ul className={styles.satgasList}>
          {SATGAS.map((satgas, index) => {
            const titleId = `satgas-${satgas.key}`;
            return (
              <li key={satgas.key} className={cn(styles.satgasItem, styles.reveal)} style={cssVars({ "--i": index })} data-reveal="">
                <TiltCard>
                  <article className={styles.satgasCard} aria-labelledby={titleId}>
                    <div className={styles.satgasVisual}>
                      <SatgasVisual kind={satgas.visual} />
                      <span className={styles.satgasIndex} aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className={styles.satgasBody}>
                      <p className={styles.satgasRole}>{satgas.role}</p>
                      <h3 id={titleId} className={styles.satgasName}>
                        {satgas.name}
                      </h3>
                      <p className={styles.satgasText}>{satgas.description}</p>
                      <a href={satgas.link.href} className={styles.satgasLink}>
                        {satgas.link.label}
                        <ArrowRightIcon size={16} />
                      </a>
                    </div>
                  </article>
                </TiltCard>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
