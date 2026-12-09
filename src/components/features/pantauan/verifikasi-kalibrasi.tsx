"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { DateField, TextAreaField } from "@/components/form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { SectionHeader } from "@/components/ui/section-header";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { KALIBRASI_BOGOR, PILOT_PESANTREN, VERIFIKASI_KABKO, type RingkasVerifikasiKabko } from "@/lib/himayah/demo/wilayah";
import { SAFEINDEKS_DIMENSI, SAFEINDEKS_PERNYATAAN, type SafeindeksDimensiId } from "@/lib/himayah/juknis";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";
import type { Wilayah } from "@/components/features/pantauan/model";
import { idBaru, updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";
import { ringkasSampelBogor } from "@/components/features/pantauan/verifikasi-sampel";

const KONSISTEN = 90;
const BATAS_KALIBRASI = 80;

function persenCocok(selisih: Record<SafeindeksDimensiId, number>): number {
  const beda = Object.values(selisih).reduce((total, value) => total + value, 0);
  return ((SAFEINDEKS_PERNYATAAN.length - beda) / SAFEINDEKS_PERNYATAAN.length) * 100;
}

/** Kesepakatan rata-rata latihan kalibrasi Kabupaten Bogor. */
export function kesepakatanBogor(): number {
  const values = KALIBRASI_BOGOR.verifikator.map((item) => persenCocok(item.selisih));
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function toneCocok(value: number): "success" | "warning" | "danger" {
  if (value >= KONSISTEN) return "success";
  if (value >= BATAS_KALIBRASI) return "warning";
  return "danger";
}

export function KalibrasiTab({ wilayah }: { wilayah: Wilayah }) {
  return (
    <>
      <Alert
        tone="muted"
        size="sm"
        description="Kalibrasi verifikator (PR-9, Rilis 3): beberapa verifikator menilai bahan yang sama, lalu nilainya dibandingkan supaya penilaian antarwilayah konsisten."
        action={<FeatureTag ids={["PR-9"]} />}
      />
      {wilayah.role === "ditjen" ? <KalibrasiNasional /> : <KalibrasiKankemenag />}
    </>
  );
}

function KalibrasiKankemenag() {
  const { sesiKalibrasi } = usePantauan();
  const [open, setOpen] = useState(false);
  const [tanggal, setTanggal] = useState("");
  const [catatan, setCatatan] = useState("");
  const [salah, setSalah] = useState(false);
  const rata = kesepakatanBogor();
  const minDate = demoNow();

  const columns: ColumnDef<(typeof KALIBRASI_BOGOR.verifikator)[number], unknown>[] = [
    { id: "nama", header: "Verifikator", accessorFn: (row) => row.nama, cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
    {
      id: "cocok",
      header: "Cocok dengan Kunci",
      accessorFn: (row) => persenCocok(row.selisih),
      meta: { headerAlign: "right", cellAlign: "right" },
      cell: ({ row }) => <span className="tabular-nums">{formatPercent(persenCocok(row.original.selisih))}</span>,
    },
    {
      id: "selisih",
      header: "Berbeda per Dimensi",
      meta: { hideOnMobile: true },
      cell: ({ row }) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {SAFEINDEKS_DIMENSI.map((dim) => `${dim.romawi}: ${formatNumber(row.original.selisih[dim.id])}`).join(" · ")}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const cocok = persenCocok(row.original.selisih);
        return <Badge variant={toneCocok(cocok)}>{cocok >= KONSISTEN ? "Konsisten" : cocok >= BATAS_KALIBRASI ? "Perlu perhatian" : "Perlu pendampingan"}</Badge>;
      },
    },
  ];

  return (
    <>
      <section className="space-y-3">
        <SectionHeader
          title={KALIBRASI_BOGOR.sesi}
          description={`${formatDateId(KALIBRASI_BOGOR.tanggal)} · ${KALIBRASI_BOGOR.bahan}. Kesepakatan rata-rata dengan kunci ${formatPercent(rata)}; batas kalibrasi ulang ${BATAS_KALIBRASI}%.`}
          actions={
            <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
              <CalendarIcon size={16} />
              Jadwalkan sesi kalibrasi
            </Button>
          }
        />
        <DataTable label="Hasil latihan kalibrasi per verifikator" columns={columns} data={KALIBRASI_BOGOR.verifikator} hideToolbar paginated={false} />
        <p className="text-xs text-muted-foreground">Angka per dimensi adalah jumlah pernyataan yang berbeda dari kunci (I–VI sesuai Lampiran 1).</p>
        {sesiKalibrasi.length ? (
          <ul className="space-y-1 text-sm">
            {sesiKalibrasi.map((sesi) => (
              <li key={sesi.id} className="flex flex-wrap items-center gap-2">
                <Badge variant="info">Terjadwal</Badge>
                <span>
                  Sesi kalibrasi {formatDateId(sesi.tanggal)}
                  {sesi.catatan ? ` · ${sesi.catatan}` : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <FormDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setTanggal("");
            setCatatan("");
            setSalah(false);
          }
        }}
        title="Jadwalkan sesi kalibrasi"
        description="Semua verifikator tim PRA menilai bahan yang sama, lalu membahas pernyataan yang berbeda."
        submitLabel="Jadwalkan"
        onSubmit={() => {
          if (!tanggal) {
            setSalah(true);
            return;
          }
          updatePantauan((current) => ({
            ...current,
            sesiKalibrasi: [...current.sesiKalibrasi, { id: idBaru("kalibrasi"), tanggal, catatan: catatan.trim(), at: DEMO_NOW_ISO }],
          }));
          toast.success(`Sesi kalibrasi dijadwalkan ${formatDateId(tanggal)}.`);
          setOpen(false);
          setTanggal("");
          setCatatan("");
        }}
      >
        <div className="space-y-4">
          <DateField id="kalibrasi-tanggal" label="Tanggal" value={tanggal} onChange={setTanggal} minDate={minDate} required error={salah && !tanggal ? "Pilih tanggal sesi." : undefined} />
          <TextAreaField id="kalibrasi-catatan" label="Catatan" value={catatan} onChange={setCatatan} maxLength={300} rows={3} placeholder="Mis. fokus dimensi Lingkungan Fisik dan Partisipasi" />
        </div>
      </FormDialog>
    </>
  );
}

interface BarisKalibrasi extends RingkasVerifikasiKabko {
  tanda: string[];
}

function KalibrasiNasional() {
  const state = usePantauan();
  const [minta, setMinta] = useState<string | null>(null);
  const bogor = ringkasSampelBogor(state);
  const daftar: RingkasVerifikasiKabko[] = [
    { kabko: "Kabupaten Bogor", provinsiKode: "32", sampelDipilih: bogor.dipilih, sampelSelesai: bogor.selesai, pernyataan: bogor.pernyataan, dikoreksi: bogor.dikoreksi, kesepakatan: kesepakatanBogor() },
    ...VERIFIKASI_KABKO,
  ];
  const data: BarisKalibrasi[] = daftar.map((item) => {
    const tanda: string[] = [];
    if (item.pernyataan >= SAFEINDEKS_PERNYATAAN.length && item.dikoreksi === 0) tanda.push("Tidak pernah mengoreksi");
    if (item.kesepakatan !== undefined && item.kesepakatan < BATAS_KALIBRASI) tanda.push(`Kesepakatan di bawah ${BATAS_KALIBRASI}%`);
    if (item.kesepakatan === undefined) tanda.push("Belum latihan kalibrasi");
    return { ...item, tanda };
  });
  const provinsi = (kode: string) => PILOT_PESANTREN.find((row) => row.provinsiKode === kode)?.provinsi ?? "";

  const columns: ColumnDef<BarisKalibrasi, unknown>[] = [
    {
      id: "kabko",
      header: "Kankemenag",
      accessorFn: (row) => row.kabko,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="font-medium">{row.original.kabko}</p>
          <p className="text-xs text-muted-foreground">{provinsi(row.original.provinsiKode)}</p>
        </div>
      ),
    },
    {
      id: "koreksi",
      header: "Dikoreksi",
      accessorFn: (row) => (row.pernyataan ? row.dikoreksi / row.pernyataan : -1),
      meta: { headerAlign: "right", cellAlign: "right" },
      cell: ({ row }) =>
        row.original.pernyataan ? (
          <span className="tabular-nums">
            {formatPercent((row.original.dikoreksi / row.original.pernyataan) * 100)}{" "}
            <span className="text-xs text-muted-foreground">dari {formatNumber(row.original.pernyataan)}</span>
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">Belum memeriksa</span>
        ),
    },
    {
      id: "kesepakatan",
      header: "Kesepakatan Kalibrasi",
      accessorFn: (row) => row.kesepakatan ?? -1,
      meta: { headerAlign: "right", cellAlign: "right" },
      cell: ({ row }) =>
        row.original.kesepakatan === undefined ? <span className="text-xs text-muted-foreground">—</span> : <span className="tabular-nums">{formatPercent(row.original.kesepakatan)}</span>,
    },
    {
      id: "tanda",
      header: "Tanda",
      accessorFn: (row) => row.tanda.length,
      cell: ({ row }) =>
        row.original.tanda.length ? (
          <div className="flex flex-wrap gap-1">
            {row.original.tanda.map((item) => (
              <Badge key={item} variant={item.startsWith("Belum") ? "muted" : "warning"}>
                {item}
              </Badge>
            ))}
          </div>
        ) : (
          <Badge variant="success">Konsisten</Badge>
        ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        if (!row.original.tanda.length) return null;
        const key = `kalibrasi:${row.original.kabko}`;
        if (state.pengingat[key]) return <span className="text-xs text-muted-foreground">Diminta {formatDateId(state.pengingat[key], true)}</span>;
        return (
          <Button type="button" size="xs" variant="outline" onClick={() => setMinta(row.original.kabko)}>
            Minta kalibrasi
          </Button>
        );
      },
    },
  ];

  return (
    <>
      <DataTable label="Konsistensi verifikator per Kankemenag" columns={columns} data={data} searchPlaceholder="Cari Kankemenag…" defaultSorting={[{ id: "tanda", desc: true }]} />
      <p className="text-xs text-muted-foreground">
        Tingkat koreksi nol pada sampel lengkap atau kesepakatan di bawah {BATAS_KALIBRASI}% menandakan verifikator perlu kalibrasi ulang.
      </p>
      <ConfirmDialog
        open={!!minta}
        onOpenChange={(next) => (next ? undefined : setMinta(null))}
        title="Minta kalibrasi ulang?"
        description={minta ? `Kankemenag ${minta} diminta menjadwalkan latihan kalibrasi verifikator dengan bahan dari Ditjen.` : undefined}
        confirmLabel="Kirim permintaan"
        onConfirm={() => {
          if (!minta) return;
          updatePantauan((current) => ({ ...current, pengingat: { ...current.pengingat, [`kalibrasi:${minta}`]: DEMO_NOW_ISO } }));
          toast.success(`Permintaan kalibrasi dikirim ke Kankemenag ${minta}.`);
          setMinta(null);
        }}
      />
    </>
  );
}
