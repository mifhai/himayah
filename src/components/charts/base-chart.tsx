"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";
import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";
import { toDarkChartOption } from "@/lib/chart-theme";

const ReactECharts = dynamic(() => import("@/components/charts/echarts-chart"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full min-h-[280px]" />,
});

interface BaseChartProps {
  option: EChartsOption;
  className?: string;
  height?: number | string;
  ariaLabel?: string;
}

export function BaseChart({
  option,
  className,
  height = 320,
  ariaLabel,
}: BaseChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const themedOption = useMemo(
    () => (isDark ? toDarkChartOption(option) : option),
    [option, isDark]
  );

  return (
    <div
      className={className}
      role="img"
      aria-label={ariaLabel ?? "Grafik"}
    >
      <ReactECharts
        option={themedOption}
        theme={isDark ? "dark" : undefined}
        style={{ height, width: "100%" }}
        opts={{ renderer: "svg" }}
      />
    </div>
  );
}
