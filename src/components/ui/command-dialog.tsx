"use client";

import { useRef } from "react";
import { Command } from "cmdk";
import { SearchIcon, type IconComponent } from "@/components/icons";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Tombol keyboard di dalam teks. */
export function Kbd({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 items-center rounded-sm border border-border bg-muted/50 px-1.5 font-sans text-2xs text-muted-foreground",
        className
      )}
    >
      {children}
    </kbd>
  );
}

export interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Nama dialog untuk pembaca layar */
  label: string;
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
  emptyText?: string;
  children: React.ReactNode;
}

/** Dialog pencarian dengan navigasi keyboard. Hasilnya disaring oleh pemakainya. */
export function CommandDialog({
  open,
  onOpenChange,
  label,
  query,
  onQueryChange,
  placeholder = "Cari…",
  emptyText = "Tidak ada hasil.",
  children,
}: CommandDialogProps) {
  const openerRef = useRef<HTMLElement | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="top-[12vh] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 sm:p-0"
        onOpenAutoFocus={() => {
          openerRef.current = document.activeElement as HTMLElement | null;
        }}
        onCloseAutoFocus={() => openerRef.current?.focus()}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <Command shouldFilter={false} loop label={label}>
          <div className="flex items-center gap-2.5 border-b border-border pl-4 pr-11">
            <SearchIcon size={18} className="shrink-0 text-muted-foreground" />
            <Command.Input
              value={query}
              onValueChange={onQueryChange}
              placeholder={placeholder}
              className="h-12 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Command.List className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
            <Command.Empty className="px-2 py-8 text-center text-sm text-muted-foreground">
              {emptyText}
            </Command.Empty>
            {children}
          </Command.List>
          <div className="hidden items-center gap-4 border-t border-border px-4 py-2 text-xs text-muted-foreground sm:flex">
            <span className="inline-flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              memilih
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>Enter</Kbd>
              membuka
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>Esc</Kbd>
              menutup
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export function CommandGroup({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Command.Group
      heading={heading}
      className="[&:not(:first-child)]:mt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
    >
      {children}
    </Command.Group>
  );
}

export interface CommandItemProps {
  /** Pengenal unik baris */
  value: string;
  title: string;
  subtitle?: string;
  icon?: IconComponent;
  onSelect: () => void;
}

export function CommandItem({ value, title, subtitle, icon: Icon, onSelect }: CommandItemProps) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="group flex cursor-pointer select-none items-center gap-3 rounded-lg px-2 py-2 text-sm outline-none data-[selected=true]:bg-primary/10"
    >
      {Icon ? (
        <Icon
          size={18}
          className="shrink-0 text-muted-foreground group-data-[selected=true]:text-primary"
        />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-foreground">{title}</span>
        {subtitle ? (
          <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
        ) : null}
      </span>
    </Command.Item>
  );
}
