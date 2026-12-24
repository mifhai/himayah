import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center whitespace-nowrap rounded-full border font-medium",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary-50 text-primary-700",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "text-foreground",
        muted: "border-transparent bg-muted tabular-nums text-muted-foreground",
        info: "border-transparent bg-info-soft text-info",
        success: "border-transparent bg-success-soft text-success",
        warning: "border-transparent bg-warning-soft text-warning",
        severe: "border-transparent bg-severe-soft text-severe",
        danger: "border-transparent bg-danger-soft text-danger",
        done: "border-transparent bg-done-soft text-done",
      },
      // Teks badge 13px di kedua ukuran; yang lebih kecil sulit dibaca. Ukuran `sm` hanya lebih rapat.
      size: {
        sm: "px-2 py-0 text-xs",
        default: "px-2.5 py-0.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
