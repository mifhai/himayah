import type { IconComponent } from "@/components/icons";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "flex flex-wrap items-start gap-x-3 gap-y-3 rounded-xl",
  {
    variants: {
      tone: {
        info: "bg-info-soft text-info-strong [&>svg]:text-info",
        success: "bg-success-soft text-success-strong [&>svg]:text-success",
        warning: "bg-warning-soft text-warning-strong [&>svg]:text-warning",
        severe: "bg-severe-soft text-severe-strong [&>svg]:text-severe",
        danger: "bg-danger-soft text-danger-strong [&>svg]:text-danger",
        done: "bg-done-soft text-done-strong [&>svg]:text-done",
        muted: "bg-muted text-foreground [&>svg]:text-muted-foreground",
      },
      size: {
        sm: "px-4 py-3 text-xs",
        md: "px-5 py-4 text-sm",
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
      {Icon ? <Icon size={20} className="mt-px" /> : null}
      <div className="min-w-0 flex-1 basis-56 space-y-2">
        {title || description ? (
          <div className="space-y-0.5">
            {title ? <p className="font-semibold">{title}</p> : null}
            {description ? <p className="text-pretty">{description}</p> : null}
          </div>
        ) : null}
        {children}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
