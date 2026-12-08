import { cn } from "@/lib/utils";

const GRID_CELL = 48;
const GRID_BANDS: {
  tintedCells: [number, number][];
  className: string;
  fade: string;
}[] = [
  {
    tintedCells: [
      [1, 1],
      [4, 0],
      [8, 1],
      [11, 0],
    ],
    className: "top-0",
    fade: "to bottom",
  },
  {
    tintedCells: [
      [2, 2],
      [5, 1],
      [9, 2],
      [12, 1],
    ],
    className: "bottom-0",
    fade: "to top",
  },
];

/** Grid pudar dengan beberapa kotak berwarna, untuk dekorasi di belakang konten. */
export function GridPattern({
  cellSize,
  tintedCells,
  lineColor,
  tintClassName,
  className,
  style,
}: {
  cellSize: number;
  /** Kolom dan baris kotak berwarna */
  tintedCells: [number, number][];
  lineColor: string;
  tintClassName: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute", className)}
      style={{
        backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
        backgroundSize: `${cellSize}px ${cellSize}px`,
        maskImage:
          "radial-gradient(ellipse at center, black 25%, transparent 72%)",
        ...style,
      }}
    >
      {tintedCells.map(([column, row]) => (
        <span
          key={`${column}-${row}`}
          className={cn("absolute", tintClassName)}
          style={{
            left: column * cellSize,
            top: row * cellSize,
            width: cellSize,
            height: cellSize,
          }}
        />
      ))}
    </div>
  );
}

/** Panel hijau dengan grid di atas dan bawah, untuk kepala halaman dan panel login. */
export function GridPanel({
  compact = false,
  className,
  style,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  /** Hanya grid atas, supaya kedua grid tidak bertumpuk di panel pendek */
  compact?: boolean;
}) {
  const bands = compact ? GRID_BANDS.slice(0, 1) : GRID_BANDS;

  return (
    <section
      {...props}
      className={cn(
        "relative overflow-hidden",
        "[--panel-core:var(--primary-300)] [--panel-edge:var(--primary-200)] [--panel-ring:color-mix(in_oklab,var(--primary-50)_55%,transparent)]",
        "dark:[--panel-core:color-mix(in_oklab,var(--primary-300)_55%,var(--primary-200))] dark:[--panel-edge:var(--primary-100)] dark:[--panel-ring:color-mix(in_oklab,var(--primary-700)_18%,transparent)]",
        className
      )}
      style={{
        background:
          "radial-gradient(70% 60% at 50% 50%, var(--panel-core) 20%, color-mix(in oklab, var(--panel-core), var(--panel-edge)) 55%, transparent), var(--panel-edge)",
        ...style,
      }}
    >
      {bands.map((band) => (
        <GridPattern
          key={band.fade}
          cellSize={GRID_CELL}
          tintedCells={band.tintedCells}
          lineColor="var(--panel-ring)"
          tintClassName="bg-primary-50/30 dark:bg-white/5"
          className={cn("inset-x-0 h-36", band.className)}
          style={{ maskImage: `linear-gradient(${band.fade}, black 35%, transparent)` }}
        />
      ))}
      {children}
    </section>
  );
}
