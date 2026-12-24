"use client";

import { useEffect, useRef } from "react";
import { PhoneIcon, WhatsappIcon } from "@/components/icons";
import type { Kontak } from "@/lib/himayah/kontak";
import styles from "./help-bar.module.css";

/**
 * Bilah nomor pertolongan yang selalu menempel di bawah layar halaman publik, seperti gagang payung: bisa dipegang dari
 * bagian mana pun. Di ponsel tiap nomor langsung menelepon atau membuka WhatsApp. Bilahnya menyingkir hanya selagi
 * nomor yang sama tampil besar di halaman (`data-numbers`): separuhnya sudah terlihat, atau memenuhi dua perlima layar.
 */
export function HelpBar({ contacts, linked = true }: { contacts: readonly Kontak[]; linked?: boolean }) {
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let watched: Element | null = null;
    const seen = new IntersectionObserver(
      ([entry]) => bar.toggleAttribute("data-away", !!entry && (entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= window.innerHeight * 0.4)),
      { threshold: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1] }
    );
    // Di halaman lapor nomor besarnya hanya ada di layar pertama, jadi kemunculannya diikuti.
    const find = () => {
      const numbers = document.querySelector("[data-numbers]");
      if (numbers === watched) return;
      seen.disconnect();
      watched = numbers;
      if (numbers) seen.observe(numbers);
      else bar.removeAttribute("data-away");
    };
    find();
    const changes = new MutationObserver(find);
    changes.observe(document.body, { childList: true, subtree: true });
    return () => {
      seen.disconnect();
      changes.disconnect();
    };
  }, []);

  return (
    <aside ref={barRef} id="nomor-pertolongan" tabIndex={-1} aria-label="Nomor pertolongan" className={styles.bar}>
      <p className={styles.title}>Butuh pertolongan sekarang?</p>
      <ul className={styles.list} data-plain={linked ? undefined : ""}>
        {contacts.map((contact) => {
          const Icon = contact.whatsapp ? WhatsappIcon : PhoneIcon;
          const content = (
            <>
              <Icon size={20} className={styles.icon} />
              <span className={styles.text}>
                <span className={styles.name}>{contact.short}</span>{" "}
                <span className={contact.whatsapp ? styles.numberLong : styles.number}>{contact.number}</span>
                {contact.whatsapp ? <span className={styles.channel}>WhatsApp</span> : null}
              </span>
            </>
          );
          return (
            <li key={contact.id}>
              {linked ? (
                <a
                  href={contact.href}
                  className={styles.item}
                  {...(contact.whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : null)}
                >
                  {content}
                </a>
              ) : (
                <span className={styles.item}>{content}</span>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
