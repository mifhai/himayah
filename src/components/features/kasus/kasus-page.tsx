"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PlusIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { useDirektori, useKasusTerlihat, type KasusTerlihat } from "@/lib/himayah/demo-store";
import { JALUR_LABEL, PERAN_KASUS_LABEL, STATUS_LABEL, statusKasus, type Jalur, type StatusKasus } from "@/lib/himayah/kasus";
import { isKoordinatorKemenag } from "@/lib/himayah/roles";
import { tahapDitulis } from "@/lib/himayah/tugas";
import { tempatKasus, useHydrated } from "./kasus-logic";
import { JalurBadge, KasusSkeleton } from "./kasus-shared";

const STATUS_PILIHAN = (["berjalan", "selesai"] as const).map((value) => ({ value, label: STATUS_LABEL[value].label }));
const JALUR_PILIHAN = (["berat", "ringan"] as const).map((value) => ({ value, label: JALUR_LABEL[value] }));

/** Yang lewat tenggat di atas, lalu yang batasnya paling dekat, lalu yang selesai. */
function urutan({ kasus }: KasusTerlihat): number {
  if (statusKasus(kasus) === "selesai") return Number.MAX_SAFE_INTEGER;
  const tahap = tahapDitulis(kasus);
  return tahap?.dueAt ? Date.parse(tahap.dueAt) : Number.MAX_SAFE_INTEGER - 1;
}

export function KasusPage() {
  return (
    <RoleGate route="/kasus">
      <DaftarKasus />
    </RoleGate>
  );
}

/** Kasus yang terbuka bagi akun ini. Laporan yang belum ditugaskan ada di Laporan Masuk. */
function DaftarKasus() {
  const hydrated = useHydrated();
  const router = useRouter();
  const user = useCurrentUser();
  const terlihat = useKasusTerlihat(user);
  const { nama } = useDirektori();
  const [status, setStatus] = useState<FilterValue<Extract<StatusKasus, "berjalan" | "selesai">>>(FILTER_ALL);
  const [jalur, setJalur] = useState<FilterValue<Jalur>>(FILTER_ALL);

  const baris = useMemo(
    () =>
      terlihat
        .filter(({ akses }) => akses.peran !== "penerima")
        .filter(({ kasus }) => (status === FILTER_ALL || statusKasus(kasus) === status) && (jalur === FILTER_ALL || kasus.jalur === jalur))
        .sort((a, b) => urutan(a) - urutan(b)),
    [terlihat, status, jalur]
  );

  const kolom = useMemo<ColumnDef<KasusTerlihat, unknown>[]>(
    () => [
      {
        id: "id",
        accessorFn: ({ kasus }) => kasus.id,
        header: "Nomor",
        cell: ({ row: { original } }) => (
          <div className="space-y-1">
            <span className="whitespace-nowrap font-semibold">{original.kasus.id}</span>
            <div>
              <JalurBadge jalur={original.kasus.jalur} size="sm" />
            </div>
          </div>
        ),
      },
      {
        id: "pesantren",
        accessorFn: ({ kasus }) => tempatKasus(kasus).nama,
        header: "Pesantren",
        cell: ({ row: { original } }) => {
          const tempat = tempatKasus(original.kasus);
          return (
            <div className="xl:min-w-40">
              <p className="text-sm">{tempat.nama}</p>
              <p className="text-xs text-muted-foreground">{tempat.wilayah}</p>
            </div>
          );
        },
      },
      {
        id: "ringkasan",
        accessorFn: ({ kasus, akses }) => (akses.ringkas ? kasus.ringkasan : ""),
        header: "Ringkasan",
        enableSorting: false,
        cell: ({ row: { original } }) => (
          <p className="line-clamp-2 max-w-72 text-sm">{original.akses.ringkas ? original.kasus.ringkasan : "Dicatat lembaga Anda. Isinya ditangani Satgas Kemenag."}</p>
        ),
      },
      {
        id: "tahap",
        accessorFn: ({ kasus }) => tahapDitulis(kasus)?.judul ?? "Selesai",
        header: "Tahap",
        cell: ({ row: { original } }) => {
          const tahap = tahapDitulis(original.kasus);
          if (!tahap) return <p className="text-xs text-muted-foreground">Ditutup {formatDateId(original.kasus.penutupan?.at)}</p>;
          return (
            <div className="space-y-1 xl:min-w-28">
              <p className="text-sm">{tahap.judul}</p>
              <DeadlineBadge tahap={tahap} />
            </div>
          );
        },
      },
      {
        id: "pj",
        accessorFn: ({ kasus }) => nama(kasus.penanggungJawab),
        header: "Penanggung Jawab",
        meta: { headerWrap: true },
        cell: ({ row: { original } }) => <p className="text-sm xl:min-w-28">{nama(original.kasus.penanggungJawab)}</p>,
      },
      {
        id: "peran",
        accessorFn: ({ akses }) => PERAN_KASUS_LABEL[akses.peran],
        header: "Peran Anda",
        cell: ({ row: { original } }) => (
          <Badge variant={original.akses.kelola ? "default" : "muted"} className="whitespace-normal">
            {PERAN_KASUS_LABEL[original.akses.peran]}
          </Badge>
        ),
      },
    ],
    [nama]
  );

  if (!hydrated) return <KasusSkeleton />;
  const tersaring = status !== FILTER_ALL || jalur !== FILTER_ALL;

  return (
    <>
      <PageHeader
        title="Kasus"
        description={
          isKoordinatorKemenag(user)
            ? "Semua kasus yang sudah ditugaskan, untuk menjaga tenggatnya. Isinya hanya terbuka bagi penanggung jawab dan pendamping korban."
            : "Kasus yang menunjuk atau mengundang Anda. Kasus lain tidak terlihat."
        }
        titleBadge={<FeatureTag ids={[5]} />}
        actions={
          <Button asChild variant="outline">
            <Link href="/laporan/catat">
              <PlusIcon size={16} />
              Catat laporan
            </Link>
          </Button>
        }
      />
      <DataTable
        label="Daftar kasus"
        columns={kolom}
        data={baris}
        stateKey={`kasus/${user.id}`}
        searchPlaceholder="Cari nomor, pesantren, atau ringkasan…"
        onRowClick={({ kasus }) => router.push(`/kasus/${kasus.id}`)}
        emptyText="Belum ada kasus yang menunjuk atau mengundang Anda."
        onResetFilters={
          tersaring
            ? () => {
                setStatus(FILTER_ALL);
                setJalur(FILTER_ALL);
              }
            : undefined
        }
        filters={
          <>
            <FilterSelect value={status} onChange={setStatus} options={STATUS_PILIHAN} allLabel="Semua status" label="Saring status" />
            <FilterSelect value={jalur} onChange={setJalur} options={JALUR_PILIHAN} allLabel="Semua jalur" label="Saring jalur" />
          </>
        }
      />
    </>
  );
}
