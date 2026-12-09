import { cn } from "@/lib/utils";
import { Hero } from "./hero";
import { LandingFooter } from "./landing-footer";
import { instrumentSerif } from "./landing-fonts";
import { LandingHeader } from "./landing-header";
import { LandingMotionRoot } from "./landing-motion";
import { ModulesSection, PrinciplesSection } from "./modules-section";
import { RevealObserver } from "./reveal-observer";
import { FaqSection, HelpSection, LevelsSection, RecoverySection } from "./story-sections";

/**
 * Landing page publik HIMAYAH di `/`. Bagian: hero, prinsip, modul, alur penanganan, lima jenjang,
 * tanya jawab, bantuan, dan kaki halaman. Tombol Masuk menuju halaman masuk di `/login`.
 */
export function LandingPage() {
  return (
    <LandingMotionRoot className={cn(instrumentSerif.variable, "min-h-screen font-sans antialiased")}>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-landing-gold focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-landing-deep"
      >
        Langsung ke isi
      </a>
      <LandingHeader />
      <main id="konten" tabIndex={-1} className="outline-none">
        <Hero />
        <PrinciplesSection />
        <ModulesSection />
        <RecoverySection />
        <LevelsSection />
        <FaqSection />
        <HelpSection />
      </main>
      <LandingFooter />
      <RevealObserver />
    </LandingMotionRoot>
  );
}
