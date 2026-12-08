"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import {
  parseSessionState,
  readSessionState,
  subscribeSessionState,
  writeSessionState,
} from "@/lib/session-state";

type Update<T> = T | ((previous: T) => T);

const resolve = <T,>(next: Update<T>, previous: T): T =>
  typeof next === "function" ? (next as (previous: T) => T)(previous) : next;

/**
 * `useState` yang nilainya diingat selama tab browser terbuka (lihat `@/lib/session-state`), mis.
 * urutan dan halaman tabel atau bagian yang sedang dibuka. Tanpa `key` berlaku seperti `useState`
 * biasa. Nilai tersimpan dibaca apa adanya; pemakai yang bentuk nilainya bisa berubah memeriksanya
 * sendiri.
 */
export function useSessionState<T>(
  key: string | undefined,
  fallback: T
): [T, (next: Update<T>) => void] {
  const raw = useSyncExternalStore(
    subscribeSessionState,
    () => (key === undefined ? null : readSessionState(key)),
    () => null
  );
  const stored = useMemo(() => parseSessionState<T>(raw), [raw]);
  // Nilai bawaan dipegang per kunci, supaya objek yang ditulis langsung di pemanggil tidak
  // terbaca sebagai nilai baru tiap kali digambar.
  const [held, setHeld] = useState({ key, value: fallback });
  if (held.key !== key) setHeld({ key, value: fallback });
  const base = held.key === key ? held.value : fallback;

  const set = useCallback(
    (next: Update<T>) => {
      if (key === undefined) {
        // Nilai yang sama mengembalikan keadaan yang sama, seperti `useState`, supaya tidak ada
        // gambar ulang untuk perubahan yang tidak mengubah apa pun.
        setHeld((current) => {
          const value = resolve(next, current.value);
          return Object.is(value, current.value) ? current : { key: current.key, value };
        });
        return;
      }
      // Dibaca saat dipanggil, jadi dua perubahan berturut-turut tidak saling menimpa.
      writeSessionState(key, resolve(next, parseSessionState<T>(readSessionState(key)) ?? base));
    },
    [key, base]
  );

  return [key !== undefined && stored !== undefined ? stored : base, set];
}
