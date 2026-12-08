import type { IconComponent } from "@/components/icons";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "flex flex-wrap items-start gap-x-2.5 gap-y-2 rounded-lg border",
  {
    variants: {
      tone: {
        info: "border-info-border bg-info-soft text-info-strong [&>svg]:text-info",
        success: "border-success-border bg-success-soft text-success-strong [&>svg]:text-success",
        warning: "border-warning-border bg-warning-soft text-warning-strong [&>svg]:text-warning",
        severe: "border-severe-border bg-severe-soft text-severe-strong [&>svg]:text-severe",
        danger: "border-danger-border bg-danger-soft text-danger-strong [&>svg]:text-danger",
        done: "border-done-border bg-done-soft text-done-strong [&>svg]:text-done",
        muted: "border-border bg-muted text-foreground [&>svg]:text-muted-foreground",
      },
      size: {
        sm: "px-3.5 py-3 text-xs",
        md: "px-4 py-3 text-sm",
      },
    },
    defaultVariants: {
      tone: "info",
      size: "md",
    },
  }
);

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof alertVariants> {
  icon?: IconComponent;
  title?: React.ReactNode;
  /** Keterangan di bawah judul */
  description?: React.ReactNode;
  /** Tombol atau tautan di sisi kanan */
  action?: React.ReactNode;
}

/** Pesan berstatus di dalam halaman. */
export function Alert({
  tone,
  size,
  icon: Icon,
  title,
  description,
  action,
  className,
  children,
  ...props
}: AlertProps) {
  return (
    <div className={cn(alertVariants({ tone, size }), className)} {...props}>
      {Icon ? <Icon size={16} className="mt-0.5" /> : null}
      <div className="min-w-0 flex-1 basis-56 space-y-2">
        {title || description ? (
          <div className="space-y-0.5">
            {title ? <p className="font-medium">{title}</p> : null}
            {description ? <p className="opacity-90">{description}</p> : null}
          </div>
        ) : null}
        {children}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
