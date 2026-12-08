"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}

/**
 * Pengguna meminta gerak dikurangi lewat pengaturan perangkatnya. Dipakai untuk hal yang bergerak
 * sendiri, mis. foto sampul yang berganti; transisi biasa cukup memakai `motion-reduce:` di kelasnya.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(QUERY).matches ?? false,
    () => false
  );
}
