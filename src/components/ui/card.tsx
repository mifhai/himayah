import * as React from "react";
import { IconBox, type IconBoxProps } from "@/components/ui/icon-box";
import { cn } from "@/lib/utils";

/** Neutral glass surface — primary/secondary reserved for accents elsewhere */
export const glassSurfaceClass =
  "rounded-2xl border border-white/70 bg-white/55 text-card-foreground shadow-[0_8px_32px_rgba(15,23,42,0.05)] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow] duration-200 dark:border-card-border dark:bg-card dark:shadow-none hover:bg-white/70 hover:shadow-[0_12px_40px_rgba(15,23,42,0.07)] dark:hover:bg-card dark:hover:shadow-none";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn(glassSurfaceClass, className)} {...props} />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-base font-semibold tracking-tight", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

/** Header kartu siap pakai: ikon opsional, judul, keterangan, dan aksi di kanan. */
function CardHeading({
  icon,
  title,
  description,
  actions,
  className,
}: {
  icon?: IconBoxProps["icon"];
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <CardHeader
      className={cn(
        "flex flex-row flex-wrap items-start justify-between gap-x-3 gap-y-1.5 space-y-0",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {icon ? <IconBox icon={icon} /> : null}
        <div className="min-w-0 space-y-1">
          <CardTitle>{title}</CardTitle>
          {description ? (
            <CardDescription className="text-xs">{description}</CardDescription>
          ) : null}
        </div>
      </div>
      {actions}
    </CardHeader>
  );
}

export { Card, CardHeader, CardHeading, CardTitle, CardDescription, CardContent };
