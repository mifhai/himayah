"use client";

import { useEffect, useState } from "react";

/** Kelas pemudar tepi untuk elemen yang memakai `useScrollFade`. */
export const scrollFadeClass = [
  "data-[fade=end]:[mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)]",
  "data-[fade=start]:[mask-image:linear-gradient(to_left,black_calc(100%-3rem),transparent)]",
  "data-[fade=both]:[mask-image:linear-gradient(to_right,transparent,black_3rem,black_calc(100%-3rem),transparent)]",
].join(" ");

/** Menandai tepi elemen gulir yang terpotong, supaya terlihat masih bisa digeser. */
export function useScrollFade<T extends HTMLElement>() {
  const [element, setElement] = useState<T | null>(null);
  const [fade, setFade] = useState<"none" | "start" | "end" | "both">("none");

  useEffect(() => {
    if (!element) return;

    const update = () => {
      const start = element.scrollLeft > 1;
      const end = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
      setFade(start && end ? "both" : start ? "start" : end ? "end" : "none");
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    Array.from(element.children).forEach((child) => observer.observe(child));
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [element]);

  return { element, ref: setElement, fade };
}
