import { jakartaTodayIso } from "@/lib/today";

/**
 * Ekspor CSV sisi klien (mock): tanpa backend, file dibangun dari baris yang
 * sedang ditampilkan lalu diunduh lewat Blob.
 */

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number | boolean | null | undefined;
}

function escapeCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "boolean" ? (value ? "Ya" : "Tidak") : String(value);
  // Cegah formula injection di spreadsheet. Tab dan CR di awal sel juga dinetralkan (BO72-06): sebagian spreadsheet
  // membuang keduanya lalu membaca sisanya sebagai rumus.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",;\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Pemisah ";" agar Excel berbahasa Indonesia langsung membaca kolom dengan benar. */
export const CSV_DELIMITER = ";";

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const header = columns.map((c) => escapeCell(c.header)).join(CSV_DELIMITER);
  const body = rows.map((row) =>
    columns.map((c) => escapeCell(c.value(row))).join(CSV_DELIMITER)
  );
  return [header, ...body].join("\r\n");
}

/** Tanggal di nama berkas ekspor: tanggal WIB, bukan UTC (pukul 00.00–06.59 WIB bukan "kemarin"). */
export function csvDateStamp(date: Date = new Date()): string {
  return jakartaTodayIso(date);
}

/** Nama file aman: huruf/angka/strip, tanpa spasi, diakhiri tanggal. */
export function exportFileName(base: string, extension: string, date: Date = new Date()): string {
  const slug = base
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "ekspor"}-${csvDateStamp(date)}.${extension}`;
}

export function csvFileName(base: string, date: Date = new Date()): string {
  return exportFileName(base, "csv", date);
}

export function downloadCsv<T>(fileName: string, rows: T[], columns: CsvColumn<T>[]): void {
  if (typeof window === "undefined") return;
  const csv = toCsv(rows, columns);
  // BOM agar Excel mengenali UTF-8
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Tanggal ISO → YYYY-MM-DD (kosong bila null). */
export function csvDate(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 10) : "";
}
