"use client";

import Link from "next/link";
import { InfoIcon, LockIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Badge } from "@/components/ui/badge";
import { SegmentedProgress } from "@/components/ui/progress";
import { formatDateId, formatNumber } from "@/lib/formatters";
import type { PilotPesantren } from "@/lib/himayah/demo/wilayah";
import { LANGKAH_AWAL } from "@/lib/himayah/juknis";
import {
  LANGKAH_STATE_LABEL,
  SEMESTERAN_LABEL,
  bolehRinciPesantren,
  langkahInfo,
  samar,
  skorKeseluruhan,
  teksLangkah,
  toneSkor,
  type SelSamar,
  type Wilayah,
} from "@/components/features/pantauan/model";
import type { Role } from "@/lib/himayah/roles";
import { cn } from "@/lib/utils";

/** Keterangan penyamaran kelompok kecil, ditulis di bawah tabel yang memuat hitungan kasus per kategori. */
export const CATATAN_SAMAR =
  "Hitungan 1–4 ditulis <5 supaya santri tidak bisa dikenali. Bila hanya satu angka yang disamarkan, satu angka lain ikut disamarkan (≥5) supaya tidak bisa dihitung dari jumlahnya.";

/** Satu hitungan kasus: 1–4 ditulis "<5". */
export function Samar({ nilai, className }: { nilai: number; className?: string }) {
  const teks = samar(nilai);
  if (teks !== "<5") return <span className={cn("tabular-nums", className)}>{teks}</span>;
  return (
    <span className={cn("tabular-nums", className)} title="Disamarkan: kurang dari 5">
      <span aria-hidden>&lt;5</span>
      <span className="sr-only">kurang dari 5</span>
    </span>
  );
}

/** Sel hasil `samarkanKelompok`. */
export function SelSamarText({ cell }: { cell: SelSamar }) {
  if (!cell.samar) return <span className="tabular-nums">{cell.teks}</span>;
  const label = cell.samar === "kecil" ? "kurang dari 5" : "5 atau lebih, disamarkan";
  return (
    <span className="tabular-nums" title={cell.samar === "kecil" ? "Disamarkan: kurang dari 5" : "Ikut disamarkan supaya angka kecil tidak bisa dihitung"}>
      <span aria-hidden>{cell.teks}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * Tafsir juknis Bab VIII A di samping angka laporan (mitigasi risiko PRD bagian 11): kenaikan laporan
 * di tahap awal dibaca sebagai tumbuhnya kepercayaan, bukan kegagalan pesantren.
 */
export function TafsirLaporan({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-1.5 text-xs text-muted-foreground", className)}>
      <InfoIcon size={14} className="mt-px shrink-0 text-info" />
      <span>
        Kenaikan laporan di tahap awal menandakan tumbuhnya keberanian dan kepercayaan santri, bukan kegagalan pesantren. <JuknisRef>Bab VIII A</JuknisRef>
      </span>
    </p>
  );
}

/** Teks tafsir yang sama untuk keterangan kartu angka. */
export const TAFSIR_SINGKAT = "Kenaikan di tahap awal tanda tumbuhnya kepercayaan santri, bukan kegagalan (Juknis Bab VIII A).";

/** Baris cakupan di bawah kepala halaman: wilayah akun dan aturan agregat. */
export function CakupanNote({ wilayah, children }: { wilayah: Wilayah; children?: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
      <LockIcon size={14} className="shrink-0" />
      <span>
        Cakupan {wilayah.instansi}: {formatNumber(wilayah.rows.length)} pesantren pilot
        {wilayah.bagian.length ? ` di ${formatNumber(wilayah.bagian.length)} ${wilayah.bagianLabel}` : ""}. Angka agregat tanpa isi kasus
        (PRD bagian 8).
      </span>
      {children}
    </p>
  );
}

/** Lima langkah awal Bab IX sebagai bar bersegmen. */
export function LangkahAwalBar({ row, className }: { row: PilotPesantren; className?: string }) {
  return (
    <SegmentedProgress
      className={className}
      label={`Langkah awal ${row.nama}`}
      pendingTone="warning"
      segments={LANGKAH_AWAL.map((step) => {
        const item = row.langkah[step.id];
        return {
          id: step.id,
          label: `${step.huruf}. ${step.title}`,
          done: item.status === "selesai",
          detail: item.status === "selesai" && item.selesaiAt ? `Selesai ${formatDateId(item.selesaiAt)}` : item.bukti,
        };
      })}
    />
  );
}

export function LangkahBadge({ row }: { row: PilotPesantren }) {
  const info = langkahInfo(row);
  return <Badge variant={LANGKAH_STATE_LABEL[info.state].tone}>{teksLangkah(info)}</Badge>;
}

export function SatgasBadge({ row }: { row: PilotPesantren }) {
  if (!row.satgas) return <Badge variant="danger">Belum dibentuk</Badge>;
  return <Badge variant="success">Aktif</Badge>;
}

export function LevelBadge({ level, className }: { level: number; className?: string }) {
  return (
    <Badge variant={level >= 4 ? "success" : level === 3 ? "info" : "muted"} className={className}>
      Level {level}
    </Badge>
  );
}

export function SemesteranBadge({ row }: { row: PilotPesantren }) {
  const meta = SEMESTERAN_LABEL[row.semesteran.status];
  return <Badge variant={meta.tone}>{meta.label}</Badge>;
}

/**
 * SAFEINDEKS satu pesantren. Kankemenag melihat skornya; Kanwil dan Ditjen hanya status pengisiannya,
 * karena skor per pesantren hanya untuk Kankemenag (PRD bagian 8).
 */
export function SafeindeksNilai({ row, role }: { row: PilotPesantren; role: Role }) {
  const skor = skorKeseluruhan(row);
  if (row.safeindeks.status === "belum") return <Badge variant="muted">Belum mengisi</Badge>;
  if (!bolehRinciPesantren(role) || skor === undefined) {
    return <Badge variant={row.safeindeks.status === "dikirim" ? "success" : "warning"}>{row.safeindeks.status === "dikirim" ? "Dikirim" : "Draf"}</Badge>;
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <Badge variant={toneSkor(skor)}>{formatNumber(skor)}</Badge>
      {row.safeindeks.status === "draf" ? <span className="text-xs text-muted-foreground">draf</span> : null}
    </span>
  );
}

/** Nama pesantren yang membuka profilnya, dengan kab/kota bila cakupannya lebih luas. */
export function PesantrenLink({ row, showKabko = false }: { row: PilotPesantren; showKabko?: boolean }) {
  return (
    <span className="min-w-0">
      <Link href={`/pantauan/pesantren/${row.id}`} className="font-medium text-foreground underline-offset-2 hover:text-primary hover:underline">
        {row.nama}
      </Link>
      {showKabko ? <span className="block text-xs text-muted-foreground">{row.kabko}</span> : null}
    </span>
  );
}
