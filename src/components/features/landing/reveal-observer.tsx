"use client";

import { useEffect } from "react";

/**
 * Memberi `data-revealed` pada `[data-reveal]` yang masuk layar, sekali saja, supaya animasi
 * muncul diputar. Tanpa JavaScript, CSS menampilkan semuanya sejak awal.
 */
export function RevealObserver() {
  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-landing] [data-reveal]:not([data-revealed])")
    );
    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.setAttribute("data-revealed", ""));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return null;
}
