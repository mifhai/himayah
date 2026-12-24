"use client";

import Link from "next/link";
import { useState } from "react";
import { formatClockId, formatTimeId } from "@/lib/formatters";
import { MS } from "@/lib/himayah/clock";
import type { BatasDekat } from "@/lib/himayah/tugas";
import { cn } from "@/lib/utils";
import { PayungJam } from "./payung-jam";

/** Jam dan menit WIB dari sebuah waktu. */
function wib(at: Date | string): { hari: string; jam: number; menit: number } {
  const lokal = new Date(new Date(at).getTime() + 7 * MS.HOUR).toISOString();
  return { hari: lokal.slice(0, 10), jam: Number(lokal.slice(11, 13)), menit: Number(lokal.slice(14, 16)) };
}

/**
 * Batas waktu sampai jam yang sama besok, di atas payung 24 rusuk. Menyorot satu baris menunjuk panel jamnya, dan
 * sebaliknya.
 */
export function PanelJam({ batas, now, className }: { batas: BatasDekat[]; now: Date; className?: string }) {
  const [disorot, setDisorot] = useState<number | null>(null);
  const sekarang = wib(now);
  const perJam = Array.from({ length: 24 }, (_, jam) => batas.filter((item) => wib(item.dueAt).jam === jam).length);
  const kelompok = [
    { judul: "Hari ini", isi: batas.filter((item) => wib(item.dueAt).hari === sekarang.hari) },
    { judul: "Besok", isi: batas.filter((item) => wib(item.dueAt).hari !== sekarang.hari) },
  ].filter((item) => item.isi.length);

  return (
    <section aria-labelledby="panel-jam-judul" className={cn("rounded-3xl bg-kubah p-5 text-kubah-teks sm:p-7", className)}>
      <h2 id="panel-jam-judul" className="judul text-2xl">
        24 jam ke depan
      </h2>
      <div className="mt-4 grid grid-cols-1 items-center gap-x-8 gap-y-5 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:grid-cols-1">
        <PayungJam
          jam={sekarang.jam}
          menit={sekarang.menit}
          batas={perJam}
          disorot={disorot}
          onSorot={setDisorot}
          className="mx-auto w-full max-w-80 xl:max-w-80"
        />
        {kelompok.length ? (
          <div className="space-y-4">
            {kelompok.map(({ judul, isi }) => (
              <div key={judul}>
                <h3 className="text-xs text-kubah-lembut">{judul}</h3>
                <ul className="mt-1">
                  {isi.map((item) => {
                    const { jam } = wib(item.dueAt);
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onPointerEnter={() => setDisorot(jam)}
                          onPointerLeave={() => setDisorot(null)}
                          onFocus={() => setDisorot(jam)}
                          onBlur={() => setDisorot(null)}
                          className={cn(
                            "-mx-3 flex items-baseline gap-3 rounded-xl px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas",
                            disorot === jam && "bg-kubah-naik"
                          )}
                        >
                          <span className="judul w-14 shrink-0 text-lg tabular-nums">{formatClockId(item.dueAt)}</span>
                          <span className="min-w-0 text-sm">
                            <span className="font-semibold">{item.kasusId}</span> <span className="text-kubah-lembut">{item.langkah}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-kubah-lembut">Tidak ada batas waktu yang jatuh sampai besok pukul {formatTimeId(now.toISOString())}.</p>
        )}
      </div>
    </section>
  );
}
