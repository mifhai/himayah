import { cva, type VariantProps } from "class-variance-authority";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import { cn } from "@/lib/utils";

const textLinkVariants = cva(
  "rounded-sm font-medium underline-offset-2 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring has-[>svg]:inline-flex has-[>svg]:items-center has-[>svg]:gap-1",
  {
    variants: {
      variant: {
        primary: "text-primary",
        plain: "text-foreground hover:text-primary",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

export interface TextLinkProps extends VariantProps<typeof textLinkVariants> {
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  target?: string;
  rel?: string;
  title?: string;
  "aria-label"?: string;
  className?: string;
  children: React.ReactNode;
}

/** Tautan di dalam teks. Tanpa `href` menjadi tombol, mis. untuk aksi lewat `onClick`. */
export function TextLink({ href, target, rel, variant, className, ...props }: TextLinkProps) {
  const classes = cn(textLinkVariants({ variant }), className);

  if (href !== undefined) {
    return (
      <HoverPrefetchLink href={href} target={target} rel={rel} className={classes} {...props} />
    );
  }
  return <button type="button" className={classes} {...props} />;
}
