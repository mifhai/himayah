import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";

/** Payung kecil di tombol: menguncup sampai tombolnya ditekan (`aria-pressed`), lalu mengembang. */
export function MiniPayung({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn(styles.mini, className)} aria-hidden="true" focusable="false">
      <path d="M16 12v13.6a2.6 2.6 0 0 0 5.2 0" className={styles.miniShaft} />
      <path d="M16 1.8c2.3 5.3 4.1 11.8 4.3 18.9l-2.3-1.2-2 1.7-2-1.7-2.3 1.2c.2-7.1 2-13.6 4.3-18.9Z" className={styles.miniBud} />
      <path
        d="M16 4.2C9.1 4.2 3.8 9.1 3.1 15.9c1.5-1.5 3.6-1.5 5.1 0 1.2-2.1 5-2.1 6.2 0 .6-.8 2.6-.8 3.2 0 1.2-2.1 5-2.1 6.2 0 1.5-1.5 3.6-1.5 5.1 0C28.2 9.1 22.9 4.2 16 4.2Z"
        className={styles.miniCanopy}
      />
    </svg>
  );
}
