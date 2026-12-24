import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import { SAPA_129, TELEPONTREN } from "@/components/features/landing/content";
import landing from "@/components/features/landing/landing.module.css";
import { instrumentSerif } from "@/components/features/landing/landing-fonts";
import { LandingLogo } from "@/components/features/landing/landing-logo";
import { LandingMotionRoot } from "@/components/features/landing/landing-motion";
import { MotionToggle } from "@/components/features/landing/motion-toggle";
import { StarLattice } from "@/components/features/landing/star-lattice";
import { cn } from "@/lib/utils";
import { LoginForm } from "./login-form";
import { LoginSymbol } from "./login-symbol";
import styles from "./login.module.css";

/**
 * Halaman masuk HIMAYAH di `/login`, sebahasa dengan landing page: panel hijau tua dengan simbol Naungan
 * dari partikel, dan form di atas kertas krem. Di bawah 1024px panelnya menjadi pita di atas form.
 * Warna, huruf judul, logo, dan tombol jeda gerak memakai milik landing page.
 */
export function LoginPage() {
  return (
    <LandingMotionRoot className={cn(instrumentSerif.variable, styles.page, "font-sans antialiased")}>
      <div className={styles.panel}>
        <div aria-hidden="true" className={styles.panelSky} />
        <StarLattice id="login-lattice" className={styles.panelLattice} />
        <LoginSymbol className={styles.panelCanvas} />

        <header className={styles.panelBar}>
          <Link href="/" className={landing.brand} aria-label="HIMAYAH, kembali ke beranda">
            <LandingLogo tone="reversed" className={styles.panelLogo} eager decorative />
          </Link>
          <MotionToggle />
        </header>

        <div className={styles.panelCopy}>
          <p className={cn(landing.eyebrow, landing.eyebrowOnDeep)}>Himayatu Tholabah</p>
          <p className={styles.statement}>
            Pesantren yang aman tumbuh dari <em className={landing.emphasis}>kepedulian bersama.</em>
          </p>
        </div>
      </div>

      <div className={styles.sheet}>
        <main className={styles.sheetMain}>
          <Link href="/" className={styles.back}>
            <ArrowLeftIcon size={16} />
            Kembali ke beranda
          </Link>

          <h1 className={styles.title}>
            Masuk ke <em className={landing.emphasis}>HIMAYAH</em>
          </h1>
          <p className={styles.intro}>
            Untuk petugas satgas yang punya akun. Mau melapor? Tidak perlu masuk, langsung buka{" "}
            <Link href="/lapor">halaman Laporkan</Link>.
          </p>

          <LoginForm />

          <p className={styles.help}>
            Butuh bantuan sekarang? Kirim pesan WhatsApp ke{" "}
            <a href={TELEPONTREN.href} target="_blank" rel="noopener noreferrer">
              {TELEPONTREN.name} {TELEPONTREN.number}
            </a>{" "}
            atau telepon <a href={SAPA_129.href}>{SAPA_129.name}</a>.
          </p>
        </main>

        <footer className={styles.owner}>Direktorat Jenderal Pesantren, Kementerian Agama Republik Indonesia</footer>
      </div>
    </LandingMotionRoot>
  );
}
