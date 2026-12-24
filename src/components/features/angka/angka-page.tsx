"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { useHydrated } from "@/components/features/kasus/kasus-logic";
import { KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { PayungWaktu } from "@/components/ui/payung-waktu";
import { SectionHeader } from "@/components/ui/section-header";
import { formatNumber, formatPercent } from "@/lib/formatters";
import { useSemuaKasus } from "@/lib/himayah/demo-store";
import { BATAS_SAMAR, hitungAngka, type BarisProvinsi, type Ketepatan } from "./angka-model";

export function AngkaPage() {
  return (
    <RoleGate route="/angka">
      <Angka />
    </RoleGate>
  );
}

/** Banyaknya laporan, dan berapa yang sudah selesai. Dua bagian itu selalu berjumlah sama dengan angkanya. */
function Jumlah({ laporan, selesai, berjalan }: { laporan: number; selesai: number; berjalan: number }) {
  const bagian = [
    { label: "Selesai", nilai: selesai, warna: "bg-primary text-primary-foreground", keterangan: "korban pulih atau didampingi layanan" },
    { label: "Masih ditangani", nilai: berjalan, warna: "bg-payung-emas text-warning-solid-foreground", keterangan: "termasuk yang belum ditugaskan" },
  ].filter((item) => item.nilai > 0);
  return (
    <Card className="space-y-7 p-5 sm:p-7">
      <div>
        <p className="judul text-[7rem] leading-[0.85] sm:text-[9rem]">{formatNumber(laporan)}</p>
        <p className="mt-4 text-lg leading-snug font-medium text-balance">laporan diterima. Laporan ganda dihitung sekali.</p>
      </div>
      <div>
        <div aria-hidden className="flex gap-0.5">
          {bagian.map((item) => (
            <span key={item.label} className={`flex h-7 items-center rounded-[4px] px-2.5 text-sm font-semibold ${item.warna}`} style={{ flexGrow: item.nilai, flexBasis: 0 }}>
              {formatNumber(item.nilai)}
            </span>
          ))}
        </div>
        <dl className="mt-4 space-y-2">
          {bagian.map((item) => (
            <div key={item.label} className="flex items-baseline gap-2.5 text-sm">
              <span aria-hidden className={`size-3 shrink-0 translate-y-px rounded-[3px] ${item.warna}`} />
              <dt>
                <span className="font-semibold">{item.label}</span> <span className="text-muted-foreground">{item.keterangan}</span>
              </dt>
              <dd className="sr-only">{formatNumber(item.nilai)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}

function UkuranKetepatan({ item }: { item: Ketepatan }) {
  const tercapai = item.persen !== null && item.persen >= item.target;
  const terlambat = item.dinilai - item.tepat;
  return (
    <li className="flex items-center gap-4 py-5 first:pt-0 last:pb-0 sm:gap-5">
      <PayungWaktu nada={item.persen === null ? "kosong" : tercapai ? "selesai" : "berlubang"} sisa={(item.persen ?? 100) / 100} ukuran="lg" className="max-sm:size-20 max-[22.5rem]:size-16" />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="judul text-4xl">{item.persen === null ? "Belum ada" : formatPercent(item.persen)}</span>
          <Badge variant={item.persen === null ? "muted" : tercapai ? "success" : "danger"}>
            {item.persen === null ? "Belum dinilai" : tercapai ? "Tercapai" : `Di bawah target ${formatPercent(item.target)}`}
          </Badge>
        </p>
        <p className="mt-1.5 text-base leading-snug font-medium text-pretty">{item.label}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatNumber(item.tepat)} dari {formatNumber(item.dinilai)} laporan{terlambat ? `, ${formatNumber(terlambat)} terlambat` : ""}
        </p>
      </div>
    </li>
  );
}

function kolomProvinsi(terbanyak: number): ColumnDef<BarisProvinsi, unknown>[] {
  return [
    { id: "nama", accessorKey: "nama", header: "Provinsi", cell: ({ row: { original } }) => <span className="text-base font-semibold">{original.nama}</span> },
    {
      id: "laporan",
      accessorKey: "laporan",
      header: "Laporan",
      cell: ({ row: { original } }) => (
        <span className="flex items-center gap-3 md:min-w-64">
          <span className="w-6 shrink-0 text-right font-semibold tabular-nums">{formatNumber(original.laporan)}</span>
          <span aria-hidden className="h-2.5 min-w-1 rounded-r-[4px] bg-primary" style={{ width: `${(original.laporan / terbanyak) * 75}%` }} />
        </span>
      ),
    },
    {
      id: "aman",
      accessorKey: "aman",
      header: "Korban Aman dalam 1\u00a0×\u00a024\u00a0Jam",
      cell: ({ row: { original } }) => (
        <span className="flex items-center gap-3">
          <PayungWaktu nada={original.aman === null ? "kosong" : original.aman >= 100 ? "selesai" : "berlubang"} sisa={(original.aman ?? 100) / 100} ukuran="sm" />
          <span className="font-semibold tabular-nums">{formatPercent(original.aman)}</span>
        </span>
      ),
    },
  ];
}

/**
 * Angka wilayah (PRD bagian 5, fitur 11), tanpa nama, nomor kasus, maupun nama pesantren. Satu-satunya halaman Pemantau.
 * Tidak ada saringan, supaya selisih dua tampilan tidak membuka angka kecil.
 */
function Angka() {
  const hydrated = useHydrated();
  const semua = useSemuaKasus();
  const angka = useMemo(() => hitungAngka(semua), [semua]);
  const kolom = useMemo(() => kolomProvinsi(Math.max(1, ...angka.perProvinsi.map((item) => item.laporan))), [angka]);
  if (!hydrated) return <KasusSkeleton />;

  return (
    <>
      <PageHeader
        title="Angka"
        description="Laporan Juli sampai 9 Desember 2026, tanpa nama orang, pesantren, dan nomor kasus."
        titleBadge={
          <>
            <Badge variant="warning">Angka contoh</Badge>
            <FeatureTag ids={[11]} />
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Jumlah laporan={angka.laporan} selesai={angka.selesai} berjalan={angka.berjalan} />
          <Card className="flex flex-1 flex-col">
            <CardHeading title="Laporan per bulan" description="Kenaikan di awal bukan berarti kekerasan bertambah, tetapi tanda santri mulai berani melapor. Batang bergaris: bulan yang belum selesai." />
            <CardContent className="flex flex-1 flex-col">
              <BarChart data={angka.perBulan} ariaLabel="Laporan per bulan" />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeading title="Ketepatan waktu" description="Lubang di payungnya adalah laporan yang terlambat. Yang batas waktunya belum lewat tidak ikut dihitung." />
            <CardContent>
              <ul className="divide-y divide-border">
                {angka.ketepatan.map((item) => (
                  <UkuranKetepatan key={item.id} item={item} />
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeading title="Bentuk kekerasan" description="Satu laporan bisa memuat lebih dari satu bentuk." />
            <CardContent>
              <BarChart data={angka.perBentuk} horizontal ariaLabel="Laporan menurut bentuk kekerasan" />
            </CardContent>
          </Card>
        </div>
      </div>

      <section aria-label="Per provinsi" className="space-y-5">
        <SectionHeader title="Per provinsi" description={`Provinsi dengan kurang dari ${BATAS_SAMAR} laporan digabung, supaya angkanya tidak menunjuk satu pesantren.`} />
        <DataTable label="Laporan per provinsi" columns={kolom} data={angka.perProvinsi} hideToolbar paginated={false} sortable={false} emptyText="Belum ada laporan." />
      </section>
    </>
  );
}
