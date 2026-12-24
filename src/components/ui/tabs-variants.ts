import { cva, type VariantProps } from "class-variance-authority";

/** Terpisah dari `tabs.tsx` supaya tautan di komponen server bisa memakai bentuk pil yang sama. */
export const tabsListVariants = cva(
  "inline-flex overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  {
    variants: {
      variant: {
        line: "h-auto w-full items-stretch justify-start gap-6 border-b-2 border-border bg-transparent p-0",
        pill: "max-w-full rounded-full bg-muted p-1",
      },
      /**
       * Garis selebar daftar di bawah tab garis, untuk tab di dalam form. Baris tab halaman detail
       * lembaga tidak memakainya karena sudah berbingkai kartu.
       */
      divider: { true: "" },
    },
    defaultVariants: { variant: "line" },
  }
);

export const tabsTriggerVariants = cva(
  "group inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        line: "relative border-0 border-b-4 border-transparent bg-transparent px-0.5 pt-2.5 pb-2 text-muted-foreground hover:text-foreground focus-visible:ring-inset rounded-t-md data-[state=active]:border-foreground data-[state=active]:text-foreground",
        pill: "rounded-full px-3.5 py-1.5 text-foreground max-[22.5rem]:text-xs data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=inactive]:hover:bg-card sm:px-4",
      },
    },
    defaultVariants: { variant: "line" },
  }
);

export const tabsCountVariants = cva(
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-semibold tabular-nums leading-none text-muted-foreground",
  {
    variants: {
      variant: {
        line: "group-data-[state=active]:bg-foreground group-data-[state=active]:text-background",
        // Di pil aktif lencananya dibalik, supaya angkanya tetap berkontras penuh.
        pill: "group-data-[state=active]:bg-background group-data-[state=active]:text-foreground",
      },
    },
    defaultVariants: { variant: "line" },
  }
);

export type TabsVariant = NonNullable<VariantProps<typeof tabsListVariants>["variant"]>;
