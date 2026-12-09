"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";

const subscribe = () => () => {};

/**
 * Lembar cetak di luar kerangka aplikasi. Dipasang langsung di `body` lewat portal: tersembunyi di layar,
 * dan saat dicetak menjadi satu-satunya yang tampil (`.print-area` di `globals.css`), dengan warna terang
 * walau aplikasi sedang mode gelap. Pasang satu lembar saja pada satu waktu.
 */
export function PrintSheet({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  // Portal hanya di browser; saat hidrasi nilainya masih `false`, jadi tidak ada selisih dengan HTML server.
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  if (!isClient) return null;

  return createPortal(
    <div className="print-area hidden print:block">
      <article className="mx-auto max-w-[180mm] space-y-4 px-10 py-8 text-sm leading-relaxed">
        <header className="space-y-1 border-b border-border pb-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{DEMO_PESANTREN.nama}</p>
          <h1 className="text-xl font-bold">{title}</h1>
          {subtitle ? <p className="text-muted-foreground">{subtitle}</p> : null}
        </header>
        {children}
        {footer ? <footer className="border-t border-border pt-3 text-xs text-muted-foreground">{footer}</footer> : null}
      </article>
    </div>,
    document.body
  );
}

/**
 * Memasang lembar yang dipilih lalu membuka dialog cetak browser. `flushSync` memastikan lembarnya sudah
 * ada di halaman sebelum dialog cetak terbuka.
 */
export function cetakSekarang(pasang: () => void) {
  flushSync(pasang);
  window.print();
}
