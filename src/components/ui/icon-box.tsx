import type { IconComponent } from "@/components/icons";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const iconBoxVariants = cva("flex shrink-0 items-center justify-center", {
  variants: {
    tone: {
      primary: "bg-primary-50 text-primary",
      muted: "bg-muted text-muted-foreground",
      info: "bg-info-soft text-info",
      success: "bg-success-soft text-success",
      warning: "bg-warning-soft text-warning",
      severe: "bg-severe-soft text-severe",
      danger: "bg-danger-soft text-danger",
      done: "bg-done-soft text-done",
    },
    size: {
      sm: "size-8 rounded-full",
      md: "size-10 rounded-full",
      lg: "size-11 rounded-full",
      xl: "size-14 rounded-full",
    },
  },
  defaultVariants: {
    tone: "primary",
    size: "md",
  },
});

const ICON_SIZES = { sm: 18, md: 20, lg: 22, xl: 28 } as const;

export interface IconBoxProps extends VariantProps<typeof iconBoxVariants> {
  icon: IconComponent;
  className?: string;
}

/** Ikon di dalam lingkaran berwarna, dipakai di header kartu, statistik, dan keadaan kosong. */
export function IconBox({ icon: Icon, tone, size = "md", className }: IconBoxProps) {
  return (
    <span className={cn(iconBoxVariants({ tone, size }), className)}>
      <Icon size={ICON_SIZES[size ?? "md"]} />
    </span>
  );
}
