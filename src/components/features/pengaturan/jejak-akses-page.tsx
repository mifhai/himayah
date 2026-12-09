"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { EyeIcon, HistoryIcon, LockIcon, PrinterIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, MS } from "@/lib/himayah/clock";
import { ACCESS_ACTION_LABEL, useAccessLog, useAllCases, type AccessAction, type AccessLogEntry } from "@/lib/himayah/demo-store";
import { ROLE_LABEL } from "@/lib/himayah/roles";
import { formatDateId } from "@/lib/formatters";

const ACTION_TONE: Record<AccessAction, "info" | "severe" | "muted" | "warning" | "success"> = {
  "buka-kasus": "info",
  "buka-identitas": "severe",
  cetak: "warning",
  ubah: "muted",
  "kirim-laporan": "success",
};

/**
 * Jejak akses data kasus (FD-5, juknis Bab VIII D2). Hanya metadata: siapa membuka kasus mana, kapan,
 * dan alasannya; isi kasus tidak pernah tampil di sini. Kankemenag memeriksa log tanpa melihat kasusnya
 * (PRD bagian 8, aturan 1). Pimpinan tidak melihat log kasus yang disembunyikan darinya.
 */
export function JejakAksesPage() {
  const { role } = useCurrentUser();
  const log = useAccessLog();
  const cases = useAllCases();
  const [action, setAction] = useState<FilterValue<AccessAction>>(FILTER_ALL);

  const visible = useMemo(() => {
    const hidden = new Set(cases.filter((record) => record.disembunyikanDariPimpinan).map((record) => record.id));
    // Laporan "langsung ke Kankemenag" tidak ada di register pesantren, jadi jejaknya juga tidak boleh
    // terlihat oleh peran pesantren; dari nomor kasusnya saja pesantren bisa tahu laporan itu ada.
    const kankemenagOnly = new Set(cases.filter((record) => record.channel === "kankemenag").map((record) => record.id));
    return log
      .filter((entry) => (role === "pimpinan" ? !hidden.has(entry.caseId) : true))
      .filter((entry) => (role === "kankemenag" ? true : !kankemenagOnly.has(entry.caseId) && !entry.caseId.startsWith("LL-")))
      .filter((entry) => action === FILTER_ALL || entry.action === action);
  }, [log, cases, role, action]);

  const weekAgo = Date.parse(DEMO_NOW_ISO) - 7 * MS.DAY;
  const lastWeek = visible.filter((entry) => Date.parse(entry.at) >= weekAgo);
  const identity = visible.filter((entry) => entry.action === "buka-identitas");

  const columns = useMemo<ColumnDef<AccessLogEntry>[]>(
    () => [
      { accessorKey: "at", header: "Waktu", cell: ({ row }) => formatDateId(row.original.at, true) },
      {
        accessorKey: "actorName",
        header: "Pengguna",
        cell: ({ row }) => (
          <span>
            <span className="font-medium">{row.original.actorName}</span>
            <span className="block text-xs text-muted-foreground">{ROLE_LABEL[row.original.actorRole]}</span>
          </span>
        ),
      },
      {
        accessorKey: "action",
        header: "Aksi",
        cell: ({ row }) => <Badge variant={ACTION_TONE[row.original.action]}>{ACCESS_ACTION_LABEL[row.original.action]}</Badge>,
      },
      { accessorKey: "caseId", header: "Nomor Kasus", cell: ({ row }) => <span className="tabular-nums">{row.original.caseId}</span> },
      {
        accessorKey: "reason",
        header: "Alasan",
        cell: ({ row }) => row.original.reason ?? <span className="text-muted-foreground">—</span>,
        meta: { hideOnMobile: true },
      },
    ],
    []
  );

  return (
    <RoleGate route="/pengaturan/jejak-akses">
      <PageHeader
        title="Jejak Akses"
        description={
          role === "kankemenag"
            ? "Siapa membuka data kasus di pesantren wilayah Anda, tanpa isi kasusnya."
            : "Setiap pembukaan data kasus tercatat dan tidak bisa diubah atau dihapus."
        }
        titleBadge={<FeatureTag ids={["FD-5"]} />}
      />
      <StatGrid columns={3}>
        <StatCard label="Pembukaan 7 Hari Terakhir" value={lastWeek.length} icon={EyeIcon} />
        <StatCard label="Pembukaan Identitas" value={identity.length} icon={LockIcon} tone="severe" helper="Selalu dengan alasan tertulis" />
        <StatCard label="Dokumen Dicetak atau Dikirim" value={visible.filter((entry) => entry.action === "cetak" || entry.action === "kirim-laporan").length} icon={PrinterIcon} />
      </StatGrid>
      <Alert tone="muted" icon={HistoryIcon}>
        Log ini hanya mencatat siapa, kapan, kasus mana, dan alasannya; isi kasus tidak pernah tampil di sini. Membuka data di
        luar kewenangan adalah pelanggaran berat (<JuknisRef>Bab VIII D6</JuknisRef>).
      </Alert>
      <DataTable
        label="Jejak akses data kasus"
        columns={columns}
        data={visible}
        searchPlaceholder="Cari nama atau nomor kasus"
        defaultSorting={[{ id: "at", desc: true }]}
        emptyText="Belum ada akses tercatat."
        onResetFilters={action !== FILTER_ALL ? () => setAction(FILTER_ALL) : undefined}
        filters={
          <FilterSelect
            value={action}
            onChange={setAction}
            options={(Object.keys(ACCESS_ACTION_LABEL) as AccessAction[]).map((value) => ({ value, label: ACCESS_ACTION_LABEL[value] }))}
            allLabel="Semua aksi"
            label="Saring aksi"
          />
        }
      />
    </RoleGate>
  );
}
