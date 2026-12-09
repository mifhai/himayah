"use client";

import { DocumentPaper, KopPesantren } from "@/components/features/safeguard/safeguard-r1-ui";
import type { PersonelRecord } from "@/components/features/safeguard/safeguard-r1-store";
import { CheckCircleIcon, XCircleIcon } from "@/components/icons";
import { formatDateId } from "@/lib/formatters";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { KODE_ETIK, PAKTA_KOMITMEN } from "@/lib/himayah/juknis";
import { cn } from "@/lib/utils";

/** Tabel 4.1: yang wajib dan yang dilarang per aspek. `compact` untuk ringkasan di halaman Pakta Saya. */
export function KodeEtikAspekList({ compact = false }: { compact?: boolean }) {
  return (
    <ul className="grid gap-3">
      {KODE_ETIK.map((item, index) => (
        <li key={item.id} className="space-y-2 rounded-xl border border-border/60 bg-card p-3 text-sm">
          <p className="font-semibold">
            <span className="mr-1.5 text-muted-foreground tabular-nums">{index + 1}.</span>
            {item.aspek}
          </p>
          <div className={cn("gap-3", compact ? "space-y-2" : "grid md:grid-cols-2")}>
            <div className="flex gap-2">
              <CheckCircleIcon size={16} className="mt-0.5 shrink-0 text-success" />
              <p>
                <span className={compact ? "font-medium" : "sr-only"}>Wajib: </span>
                {item.wajib}
              </p>
            </div>
            <div className="flex gap-2">
              <XCircleIcon size={16} className="mt-0.5 shrink-0 text-danger" />
              <p>
                <span className={compact ? "font-medium" : "sr-only"}>Dilarang: </span>
                {item.dilarang}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export interface TandaTerimaPakta {
  nomor: string;
  at: string;
  cara: "digital" | "kertas";
}

/**
 * Lampiran 2: format Pakta Komitmen Pelindungan Santri. Tanpa `person` menjadi format kosong untuk ditandatangani di
 * kertas; dengan `person` dan `tandaTerima` menjadi salinan pakta yang sudah ditandatangani.
 */
export function PaktaDocument({ person, tandaTerima }: { person?: PersonelRecord | null; tandaTerima?: TandaTerimaPakta | null }) {
  const blank = "....................................................";
  const fields = [
    { label: "Nama lengkap", value: person?.nama },
    { label: "Nomor identitas", value: person ? "Tercatat di data personel" : undefined },
    { label: "Jabatan/tugas", value: person?.jabatan },
    { label: "Unit/asrama", value: person ? (person.unit ?? "-") : undefined },
  ];

  return (
    <DocumentPaper>
      <KopPesantren />
      <p className="text-center text-base font-bold uppercase tracking-wide">Pakta Komitmen Pelindungan Santri</p>
      <p>Saya yang bertanda tangan di bawah ini:</p>
      <dl className="grid grid-cols-[9rem_1fr] gap-x-2 gap-y-1">
        {fields.map((field) => (
          <div key={field.label} className="contents">
            <dt>{field.label}</dt>
            <dd>: {field.value ?? blank}</dd>
          </div>
        ))}
      </dl>
      <p>Dengan ini menyatakan dan berkomitmen:</p>
      <ol className="list-decimal space-y-1.5 pl-6">
        {PAKTA_KOMITMEN.map((butir) => (
          <li key={butir}>{butir}</li>
        ))}
      </ol>
      <p>Pernyataan ini saya buat dengan sadar, tanpa paksaan dari pihak mana pun.</p>

      {tandaTerima ? (
        <p className="rounded-md border border-border px-3 py-2 text-xs">
          Ditandatangani {tandaTerima.cara === "digital" ? "secara digital dan dikonfirmasi kode OTP" : "di atas kertas"} pada{" "}
          {formatDateId(tandaTerima.at, tandaTerima.at.length > 10)} · Nomor tanda terima {tandaTerima.nomor}
        </p>
      ) : null}

      <div className="grid gap-6 pt-2 sm:grid-cols-2 print:grid-cols-2 break-inside-avoid">
        <div className="space-y-1">
          <p>Mengetahui,</p>
          <p>Pimpinan Pesantren</p>
          <div className="h-14" aria-hidden />
          <p className="font-semibold">({DEMO_USERS.pimpinan.name})</p>
        </div>
        <div className="space-y-1 sm:text-right print:text-right">
          <p>
            {DEMO_PESANTREN.kecamatan}, {tandaTerima ? formatDateId(tandaTerima.at) : "...................."}
          </p>
          <p>Yang menyatakan,</p>
          <div className="h-14" aria-hidden />
          <p className="font-semibold">({person?.nama ?? "........................................"})</p>
        </div>
      </div>
    </DocumentPaper>
  );
}
