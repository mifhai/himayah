import { cn } from "@/lib/utils";
import { ClosingSection } from "./closing-section";
import { hurufJudul } from "./fonts";
import styles from "./halaman-depan.module.css";
import { HalamanDepanRoot } from "./halaman-depan-root";
import { HelpBar } from "./help-bar";
import { HeroSection } from "./hero-section";
import { KONTAK } from "./isi";
import { OrangTuaSection } from "./orang-tua-section";
import { PayungCanvas } from "./payung-canvas";
import { PengelolaSection } from "./pengelola-section";
import { SantriSection } from "./santri-section";
import { SatgasSection } from "./satgas-section";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/**
 * Halaman depan HIMAYAH di `/`. Gagasannya satu: payung. Tiap pembaca (santri, orang tua, pengelola, satgas) melihat
 * payung yang sama dari sudutnya sendiri, dan nomor pertolongan selalu ada di bawah layar seperti gagangnya.
 */
export function HalamanDepanPage() {
  return (
    <HalamanDepanRoot className={cn(hurufJudul.variable, "font-sans antialiased")}>
      <a href="#nomor-pertolongan" className={styles.skip}>
        Langsung ke nomor pertolongan
      </a>
      <a href="#isi" className={styles.skip}>
        Langsung ke isi
      </a>
      <PayungCanvas />
      <SiteHeader />
      <main id="isi" tabIndex={-1} className="outline-none">
        <HeroSection />
        <SantriSection />
        <OrangTuaSection />
        <PengelolaSection />
        <SatgasSection />
        <ClosingSection />
      </main>
      <SiteFooter />
      <HelpBar contacts={KONTAK} />
    </HalamanDepanRoot>
  );
}
