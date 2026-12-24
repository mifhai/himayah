"use client";

import { useEffect, useState } from "react";
import { useHalamanDepan } from "@/components/features/halaman-depan/halaman-depan-root";
import { formatTimeId } from "@/lib/formatters";

const HARI_MS = 24 * 60 * 60 * 1000;
const WIB_MS = 7 * 60 * 60 * 1000;

/**
 * Jam sekarang (WIB) di bawah payung halaman masuk. Panel payungnya terisi sejauh hari sudah berjalan, jadi payung itu
 * jam sungguhan. Ditulis sesudah halaman terpasang, karena server tidak tahu jam pembacanya.
 */
export function LoginClock({ className, note }: { className?: string; note: string }) {
  const { updateCue } = useHalamanDepan();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const at = Date.now();
      setNow(at);
      updateCue({ day: ((at + WIB_MS) % HARI_MS) / HARI_MS });
    };
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, [updateCue]);

  return (
    <aside aria-label="Jam sekarang" className={className}>
      {now === null ? null : <p className="judul">{formatTimeId(new Date(now).toISOString())}</p>}
      <p>{note}</p>
    </aside>
  );
}
