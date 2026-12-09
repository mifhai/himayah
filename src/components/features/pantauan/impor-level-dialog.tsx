"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DownloadIcon } from "@/components/icons";
import { FileDropzone, TextAreaField } from "@/components/form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import type { PilotPesantren, VerifikasiLevel } from "@/lib/himayah/demo/wilayah";
import { CSV_DELIMITER, csvFileName, downloadCsv } from "@/lib/export-csv";
import { formatNumber } from "@/lib/formatters";
import { updatePantauan } from "@/components/features/pantauan/pantauan-store";

const BATAS_TEKS = 20000;

interface BarisImpor {
  baris: number;
  nspp: string;
  nama: string;
  lama?: number;
  baru?: number;
  status: "berubah" | "sama" | "galat";
  pesan: string;
  pesantrenId?: string;
}

function pisah(line: string): string[] {
  const delimiter = line.includes(CSV_DELIMITER) ? CSV_DELIMITER : ",";
  return line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, "").replace(/^'/, ""));
}

/** Membaca CSV templat level awal: NSPP; Nama Pesantren; Kab/Kota; Level Awal; Sumber. */
function bacaCsv(teks: string, rows: PilotPesantren[]): BarisImpor[] {
  const lines = teks
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const hasil: BarisImpor[] = [];
  lines.forEach((line, index) => {
    const [nspp = "", nama = "", , level = ""] = pisah(line);
    if (index === 0 && nspp.toUpperCase().includes("NSPP")) return;
    const pesantren = rows.find((row) => row.nspp === nspp);
    const baru = Number(level);
    const base = { baris: index + 1, nspp, nama: pesantren?.nama ?? (nama || "—") };
    if (!pesantren) {
      hasil.push({ ...base, status: "galat", pesan: "NSPP tidak ada di daftar pesantren pilot wilayah Anda" });
      return;
    }
    if (!Number.isInteger(baru) || baru < 1 || baru > 5) {
      hasil.push({ ...base, lama: pesantren.levelAwal, status: "galat", pesan: "Level awal harus angka 1 sampai 5", pesantrenId: pesantren.id });
      return;
    }
    hasil.push({
      ...base,
      lama: pesantren.levelAwal,
      baru,
      status: baru === pesantren.levelAwal ? "sama" : "berubah",
      pesan: baru === pesantren.levelAwal ? "Tidak berubah" : `Level ${pesantren.levelAwal} menjadi ${baru}`,
      pesantrenId: pesantren.id,
    });
  });
  return hasil;
}

/** Isian contoh untuk demo: satu perubahan, satu baris sama, dan dua baris bergalat. */
function contohCsv(rows: PilotPesantren[]): string {
  const [a, b, c] = rows;
  const lines = ["NSPP;Nama Pesantren;Kab/Kota;Level Awal;Sumber"];
  if (a) lines.push(`${a.nspp};${a.nama};${a.kabko};${a.levelAwal < 5 ? a.levelAwal + 1 : a.levelAwal - 1};Penilaian PRA 2025`);
  if (b) lines.push(`${b.nspp};${b.nama};${b.kabko};${b.levelAwal};Penilaian PRA 2025`);
  if (c) lines.push(`${c.nspp};${c.nama};${c.kabko};6;Penilaian PRA 2025`);
  lines.push("510032019999;PP Contoh Salah NSPP;Kabupaten Bogor;3;Penilaian PRA 2025");
  return lines.join("\n");
}

const STATUS_BADGE = {
  berubah: { label: "Berubah", tone: "info" },
  sama: { label: "Sama", tone: "muted" },
  galat: { label: "Galat", tone: "danger" },
} as const;

/**
 * Impor level awal (baseline) pesantren pilot (PR-2): unduh templat, isi, unggah atau tempel, periksa
 * pratinjaunya, lalu simpan. Baris bergalat tidak ikut disimpan.
 */
