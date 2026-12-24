import { LandingLogo } from "@/components/features/landing/landing-logo";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import styles from "./halaman-depan.module.css";
import { MotionButton } from "./motion-button";

/** Logo HIMAYAH: berwarna di tema terang, tulisan krem di tema gelap. */
function BrandLogo() {
  return (
    <>
      <span className="contents dark:hidden">
        <LandingLogo tone="color" className={styles.logo} eager />
      </span>
      <span className="hidden dark:contents">
        <LandingLogo tone="reversed" className={styles.logo} eager />
      </span>
    </>
  );
}

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <BrandLogo />
      <div className={styles.headerActions}>
        <MotionButton />
        <HoverPrefetchLink href="/login" className={styles.headerLink}>
          Masuk
        </HoverPrefetchLink>
      </div>
    </header>
  );
}
