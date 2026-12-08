"use client";

import { createContext, useContext } from "react";

/**
 * Penanda "form ini sudah diubah" milik `FormDialog`, dasar pertanyaan "Buang perubahan?" saat
 * dialog ditutup. Isian biasa terbaca dari event `input` dan `change`; kontrol yang tidak
 * memicunya (Combobox, kalender, peta, daftar yang barisnya dihapus) memanggil penanda ini sendiri.
 */
export const FormDirtyContext = createContext<(() => void) | null>(null);

const noop = () => {};

/** Penanda perubahan form yang membungkus kontrol ini. Di luar `FormDialog` tidak berbuat apa-apa. */
export function useMarkFormDirty(): () => void {
  return useContext(FormDirtyContext) ?? noop;
}

/**
 * Event yang dikirim `FormDialog` ke isian yang teksnya belum terbaca sebagai nilai saat Simpan ditekan (UN7-02): isian itu
 * langsung menjelaskan galatnya, bukan baru sesudah ditinggalkan atau pada Simpan berikutnya.
 */
export const REVEAL_UNREAD_EVENT = "sirama:tampilkan-galat-isian";
