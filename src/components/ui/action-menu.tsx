"use client";

import { useState } from "react";
import { ChevronDownIcon, type IconComponent } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ActionMenuItem {
  id: string;
  label: string;
  icon?: IconComponent;
  /** Tujuan tautan. Tanpa ini pilihannya menjalankan `onSelect` */
  href?: string;
  onSelect?: () => void;
}

const ITEM_CLASS =
  "flex min-h-10 w-full items-center gap-2.5 rounded-sm px-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

/**
 * Aksi sekunder di balik satu tombol berlabel, untuk bilah tombol yang tidak muat di ponsel. Tiap
 * pilihan tetap bernama, tidak seperti deretan tombol ikon. Tombol pemicunya memakai `className`
 * pemanggil untuk tampil hanya di ponsel, mis. `sm:hidden`.
 */
export function ActionMenu({
  items,
  label = "Lainnya",
  className,
}: {
  items: ActionMenuItem[];
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className={className}>
          {label}
          <ChevronDownIcon
            size={16}
            className={cn("transition-transform motion-reduce:transition-none", open && "rotate-180")}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 p-1">
        <ul aria-label={label}>
          {items.map(({ id, label: itemLabel, icon: Icon, href, onSelect }) => {
            const content = (
              <>
                {Icon ? <Icon size={16} className="shrink-0 text-muted-foreground" /> : null}
                {itemLabel}
              </>
            );
            return (
              <li key={id}>
                {href !== undefined ? (
                  <HoverPrefetchLink href={href} className={ITEM_CLASS} onClick={() => setOpen(false)}>
                    {content}
                  </HoverPrefetchLink>
                ) : (
                  <button
                    type="button"
                    className={ITEM_CLASS}
                    onClick={() => {
                      setOpen(false);
                      onSelect?.();
                    }}
                  >
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
