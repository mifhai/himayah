import { ArrowRightIcon } from "@/components/icons";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import { HERO_LEAD, HERO_TAGLINE, SAPA_129, TELEPONTREN } from "./content";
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
            <MagneticLink href="/lapor" size="lg" icon={<ArrowRightIcon size={18} />}>
              Laporkan
            </MagneticLink>
            <MagneticLink href="/lacak" size="lg" variant="light">
              Cek laporan
            </MagneticLink>
          </div>
          {LAPORAN_DITERIMA_PETUGAS ? null : (
            <p className={cn(styles.heroNotice, styles.heroIntro)} style={cssVars({ "--d": 1350 })}>
              Situs percobaan: laporan di sini <strong>belum dibaca petugas</strong>. Butuh pertolongan sekarang? Kirim WhatsApp ke{" "}
              <a href={TELEPONTREN.href} target="_blank" rel="noopener noreferrer">
                {TELEPONTREN.name} {TELEPONTREN.number}
              </a>{" "}
              atau telepon <a href={SAPA_129.href}>{SAPA_129.name}</a>.
            </p>
          )}
        </div>
      </div>

      <a href="#prinsip" className={cn(styles.scrollCue, styles.heroIntro)} style={cssVars({ "--d": 1600 })}>
        <span aria-hidden="true" className={styles.scrollCueLine} />
        Gulir untuk menjelajah
      </a>
    </HeroScene>
  );
}
