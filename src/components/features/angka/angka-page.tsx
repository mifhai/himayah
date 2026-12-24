"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { CheckCircleIcon, ClockIcon, FolderIcon, InboxIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { useHydrated } from "@/components/features/kasus/kasus-logic";
import { KasusSkeleton, Muted } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Progress } from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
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

function BarisKetepatan({ item }: { item: Ketepatan }) {
  const tercapai = item.persen !== null && item.persen >= item.target;
  return (
    <li className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-sm font-medium">{item.label}</p>
        <p className="flex items-center gap-2 text-sm font-semibold tabular-nums">
          {formatPercent(item.persen)}
          <Badge variant={item.persen === null ? "muted" : tercapai ? "success" : "warning"} size="sm">
            {item.persen === null ? "Belum dinilai" : tercapai ? "Tercapai" : "Di bawah target"}
          </Badge>
        </p>
      </div>
      <Progress value={item.persen ?? 0} label={item.label} tone={tercapai ? "success" : "warning"} />
      <Muted>
        {formatNumber(item.tepat)} dari {formatNumber(item.dinilai)} laporan · target {formatPercent(item.target)}
      </Muted>
    </li>
  );
}

const KOLOM_PROVINSI: ColumnDef<BarisProvinsi, unknown>[] = [
  { id: "nama", accessorKey: "nama", header: "Provinsi", cell: ({ row: { original } }) => <span className="font-medium">{original.nama}</span> },
  { id: "laporan", accessorKey: "laporan", header: "Laporan", meta: { headerAlign: "right", cellAlign: "right" }, cell: ({ row: { original } }) => <span className="tabular-nums">{formatNumber(original.laporan)}</span> },
  {
    id: "aman",
    accessorKey: "aman",
    header: "Korban Aman dalam 1 × 24 Jam",
    meta: { headerAlign: "right", cellAlign: "right", headerWrap: true },
    cell: ({ row: { original } }) => <span className="tabular-nums">{formatPercent(original.aman)}</span>,
  },
];

/**
 * Angka wilayah (PRD bagian 5, fitur 11), tanpa nama, nomor kasus, maupun nama pesantren. Satu-satunya halaman Pemantau.
 * Tidak ada saringan, supaya selisih dua tampilan tidak membuka angka kecil.
 */
function Angka() {
  const hydrated = useHydrated();
  const semua = useSemuaKasus();
  const angka = useMemo(() => hitungAngka(semua), [semua]);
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

      <StatGrid columns={3}>
        <StatCard label="Laporan Diterima" value={angka.laporan} icon={InboxIcon} tone="info" helper="Laporan ganda dihitung sekali" />
        <StatCard label="Masih Ditangani" value={angka.berjalan} icon={FolderIcon} tone="warning" helper="Termasuk yang belum ditugaskan" />
        <StatCard label="Selesai" value={angka.selesai} icon={CheckCircleIcon} tone="done" helper="Korban pulih atau didampingi layanan" />
      </StatGrid>

      <Card>
        <CardHeading icon={ClockIcon} title="Ketepatan Waktu" description="Laporan yang batas waktunya belum lewat tidak ikut dihitung." />
        <CardContent>
          <ul className="grid gap-6 lg:grid-cols-3">
            {angka.ketepatan.map((item) => (
              <BarisKetepatan key={item.id} item={item} />
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeading title="Laporan per Bulan" description="Kenaikan di awal bukan berarti kekerasan bertambah, tetapi tanda santri mulai berani melapor." />
          <CardContent>
            <BarChart title="" data={angka.perBulan} ariaLabel="Laporan per bulan" />
          </CardContent>
        </Card>
        <Card>
          <CardHeading title="Bentuk Kekerasan" description="Satu laporan bisa memuat lebih dari satu bentuk." />
          <CardContent>
            <BarChart title="" data={angka.perBentuk} horizontal ariaLabel="Laporan menurut bentuk kekerasan" />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <SectionHeader title="Per Provinsi" description={`Provinsi dengan kurang dari ${BATAS_SAMAR} laporan digabung, supaya angkanya tidak menunjuk satu pesantren.`} />
        <DataTable label="Laporan per provinsi" columns={KOLOM_PROVINSI} data={angka.perProvinsi} hideToolbar paginated={false} sortable={false} emptyText="Belum ada laporan." />
      </div>
    </>
  );
}
