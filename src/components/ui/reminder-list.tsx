"use client";

import { useId } from "react";
import { ChevronDownIcon, type IconComponent } from "@/components/icons";
import { IconBox } from "@/components/ui/icon-box";
import { useStoredFlag } from "@/components/ui/use-stored-flag";
import { cn } from "@/lib/utils";

export interface Reminder {
  id: string;
  icon: IconComponent;
  title: string;
  /** Keterangan pendek setelah judul; di ponsel tampil di baris kedua */
  detail?: string;
  /** Tombol di sisi kanan */
  action?: React.ReactNode;
}

export interface ReminderListProps {
  reminders: Reminder[];
  /** Sebutan isinya di tombol dan bagi pembaca layar, mis. "tugas" menjadi "Semua 5 tugas" */
  noun?: string;
  /** Nomor urut di depan tiap baris, untuk daftar yang dikerjakan berurutan */
  ordered?: boolean;
  /** Baris yang tetap tampil saat diringkas. Daftar yang tidak lebih panjang tampil utuh */
  collapsedCount?: number;
  /** Awalnya terbuka penuh */
  defaultExpanded?: boolean;
  /** Mengingat pilihan terbuka atau ringkas di browser; tanpa ini pilihannya tidak diingat */
  storageKey?: string;
  className?: string;
}

/**
 * Daftar pengingat yang diam di tempat: baris pertama selalu yang paling dulu dikerjakan, dan
 * sisanya dibuka dengan satu tombol. Tidak berganti sendiri, supaya tombolnya tidak berpindah saat
 * hendak ditekan dan tiap pengingat bisa dibaca selama yang diperlukan.
 */
export function ReminderList({
  reminders,
  noun = "pengingat",
  ordered = false,
  collapsedCount = 3,
  defaultExpanded = false,
  storageKey,
  className,
}: ReminderListProps) {
  const listId = useId();
  const [expanded, setExpanded] = useStoredFlag(storageKey, defaultExpanded);

  if (reminders.length === 0) return null;

  const collapsible = reminders.length > collapsedCount;
  // Satu tugas tidak perlu dinomori.
  const numbered = ordered && reminders.length > 1;
  const visible = collapsible && !expanded ? reminders.slice(0, collapsedCount) : reminders;
  const List = numbered ? "ol" : "ul";

  const toggle = (toggleClassName: string) => (
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={listId}
      onClick={() => setExpanded(!expanded)}
      className={cn(
        "items-center gap-1 rounded-md font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        toggleClassName
      )}
    >
      {expanded ? "Ringkas" : `Semua ${reminders.length} ${noun}`}
      <ChevronDownIcon
        size={14}
        className={cn("shrink-0 transition-transform motion-reduce:transition-none", expanded && "rotate-180")}
      />
    </button>
  );

  return (
    <section
      aria-label={`${reminders.length} ${noun}`}
      className={cn(
        "rounded-2xl bg-card text-sm",
        className
      )}
    >
      <List id={listId} className="divide-y divide-border">
        {visible.map((reminder, index) => (
          <li key={reminder.id} className="flex items-center gap-3.5 px-4 py-2.5 sm:px-5">
            {numbered ? (
              <span
                aria-hidden
                className="judul flex size-7 shrink-0 items-center justify-center rounded-full bg-warning-solid text-sm text-warning-solid-foreground tabular-nums"
              >
                {index + 1}
              </span>
            ) : null}
            <IconBox icon={reminder.icon} tone="warning" size="sm" />
            <div className="min-w-0 flex-1 py-1">
              {/* Di ponsel kalimatnya boleh patah baris dan tidak dipotong, karena di layar sentuh
                  tidak ada cara membaca sisanya (O-8). Di layar lebar satu baris, sisanya di title. */}
              <p
                className="font-semibold sm:line-clamp-1"
                title={reminder.detail ? `${reminder.title} · ${reminder.detail}` : reminder.title}
              >
                {reminder.title}
                {reminder.detail ? (
                  <span className="hidden font-normal text-muted-foreground sm:inline"> · {reminder.detail}</span>
                ) : null}
              </p>
              {/* Di ponsel rincian pindah ke baris kedua, bukan disembunyikan. */}
              {reminder.detail ? (
                <p className="text-muted-foreground sm:hidden">{reminder.detail}</p>
              ) : null}
            </div>
            {reminder.action ? <div className="shrink-0">{reminder.action}</div> : null}
            {/* Di layar lebar tombolnya menempel di baris pertama, supaya daftar ringkas tetap satu baris. */}
            {collapsible && index === 0 ? toggle("hidden shrink-0 sm:inline-flex") : null}
          </li>
        ))}
      </List>
      {collapsible ? (
        <div className="border-t border-border px-4 py-3 sm:hidden">
          {toggle("inline-flex")}
        </div>
      ) : null}
    </section>
  );
}
