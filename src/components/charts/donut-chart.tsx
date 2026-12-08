"use client";

import type { EChartsOption } from "echarts";
import type { CallbackDataParams } from "echarts/types/dist/shared";
import { chartTheme } from "@/lib/chart-theme";
import { formatNumber, formatPercent } from "@/lib/formatters";
import { BaseChart } from "@/components/charts/base-chart";
import { ChartDataTable } from "@/components/charts/chart-data-table";
import { ChartLegend } from "@/components/charts/chart-legend";
import { useChartColors } from "@/components/charts/use-chart-colors";
import type { ChartDataPoint } from "@/types/chart";
import { cn } from "@/lib/utils";

interface DonutChartProps {
  title: string;
  data: ChartDataPoint[];
  ariaLabel?: string;
  /** Tampilkan total di tengah donut */
  showCenterTotal?: boolean;
  /** Label per segmen dengan garis penghubung */
  showSegmentLabels?: boolean;
}

function formatSegmentLabel(params: CallbackDataParams): string {
  const value = Number(params.value ?? 0);
  const percent = Number(params.percent ?? 0);
  const name = String(params.name ?? "");

  return `{name|${name} (${formatNumber(value)})}\n{pct|${formatPercent(percent)}}`;
}

/** Posisi vertikal lubang donut — selaras dengan `series.center` ECharts */
const PIE_CENTER_Y = "54%";

export function DonutChart({
  title,
  data,
  ariaLabel,
  showCenterTotal = true,
  showSegmentLabels = true,
}: DonutChartProps) {
  const colors = useChartColors();
  const legendItems = data.map((d, i) => ({
    name: d.name,
    value: d.value,
    color: d.tone
      ? colors.tone[d.tone]
      : (colors.category[i % colors.category.length] ?? colors.category[0]),
  }));

  const total = legendItems.reduce((sum, d) => sum + d.value, 0);
  const pieCenter: [string, string] = ["50%", PIE_CENTER_Y];
  const chartHeight = showSegmentLabels ? 360 : 280;

  const option: EChartsOption = {
    ...chartTheme,
    title: { text: title, left: 0, top: 0 },
    legend: { show: false },
    series: [
      {
        type: "pie",
        radius: showSegmentLabels ? ["38%", "56%"] : ["46%", "68%"],
        center: pieCenter,
        data: legendItems.map((d) => ({
          name: d.name,
          value: d.value,
          itemStyle: { color: d.color },
        })),
        minShowLabelAngle: 0,
        avoidLabelOverlap: false,
        labelLayout: {
          hideOverlap: false,
        },
        label: showSegmentLabels
          ? {
              show: true,
              position: "outside",
              overflow: "none",
              formatter: formatSegmentLabel,
              rich: {
                name: {
                  fontSize: 10,
                  lineHeight: 15,
                  color: "#64748b",
                },
                pct: {
                  fontSize: 10,
                  lineHeight: 15,
                  fontWeight: 600,
                  color: "#0f172a",
                },
              },
            }
          : { show: false },
        labelLine: showSegmentLabels
          ? {
              show: true,
              length: 16,
              length2: 14,
              smooth: 0.15,
              lineStyle: { color: "#cbd5e1" },
            }
          : { show: false },
        emphasis: {
          scale: true,
          scaleSize: 6,
          itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,0.12)" },
        },
      },
    ],
    tooltip: {
      trigger: "item",
      formatter: (params) => {
        const p = params as CallbackDataParams;
        const value = Number(p.value ?? 0);
        const percent = Number(p.percent ?? 0);
        return `${p.name}: ${formatNumber(value)} (${formatPercent(percent)})`;
      },
    },
  };

  return (
    <div>
      <div className="relative" style={{ height: chartHeight }}>
        <BaseChart
          option={option}
          height={chartHeight}
          ariaLabel={ariaLabel ?? title}
        />
        {showCenterTotal ? (
          <div
            className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
            style={{ top: PIE_CENTER_Y }}
            aria-hidden
          >
            <span className="text-2xs font-medium text-muted-foreground">
              Total
            </span>
            <span
              className={cn(
                "font-bold tabular-nums leading-tight text-foreground",
                total >= 1000 ? "text-xl" : "text-2xl"
              )}
            >
              {total.toLocaleString("id-ID")}
            </span>
          </div>
        ) : null}
      </div>
      {!showSegmentLabels ? <ChartLegend items={legendItems} /> : null}
      <ChartDataTable caption={ariaLabel ?? title} data={data} percent />
    </div>
  );
}
