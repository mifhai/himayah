import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  title: string;
  description?: React.ReactNode;
  /** Jumlah item, tampil sebagai badge di samping judul */
  count?: number;
  /** Tombol di sisi kanan */
  actions?: React.ReactNode;
  className?: string;
}

/** Judul bagian di dalam halaman, di luar kartu. */
export function SectionHeader({
  title,
  description,
  count,
  actions,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className
      )}
    >
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
          {title}
          {typeof count === "number" ? (
            <Badge variant="muted">{count}</Badge>
          ) : null}
        </h2>
        {description ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
