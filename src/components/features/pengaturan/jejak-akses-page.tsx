"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { useHydrated } from "@/components/features/kasus/kasus-logic";
import { KasusSkeleton, Muted } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { JEJAK_AKSI_LABEL, useDirektori, useJejak, type JejakAkses, type JejakAksi } from "@/lib/himayah/demo-store";

const AKSI_TONE: Record<JejakAksi, "info" | "severe" | "muted" | "warning"> = {
  buka: "info",
  nama: "severe",
  "buka-nama-tim": "severe",
  ubah: "muted",
  pesan: "muted",
  keluar: "warning",
};

const AKSI_PILIHAN = (Object.keys(JEJAK_AKSI_LABEL) as JejakAksi[]).map((value) => ({ value, label: JEJAK_AKSI_LABEL[value] }));

export function JejakAksesPage() {
  return (
    <RoleGate route="/pengaturan/jejak-akses">
      <JejakAksesTabel />
    </RoleGate>
  );
}

/**
 * Siapa membuka kasus apa (PRD bagian 5, fitur 12; juknis Bab VIII D2). Tidak bisa diubah atau dihapus. Admin Ditjen tidak
 * boleh membaca kasus, jadi keterangannya disembunyikan darinya: ia memeriksa siapa dan kapan, bukan isinya.
 */
function JejakAksesTabel() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const jejak = useJejak();
  const { akunById, lembagaById } = useDirektori();
  const [aksi, setAksi] = useState<FilterValue<JejakAksi>>(FILTER_ALL);
  const admin = user.role === "admin";

  const kolom = useMemo<ColumnDef<JejakAkses, unknown>[]>(
    () => [
      { id: "at", accessorFn: (row) => Date.parse(row.at), header: "Waktu", cell: ({ row: { original } }) => <span className="xl:whitespace-nowrap">{formatDateId(original.at, true)}</span> },
      {
        id: "akun",
        accessorFn: (row) => akunById(row.akunId)?.nama ?? row.akunId,
        header: "Akun",
        cell: ({ row: { original } }) => {
          const akun = akunById(original.akunId);
          return (
            <div className="xl:min-w-40">
              <p className="text-sm font-medium">{akun?.nama ?? "Akun dihapus"}</p>
              <Muted>{lembagaById(akun?.lembagaId)?.singkat}</Muted>
            </div>
          );
        },
      },
      {
        id: "aksi",
        accessorFn: (row) => JEJAK_AKSI_LABEL[row.aksi],
        header: "Yang Dilakukan",
        cell: ({ row: { original } }) => (
          <div className="space-y-1">
            <Badge variant={AKSI_TONE[original.aksi]} className="whitespace-normal">{JEJAK_AKSI_LABEL[original.aksi]}</Badge>
            {original.catatan && !admin ? <Muted className="max-w-96">{original.catatan}</Muted> : null}
          </div>
        ),
      },
      { id: "kasus", accessorKey: "kasusId", header: "Kasus", cell: ({ row: { original } }) => <span className="whitespace-nowrap">{original.kasusId}</span> },
    ],
    [admin, akunById, lembagaById]
  );

  if (!hydrated) return <KasusSkeleton />;
  return (
    <>
      <PageHeader
        title="Jejak Akses"
        description={
          admin
            ? "Siapa membuka kasus apa dan kapan. Isi kasus dan keterangannya tidak ditampilkan kepada admin."
            : "Siapa membuka kasus apa dan kapan. Catatannya tidak bisa diubah atau dihapus."
        }
        titleBadge={<FeatureTag ids={[12]} />}
      />
      <DataTable
        label="Jejak akses kasus"
        columns={kolom}
        data={aksi === FILTER_ALL ? jejak : jejak.filter((item) => item.aksi === aksi)}
        searchPlaceholder="Cari nama atau nomor kasus…"
        defaultSorting={[{ id: "at", desc: true }]}
        emptyText="Belum ada kasus yang dibuka."
        onResetFilters={aksi === FILTER_ALL ? undefined : () => setAksi(FILTER_ALL)}
        filters={<FilterSelect value={aksi} onChange={setAksi} options={AKSI_PILIHAN} allLabel="Semua tindakan" label="Saring tindakan" />}
      />
    </>
  );
}
