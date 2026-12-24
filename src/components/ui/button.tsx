import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-700",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/85",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-foreground/25 bg-card text-foreground hover:border-foreground/60",
        ghost: "text-foreground hover:bg-foreground/8",
        /** Di atas bidang gelap `bg-kubah` */
        kubah: "border border-kubah-teks/35 text-kubah-teks hover:border-kubah-teks/80 focus-visible:ring-payung-emas focus-visible:ring-offset-kubah",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-8 px-3.5 text-xs [&_svg]:size-4",
        sm: "h-9 px-4",
        default: "h-10 px-5",
        lg: "h-11 px-6",
        xl: "h-12 px-7 text-base",
        icon: "size-10",
        "icon-sm": "size-9",
        "icon-xs": "size-7 [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Menonaktifkan tombol dan mengganti ikonnya dengan spinner. Tidak berlaku bersama `asChild` */
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size, className }));

    if (asChild) {
      return (
        <Slot className={classes} ref={ref} {...props}>
          {children}
        </Slot>
      );
    }

    return (
      <button
        className={cn(classes, loading && "[&>svg:not(.animate-spin)]:hidden")}
        ref={ref}
        aria-busy={loading || undefined}
        {...props}
        disabled={props.disabled || loading}
      >
        {loading ? <LoaderIcon size={16} className="animate-spin" /> : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
