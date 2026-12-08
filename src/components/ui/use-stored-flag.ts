"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Pilihan yang diubah di tab lain ikut berlaku di sini.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    // Penyimpanan browser diblokir: pakai nilai bawaan.
    return null;
  }
}

/**
 * Pilihan tampilan ya/tidak yang diingat browser, mis. daftar yang dibuka penuh atau diringkas.
 * Tanpa `key` pilihannya hanya berlaku selama komponennya terpasang. Hanya untuk kenyamanan
 * tampilan; data dan status tidak disimpan di sini.
 */
export function useStoredFlag(
  key: string | undefined,
  fallback: boolean
): [boolean, (next: boolean) => void] {
  const stored = useSyncExternalStore(
    subscribe,
    () => (key ? read(key) : null),
    () => null
  );
  const [local, setLocal] = useState(fallback);

  const set = useCallback(
    (next: boolean) => {
      setLocal(next);
      if (!key) return;
      try {
        localStorage.setItem(key, next ? "1" : "0");
      } catch {
        // Tidak bisa disimpan: pilihannya tetap berlaku sampai halaman ditutup.
      }
      for (const listener of listeners) listener();
    },
    [key]
  );

  return [key && stored !== null ? stored === "1" : local, set];
}
