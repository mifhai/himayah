"use client";

import type { EChartsOption } from "echarts";
import { chartTheme } from "@/lib/chart-theme";
import { BaseChart } from "@/components/charts/base-chart";
import { ChartDataTable } from "@/components/charts/chart-data-table";
import { useChartColors } from "@/components/charts/use-chart-colors";
import type { ChartDataPoint } from "@/types/chart";

/** Nama panjang dipotong di sumbu supaya batang tidak terdesak, dan tetap utuh di tooltip. */
const MAX_LABEL_WIDTH = 150;
const LABEL_CHAR_WIDTH = 7;

interface BarChartProps {
  title: string;
  data: ChartDataPoint[];
  horizontal?: boolean;
  ariaLabel?: string;
}

export function BarChart({
  title,
  data,
  horizontal = false,
  ariaLabel,
}: BarChartProps) {
  const colors = useChartColors();
  const categoryAxis = {
    type: "category" as const,
    data: data.map((d) => d.name),
    axisLine: { lineStyle: { color: "#E2E8F0" } },
  };
  // Semua grafik batang berisi hitungan, jadi sumbunya tidak perlu pecahan.
  const valueAxis = {
    type: "value" as const,
    minInterval: 1,
    splitLine: { lineStyle: { color: "#F1F5F9" } },
  };

  // Lebar dihitung sendiri, karena pengukuran ECharts tidak mengenal font var(--font-inter).
  const labelWidth = Math.min(
    MAX_LABEL_WIDTH,
    Math.max(0, ...data.map((d) => d.name.length)) * LABEL_CHAR_WIDTH
  );

  // Tanpa judul, ruang di atasnya tidak disisakan: judulnya sudah ada di kepala kartu.
  const grid = title ? chartTheme.grid : { ...chartTheme.grid, top: 12 };

  const option: EChartsOption = {
    ...chartTheme,
    title: { text: title, left: 0, top: 0 },
    ...(horizontal
      ? {
          grid: { ...grid, left: labelWidth + 20, containLabel: false },
          // Baris pertama data tampil paling atas dan semua labelnya terbaca.
          yAxis: {
            ...categoryAxis,
            inverse: true,
            axisLabel: { interval: 0, width: labelWidth, overflow: "truncate" },
          },
          // Angka tiga digit berimpitan di layar HP kalau garis bantunya terlalu rapat.
          xAxis: { ...valueAxis, splitNumber: 4 },
        }
      : {
          grid,
          xAxis: {
            ...categoryAxis,
            axisLabel: { interval: 0, rotate: data.length > 6 ? 30 : 0 },
          },
          yAxis: valueAxis,
        }),
    series: [
      {
        type: "bar",
        data: data.map((d) => ({
          value: d.value,
          itemStyle: { color: d.tone ? colors.tone[d.tone] : colors.series },
        })),
        itemStyle: {
          borderRadius: horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0],
        },
      },
    ],
    tooltip: { trigger: "axis" },
  };

  return (
    <>
      <BaseChart option={option} ariaLabel={ariaLabel ?? title} />
      <ChartDataTable caption={ariaLabel ?? title} data={data} />
    </>
  );
}
