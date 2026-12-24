import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const trackVariants = cva("relative w-full overflow-hidden rounded-full bg-muted", {
  variants: {
    size: {
      sm: "h-2",
      md: "h-2.5",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const barVariants = cva(
  "h-full rounded-full transition-all duration-500 motion-reduce:transition-none",
  {
    variants: {
      tone: {
        info: "bg-info",
        success: "bg-success",
        warning: "bg-warning-solid",
        severe: "bg-severe",
        danger: "bg-payung-koral",
        done: "bg-done",
        muted: "bg-muted-foreground",
      },
    },
    defaultVariants: {
      tone: "success",
    },
  }
);

export interface ProgressProps
  extends VariantProps<typeof trackVariants>,
    VariantProps<typeof barVariants> {
  /** Persentase 0 sampai 100 */
  value: number;
  /** Nama bar untuk pembaca layar */
  label: string;
  /** Jumlah bagian sama lebar, dipisahkan garis tipis */
  segments?: number;
  className?: string;
}

/** Bar kemajuan berisi persentase. */
export function Progress({ value, label, tone, size, segments = 1, className }: ProgressProps) {
  const percent = Math.min(Math.max(value, 0), 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn(trackVariants({ size }), className)}
    >
      <div className={barVariants({ tone })} style={{ width: `${percent}%` }} />
      {Array.from({ length: segments - 1 }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className="absolute inset-y-0 w-px bg-background/50"
          style={{ left: `${((index + 1) / segments) * 100}%` }}
        />
      ))}
    </div>
  );
}

export interface ProgressSegment {
  id: string;
  label: string;
  done: boolean;
  /** Keterangan yang tampil saat bagian ini disorot */
  detail?: string;
  /**
   * `false`: bagian ini tidak bisa ditekan walau bar punya `onSelect`, mis. seksi yang tidak punya tab. Keterangannya
   * tetap tampil saat disorot.
   */
  selectable?: boolean;
}

const segmentVariants = cva("block w-full group-first:rounded-l-full group-last:rounded-r-full", {
  variants: {
    size: {
      sm: "h-1.5",
      md: "h-2",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

type ProgressTone = NonNullable<VariantProps<typeof barVariants>["tone"]>;

export interface SegmentedProgressProps
  extends VariantProps<typeof trackVariants>,
    VariantProps<typeof barVariants> {
  /** Satu bagian per butir. Bagian yang selesai diwarnai, keterangannya tampil saat disorot */
  segments: ProgressSegment[];
  /**
   * Warna bagian yang belum selesai, mis. `warning` supaya kekurangannya mencolok. Tooltip-nya ikut
   * oranye bila `warning`. Tanpa ini bagiannya abu-abu.
   */
  pendingTone?: ProgressTone;
  /** Nama bar untuk pembaca layar */
  label: string;
  /**
   * Membuat tiap bagian bisa ditekan, mis. untuk membuka tab seksinya. Bar lalu dibaca sebagai
   * kelompok tombol, karena isi `progressbar` tidak boleh berupa kontrol.
   */
  onSelect?: (segment: ProgressSegment) => void;
  /** Kata kerja pada nama tombol bagian, mis. "Buka tab" */
  selectLabel?: string;
  className?: string;
}

/**
 * Wadah satu bagian bar: tombol bila bagian bisa dipilih, selain itu `span` biasa. Meneruskan ref dan
 * props dari `TooltipTrigger` supaya tooltip tetap muncul saat disorot atau difokus. `focusName`: bagian yang tidak
 * bisa dipilih di bar yang bagian lainnya tombol (BO91-03). Ia tetap bisa difokus papan ketik, supaya tooltip-nya
 * terbaca, dan bernama untuk pembaca layar tanpa kata kerja tombol.
 */
const SegmentHost = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { onSelect?: () => void; name: string; focusName?: string; children: React.ReactNode }
>(({ onSelect, name, focusName, className, children, onClick, ...props }, ref) =>
  onSelect ? (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      aria-label={name}
      className={cn(
        "group flex-1 cursor-pointer rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      onClick={(event) => {
        onClick?.(event);
        onSelect();
      }}
      {...props}
    >
      {children}
    </button>
  ) : (
    <span
      ref={ref as React.Ref<HTMLSpanElement>}
      className={cn(
        "group flex-1 cursor-default py-1",
        focusName && "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...(focusName ? { role: "img", "aria-label": focusName, tabIndex: 0 } : {})}
      onClick={onClick}
      {...props}
    >
      {children}
    </span>
  )
);
SegmentHost.displayName = "SegmentHost";

/** Bar kemajuan per butir. Setiap bagian menampilkan label dan keterangannya saat disorot. */
export function SegmentedProgress({
  segments,
  label,
  tone,
  pendingTone,
  size,
  onSelect,
  selectLabel = "Buka",
  className,
}: SegmentedProgressProps) {
  const done = segments.filter((segment) => segment.done).length;
  const percent = segments.length === 0 ? 0 : Math.round((done / segments.length) * 100);
  const summary = `${done} dari ${segments.length} selesai`;

  return (
    <TooltipProvider delayDuration={100}>
      <div
        {...(onSelect
          ? { role: "group", "aria-label": `${label}, ${summary}` }
          : {
              role: "progressbar",
              "aria-label": label,
              "aria-valuemin": 0,
              "aria-valuemax": 100,
              "aria-valuenow": percent,
              "aria-valuetext": summary,
            })}
        className={cn("flex w-full gap-0.5", className)}
      >
        {segments.map((segment) => (
          <Tooltip key={segment.id}>
            <TooltipTrigger asChild>
              <SegmentHost
                onSelect={onSelect && segment.selectable !== false ? () => onSelect(segment) : undefined}
                name={`${selectLabel} ${segment.label}: ${segment.done ? "lengkap" : "belum lengkap"}`}
                focusName={
                  onSelect && segment.selectable === false
                    ? `${segment.label}: ${segment.done ? "lengkap" : "belum lengkap"}`
                    : undefined
                }
              >
                <span
                  className={cn(
                    segment.done
                      ? barVariants({ tone })
                      : pendingTone
                        ? barVariants({ tone: pendingTone })
                        : "bg-muted",
                    segmentVariants({ size }),
                    "rounded-none transition-opacity group-hover:opacity-75"
                  )}
                />
              </SegmentHost>
            </TooltipTrigger>
            <TooltipContent
              className="max-w-64"
              tone={!segment.done && pendingTone === "warning" ? "warning" : "default"}
            >
              <span className="font-semibold">{segment.label}</span>
              <span className="opacity-80"> · {segment.done ? "Lengkap" : "Belum lengkap"}</span>
              {segment.detail ? <span className="mt-0.5 block opacity-90">{segment.detail}</span> : null}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
