import { ArrowRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { MODULES, MODULES_INTRO, PRINCIPLES } from "./content";
import { cssVars, LANDING_CONTAINER } from "./css-vars";
import styles from "./landing.module.css";
import { ModuleVisual } from "./module-visuals";
import { PrinciplesMarquee } from "./principles-marquee";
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
          Dipegang di setiap langkah, dari membangun perlindungan sampai menangani laporan.
        </p>
      </div>
      <PrinciplesMarquee items={PRINCIPLES} />
    </section>
  );
}

export function ModulesSection() {
  return (
    <section id="modul" aria-labelledby="modul-title" className={cn(styles.sheet, "scroll-mt-10")}>
      <div className={LANDING_CONTAINER}>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className={cn(styles.eyebrow, styles.reveal)} data-reveal="">
              Tiga modul
            </p>
            <h2 id="modul-title" className={cn(styles.sectionTitle, styles.revealWords)} data-reveal="">
              <SplitWords parts={[{ text: "Satu sistem," }, { text: "tiga cara menjaga.", emphasis: true }]} />
            </h2>
          </div>
          <p
            className={cn(styles.lead, styles.reveal, "lg:col-span-4 lg:col-start-9 lg:self-end")}
            style={cssVars({ "--i": 2 })}
            data-reveal=""
          >
            {MODULES_INTRO}
          </p>
        </div>

        <ul className={styles.moduleList}>
          {MODULES.map((module, index) => {
            const titleId = `modul-${module.key}`;
            return (
              <li key={module.key} className={cn(styles.moduleItem, styles.reveal)} style={cssVars({ "--i": index })} data-reveal="">
                <TiltCard>
                  <article className={styles.moduleCard} aria-labelledby={titleId}>
                    <div className={styles.moduleVisual}>
                      <ModuleVisual kind={module.key} />
                      <span className={styles.moduleIndex} aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className={styles.moduleBody}>
                      <h3 id={titleId} className={styles.moduleName}>
                        <span className={styles.moduleNameSafe}>SAFE</span>
                        {module.suffix}
                      </h3>
                      <p className={styles.moduleTagline}>{module.tagline}</p>
                      <p className={styles.moduleText}>{module.description}</p>
                      <a href={module.link.href} className={styles.moduleLink}>
                        {module.link.label}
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
