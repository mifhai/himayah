"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { ArrowRightIcon, CloseIcon, LoginIcon, MenuIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { LANDING_NAV, SAPA_129, TELEPONTREN } from "./content";
import { cssVars } from "./css-vars";
import styles from "./landing.module.css";
import { LandingLogo } from "./landing-logo";
import { useLandingMotion } from "./landing-motion";
import { MagneticLink } from "./magnetic-link";
import { MotionToggle } from "./motion-toggle";

/** Kepala halaman mengecil dan menjadi kaca buram setelah digulir sejauh ini (px). */
const SCROLLED_AT = 24;

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function useScrolled(): boolean {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > SCROLLED_AT,
    () => false
  );
}

/** Bagian yang sedang berada di tengah layar, untuk menandai menunya. */
function useActiveSection(): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = LANDING_NAV.map((item) => document.getElementById(item.id)).filter(
      (section): section is HTMLElement => section !== null
    );
    if (sections.length === 0 || !("IntersectionObserver" in window)) return;

    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        setActive(LANDING_NAV.find((item) => visible.get(item.id))?.id ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return active;
}

export function LandingHeader() {
  const scrolled = useScrolled();
  const active = useActiveSection();
  const [menuOpen, setMenuOpen] = useState(false);
  /** Bagian tujuan dari menu ponsel; digulir setelah menu tertutup dan kunci gulirnya lepas. */
  const pendingTarget = useRef<string | null>(null);
  const { animate } = useLandingMotion();

  function handleMenuLink(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    pendingTarget.current = id;
    setMenuOpen(false);
  }

  function handleCloseAutoFocus(event: Event) {
    const id = pendingTarget.current;
    pendingTarget.current = null;
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: animate ? "smooth" : "auto", block: "start" });
    window.history.pushState(null, "", `#${id}`);
    // Fokus ikut pindah ke judul bagian tujuan, supaya Tab berlanjut dari sana, bukan dari awal halaman.
    const heading = target.querySelector<HTMLElement>("h2") ?? target;
    if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }

  return (
    <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
      <header className={styles.header} data-scrolled={scrolled ? "true" : "false"}>
        <div className={styles.headerBar}>
          <a href="#top" className={styles.brand} aria-label="HIMAYAH, ke awal halaman">
            <LandingLogo tone="header" eager decorative className={styles.brandLogo} />
          </a>

          <nav aria-label="Bagian halaman" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {LANDING_NAV.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={styles.navLink}
                    aria-current={active === item.id ? "location" : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <MotionToggle />
            <Link href="/login" className={cn(styles.navLink, styles.headerCta)}>
              Masuk
            </Link>
            <MagneticLink href="/lapor" size="sm" className={styles.headerCta}>
              Laporkan
            </MagneticLink>
            <Dialog.Trigger asChild>
              <button type="button" className={cn(styles.iconButton, styles.menuButton)} aria-label="Buka menu">
                <MenuIcon size={20} />
              </button>
            </Dialog.Trigger>
          </div>
        </div>

        <Dialog.Content className={styles.menu} aria-describedby={undefined} onCloseAutoFocus={handleCloseAutoFocus}>
          <div className="flex items-center justify-between">
            <LandingLogo tone="reversed" className={styles.brandLogo} />
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <Dialog.Close className={styles.iconButton} aria-label="Tutup menu">
              <CloseIcon size={20} />
            </Dialog.Close>
          </div>
          <nav aria-label="Bagian halaman" className="mt-12">
            <ol className={styles.menuList}>
              {LANDING_NAV.map((item, index) => (
                <li key={item.id} style={cssVars({ "--i": index })}>
                  <a href={`#${item.id}`} className={styles.menuLink} onClick={(event) => handleMenuLink(event, item.id)}>
                    <span aria-hidden="true" className={styles.menuIndex}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="mt-auto grid gap-5 pt-12">
            <MagneticLink href="/lapor" size="lg" icon={<ArrowRightIcon size={18} />}>
              Laporkan
            </MagneticLink>
            <MagneticLink href="/lacak" size="lg" variant="light">
              Cek laporan
            </MagneticLink>
            <p className={styles.menuHelp}>
              <Link href="/login" className="inline-flex items-center gap-2">
                <LoginIcon size={16} />
                Masuk untuk petugas satgas
              </Link>
            </p>
            <p className={styles.menuHelp}>
              Butuh bantuan sekarang? Kirim pesan WhatsApp ke{" "}
              <a href={TELEPONTREN.href} target="_blank" rel="noopener noreferrer">
                {TELEPONTREN.name} {TELEPONTREN.number}
              </a>{" "}
              atau telepon <a href={SAPA_129.href}>{SAPA_129.name}</a>.
            </p>
          </div>
        </Dialog.Content>
      </header>
    </Dialog.Root>
  );
}
