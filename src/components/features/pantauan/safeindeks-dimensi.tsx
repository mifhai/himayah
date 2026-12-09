"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { ChartBarIcon } from "@/components/icons";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { formatNumber } from "@/lib/formatters";
import { SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import type { ChartDataPoint } from "@/types/chart";
import {
  bolehRinciPesantren,
  hitungStatusSafeindeks,
  rataDimensi,
  rataSafeindeks,
  toneSkor,
  type Wilayah,
} from "@/components/features/pantauan/model";

/**
 * Rata-rata SAFEINDEKS per dimensi (PR-1). Kankemenag bisa memilih satu pesantren; Kanwil dan Ditjen
 * memilih kab/kota atau provinsi, karena skor per pesantren hanya untuk Kankemenag.
 */
export function SafeindeksDimensiCard({ wilayah }: { wilayah: Wilayah }) {
  const [pilihan, setPilihan] = useState<FilterValue<string>>(FILTER_ALL);
  const perPesantren = bolehRinciPesantren(wilayah.role);
  const options = perPesantren
    ? wilayah.rows.filter((row) => row.safeindeks.skor).map((row) => ({ value: row.id, label: row.nama }))
    : wilayah.bagian.map((bagian) => ({ value: bagian.id, label: bagian.nama }));
  const rows =
    pilihan === FILTER_ALL
      ? wilayah.rows
      : perPesantren
        ? wilayah.rows.filter((row) => row.id === pilihan)
        : (wilayah.bagian.find((bagian) => bagian.id === pilihan)?.rows ?? []);

  const dims = rataDimensi(rows);
  const status = hitungStatusSafeindeks(rows);
  const rata = rataSafeindeks(rows);
  const data: ChartDataPoint[] = dims.map((item) => ({
    name: `${SAFEINDEKS_DIMENSI.find((dim) => dim.id === item.dimensi)?.romawi ?? ""}. ${SAFEINDEKS_DIMENSI.find((dim) => dim.id === item.dimensi)?.title ?? item.dimensi}`,
    value: item.skor ?? 0,
    tone: item.skor === null ? "neutral" : toneSkor(item.skor),
  }));
  const terpilih = options.find((option) => option.value === pilihan)?.label;

  return (
    <Card>
      <CardHeading
        icon={ChartBarIcon}
        title="SAFEINDEKS per Dimensi"
        description={rata === null ? "Belum ada penilaian mandiri" : `Rata-rata ${formatNumber(rata)} dari skor 0–100`}
        actions={
          <FilterSelect
            value={pilihan}
            onChange={setPilihan}
            options={options}
            allLabel={wilayah.level === "nasional" ? "Rata-rata nasional" : `Rata-rata ${wilayah.nama}`}
            label={perPesantren ? "Pesantren" : wilayah.bagianJudul ?? "Wilayah"}
            className="w-full sm:w-56"
          />
        }
      />
      <CardContent className="space-y-3">
        {rata === null ? (
          <EmptyState icon={ChartBarIcon} framed>
            {terpilih ?? "Wilayah ini"} belum punya penilaian mandiri SAFEINDEKS.
          </EmptyState>
        ) : (
          <BarChart title="" data={data} horizontal ariaLabel={`Skor SAFEINDEKS per dimensi, ${terpilih ?? wilayah.nama}`} />
        )}
        <p className="text-xs text-muted-foreground">
          Dari {formatNumber(status.dikirim + status.draf)} penilaian: {formatNumber(status.dikirim)} dikirim, {formatNumber(status.draf)} draf;{" "}
          {formatNumber(status.belum)} pesantren belum mengisi. Sudah bernilai 1, Sebagian ½, Belum 0 (Lampiran 1).
          {perPesantren ? "" : " Skor per pesantren hanya untuk Kankemenag."}
        </p>
      </CardContent>
    </Card>
  );
}
