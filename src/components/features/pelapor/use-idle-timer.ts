"use client";

import { useEffect, useRef, useState } from "react";

/** Sentuhan, ketikan, dan guliran yang menandakan masih ada orang di depan layar. */
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "input", "wheel", "touchstart", "scroll"] as const;

/**
 * Pembersih sesi tablet bersama (LP-3). Selama `enabled`, setiap sentuhan atau ketikan mengulang hitungan. Pada
 * `warnSeconds` detik terakhir `secondsLeft` berisi sisa detik (untuk hitung mundur dan tombol "Aku masih di sini");
 * sesudah `idleSeconds` detik tanpa sentuhan, `onTimeout` dipanggil. Waktu dibaca dari jam perangkat, jadi tablet yang
 * layarnya sempat mati langsung dibersihkan begitu menyala lagi.
 */
export function useIdleTimer({
  enabled,
  idleSeconds,
  warnSeconds,
  onTimeout,
}: {
  enabled: boolean;
  idleSeconds: number;
  warnSeconds: number;
  onTimeout: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const lastActivity = useRef(0);
  const timeoutRef = useRef(onTimeout);

  useEffect(() => {
    timeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (!enabled) return;
    lastActivity.current = Date.now();
    const mark = () => {
      lastActivity.current = Date.now();
    };
    for (const type of ACTIVITY_EVENTS) window.addEventListener(type, mark, { capture: true, passive: true });
    const timer = window.setInterval(() => {
      const left = idleSeconds * 1000 - (Date.now() - lastActivity.current);
      if (left <= 0) {
        lastActivity.current = Date.now();
        setSecondsLeft(null);
        timeoutRef.current();
        return;
      }
      const seconds = Math.ceil(left / 1000);
      setSecondsLeft(seconds <= warnSeconds ? seconds : null);
    }, 250);
    return () => {
      for (const type of ACTIVITY_EVENTS) window.removeEventListener(type, mark, { capture: true });
      window.clearInterval(timer);
    };
  }, [enabled, idleSeconds, warnSeconds]);

  const stillHere = () => {
    lastActivity.current = Date.now();
    setSecondsLeft(null);
  };

  return { secondsLeft: enabled ? secondsLeft : null, stillHere };
}
