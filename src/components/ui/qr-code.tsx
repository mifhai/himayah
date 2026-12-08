"use client";

import { useMemo } from "react";
import qrcode from "qrcode-generator";
import { cn } from "@/lib/utils";

/** Bingkai kosong di sekeliling kode, supaya mudah dipindai. */
const QUIET = 2;

/**
 * Kode QR dari teks, mis. alamat halaman verifikasi. Warnanya selalu gelap di atas putih, juga
 * dalam mode gelap dan saat dicetak, supaya tetap terbaca pemindai.
 */
export function QrCode({
  value,
  label,
  size = 112,
  className,
}: {
  value: string;
  /** Nama kode untuk pembaca layar */
  label: string;
  size?: number;
  className?: string;
}) {
  const { path, count } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const modules = qr.getModuleCount();
    let d = "";
    for (let row = 0; row < modules; row += 1) {
      for (let col = 0; col < modules; col += 1) {
        if (qr.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`;
      }
    }
    return { path: d, count: modules };
  }, [value]);
  const box = count + QUIET * 2;

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${-QUIET} ${-QUIET} ${box} ${box}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={cn("shrink-0 rounded-sm", className)}
    >
      <rect x={-QUIET} y={-QUIET} width={box} height={box} fill="#ffffff" />
      <path d={path} fill="#111827" />
    </svg>
  );
}
