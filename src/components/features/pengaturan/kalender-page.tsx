"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalculatorIcon, CalendarIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { DateField, NumberField, TextField } from "@/components/form";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { addWorkdays, NATIONAL_HOLIDAYS, WEEKDAY_LABEL, type Holiday, type Weekday } from "@/lib/himayah/workdays";
import { formatDateId } from "@/lib/formatters";

const COMPARE: { label: string; weeklyOff: Weekday[] }[] = [
  { label: "Pesantren libur Jumat", weeklyOff: [5] },
  { label: "Pesantren libur Minggu", weeklyOff: [0] },
  { label: "Kantor Kemenag (Sabtu dan Minggu)", weeklyOff: [6, 0] },
];

function weekdayOf(date: string): string {
  return WEEKDAY_LABEL[new Date(`${date}T12:00:00+07:00`).getUTCDay() as Weekday];
}

/**
 * Kalender hari kerja nasional (rekomendasi tinjauan PRD). Juknis memakai "hari kerja" untuk tenggat
 * pemeriksaan, keputusan, dan laporan kasus berat; Ditjen menetapkan libur nasional sekali di sini, dan
 * libur pekanan diatur per pesantren di profilnya.
 */
export function KalenderPage() {
  const [holidays, setHolidays] = useState<Holiday[]>(NATIONAL_HOLIDAYS);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ date: "", name: "" });
  const [errors, setErrors] = useState<{ date?: string; name?: string }>({});
  const [start, setStart] = useState("2026-12-09");
  const [days, setDays] = useState<number | null>(14);

  const columns = useMemo<ColumnDef<Holiday>[]>(
    () => [
      { accessorKey: "date", header: "Tanggal", cell: ({ row }) => formatDateId(`${row.original.date}T12:00:00+07:00`) },
      { id: "hari", header: "Hari", cell: ({ row }) => weekdayOf(row.original.date) },
      { accessorKey: "name", header: "Keterangan" },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => {
              setHolidays((current) => current.filter((item) => item.date !== row.original.date));
              toast.success(`${row.original.name} dihapus dari kalender.`);
            }}
          >
            <TrashIcon size={14} />
            Hapus
          </Button>
        ),
      },
    ],
    []
  );

  const results = useMemo(() => {
    if (!start || !days || days < 1) return [];
    const startIso = `${start}T09:00:00+07:00`;
    return COMPARE.map((item) => ({ ...item, due: addWorkdays(startIso, days, { weeklyOff: item.weeklyOff, holidays }) }));
  }, [start, days, holidays]);

  function submit() {
    const found: typeof errors = {};
    if (!draft.date) found.date = "Tanggal wajib diisi.";
    if (!draft.name.trim()) found.name = "Keterangan wajib diisi.";
    if (holidays.some((item) => item.date === draft.date)) found.date = "Tanggal ini sudah ada di kalender.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setHolidays((current) => [...current, { date: draft.date, name: draft.name.trim() }].sort((a, b) => a.date.localeCompare(b.date)));
    setOpen(false);
    setDraft({ date: "", name: "" });
    toast.success("Libur ditambahkan. Tenggat kasus di seluruh pesantren dihitung ulang.");
  }

  return (
    <RoleGate route="/pengaturan/kalender">
      <PageHeader
        title="Kalender Hari Kerja"
        description="Libur nasional dan cuti bersama yang dipakai menghitung tenggat hari kerja di semua pesantren."
        titleBadge={<Badge variant="muted">Usulan tambahan</Badge>}
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <PlusIcon size={16} />
            Tambah libur
          </Button>
        }
      />
      <Alert tone="info" icon={CalendarIcon} title="Mengapa diatur di sini">
        Juknis memakai tenggat 7 dan 14 hari kerja (<JuknisRef>Tabel 5.2, Bab VIII C4</JuknisRef>) tanpa menjelaskan hari kerja
        siapa. Libur nasional ditetapkan Ditjen dari SKB libur nasional dan cuti bersama; libur pekanan diatur tiap pesantren di
        profilnya, karena banyak pesantren libur Jumat.
      </Alert>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <DataTable label="Libur nasional" columns={columns} data={holidays} paginated={false} emptyText="Belum ada libur nasional." />
        <Card>
          <CardHeading icon={CalculatorIcon} title="Coba Hitung Tenggat" description="Hari mulai tidak dihitung; batasnya pukul 23.59 WIB" />
          <CardContent className="space-y-4">
            <DateField id="hitung-mulai" label="Mulai" value={start} onChange={setStart} />
            <NumberField id="hitung-hari" label="Jumlah hari kerja" value={days} onChange={setDays} />
            <ul className="space-y-2">
              {results.map((item) => (
                <li key={item.label} className="rounded-lg border border-border/60 px-3 py-2">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium">{formatDateId(item.due)}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <FormDialog open={open} onOpenChange={setOpen} title="Tambah libur nasional" submitLabel="Tambah" onSubmit={submit}>
        <div className="grid gap-4">
          <DateField id="libur-tanggal" label="Tanggal" value={draft.date} onChange={(date) => setDraft((current) => ({ ...current, date }))} error={errors.date} required />
          <TextField
            id="libur-nama"
            label="Keterangan"
            value={draft.name}
            onChange={(name) => setDraft((current) => ({ ...current, name }))}
            error={errors.name}
            placeholder="Mis. Cuti bersama Hari Raya Natal"
            required
          />
        </div>
      </FormDialog>
    </RoleGate>
  );
}
