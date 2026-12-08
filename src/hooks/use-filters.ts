"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import {
  parseSessionState,
  readSessionState,
  subscribeSessionState,
  writeSessionState,
} from "@/lib/session-state";

/**
 * Nilai tersimpan dicocokkan dengan filter yang ada sekarang: kunci yang tidak dikenal dibuang, dan
 * nilai yang tipenya berbeda dari bawaannya diabaikan. Daftar filter bisa berubah antarrilis,
 * sedangkan simpanan browser tidak ikut diperbarui.
 */
function pickKnown<T extends object>(defaults: T, stored: unknown): T {
  if (typeof stored !== "object" || stored === null) return defaults;
  const next = { ...defaults };
  let changed = false;
  for (const key of Object.keys(defaults) as (keyof T & string)[]) {
    const value = (stored as Record<string, unknown>)[key];
    if (typeof value === typeof defaults[key] && value !== defaults[key]) {
      next[key] = value as T[keyof T & string];
      changed = true;
    }
  }
  return changed ? next : defaults;
}

/**
 * Nilai filter halaman. Perubahan langsung berlaku tanpa tombol Terapkan. `initial` membuka halaman
 * dengan filter tertentu, mis. dari tautan; Reset tetap kembali ke `defaults`.
 *
 * Dengan `storageKey`, filter diingat selama tab browser terbuka (lihat `@/lib/session-state`),
 * jadi daftar tampil seperti saat ditinggalkan sesudah membuka detail lalu kembali. Tiap kunci
 * menyimpan filternya sendiri. Filter dari `initial` menang atas simpanan dan tidak ikut disimpan.
 */
export function useFilters<T extends object>(
  defaults: T,
  initial?: Partial<T>,
  storageKey?: string
) {
  // Filter dari tautan tidak disimpan, tetapi tiap `storageKey` tetap punya filternya sendiri.
  const key = initial ? undefined : storageKey;
  const raw = useSyncExternalStore(
    subscribeSessionState,
    () => (key === undefined ? null : readSessionState(key)),
    () => null
  );
  // `defaults` biasanya objek yang ditulis langsung di pemanggil. Dipegang per kunci, supaya
  // identitasnya tetap dan daftar yang memakainya tidak dihitung ulang tiap kali digambar.
  const [held, setHeld] = useState(() => ({
    owner: storageKey,
    defaults,
    local: { ...defaults, ...initial },
  }));
  const current =
    held.owner === storageKey
      ? held
      : { owner: storageKey, defaults, local: { ...defaults, ...initial } };
  if (held !== current) setHeld(current);

  const stored = useMemo(
    () => (key === undefined ? null : pickKnown(current.defaults, parseSessionState(raw))),
    [key, raw, current.defaults]
  );
  const filters = stored ?? current.local;

  const setField = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      if (key === undefined) {
        setHeld((previous) => ({ ...previous, local: { ...previous.local, [field]: value } }));
        return;
      }
      // Dibaca saat dipanggil, jadi dua perubahan berturut-turut tidak saling menimpa.
      const latest = pickKnown(current.defaults, parseSessionState(readSessionState(key)));
      writeSessionState(key, { ...latest, [field]: value });
    },
    [key, current.defaults]
  );

  const reset = useCallback(() => {
    if (key === undefined) setHeld((previous) => ({ ...previous, local: previous.defaults }));
    else writeSessionState(key, null);
  }, [key]);

  return { filters, setField, reset };
}
