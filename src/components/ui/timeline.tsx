import type { IconComponent } from "@/components/icons";
import { IconBox, type IconBoxProps } from "@/components/ui/icon-box";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  id: string;
  icon: IconComponent;
  tone?: IconBoxProps["tone"];
  title: React.ReactNode;
  /** Keterangan di bawah judul, mis. pelaku dan waktu */
  meta?: React.ReactNode;
  /** Catatan tambahan di bawah keterangan */
  note?: React.ReactNode;
  /** Tautan atau tombol di sisi kanan */
  action?: React.ReactNode;
  /** Kejadian yang dibuka dari tautan, mis. kabar di lonceng: diberi tanda dan bisa digulir ke sana */
  highlighted?: boolean;
  /** Id elemen, supaya kejadian bisa dituju dan digulir */
  domId?: string;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

/** Urutan kejadian berdasarkan waktu. Pengelompokan per tanggal diatur pemakainya. */
export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={className}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li
            key={item.id}
            id={item.domId}
            aria-current={item.highlighted ? "true" : undefined}
            className={cn(
              "flex gap-3",
              item.highlighted && "-mx-2 scroll-mt-24 rounded-xl bg-primary/5 px-2 pt-2 ring-1 ring-primary/30"
            )}
          >
            <div className="flex flex-col items-center">
              <IconBox icon={item.icon} tone={item.tone} size="sm" />
              {!isLast ? <span className="my-1.5 w-0.5 flex-1 rounded-full bg-border" aria-hidden /> : null}
            </div>
            <div
              className={cn(
                "flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-1",
                "pt-1",
                !isLast && "pb-6"
              )}
            >
              <div className="min-w-0">
                <div className="text-sm text-pretty text-foreground">{item.title}</div>
                {item.meta ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.meta}</p>
                ) : null}
                {item.note ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.note}</p>
                ) : null}
              </div>
              {item.action ? <div className="shrink-0 text-xs">{item.action}</div> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
