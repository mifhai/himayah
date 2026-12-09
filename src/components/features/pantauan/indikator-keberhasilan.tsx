"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { SectionHeader } from "@/components/ui/section-header";
import { formatPercent } from "@/lib/formatters";
import { BULAN_PANTAUAN } from "@/lib/himayah/demo/wilayah";
import { INDIKATOR_KEBERHASILAN } from "@/lib/himayah/juknis";
import {
  INDIKATOR_UTAMA,
  hitungIndikator,
  type IndikatorId,
  type NilaiIndikator,
  type Wilayah,
} from "@/components/features/pantauan/model";
import { TafsirLaporan } from "@/components/features/pantauan/shared";

interface BarisIndikator {
  id: IndikatorId;
  dimensi: string;
  sumber: string;
  nilai: [NilaiIndikator, NilaiIndikator, NilaiIndikator];
}

const teks = (value: number | null) => (value === null ? "—" : formatPercent(value));

function Tren({ dari, ke }: { dari: number | null; ke: number | null }) {
  if (dari === null || ke === null) {
    return <span className="text-xs text-muted-foreground">{ke === null ? "Belum ada data" : "Baseline"}</span>;
  }
  const selisih = ke - dari;
  if (Math.abs(selisih) < 0.5) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <MinusIcon size={14} />
        Tetap
      </span>
    );
  }
  const naik = selisih > 0;
  const Icon = naik ? TrendingUpIcon : TrendingDownIcon;
  return (
    <span className={naik ? "inline-flex items-center gap-1 text-xs font-medium text-success" : "inline-flex items-center gap-1 text-xs font-medium text-danger"}>
      <Icon size={14} />
      {naik ? "Naik" : "Turun"} {formatPercent(Math.abs(selisih))}
    </span>
  );
}

/**
 * Indikator keberhasilan Tabel 8.1 per wilayah dan trennya (PR-7). Kanwil memilih kab/kota, Ditjen
 * memilih provinsi. Nilai Oktober dan November ditaksir dari tanggal selesai tiap langkah; survei santri
 * baru tersedia untuk semester berjalan.
 */
export function IndikatorKeberhasilan({ wilayah }: { wilayah: Wilayah }) {
  const [pilihan, setPilihan] = useState<FilterValue<string>>(FILTER_ALL);
  const namaTerpilih = pilihan === FILTER_ALL ? wilayah.nama : (wilayah.bagian.find((bagian) => bagian.id === pilihan)?.nama ?? "");

  const data = useMemo<BarisIndikator[]>(() => {
    const rows = pilihan === FILTER_ALL ? wilayah.rows : (wilayah.bagian.find((bagian) => bagian.id === pilihan)?.rows ?? []);
    const bulan = [hitungIndikator(rows, 0), hitungIndikator(rows, 1), hitungIndikator(rows, 2)] as const;
    return INDIKATOR_KEBERHASILAN.map((item) => {
      const id = item.id as IndikatorId;
      return { id, dimensi: item.dimensi, sumber: item.sumber, nilai: [bulan[0][id], bulan[1][id], bulan[2][id]] };
    });
  }, [pilihan, wilayah]);

  const columns = useMemo<ColumnDef<BarisIndikator, unknown>[]>(
    () => [
      {
        id: "dimensi",
        header: "Dimensi",
        cell: ({ row }) => (
          <div className="min-w-0 xl:min-w-56">
            <p className="font-medium">{row.original.dimensi}</p>
            <p className="text-xs text-muted-foreground">{INDIKATOR_UTAMA[row.original.id]}</p>
          </div>
        ),
      },
      ...BULAN_PANTAUAN.map(
        (bulan, index): ColumnDef<BarisIndikator, unknown> => ({
          id: bulan.id,
          header: index === 2 ? `${bulan.label} 1–9` : bulan.label,
          meta: { headerAlign: "right", cellAlign: "right" },
          cell: ({ row }) => <span className="tabular-nums">{teks(row.original.nilai[index as 0 | 1 | 2].nilai)}</span>,
        })
      ),
      {
        id: "tren",
        header: "Tren",
        cell: ({ row }) => <Tren dari={row.original.nilai[1].nilai} ke={row.original.nilai[2].nilai} />,
      },
      {
        id: "rinci",
        header: "Rincian Terkini",
        meta: { hideOnMobile: true },
        cell: ({ row }) => (
          <div className="min-w-0 xl:min-w-64">
            <p className="text-xs">{row.original.nilai[2].rinci ?? "Survei semester ini belum berjalan."}</p>
            <p className="text-xs text-muted-foreground">Sumber: {row.original.sumber}</p>
            {row.original.id === "responsivitas" ? <TafsirLaporan className="mt-1" /> : null}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <section className="space-y-3">
      <SectionHeader
        title="Indikator Keberhasilan"
        description={
          <>
            {namaTerpilih} · delapan dimensi Tabel 8.1, Oktober–Desember 2026. Persen dihitung dari pesantren yang akunnya sudah aktif pada akhir
            bulan itu, jadi pesantren baru bisa menurunkannya. Nilai Oktober dan November ditaksir dari tanggal selesai tiap langkah; survei santri
            baru untuk semester berjalan · <JuknisRef>Tabel 8.1</JuknisRef>
          </>
        }
        actions={
          <>
            {wilayah.bagian.length ? (
              <FilterSelect
                value={pilihan}
                onChange={setPilihan}
                options={wilayah.bagian.map((bagian) => ({ value: bagian.id, label: bagian.nama }))}
                allLabel={wilayah.level === "nasional" ? "Nasional" : `Seluruh ${wilayah.nama}`}
                label={wilayah.bagianJudul ?? "Wilayah"}
                className="w-full sm:w-56"
              />
            ) : null}
            <FeatureTag ids={["PR-7"]} />
          </>
        }
      />
      <DataTable label={`Indikator keberhasilan ${namaTerpilih}`} columns={columns} data={data} hideToolbar paginated={false} sortable={false} />
    </section>
  );
}
