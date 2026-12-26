"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { useHydrated } from "@/components/features/kasus/kasus-logic";
import { KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { formatDateId, formatNumber } from "@/lib/formatters";
import {
  AFILIASI_LABEL,
  JENIS_LABEL,
  PESANTREN,
  SIMTREN_DIBACA,
  isSatpen,
  jumlahSantri,
  nomorLabel,
  pesantrenById,
  teksInduk,
  terpenuhi,
  type JenisLembaga,
  type Pesantren,
} from "@/lib/himayah/demo/pesantren";
import { useSemuaKasus } from "@/lib/himayah/demo-store";
import { statusKasus } from "@/lib/himayah/kasus";
import { NilaiRamahAnak, PayungRamahAnak } from "./kartu-pesantren";

const JENIS = (Object.keys(JENIS_LABEL) as JenisLembaga[]).map((value) => ({ value, label: JENIS_LABEL[value] }));
const PROVINSI = [...new Map(PESANTREN.map((item) => [item.provinsiKode, item.provinsi])).entries()].map(([value, label]) => ({ value, label }));

export function PesantrenPage() {
  return (
    <RoleGate route="/pesantren">
      <DaftarPesantren />
    </RoleGate>
  );
}

function PenilaianRingkas({ pesantren }: { pesantren: Pesantren }) {
  return (
    <span className="flex items-center gap-3">
      {isSatpen(pesantren) ? null : <PayungRamahAnak pesantren={pesantren} ukuran="sm" />}
      <NilaiRamahAnak pesantren={pesantren} />
    </span>
  );
}

function JumlahKasus({ jumlah }: { jumlah: number }) {
  if (!jumlah) return <span className="text-sm text-muted-foreground">Tidak ada</span>;
  return <Badge variant="severe">{jumlah} kasus</Badge>;
}

/** Daftar pesantren dan satpen dari SIMTREN (PRD bagian 5, fitur 10), hanya dibaca, dengan jumlah kasus yang sedang berjalan. */
function DaftarPesantren() {
  const hydrated = useHydrated();
  const router = useRouter();
  const semua = useSemuaKasus();
  const [jenis, setJenis] = useState<FilterValue<JenisLembaga>>(FILTER_ALL);
  const [provinsi, setProvinsi] = useState<FilterValue<string>>(FILTER_ALL);

  const berjalan = useMemo(() => {
    const hitung = new Map<string, number>();
    for (const kasus of semua) {
      const status = statusKasus(kasus);
      if (!kasus.pesantrenId || (status !== "berjalan" && status !== "baru")) continue;
      // Kasus di satpen juga dihitung di pesantren induknya, karena ikut menentukan label Ramah Anak-nya.
      for (const id of [kasus.pesantrenId, pesantrenById(kasus.pesantrenId)?.indukId]) {
        if (id) hitung.set(id, (hitung.get(id) ?? 0) + 1);
      }
    }
    return hitung;
  }, [semua]);

  const kolom = useMemo<ColumnDef<Pesantren, unknown>[]>(
    () => [
      {
        id: "nama",
        accessorFn: (row) => `${row.nama} ${row.nspp}`,
        header: "Pesantren",
        cell: ({ row: { original } }) => (
          <div className="xl:min-w-52">
            <p className="text-base leading-snug font-semibold">{original.nama}</p>
            <p className="text-xs text-muted-foreground">
              {nomorLabel(original)} {original.nspp}
            </p>
            {isSatpen(original) ? <p className="text-xs text-muted-foreground">{teksInduk(original)}</p> : null}
          </div>
        ),
      },
      {
        id: "wilayah",
        accessorFn: (row) => `${row.kabko} ${row.provinsi}`,
        header: "Wilayah",
        cell: ({ row: { original } }) => (
          <div>
            <p className="text-sm">{original.kabko}</p>
            <p className="text-xs text-muted-foreground">{original.provinsi}</p>
          </div>
        ),
      },
      { id: "afiliasi", accessorFn: (row) => AFILIASI_LABEL[row.afiliasi], header: "Afiliasi", meta: { hideOnMobile: true } },
      {
        id: "santri",
        accessorFn: jumlahSantri,
        header: "Santri",
        meta: { headerAlign: "right", cellAlign: "right" },
        cell: ({ row: { original } }) => <span className="tabular-nums">{formatNumber(jumlahSantri(original))}</span>,
      },
      {
        id: "nilai",
        accessorFn: (row) => terpenuhi(row) ?? -1,
        header: "Penilaian Ramah Anak",
        cell: ({ row: { original } }) => <PenilaianRingkas pesantren={original} />,
      },
      {
        id: "kasus",
        accessorFn: (row) => berjalan.get(row.id) ?? 0,
        header: "Kasus Berjalan",
        cell: ({ row: { original } }) => <JumlahKasus jumlah={berjalan.get(original.id) ?? 0} />,
      },
    ],
    [berjalan]
  );

  if (!hydrated) return <KasusSkeleton />;
  const baris = PESANTREN.filter((item) => (jenis === FILTER_ALL || item.jenis === jenis) && (provinsi === FILTER_ALL || item.provinsiKode === provinsi));

  return (
    <>
      <PageHeader
        title="Pesantren"
        description={`Beserta MDT, LPQ, dan satuan pendidikan lain, dengan atau tanpa pesantren induk. Dibaca dari SIMTREN, terakhir ${formatDateId(SIMTREN_DIBACA, true)}. Jumlah kasus tidak pernah dikirim balik ke SIMTREN.`}
        titleBadge={<FeatureTag ids={[10]} />}
      />
      <DataTable
        label="Daftar pesantren dan satuan pendidikan"
        columns={kolom}
        data={baris}
        stateKey="pesantren"
        searchPlaceholder="Cari nama atau nomor statistik…"
        onRowClick={(row) => router.push(`/pesantren/${row.id}`)}
        renderCardSummary={(row) => (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {row.kabko}, {row.provinsi} · {formatNumber(jumlahSantri(row))} santri
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PenilaianRingkas pesantren={row} />
              {berjalan.get(row.id) ? <JumlahKasus jumlah={berjalan.get(row.id) ?? 0} /> : null}
            </div>
          </div>
        )}
        emptyText="Belum ada pesantren dari SIMTREN."
        onResetFilters={
          jenis === FILTER_ALL && provinsi === FILTER_ALL
            ? undefined
            : () => {
                setJenis(FILTER_ALL);
                setProvinsi(FILTER_ALL);
              }
        }
        filters={
          <>
            <FilterSelect value={jenis} onChange={setJenis} options={JENIS} allLabel="Semua jenis" label="Saring jenis lembaga" className="w-full sm:w-48" />
            <FilterSelect value={provinsi} onChange={setProvinsi} options={PROVINSI} allLabel="Semua provinsi" label="Saring provinsi" className="w-full sm:w-48" />
          </>
        }
      />
    </>
  );
}
