import Link from "next/link";
import { HalamanDepanRoot } from "@/components/features/halaman-depan/halaman-depan-root";
import { MotionButton } from "@/components/features/halaman-depan/motion-button";
import { PayungCanvas } from "@/components/features/halaman-depan/payung-canvas";
import { PayungStill } from "@/components/features/halaman-depan/payung-still";
import { AppLogo } from "@/components/layout/app-logo";
import { HelpBar } from "@/components/layout/help-bar";
import { KONTAK } from "@/lib/himayah/kontak";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import { LoginClock } from "./login-clock";
import { LoginForm } from "./login-form";
import styles from "./login.module.css";

/**
 * Halaman masuk di `/login`, sambungan dari bagian Satgas di halaman depan: malam yang sama, payung jam yang sama,
 * dengan formulir di tempat teksnya. Di ponsel payungnya di atas dan formulirnya di lembar kertas bertepi payung.
 * Adegan 3D, huruf, dan tombol jeda geraknya milik halaman depan.
 */
export function LoginPage() {
  return (
    <HalamanDepanRoot className={cn(styles.page, "font-sans antialiased")}>
      <PayungCanvas />
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="HIMAYAH, ke halaman depan">
          <AppLogo tone="reversed" className={styles.logo} eager decorative />
        </Link>
        <MotionButton />
      </header>

      <div data-view="masuk" aria-hidden="true" className={styles.window}>
        <PayungStill view="masuk" />
      </div>
      <LoginClock className={styles.clock} note="Satu putaran payung ini 24 jam, batas waktu memastikan korban aman." />

      <main className={styles.sheet}>
        <h1 className={styles.title}>Masuk</h1>
        <p className={styles.intro}>Untuk petugas satgas yang punya akun.</p>
        <LoginForm />
        <p className={styles.report}>
          {LAPORAN_DITERIMA_PETUGAS ? (
            <>
              Mau melapor? Tidak perlu masuk, langsung buka <Link href="/lapor">halaman lapor</Link>.
            </>
          ) : (
            <>
              Mau melapor? Tidak perlu akun. Hubungi salah satu nomor di bawah, karena{" "}
              <Link href="/lapor">formulir lapor di sini</Link> masih percobaan.
            </>
          )}
        </p>
      </main>
      <HelpBar contacts={KONTAK} />
    </HalamanDepanRoot>
  );
}
