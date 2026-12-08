"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import Link from "next/link";
import type { ReactNode } from "react";
import { AlertCircleIcon, ArrowLeftIcon, FileXIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { ApiError, errorMessage, isPermanentError } from "@/lib/api/errors";

function BackHomeButton() {
  return (
    <Button asChild variant="outline">
      <Link href="/dashboard">
        <ArrowLeftIcon size={16} />
        Kembali ke Dasbor
      </Link>
    </Button>
  );
}

/** Isi halaman 404, dipakai di dalam dan di luar kerangka dashboard. */
export function PageNotFound() {
  // Di dalam kerangka dashboard judul tab masih milik rute yang dibuka.
  useDocumentTitle(null, "Halaman tidak ditemukan");
  return (
    <EmptyState framed icon={FileXIcon} title="Halaman tidak ditemukan" action={<BackHomeButton />}>
      Alamatnya mungkin salah, atau halaman ini sudah tidak tersedia.
    </EmptyState>
  );
}

export function ErrorNotice({
  title,
  fallback,
  error,
  retry,
  permanentAction,
}: {
  title: string;
  /** Tampil bila galatnya bukan dari server */
  fallback: string;
  error: unknown;
  retry: () => void;
  /** Menggantikan Coba lagi saat galatnya tidak akan pulih bila diulang */
  permanentAction?: ReactNode;
}) {
  const { reset } = useQueryErrorResetBoundary();
  const requestId = error instanceof ApiError ? error.requestId : null;

  return (
    <EmptyState
      framed
      icon={AlertCircleIcon}
      title={title}
      action={
        isPermanentError(error) ? (
          permanentAction
        ) : (
          <Button
            variant="outline"
            onClick={() => {
              reset();
              retry();
            }}
          >
            Coba lagi
          </Button>
        )
      }
    >
      {errorMessage(error, fallback)}
      {requestId ? ` Kode laporan: ${requestId}.` : null}
    </EmptyState>
  );
}

/** Isi halaman galat, dipakai di dalam dan di luar kerangka dashboard. */
export function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorNotice
      title="Terjadi kesalahan"
      fallback="Halaman ini gagal ditampilkan. Coba lagi beberapa saat, dan hubungi admin bila masih berulang."
      error={error}
      retry={retry}
      permanentAction={<BackHomeButton />}
    />
  );
}
