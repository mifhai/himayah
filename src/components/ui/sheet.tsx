"use client";

import * as React from "react";
import { Drawer } from "vaul";
import { useRefocus } from "@/components/ui/use-refocus";
import { cn } from "@/lib/utils";

type SheetSide = "top" | "bottom" | "left" | "right";

const SIDE_CLASSES: Record<SheetSide, string> = {
  right: "inset-y-0 right-0 h-full w-full border-l sm:max-w-lg",
  left: "inset-y-0 left-0 h-full w-full border-r sm:max-w-lg",
  bottom: "inset-x-0 bottom-0 mt-24 max-h-[96vh] rounded-t-3xl border-t",
  top: "inset-x-0 top-0 mb-24 max-h-[96vh] rounded-b-3xl border-b",
};

const SheetSideContext = React.createContext<SheetSide>("right");

/**
 * `side` berlaku untuk posisi sekaligus arah animasi, jadi cukup diatur di sini. Fokus pindah ke
 * dalam laci saat terbuka (`autoFocus`; vaul mematikannya bila tidak diminta), supaya pengguna
 * papan ketik tidak tertinggal di baris di belakangnya (X-16).
 */
const Sheet = ({
  side = "right",
  shouldScaleBackground = true,
  autoFocus = true,
  ...props
}: React.ComponentProps<typeof Drawer.Root> & { side?: SheetSide }) => (
  <SheetSideContext.Provider value={side}>
    <Drawer.Root
      shouldScaleBackground={shouldScaleBackground}
      autoFocus={autoFocus}
      {...props}
      direction={side}
    />
  </SheetSideContext.Provider>
);

const SheetTrigger = Drawer.Trigger;
const SheetClose = Drawer.Close;
const SheetPortal = Drawer.Portal;

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof Drawer.Overlay>,
  React.ComponentPropsWithoutRef<typeof Drawer.Overlay>
>(({ className, ...props }, ref) => (
  <Drawer.Overlay
    ref={ref}
    className={cn("fixed inset-0 z-50 bg-black/40", className)}
    {...props}
  />
));
SheetOverlay.displayName = "SheetOverlay";

const SheetContent = React.forwardRef<
  React.ElementRef<typeof Drawer.Content>,
  React.ComponentPropsWithoutRef<typeof Drawer.Content>
>(({ className, children, onOpenAutoFocus, onCloseAutoFocus, ...props }, ref) => {
  const side = React.useContext(SheetSideContext);
  const focus = useRefocus(onOpenAutoFocus, onCloseAutoFocus);

  return (
    <SheetPortal>
      <SheetOverlay />
      <Drawer.Content
        ref={ref}
        // Pembaca layar diberi tahu ada laci modal yang terbuka (X-16).
        aria-modal="true"
        {...focus}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-background p-6 shadow-lg outline-none",
          SIDE_CLASSES[side],
          className
        )}
        {...props}
      >
        {children}
      </Drawer.Content>
    </SheetPortal>
  );
});
SheetContent.displayName = "SheetContent";

const SheetHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex flex-col space-y-2 text-left", className)}
    {...props}
  />
);

const SheetTitle = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) => (
  <Drawer.Title
    className={cn("text-lg font-semibold text-foreground", className)}
    {...props}
  />
);

export {
  Sheet,
  SheetClose,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
};
