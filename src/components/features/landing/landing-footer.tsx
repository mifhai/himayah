import Link from "next/link";
import { ArrowRightIcon, ArrowUpIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { HELP_CONTACTS, LANDING_NAV, LEGAL_BASIS } from "./content";
import { LANDING_CONTAINER } from "./css-vars";
import styles from "./landing.module.css";
import { LandingLogo } from "./landing-logo";
import { MagneticLink } from "./magnetic-link";
import { StarLattice } from "./star-lattice";

/** Tahun di baris hak cipta; halaman ini statis, jadi dihitung saat dibangun. */
const YEAR = new Date().getFullYear();

const EXPLORE_LINKS = [{ id: "prinsip", label: "Prinsip" }, ...LANDING_NAV.filter((item) => item.id !== "bantuan")];

const REPORT_LINKS = [
  { href: "/lapor", label: "Laporkan" },
  { href: "/lacak", label: "Cek laporan" },
  { href: "/login", label: "Masuk untuk satgas" },
];

export function LandingFooter() {
  return (
    <footer className={styles.footer}>
      <StarLattice id="footer-lattice" className={styles.footerLattice} />
      <div className={cn(LANDING_CONTAINER, "relative")}>
        <div className={styles.footerLead}>
          <p className={cn(styles.footerStatement, styles.reveal)} data-reveal="">
            Pesantren yang aman tumbuh dari <em className={styles.emphasis}>kepedulian bersama.</em>
          </p>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <MagneticLink href="/lapor" size="lg" icon={<ArrowRightIcon size={18} />}>
              Laporkan
            </MagneticLink>
            <MagneticLink href="#bantuan" size="lg" variant="light">
              Hubungi bantuan
            </MagneticLink>
          </div>
        </div>

        <div className={styles.footerGrid}>
          <div className="sm:col-span-2 lg:col-span-5">
            <LandingLogo tone="reversed" className={styles.footerLogo} />
            <p className={styles.footerMeaning}>
              HIMAYAH berasal dari <i>Himayatu Tholabah</i>, yang berarti perlindungan santri.
            </p>
            <p className={styles.footerOwner}>Direktorat Jenderal Pesantren, Kementerian Agama Republik Indonesia</p>
          </div>

          <nav aria-labelledby="footer-jelajahi" className="lg:col-span-2 lg:col-start-7">
            <h2 id="footer-jelajahi" className={styles.footerHeading}>
              Jelajahi
            </h2>
            <ul className={styles.footerLinks}>
              {EXPLORE_LINKS.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-laporan" className="lg:col-span-2">
            <h2 id="footer-laporan" className={styles.footerHeading}>
              Laporan
            </h2>
            <ul className={styles.footerLinks}>
              {REPORT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h2 className={styles.footerHeading}>Bantuan</h2>
            <ul className={styles.footerLinks}>
              {HELP_CONTACTS.map((contact) => (
                <li key={contact.name}>
                  <a
                    href={contact.href}
                    {...(contact.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : null)}
                  >
                    {contact.name}
                    <span className={styles.footerLinkMeta}>
                      {contact.channel} <span className="whitespace-nowrap">{contact.number}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className={styles.footerBasis}>Mengacu pada {LEGAL_BASIS}.</p>

        <div className={styles.footerBottom}>
          <p>© {YEAR} HIMAYAH, Direktorat Jenderal Pesantren</p>
          <a href="#top" className={styles.backToTop}>
            Kembali ke atas
            <ArrowUpIcon size={16} />
          </a>
        </div>
      </div>
      <p aria-hidden="true" className={styles.footerWordmark}>
        HIMAYAH
      </p>
    </footer>
  );
}
