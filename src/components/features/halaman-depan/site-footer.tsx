import { AppLogo } from "@/components/layout/app-logo";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import styles from "./halaman-depan.module.css";
import { DASAR, PEMBACA, TAGLINE } from "./isi";

/** Tahun di baris hak cipta; halaman ini statis, jadi dihitung saat dibangun. */
const YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className={styles.footer} data-cover="always">
      <div className={styles.footerInner}>
        <p className={styles.footerTagline}>{TAGLINE}</p>
        <div className={styles.footerGrid}>
          <div className={styles.footerAbout}>
            <AppLogo tone="reversed" className={styles.logo} />
            <p>{DASAR.meaning}</p>
            <p>{DASAR.scope}</p>
            <p>{DASAR.basis}</p>
          </div>
          <nav aria-label="Bagian halaman">
            <ul className={styles.footerLinks}>
              {PEMBACA.map((reader) => (
                <li key={reader.id}>
                  <a href={`#${reader.id}`}>{reader.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Halaman lain">
            <ul className={styles.footerLinks}>
              <li>
                <HoverPrefetchLink href="/login">Masuk untuk petugas</HoverPrefetchLink>
              </li>
              <li>
                <a href="#atas">Kembali ke atas</a>
              </li>
            </ul>
          </nav>
        </div>
        <p className={styles.footerOwner}>
          © {YEAR} {DASAR.owner}
        </p>
      </div>
    </footer>
  );
}
