import { AppLogo } from "@/components/layout/app-logo";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import styles from "./halaman-depan.module.css";
import { MotionButton } from "./motion-button";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <AppLogo className={styles.logo} eager />
      <div className={styles.headerActions}>
        <MotionButton />
        <HoverPrefetchLink href="/login" className={styles.headerLink}>
          Masuk
        </HoverPrefetchLink>
      </div>
    </header>
  );
}
