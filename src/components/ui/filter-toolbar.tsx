"use client";

import { useId, useState } from "react";
import { ChevronDownIcon, CloseIcon, FilterIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Filter aktif yang ditampilkan sebagai chip selama kontrolnya terlipat. */
export interface FilterChip {
  key: string;
  /** Nama filter dan nilainya, mis. "Kelengkapan: Perlu dilengkapi" */
  label: string;
  onRemove: () => void;
  /** Filternya berada di kelompok `more` */
  more?: boolean;
}

export interface FilterToolbarProps {
  /** Tombol di ujung baris, mis. Reset atau Ekspor */
  actions?: React.ReactNode;
  /** Kotak cari yang selalu tampil. Bila diisi, filter dilipat di bawah layar lebar. */
  search?: React.ReactNode;
  /** Jumlah filter aktif, tampil di tombol Filter */
  activeCount?: number;
  /**
   * Filter yang jarang dipakai. Di layar lebar terlipat di balik tombol "Filter lain" supaya baris
   * filter tetap satu baris; di layar sempit ikut terbuka bersama filter utama.
   */
  more?: React.ReactNode;
  /**
   * Filter yang sedang aktif. Chip-nya tampil selama kontrol filternya terlipat, supaya yang
   * menyempitkan daftar selalu terlihat dan bisa dilepas satu per satu.
   */
  chips?: FilterChip[];
  className?: string;
  children: React.ReactNode;
}

const rowClass = "flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center";

/** Baris filter responsif: bertumpuk atau terlipat di layar sempit, sebaris di layar lebar. */
export function FilterToolbar({
  actions,
  search,
  activeCount = 0,
  more,
  chips = [],
  className,
  children,
}: FilterToolbarProps) {
  const moreId = useId();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const actionRow = actions ? (
    <div className="flex flex-wrap items-center gap-2 lg:ml-auto">{actions}</div>
  ) : null;

  if (!search) {
    return (
      <div className={cn(rowClass, className)}>
        {children}
        {actionRow}
      </div>
    );
  }

  const moreActive = chips.filter((chip) => chip.more).length;

  return (
    <div className={cn("space-y-3", className)}>
      <div className={rowClass}>
        <div className="flex gap-2 lg:contents">
          {search}
          <Button
            type="button"
            variant="outline"
            className="shrink-0 lg:hidden"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <FilterIcon size={16} />
            Saringan
            {activeCount > 0 ? <Badge>{activeCount}</Badge> : null}
          </Button>
        </div>
        <div className={cn("flex-col gap-3 lg:contents", open ? "flex" : "hidden")}>{children}</div>
        {more ? (
          <Button
            type="button"
            variant="outline"
            className="hidden shrink-0 lg:inline-flex"
            aria-expanded={moreOpen}
            aria-controls={moreId}
            onClick={() => setMoreOpen((value) => !value)}
          >
            <FilterIcon size={16} />
            Saringan lain
            {moreActive > 0 ? <Badge>{moreActive}</Badge> : null}
            <ChevronDownIcon
              size={14}
              className={cn("transition-transform motion-reduce:transition-none", moreOpen && "rotate-180")}
            />
          </Button>
        ) : null}
        {actionRow}
      </div>

      {more ? (
        <div
          id={moreId}
          className={cn(
            "flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center",
            open ? "flex" : "hidden",
            moreOpen ? "lg:flex" : "lg:hidden"
          )}
        >
          {more}
        </div>
      ) : null}

      {chips.length > 0 ? (
        <ul
          aria-label="Saringan aktif"
          className={cn(
            "flex-wrap gap-1.5",
            open ? "hidden" : "flex",
            // Di layar lebar hanya filter yang terlipat yang perlu chip.
            moreActive > 0 && !moreOpen ? "lg:flex" : "lg:hidden"
          )}
        >
          {chips.map((chip) => (
            <li key={chip.key} className={cn("inline-flex", !chip.more && "lg:hidden")}>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 py-0.5 pl-2.5 pr-1 text-xs text-foreground">
                {chip.label}
                <button
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Lepas saringan ${chip.label}`}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground hover:bg-border/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CloseIcon size={12} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
