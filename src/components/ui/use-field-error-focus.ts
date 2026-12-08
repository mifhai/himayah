"use client";

import { useEffect, useRef } from "react";
import { focusFirstFieldError } from "@/components/ui/field-focus";

/**
 * Memindahkan fokus ke isian bergalat pertama sesudah sebuah form **halaman** ditolak (temuan BO49-04), dengan pola
 * yang sama dengan `FormDialog`: galat bisa tampil langsung (pemeriksaan layar) atau menyusul (jawaban server), jadi
 * diperiksa tiap kali digambar ulang selama masih ditunggu dan kiriman tidak sedang berjalan.
 *
 * Pasang `ref` (unsur pertama) di pembungkus isiannya dan panggil `expectErrors()` (unsur kedua) saat form dikirim.
 */
export function useFieldErrorFocus<T extends HTMLElement>(busy: boolean) {
  const ref = useRef<T>(null);
  const awaiting = useRef(false);

  useEffect(() => {
    if (!awaiting.current || busy) return;
    return focusFirstFieldError(
      () => ref.current,
      () => {
        awaiting.current = false;
      }
    );
  });

  const expectErrors = () => {
    awaiting.current = true;
  };
  // Tupel, bukan objek: `ref` dipasang langsung ke elemen tanpa dibaca saat menggambar.
  return [ref, expectErrors] as const;
}
