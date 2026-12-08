"use client";

import { useState, type ComponentProps } from "react";
import Link from "next/link";

/**
 * Tautan yang baru di-prefetch saat pengguna menunjukkan niat. Dipakai untuk
 * daftar tautan yang selalu tampil, supaya satu halaman tidak memicu puluhan
 * request ke rute yang belum tentu dibuka.
 */
export function HoverPrefetchLink({
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [active, setActive] = useState(false);

  return (
    <Link
      {...props}
      prefetch={active ? null : false}
      onMouseEnter={(event) => {
        setActive(true);
        onMouseEnter?.(event);
      }}
      onTouchStart={(event) => {
        setActive(true);
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        setActive(true);
        onFocus?.(event);
      }}
    />
  );
}
