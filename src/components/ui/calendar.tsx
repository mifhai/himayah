"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { appToday } from "@/lib/today";
import { cn } from "@/lib/utils";

export const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** "YYYY-MM-DD" → komponen tanggal lokal (tanpa pergeseran zona waktu). */
export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatIsoDateId(
  value: string | null | undefined,
  style: "long" | "short" = "long"
): string {
  const date = parseIsoDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
  }).format(date);
}

function isSameDay(a: Date | null, b: Date | null) {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

interface CalendarProps {
  /** Tanggal terpilih (lokal) */
  value: Date | null;
  onSelect: (date: Date) => void;
  minYear?: number;
  maxYear?: number;
  /** Batas tanggal (inklusif) */
  minDate?: Date | null;
  maxDate?: Date | null;
  className?: string;
}

/**
 * Kalender bulanan ringan berbahasa Indonesia — tanpa dependensi tambahan.
 * Navigasi bulan/tahun lewat select agar cepat memilih tanggal lahir.
 */
export function Calendar({
  value,
  onSelect,
  minYear,
  maxYear,
  minDate = null,
  maxDate = null,
  className,
}: CalendarProps) {
  // Mode tersambung: hari ini Asia/Jakarta; mode contoh: tanggal snapshot (BH8b-01).
  const today = appToday();
  const initial = value ?? today;
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const yearFrom = minYear ?? today.getFullYear() - 100;
  const yearTo = maxYear ?? today.getFullYear() + 10;
  const years = Array.from({ length: yearTo - yearFrom + 1 }, (_, i) => yearTo - i);

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = firstOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const isDisabled = (date: Date) =>
    (minDate ? date < minDate : false) || (maxDate ? date > maxDate : false);

  return (
    <div className={cn("w-[18.5rem] select-none", className)}>
      <div className="mb-2 flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => shiftMonth(-1)}
          aria-label="Bulan sebelumnya"
        >
          <ChevronLeftIcon size={16} />
        </Button>
        <Select
          value={String(viewMonth)}
          onValueChange={(v) => setViewMonth(Number(v))}
        >
          <SelectTrigger className="h-8 flex-1 text-xs font-medium" aria-label="Bulan">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MONTH_NAMES_ID.map((name, index) => (
              <SelectItem key={name} value={String(index)}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={String(viewYear)} onValueChange={(v) => setViewYear(Number(v))}>
          <SelectTrigger className="h-8 w-[5.5rem] text-xs font-medium" aria-label="Tahun">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {years.map((year) => (
              <SelectItem key={year} value={String(year)}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => shiftMonth(1)}
          aria-label="Bulan berikutnya"
        >
          <ChevronRightIcon size={16} />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {WEEKDAYS_ID.map((day) => (
          <div
            key={day}
            className="py-1 text-2xs font-medium uppercase tracking-wide text-muted-foreground"
          >
            {day}
          </div>
        ))}
        {cells.map((date, index) => {
          if (!date) return <div key={`empty-${index}`} />;
          const selected = isSameDay(date, value);
          const isToday = isSameDay(date, today);
          const disabled = isDisabled(date);
          return (
            <button
              key={toIsoDate(date)}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(date)}
              aria-label={formatIsoDateId(toIsoDate(date))}
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              className={cn(
                "mx-auto flex h-8 w-8 items-center justify-center rounded-md text-sm tabular-nums transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "hover:bg-primary/10 hover:text-primary",
                isToday && !selected && "font-semibold text-primary ring-1 ring-inset ring-primary/40",
                disabled && "pointer-events-none opacity-30"
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
