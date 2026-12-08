import { formatPercent } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export interface ChartLegendItem {
  name: string;
  value: number;
  color: string;
}

interface ChartLegendProps {
  items: ChartLegendItem[];
  className?: string;
}

export function ChartLegend({ items, className }: ChartLegendProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <ul
      className={cn(
        "mt-3 gap-x-5 gap-y-2.5",
        items.length > 4
          ? "grid grid-cols-1 sm:grid-cols-2"
          : "flex flex-wrap justify-center",
        className
      )}
      aria-label="Keterangan grafik"
    >
      {items.map((item) => {
        const pct = total > 0 ? (item.value / total) * 100 : 0;

        return (
          <li
            key={item.name}
            className="flex min-w-0 items-start gap-2 text-xs leading-snug"
          >
            <span
              className="mt-0.5 size-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: item.color }}
              aria-hidden
            />
            <span className="min-w-0 text-muted-foreground">
              <span className="wrap-break-word">{item.name}</span>
              <span className="ml-1.5 font-semibold tabular-nums text-foreground">
                {formatPercent(pct)}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
