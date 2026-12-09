"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";
import { useLandingMotion } from "./landing-motion";

const VARIANTS = {
  gold: styles.variantGold,
  light: styles.variantLight,
  ink: styles.variantInk,
  outline: styles.variantOutline,
} as const;

const SIZES = { sm: styles.sizeSm, md: undefined, lg: styles.sizeLg } as const;

/** Seberapa jauh tombol mengikuti kursor, terhadap jarak kursor dari titik tengahnya. */
const PULL_X = 0.3;
const PULL_Y = 0.42;

/**
 * Tautan berbentuk tombol yang tertarik ke arah kursor. Tarikan hanya untuk tetikus, dan mati
 * selama animasi dijeda atau pengguna meminta gerak dikurangi.
 */
export function MagneticLink({
  href,
  children,
  variant = "gold",
  size = "md",
  icon,
  iconMotion = "right",
  external = false,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: ReactNode;
  iconMotion?: "right" | "down";
  /** Buka di tab baru, untuk layanan di luar HIMAYAH */
  external?: boolean;
  className?: string;
}) {
  const { animate } = useLandingMotion();

  function handlePointerMove(event: PointerEvent<HTMLAnchorElement>) {
    if (!animate || event.pointerType !== "mouse") return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    target.style.setProperty("--mx", `${(x * PULL_X).toFixed(1)}px`);
    target.style.setProperty("--my", `${(y * PULL_Y).toFixed(1)}px`);
  }

  function handlePointerLeave(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.removeProperty("--mx");
    event.currentTarget.style.removeProperty("--my");
  }

  const content = (
    <span className={styles.magneticBody}>
      <span className={styles.magneticLabel}>
        {children}
        {icon ? (
          <span className={cn(styles.magneticIcon, iconMotion === "down" && styles.magneticIconDown)} aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </span>
    </span>
  );

  const props = {
    className: cn(styles.magnetic, VARIANTS[variant], SIZES[size], className),
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerLeave,
  };

  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <a href={href} {...props} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
      {content}
    </a>
  );
}
