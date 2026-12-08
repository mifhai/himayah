import { cva, type VariantProps } from "class-variance-authority";

/** Terpisah dari `tabs.tsx` supaya tautan di komponen server bisa memakai bentuk pil yang sama. */
export const tabsListVariants = cva(
  "inline-flex overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  {
    variants: {
      variant: {
        line: "h-auto w-full items-stretch justify-start gap-0 bg-transparent p-0",
        pill: "max-w-full rounded-full bg-card/70 p-1 shadow-sm",
      },
      /**
       * Garis selebar daftar di bawah tab garis, untuk tab di dalam form. Baris tab halaman detail
       * lembaga tidak memakainya karena sudah berbingkai kartu.
       */
      divider: { true: "border-b border-border" },
    },
    defaultVariants: { variant: "line" },
  }
);

export const tabsTriggerVariants = cva(
  "group inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        line: "relative -mb-px border-0 border-b-3 border-transparent bg-transparent px-3 py-2.5 text-muted-foreground hover:text-foreground focus-visible:ring-offset-2 rounded-t-md data-[state=active]:border-primary data-[state=active]:bg-linear-to-t data-[state=active]:from-primary/10 data-[state=active]:to-transparent data-[state=active]:text-primary",
        pill: "rounded-full px-3.5 py-1.5 text-foreground max-[359px]:text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=inactive]:hover:bg-card sm:px-4",
      },
    },
    defaultVariants: { variant: "line" },
  }
);

export const tabsCountVariants = cva(
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-semibold tabular-nums leading-none text-foreground/70",
  {
    variants: {
      variant: {
        line: "group-data-[state=active]:bg-primary/10 group-data-[state=active]:text-primary",
        // X-25: angka putih di atas putih 20% yang menimpa hijau hanya 3,8:1. Di pil aktif
        // lencananya dibalik, hijau di atas putih.
        pill: "group-data-[state=active]:bg-primary-foreground group-data-[state=active]:text-primary",
      },
    },
    defaultVariants: { variant: "line" },
  }
);

export type TabsVariant = NonNullable<VariantProps<typeof tabsListVariants>["variant"]>;
