"use client";

import { catchError, type ErrorInfo } from "next/error";
import { ErrorNotice } from "@/components/layout/page-status";

function SectionError(_props: object, { error, retry }: ErrorInfo) {
  return (
    <ErrorNotice
      title="Bagian ini gagal ditampilkan"
      fallback="Bagian lain di halaman ini tetap bisa dipakai."
      error={error}
      retry={retry}
    />
  );
}

/**
 * Membatasi galat pada satu bagian, supaya sisa halaman tetap bisa dipakai.
 * Berkasnya terpisah karena next/error berukuran besar: hanya halaman pemakai
 * yang memuatnya.
 */
export const SectionBoundary = catchError(SectionError);
