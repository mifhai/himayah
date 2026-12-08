"use client";

import { useEffect, useState } from "react";

/**
 * Nilai yang baru berganti sesudah tidak berubah selama `delayMs`, mis. kata cari yang dikirim ke
 * server: tanpa ini tiap ketukan memulai permintaan daftar baru.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}
