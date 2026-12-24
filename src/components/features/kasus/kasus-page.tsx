"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PlusIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { PayungTahap } from "@/components/features/himayah/payung-tahap";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { TahapMini } from "@/components/features/himayah/tahap-mini";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId, lowerFirst } from "@/lib/formatters";
import { useDirektori, useKasusTerlihat, type KasusTerlihat } from "@/lib/himayah/demo-store";
import { JALUR_LABEL, PERAN_KASUS_LABEL, STATUS_LABEL, TAHAP, statusKasus, tahapKasus, teksTenggat, type Jalur, type StatusKasus } from "@/lib/himayah/kasus";
import { isKoordinatorKemenag } from "@/lib/himayah/roles";
import { tahapDitulis } from "@/lib/himayah/tugas";
import { cn } from "@/lib/utils";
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

function Peristiwa({ item: { kasus, akses } }: { item: KasusTerlihat }) {
  const tempat = tempatKasus(kasus);
  return (
    <div className="max-w-xl md:min-w-64">
      <p className="text-sm font-semibold">
        {tempat.nama} <span className="font-normal text-muted-foreground">{tempat.wilayah}</span>
      </p>
      <p className="mt-0.5 text-sm text-pretty text-muted-foreground">{akses.ringkas ? kasus.ringkasan : "Dicatat lembaga Anda. Isinya ditangani Satgas Kemenag."}</p>
    </div>
  );
}

function Tahap({ kasus }: { kasus: KasusTerlihat["kasus"] }) {
  return (
    <div className="whitespace-nowrap">
      <TahapMini tahap={tahapKasus(kasus)} />
      <p className="mt-1 text-sm">{tahapDitulis(kasus)?.singkat ?? "Selesai"}</p>
    </div>
  );
}

function BatasWaktu({ kasus }: { kasus: KasusTerlihat["kasus"] }) {
  const tahap = tahapDitulis(kasus);
  if (!tahap) return <span className="text-sm text-muted-foreground">Ditutup {formatDateId(kasus.penutupan?.at)}</span>;
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap">
      <PayungTahap tahap={tahap} ukuran="sm" />
      <span className={cn("text-sm font-medium", tahap.overdue && "text-danger")}>{teksTenggat(tahap)}</span>
    </div>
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

  // Bagi koordinator Kemenag perannya sama di semua baris, jadi kolomnya tidak ditulis.
  const berperan = !isKoordinatorKemenag(user);
  const kolom = useMemo<ColumnDef<KasusTerlihat, unknown>[]>(
    () => [
      {
        id: "id",
        accessorFn: ({ kasus }) => kasus.id,
        header: "Kasus",
        cell: ({ row: { original } }) => (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 md:block md:space-y-1.5">
            <span className="judul block text-xl whitespace-nowrap tracking-[-0.02em]">{original.kasus.id}</span>
            <JalurBadge jalur={original.kasus.jalur} />
          </div>
        ),
      },
      {
        id: "pesantren",
        accessorFn: ({ kasus, akses }) => [tempatKasus(kasus).nama, tempatKasus(kasus).wilayah, akses.ringkas ? kasus.ringkasan : ""].join(" "),
        header: "Pesantren",
        cell: ({ row: { original } }) => <Peristiwa item={original} />,
      },
      {
        id: "tahap",
        accessorFn: ({ kasus }) => TAHAP.findIndex((item) => item.id === tahapDitulis(kasus)?.id),
        header: "Tahap",
        cell: ({ row: { original } }) => <Tahap kasus={original.kasus} />,
      },
      {
        id: "batas",
        accessorFn: (row) => urutan(row),
        header: "Batas Waktu",
        cell: ({ row: { original } }) => <BatasWaktu kasus={original.kasus} />,
      },
      {
        id: "pj",
        accessorFn: ({ kasus }) => nama(kasus.penanggungJawab),
        header: "Penanggung Jawab",
        cell: ({ row: { original } }) => <span className="text-sm">{nama(original.kasus.penanggungJawab)}</span>,
      },
      ...(berperan
        ? ([
            {
              id: "peran",
              accessorFn: ({ akses }) => PERAN_KASUS_LABEL[akses.peran],
              header: "Peran Anda",
              cell: ({ row: { original } }) => <span className="text-sm">{PERAN_KASUS_LABEL[original.akses.peran]}</span>,
            },
          ] satisfies ColumnDef<KasusTerlihat, unknown>[])
        : []),
    ],
    [nama, berperan]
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
              <PlusIcon size={18} />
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
        renderCardSummary={(item) => (
          <div className="space-y-3">
            <Peristiwa item={item} />
            <div className="flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
              <Tahap kasus={item.kasus} />
              <BatasWaktu kasus={item.kasus} />
            </div>
            <p className="text-xs text-muted-foreground">
              {[`Penanggung jawab ${nama(item.kasus.penanggungJawab)}`, berperan ? `peran Anda: ${lowerFirst(PERAN_KASUS_LABEL[item.akses.peran])}` : null].filter(Boolean).join(" · ")}
            </p>
          </div>
        )}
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
