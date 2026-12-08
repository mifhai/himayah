"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import {
  tabsCountVariants,
  tabsListVariants,
  tabsTriggerVariants,
  type TabsVariant,
} from "@/components/ui/tabs-variants";
import { scrollFadeClass, useScrollFade } from "@/components/ui/use-scroll-fade";
import { cn } from "@/lib/utils";

const TabsVariantContext = React.createContext<TabsVariant>("line");

const Tabs = TabsPrimitive.Root;

/** Lebar tepi yang dipudarkan `scrollFadeClass`. */
const FADE_WIDTH = 48;

/** Menggeser daftar supaya tab aktif terlihat, termasuk saat dibuka lewat alamat atau kode. */
function revealActiveTab(list: HTMLElement) {
  const active = list.querySelector('[role="tab"][data-state="active"]');
  if (!active) return;
  const listBox = list.getBoundingClientRect();
  const tabBox = active.getBoundingClientRect();
  if (tabBox.left >= listBox.left + FADE_WIDTH && tabBox.right <= listBox.right - FADE_WIDTH) return;
  list.scrollLeft += tabBox.left - listBox.left - (listBox.width - tabBox.width) / 2;
}

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
    variant?: TabsVariant;
    /** Garis selebar daftar di bawah tab garis, mis. tab di dalam form */
    divider?: boolean;
  }
>(({ className, variant = "line", divider, ...props }, ref) => {
  const { element, ref: fadeRef, fade } = useScrollFade<HTMLDivElement>();

  React.useImperativeHandle(ref, () => element as HTMLDivElement, [element]);

  React.useEffect(() => {
    if (!element) return;
    revealActiveTab(element);
    const observer = new MutationObserver(() => revealActiveTab(element));
    observer.observe(element, { subtree: true, attributes: true, attributeFilter: ["data-state"] });
    return () => observer.disconnect();
  }, [element]);

  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.List
        ref={fadeRef}
        data-fade={fade}
        className={cn(tabsListVariants({ variant, divider }), scrollFadeClass, className)}
        {...props}
      />
    </TabsVariantContext.Provider>
  );
});
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => {
  const variant = React.useContext(TabsVariantContext);
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    />
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    // Radix membuat panel tab bisa difokus (tabindex 0) tanpa cincin fokus, sehingga fokus seolah
    // hilang satu tekanan Tab, dua kali bila panelnya bersarang. Panel di sini selalu berisi kendali
    // yang bisa difokus, jadi panelnya sendiri dikeluarkan dari urutan Tab (X-24).
    tabIndex={-1}
    className={cn("mt-4 focus-visible:outline-none", className)}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

/** Baris tab dan tombol: sebaris di desktop, tombol turun ke baris sendiri bila tidak muat. */
function TabsBar({ actions, children }: { actions?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {children}
      {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Jumlah di tab. `more`: daftar belum termuat semua, jadi ditulis "N+". */
function TabsCount({ count, more = false }: { count: number; more?: boolean }) {
  const variant = React.useContext(TabsVariantContext);
  return <span className={tabsCountVariants({ variant })}>{more ? `${count}+` : count}</span>;
}

export { Tabs, TabsBar, TabsList, TabsTrigger, TabsContent, TabsCount };
