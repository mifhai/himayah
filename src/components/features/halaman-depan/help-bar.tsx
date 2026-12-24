"use client";

import { useEffect, useRef } from "react";
import { PhoneIcon, WhatsappIcon } from "@/components/icons";
import styles from "./halaman-depan.module.css";
import type { Kontak } from "./isi";

/**
 * Bilah nomor pertolongan yang selalu menempel di bawah layar, seperti gagang payung: bisa dipegang dari bagian mana
 * pun. Di ponsel tiap nomor langsung menelepon atau membuka WhatsApp. Bilahnya menyingkir hanya selagi nomor yang sama
 * tampil besar di bagian penutup (`data-numbers`).
 */
export function HelpBar({ contacts }: { contacts: readonly Kontak[] }) {
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const numbers = document.querySelector("[data-numbers]");
    if (!bar || !numbers) return;
    const observer = new IntersectionObserver(
      ([entry]) => bar.toggleAttribute("data-away", entry?.isIntersecting ?? false),
      { rootMargin: "-35% 0px -25% 0px" }
    );
    observer.observe(numbers);
    return () => observer.disconnect();
  }, []);

  return (
    <aside ref={barRef} id="nomor-pertolongan" tabIndex={-1} aria-label="Nomor pertolongan" className={styles.help}>
      <p className={styles.helpTitle}>Butuh pertolongan sekarang?</p>
      <ul className={styles.helpList}>
        {contacts.map((contact) => {
          const Icon = contact.whatsapp ? WhatsappIcon : PhoneIcon;
          return (
            <li key={contact.id}>
              <a
                href={contact.href}
                className={styles.helpLink}
                {...(contact.whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : null)}
              >
                <Icon size={20} className={styles.helpIcon} />
                <span className={styles.helpText}>
                  <span className={styles.helpName}>{contact.short}</span>{" "}
                  <span className={contact.whatsapp ? styles.helpNumberLong : styles.helpNumber}>{contact.number}</span>
                  {contact.whatsapp ? <span className={styles.helpChannel}>WhatsApp</span> : null}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
