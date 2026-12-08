import { PhoneIcon, WhatsappIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import {
  FAQS,
  HELP_CONTACTS,
  LEVELS,
  LEVELS_INTRO,
  RECOVERY_INTRO,
  RECOVERY_STEPS,
} from "./content";
import { cssVars, LANDING_CONTAINER } from "./css-vars";
import { FaqAccordion } from "./faq-accordion";
import { domePath } from "./geometry";
import styles from "./landing.module.css";
import { LevelsStaircase } from "./levels-staircase";
import { MagneticLink } from "./magnetic-link";
import { RecoveryTimeline } from "./recovery-timeline";
import { SplitWords } from "./split-words";
import { StarLattice } from "./star-lattice";

const ROSETTE_PETALS = Array.from({ length: 16 }, (_, index) => index * 22.5);

/** Hiasan roset enam belas kelopak yang berputar sangat pelan. */
function Rosette({ className }: { className?: string }) {
  return (
    <svg viewBox="-130 -130 260 260" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="0.8">
        <circle r="124" />
        <circle r="92" />
        <circle r="30" />
        {ROSETTE_PETALS.map((angle) => (
          <ellipse key={angle} rx="16" ry="62" cy="-62" transform={`rotate(${angle})`} />
        ))}
        <path d="M0 -118 L83.4 -83.4 L118 0 L83.4 83.4 L0 118 L-83.4 83.4 L-118 0 L-83.4 -83.4 Z" />
        <path d="M-83.4 -83.4 H83.4 V83.4 H-83.4 Z M0 -118 L118 0 L0 118 L-118 0 Z" />
      </g>
    </svg>
  );
}

export function RecoverySection() {
  return (
    <section id="alur" aria-labelledby="alur-title" className={cn(styles.onDeep, "scroll-mt-10")}>
      <div className={cn(LANDING_CONTAINER, "grid gap-14 lg:grid-cols-12 lg:gap-12")}>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className={cn(styles.eyebrow, styles.eyebrowOnDeep, styles.reveal)} data-reveal="">
              Alur penanganan
            </p>
            <h2 id="alur-title" className={cn(styles.sectionTitle, styles.revealWords)} data-reveal="">
              <SplitWords parts={[{ text: "Dari laporan" }, { text: "sampai pulih", emphasis: true }]} />
            </h2>
            <p
              className={cn(styles.lead, styles.leadOnDeep, styles.reveal, "mt-6 max-w-md")}
              style={cssVars({ "--i": 2 })}
              data-reveal=""
            >
              {RECOVERY_INTRO}
            </p>
            <Rosette className={styles.rosette} />
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <RecoveryTimeline steps={RECOVERY_STEPS} />
        </div>
      </div>
    </section>
  );
}

export function LevelsSection() {
  return (
    <section id="jenjang" aria-labelledby="jenjang-title" className={cn(styles.sheet, "scroll-mt-10")}>
      <div className={LANDING_CONTAINER}>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className={cn(styles.eyebrow, styles.reveal)} data-reveal="">
              Lima jenjang
            </p>
            <h2 id="jenjang-title" className={cn(styles.sectionTitle, styles.revealWords)} data-reveal="">
              <SplitWords parts={[{ text: "Tumbuh selangkah" }, { text: "demi selangkah.", emphasis: true }]} />
            </h2>
          </div>
          <p
            className={cn(styles.lead, styles.reveal, "lg:col-span-4 lg:col-start-9 lg:self-end")}
            style={cssVars({ "--i": 2 })}
            data-reveal=""
          >
            {LEVELS_INTRO}
          </p>
        </div>
        <LevelsStaircase levels={LEVELS} />
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section id="tanya-jawab" aria-labelledby="tanya-jawab-title" className={cn(styles.plain, "scroll-mt-24")}>
      <div className={cn(LANDING_CONTAINER, "grid gap-10 lg:grid-cols-12 lg:gap-12")}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className={cn(styles.eyebrow, styles.reveal)} data-reveal="">
              Tanya jawab
            </p>
            <h2 id="tanya-jawab-title" className={cn(styles.sectionTitle, styles.revealWords)} data-reveal="">
              <SplitWords parts={[{ text: "Yang sering" }, { text: "ditanyakan", emphasis: true }]} />
            </h2>
            <p className={cn(styles.lead, styles.reveal, "mt-6")} style={cssVars({ "--i": 2 })} data-reveal="">
              Belum menemukan jawabannya? Layanan bantuan di bawah siap mendengarkan.
            </p>
          </div>
        </div>
        <div className={cn(styles.reveal, "lg:col-span-7 lg:col-start-6")} data-reveal="">
          <FaqAccordion items={FAQS} />
        </div>
      </div>
    </section>
  );
}

const CONTACT_ICONS = { whatsapp: WhatsappIcon, phone: PhoneIcon } as const;

export function HelpSection() {
  return (
    <section id="bantuan" aria-labelledby="bantuan-title" className={cn(styles.plain, styles.helpSection, "scroll-mt-24")}>
      <div className={LANDING_CONTAINER}>
        <div className={cn(styles.helpCard, styles.reveal)} data-reveal="">
          <StarLattice id="help-lattice" cell={72} className={styles.helpLattice} />
          <svg viewBox="0 0 400 420" className={styles.helpDome} aria-hidden="true" focusable="false">
            <path d={domePath(200, 420, 170, 380)} />
            <path d={domePath(200, 420, 120, 290)} />
          </svg>

          <div className="relative grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p className={cn(styles.eyebrow, styles.eyebrowOnDeep)}>Bantuan</p>
              <h2 id="bantuan-title" className={styles.sectionTitle}>
                Anda <em className={styles.emphasis}>tidak sendiri.</em>
              </h2>
              <p className={cn(styles.lead, styles.leadOnDeep, "mt-6")}>
                Jika Anda atau santri yang Anda kenal mengalami, melihat, atau mendengar kekerasan, ceritakan kepada
                orang yang Anda percaya dan hubungi layanan berikut.
              </p>
              <p className={styles.helpNote}>
                Bila ada bahaya yang mengancam saat ini, segera minta pertolongan orang terdekat yang dapat dipercaya.
              </p>
            </div>
            <ul className="grid gap-4 lg:col-span-6 lg:col-start-7 lg:gap-5">
              {HELP_CONTACTS.map((contact) => {
                const Icon = CONTACT_ICONS[contact.kind];
                return (
                  <li key={contact.name} className={styles.contactTile}>
                    <div className="flex items-center gap-3">
                      <span className={styles.contactIcon}>
                        <Icon size={22} />
                      </span>
                      <div>
                        <p className={styles.contactName}>{contact.name}</p>
                        <p className={styles.contactChannel}>{contact.channel}</p>
                      </div>
                    </div>
                    <p className={styles.contactNumber}>{contact.number}</p>
                    {contact.detail ? <p className={styles.contactDetail}>{contact.detail}</p> : null}
                    <MagneticLink
                      href={contact.href}
                      external={contact.kind === "whatsapp"}
                      className={styles.contactAction}
                    >
                      {contact.action}
                    </MagneticLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
