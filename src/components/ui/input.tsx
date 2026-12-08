import * as React from "react";
import { cn } from "@/lib/utils";

// Isian bergalat (`aria-invalid`, dipasang `fieldAria`) bergaris merah, sama dengan isian tanggal dan pilihan (UN8c-02).
export const inputClass =
  "flex h-9 w-full rounded-md border border-border bg-card px-3 py-1 text-sm text-foreground shadow-none transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={cn(inputClass, className)}
    ref={ref}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };
