import { ArrowDownIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { HERO_LEAD, HERO_TAGLINE } from "./content";
import { cssVars, LANDING_CONTAINER } from "./css-vars";
import { HeroScene } from "./hero-scene";
import styles from "./landing.module.css";
import { MagneticLink } from "./magnetic-link";
import { PesantrenSilhouette } from "./pesantren-silhouette";
import { SplitWords, type TextPart } from "./split-words";
import { StarLattice } from "./star-lattice";

const TITLE: readonly TextPart[] = [
  { text: "Setiap santri berhak" },
  { text: "merasa aman.", emphasis: true, breakBefore: true },
];

export function Hero() {
  return (
    <HeroScene>
      <div aria-hidden="true" className={styles.heroSky} />
      <StarLattice id="hero-lattice" className={styles.heroLattice} />
      <PesantrenSilhouette className={styles.heroSilhouette} />

      <div className={cn(LANDING_CONTAINER, styles.heroContent)}>
        <div className={styles.heroCopy}>
          <p className={cn(styles.eyebrow, styles.eyebrowOnDeep, styles.heroIntro)} style={cssVars({ "--d": 150 })}>
            Himayatu Tholabah
          </p>
          <h1 id="hero-title" className={styles.heroTitle}>
            <SplitWords parts={TITLE} mode="intro" />
          </h1>
          <p className={cn(styles.heroTagline, styles.heroIntro)} style={cssVars({ "--d": 800 })}>
            {HERO_TAGLINE}
          </p>
          <p className={cn(styles.heroLead, styles.heroIntro)} style={cssVars({ "--d": 950 })}>
            {HERO_LEAD}
          </p>
          <div className={cn(styles.heroActions, styles.heroIntro)} style={cssVars({ "--d": 1150 })}>
            <MagneticLink href="#modul" size="lg" icon={<ArrowDownIcon size={18} />} iconMotion="down">
              Kenali HIMAYAH
            </MagneticLink>
            <MagneticLink href="#bantuan" size="lg" variant="light">
              Butuh bantuan?
            </MagneticLink>
          </div>
        </div>
      </div>

      <a href="#prinsip" className={cn(styles.scrollCue, styles.heroIntro)} style={cssVars({ "--d": 1600 })}>
        <span aria-hidden="true" className={styles.scrollCueLine} />
        Gulir untuk menjelajah
      </a>
    </HeroScene>
  );
}
