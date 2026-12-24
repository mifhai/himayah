import * as React from "react";
import { IconBox, type IconBoxProps } from "@/components/ui/icon-box";
import { cn } from "@/lib/utils";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("rounded-2xl bg-card text-card-foreground", className)} {...props} />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-5 sm:p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

/** Judul kartu. Tingkatnya h2, karena kartu biasanya langsung di bawah judul halaman. */
const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn("judul text-xl tracking-[-0.025em]", className)}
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
  <div ref={ref} className={cn("p-5 pt-0 sm:p-6 sm:pt-0", className)} {...props} />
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
        <div className="min-w-0 space-y-1.5">
          <CardTitle>{title}</CardTitle>
          {description ? (
            <CardDescription>{description}</CardDescription>
          ) : null}
        </div>
      </div>
      {actions}
    </CardHeader>
  );
}

export { Card, CardHeader, CardHeading, CardTitle, CardDescription, CardContent };