export function ImporLevelDialog({ open, onOpenChange, rows }: { open: boolean; onOpenChange: (open: boolean) => void; rows: PilotPesantren[] }) {
  const { name } = useCurrentUser();
  const [teks, setTeks] = useState("");
  const [berkas, setBerkas] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTeks("");
      setBerkas(null);
    }
  }

  const pratinjau = useMemo(() => (teks.trim() ? bacaCsv(teks, rows) : []), [teks, rows]);
  const berubah = pratinjau.filter((item) => item.status === "berubah");
  const galat = pratinjau.filter((item) => item.status === "galat").length;

  const columns = useMemo<ColumnDef<BarisImpor, unknown>[]>(
    () => [
      { id: "pesantren", header: "Pesantren", cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
      { id: "nspp", header: "NSPP", cell: ({ row }) => <span className="tabular-nums">{row.original.nspp || "—"}</span> },
      {
        id: "status",
        header: "Hasil",
        cell: ({ row }) => (
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge variant={STATUS_BADGE[row.original.status].tone}>{STATUS_BADGE[row.original.status].label}</Badge>
            <span className="text-xs text-muted-foreground">
              Baris {row.original.baris}: {row.original.pesan}
            </span>
          </span>
        ),
      },
    ],
    []
  );

  const unduhTemplat = () => {
    downloadCsv(csvFileName("templat-level-awal-pesantren-pilot"), rows, [
      { header: "NSPP", value: (row) => row.nspp },
      { header: "Nama Pesantren", value: (row) => row.nama },
      { header: "Kab/Kota", value: (row) => row.kabko },
      { header: "Level Awal", value: (row) => row.levelAwal },
      { header: "Sumber", value: () => "Penilaian PRA 2025" },
    ]);
    toast.success(`Templat berisi ${formatNumber(rows.length)} pesantren diunduh.`);
  };

  const simpan = () => {
    if (berubah.length === 0) {
      toast.info(pratinjau.length ? "Tidak ada level yang berubah. Periksa kolom Level Awal." : "Unggah atau tempel isi templat dulu.");
      return;
    }
    updatePantauan((current) => ({
      ...current,
      levelAwal: {
        ...current.levelAwal,
        ...Object.fromEntries(berubah.flatMap((item) => (item.pesantrenId && item.baru ? [[item.pesantrenId, item.baru] as [string, number]] : []))),
      },
      verifikasiLevel: {
        ...current.verifikasiLevel,
        ...Object.fromEntries(berubah.flatMap((item) => (item.pesantrenId ? [[item.pesantrenId, { status: "belum" }] as [string, VerifikasiLevel]] : []))),
      },
      imporLevel: { at: DEMO_NOW_ISO, oleh: name, jumlah: berubah.length },
    }));
    toast.success(`Level awal ${formatNumber(berubah.length)} pesantren diperbarui.`, {
      description: galat ? `${formatNumber(galat)} baris bergalat tidak ikut disimpan.` : "Level yang berubah perlu diverifikasi ulang tim PRA Kankemenag.",
    });
    onOpenChange(false);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Impor level awal"
      description="Level PRA awal (baseline) pesantren pilot dari penilaian PRA terakhir. Level ini menjadi titik mulai sampai Ditjen menetapkan level lewat berita acara."
      submitLabel={berubah.length ? `Simpan ${formatNumber(berubah.length)} perubahan` : "Simpan"}
      onSubmit={simpan}
      dirty={teks.trim() !== ""}
      className="sm:max-w-2xl"
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm font-medium">1. Unduh templat</p>
          <p className="text-xs text-muted-foreground">
            Templat berisi {formatNumber(rows.length)} pesantren di wilayah Anda dengan level awal saat ini. Ubah hanya kolom Level Awal (1–5).
          </p>
          <Button type="button" variant="outline" size="sm" onClick={unduhTemplat}>
            <DownloadIcon size={16} />
            Unduh templat CSV
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">2. Unggah atau tempel isinya</p>
          <FileDropzone
            accept={["text/csv", "application/vnd.ms-excel", "text/plain"]}
            maxSize={1024 * 1024}
            label={berkas ? `Berkas dipilih: ${berkas}` : "Pilih berkas CSV atau seret ke sini"}
            hint="CSV dengan pemisah titik koma atau koma · maks. 1 MB"
            onFiles={([file]) => {
              if (!file) return;
              file
                .text()
                .then((isi) => {
                  setTeks(isi.slice(0, BATAS_TEKS));
                  setBerkas(file.name);
                })
                .catch(() => toast.error(`Berkas ${file.name} tidak bisa dibaca.`));
            }}
          />
          <TextAreaField
            id="impor-level-teks"
            label="Isi CSV"
            value={teks}
            onChange={(value) => {
              setTeks(value);
              setBerkas(null);
            }}
            rows={5}
            maxLength={BATAS_TEKS}
            placeholder="NSPP;Nama Pesantren;Kab/Kota;Level Awal;Sumber"
            hint={
              <>
                Mode prototipe: <TextLink onClick={() => setTeks(contohCsv(rows))}>isi dengan contoh</TextLink> untuk mencoba pratinjau.
              </>
            }
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">3. Periksa pratinjau</p>
          {pratinjau.length ? (
            <>
              <p className="text-xs text-muted-foreground">
                {formatNumber(berubah.length)} berubah · {formatNumber(pratinjau.filter((item) => item.status === "sama").length)} sama ·{" "}
                {formatNumber(galat)} bergalat. Baris bergalat tidak ikut disimpan.
              </p>
              <DataTable label="Pratinjau impor level awal" columns={columns} data={pratinjau} hideToolbar paginated={false} sortable={false} />
            </>
          ) : (
            <Alert tone="muted" size="sm" description="Pratinjau muncul setelah isi CSV diunggah atau ditempel." />
          )}
        </div>
      </div>
    </FormDialog>
  );
}
