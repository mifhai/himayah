"use client";

import * as React from "react";

type AutoFocusHandler = ((event: Event) => void) | undefined;

/**
 * Fokus kembali ke unsur pembuka saat dialog atau laci ditutup (X-22). Radix hanya mengembalikan
 * fokus ke `DialogTrigger`; dialog yang dibuka dari tombol biasa (state `open`) membuat fokus jatuh
 * ke awal halaman. Pembukanya dicatat saat dialog terbuka, sebelum fokus pindah ke dalam dialog.
 * Bila pembukanya sudah hilang (mis. butir menu yang tertutup), perilaku bawaan Radix berlaku.
 */
export function useRefocus(onOpenAutoFocus: AutoFocusHandler, onCloseAutoFocus: AutoFocusHandler) {
  const opener = React.useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (event: Event) => {
      const active = document.activeElement;
      opener.current = active instanceof HTMLElement && active !== document.body ? active : null;
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event);
      const element = opener.current;
      opener.current = null;
      if (event.defaultPrevented || !element?.isConnected) return;
      event.preventDefault();
      element.focus();
    },
  };
}
