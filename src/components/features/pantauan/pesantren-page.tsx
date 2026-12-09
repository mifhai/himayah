"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AwardIcon, FlagIcon, MosqueIcon, UploadIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser } from "@/lib/auth/current-user";
import type { PilotPesantren } from "@/lib/himayah/demo/wilayah";
import { formatDateId, formatNumber } from "@/lib/formatters";
import { tertunggakDari, useLaporanBerat } from "@/components/features/pantauan/data-hooks";
import { ImporLevelDialog } from "@/components/features/pantauan/impor-level-dialog";
import {
  SEMESTERAN_LABEL,
  bolehRinciPesantren,
  langkahInfo,
  peringatanDini,
  ringkasLangkah,
  skorKeseluruhan,
  teksLangkah,
  useWilayah,
  type Peringatan,
} from "@/components/features/pantauan/model";
import { usePantauan } from "@/components/features/pantauan/pantauan-store";
import {
  CakupanNote,
  LangkahAwalBar,
  LangkahBadge,
  LevelBadge,
  PesantrenLink,
  SafeindeksNilai,
  SatgasBadge,
  SemesteranBadge,
} from "@/components/features/pantauan/shared";

const PERINGATAN_SINGKAT: Record<Peringatan["jenis"], { label: string; tone: "danger" | "severe" | "warning" | "info" }> = {
  eskalasi: { label: "Eskalasi tenggat", tone: "danger" },
  "kasus-berat": { label: "Laporan kasus berat", tone: "danger" },
  satgas: { label: "Tanpa Satgas", tone: "severe" },
  langkah: { label: "Langkah awal lewat", tone: "warning" },
  semesteran: { label: "Semesteran", tone: "info" },
};

const VERIFIKASI_TEKS = {
  belum: "Belum diverifikasi",
  sesuai: "Diverifikasi sesuai",
  koreksi: "Usul koreksi",
} as const;

export function PesantrenPilotPage() {
  return (
    <RoleGate route="/pantauan/pesantren">
      <PesantrenPilotContent />
    </RoleGate>
  );
}

function PesantrenPilotContent() {
  const router = useRouter();
  const { role } = useCurrentUser();
  const wilayah = useWilayah();
  const laporanBerat = useLaporanBerat(wilayah);
  const { verifikasiLevel, imporLevel } = usePantauan();
  const [bagian, setBagian] = useState<FilterValue<string>>(FILTER_ALL);
  const [hanyaPeringatan, setHanyaPeringatan] = useState(false);
  const [imporOpen, setImporOpen] = useState(false);
  const bolehImpor = role === "kankemenag" || role === "ditjen";
  const rinci = bolehRinciPesantren(role);

  const peringatanPer = useMemo(() => {
    const map = new Map<string, Peringatan[]>();
    // Eskalasi kasus per pesantren hanya terbaca Kankemenag; peran lain melihatnya per wilayah di Dasbor.
    for (const item of peringatanDini(wilayah, tertunggakDari(laporanBerat))) {
      if (!item.pesantrenId) continue;
      map.set(item.pesantrenId, [...(map.get(item.pesantrenId) ?? []), item]);
    }
    return map;
  }, [wilayah, laporanBerat]);

  const rows = wilayah.rows.filter(
    (row) =>
      (bagian === FILTER_ALL || row.kabko === bagian || row.provinsiKode === bagian) && (!hanyaPeringatan || (peringatanPer.get(row.id)?.length ?? 0) > 0)
  );
  const adaPeringatan = wilayah.rows.filter((row) => (peringatanPer.get(row.id)?.length ?? 0) > 0).length;
  const langkah = ringkasLangkah(wilayah.rows);
  const rataLevel = wilayah.rows.length ? wilayah.rows.reduce((sum, row) => sum + row.levelAwal, 0) / wilayah.rows.length : 0;
  const terverifikasi = wilayah.rows.filter((row) => (verifikasiLevel[row.id]?.status ?? "belum") !== "belum").length;
  const filterAktif = bagian !== FILTER_ALL || hanyaPeringatan;

  const columns = useMemo<ColumnDef<PilotPesantren, unknown>[]>(
    () => [
      {
        id: "nama",
        header: "Pesantren",
        accessorFn: (row) => `${row.nama} ${row.nspp} ${row.kecamatan} ${row.kabko}`,
        cell: ({ row }) => (
          <div className="min-w-0 xl:min-w-48">
            <PesantrenLink row={row.original} />
            <span className="block text-xs text-muted-foreground">NSPP {row.original.nspp}</span>
          </div>
        ),
        sortingFn: (a, b) => a.original.nama.localeCompare(b.original.nama, "id"),
      },
      {
        id: "wilayah",
        header: wilayah.level === "kabko" ? "Kecamatan" : "Kab/Kota",
        accessorFn: (row) => (wilayah.level === "kabko" ? row.kecamatan : row.kabko),
        meta: { hideOnMobile: true },
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="text-sm">{wilayah.level === "kabko" ? row.original.kecamatan : row.original.kabko}</p>
            {wilayah.level === "nasional" ? <p className="text-xs text-muted-foreground">{row.original.provinsi}</p> : null}
          </div>
        ),
      },
      {
        id: "level",
        header: "Level Awal",
        accessorFn: (row) => row.levelAwal,
        cell: ({ row }) => {
          const status = verifikasiLevel[row.original.id]?.status ?? "belum";
          return (
            <div className="space-y-1">
              <LevelBadge level={row.original.levelAwal} />
              <span className="block text-xs text-muted-foreground">{VERIFIKASI_TEKS[status]}</span>
            </div>
          );
        },
      },
      {
        id: "langkah",
        header: "Langkah Awal",
        accessorFn: (row) => langkahInfo(row).selesai,
        cell: ({ row }) => (
          <div className="w-40 space-y-1.5">
            <LangkahAwalBar row={row.original} />
            <div className="flex items-center gap-1.5">
              <span className="text-xs tabular-nums text-muted-foreground">{langkahInfo(row.original).selesai}/5</span>
              <LangkahBadge row={row.original} />
            </div>
          </div>
        ),
      },
      {
        id: "safeindeks",
        header: "SAFEINDEKS",
        accessorFn: (row) => (rinci ? (skorKeseluruhan(row) ?? -1) : row.safeindeks.status),
        cell: ({ row }) => <SafeindeksNilai row={row.original} role={role} />,
      },
      {
        id: "satgas",
        header: "Satgas",
        accessorFn: (row) => (row.satgas ? 1 : 0),
        cell: ({ row }) => (
          <div className="space-y-1">
            <SatgasBadge row={row.original} />
            {row.original.satgas ? (
              <span className="block text-xs text-muted-foreground">
                {row.original.satgas.anggota} anggota, {row.original.satgas.perempuan} perempuan
              </span>
            ) : null}
          </div>
        ),
      },
      {
        id: "semesteran",
        header: "Laporan Semesteran",
        accessorFn: (row) => row.semesteran.status,
        cell: ({ row }) => (
          <div className="space-y-1">
            <SemesteranBadge row={row.original} />
            {row.original.semesteran.at ? <span className="block text-xs text-muted-foreground">{formatDateId(row.original.semesteran.at)}</span> : null}
          </div>
        ),
      },
      {
        id: "peringatan",
        header: "Peringatan",
        accessorFn: (row) => peringatanPer.get(row.id)?.length ?? 0,
        cell: ({ row }) => {
          const items = peringatanPer.get(row.original.id) ?? [];
          if (!items.length) return <span className="text-xs text-muted-foreground">Tidak ada</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {items.map((item) => (
                <Badge key={item.id} variant={PERINGATAN_SINGKAT[item.jenis].tone} title={item.judul}>
                  {PERINGATAN_SINGKAT[item.jenis].label}
                </Badge>
              ))}
            </div>
          );
        },
      },
    ],
    [peringatanPer, rinci, role, verifikasiLevel, wilayah.level]
  );

  return (
    <>
      <PageHeader
        title="Pesantren Pilot"
        description="Pesantren pilot HIMAYAH di wilayah Anda, sama dengan pilot PRA (keputusan 8), beserta level awal dan kemajuannya."
        titleBadge={<FeatureTag ids={["PR-2"]} />}
        actions={
          bolehImpor ? (
            <Button type="button" onClick={() => setImporOpen(true)}>
              <UploadIcon size={16} />
              Impor level awal
            </Button>
          ) : null
        }
      />
      <CakupanNote wilayah={wilayah}>
        {imporLevel ? (
          <span>
            Impor terakhir {formatDateId(imporLevel.at, true)} oleh {imporLevel.oleh}: {formatNumber(imporLevel.jumlah)} level berubah.
          </span>
        ) : null}
      </CakupanNote>

      <StatGrid>
        <StatCard label="Pesantren Pilot" value={wilayah.rows.length} icon={MosqueIcon} helper={wilayah.bagian.length ? `Di ${formatNumber(wilayah.bagian.length)} ${wilayah.bagianLabel}` : wilayah.nama} />
        <StatCard
          label="Ada Peringatan"
          value={adaPeringatan}
          icon={WarningIcon}
          tone={adaPeringatan ? "warning" : "success"}
          helper="Tanpa Satgas, langkah awal lewat, eskalasi, atau laporan kasus berat tertunggak"
          onClick={adaPeringatan ? () => setHanyaPeringatan((value) => !value) : undefined}
          active={hanyaPeringatan}
        />
        <StatCard
          label="Langkah Awal Tuntas ≤ 30 Hari"
          value={`${formatNumber(langkah.tepat)} dari ${formatNumber(wilayah.rows.length)}`}
          icon={FlagIcon}
          tone="info"
          helper={`${formatNumber(langkah.lewat)} lewat 30 hari tanpa tuntas`}
        />
        <StatCard
          label="Rata-rata Level Awal"
          value={formatNumber(Math.round(rataLevel * 10) / 10)}
          icon={AwardIcon}
          tone="muted"
          helper={`${formatNumber(terverifikasi)} dari ${formatNumber(wilayah.rows.length)} sudah diverifikasi tim PRA Kankemenag`}
        />
      </StatGrid>

      <DataTable
        label="Daftar pesantren pilot"
        columns={columns}
        data={rows}
        searchPlaceholder="Cari nama, NSPP, atau kecamatan…"
        stateKey={`admin/pantauan-pesantren/${role}`}
        onRowClick={(row) => router.push(`/pantauan/pesantren/${row.id}`)}
        onResetFilters={
          filterAktif
            ? () => {
                setBagian(FILTER_ALL);
                setHanyaPeringatan(false);
              }
            : undefined
        }
        emptyText={filterAktif ? undefined : "Belum ada pesantren pilot di wilayah ini."}
        filters={
          wilayah.bagian.length ? (
            <FilterSelect
              value={bagian}
              onChange={setBagian}
              options={wilayah.bagian.map((item) => ({ value: item.id, label: item.nama }))}
              allLabel={wilayah.level === "nasional" ? "Semua provinsi" : "Semua kab/kota"}
              label={wilayah.bagianJudul ?? "Wilayah"}
            />
          ) : null
        }
        exportCsv={{
          fileName: `pesantren-pilot-${wilayah.nama}`,
          columns: [
            { header: "NSPP", value: (row) => row.nspp },
            { header: "Nama Pesantren", value: (row) => row.namaLengkap },
            { header: "Kecamatan", value: (row) => row.kecamatan },
            { header: "Kab/Kota", value: (row) => row.kabko },
            { header: "Provinsi", value: (row) => row.provinsi },
            { header: "Level Awal", value: (row) => row.levelAwal },
            { header: "Langkah Awal Selesai", value: (row) => langkahInfo(row).selesai },
            { header: "Status Langkah Awal", value: (row) => teksLangkah(langkahInfo(row)) },
            { header: "SAFEINDEKS", value: (row) => (rinci ? (skorKeseluruhan(row) ?? row.safeindeks.status) : row.safeindeks.status) },
            { header: "Satgas", value: (row) => (row.satgas ? "Aktif" : "Belum dibentuk") },
            { header: "Laporan Semesteran", value: (row) => SEMESTERAN_LABEL[row.semesteran.status].label },
            { header: "Peringatan", value: (row) => (peringatanPer.get(row.id) ?? []).map((item) => PERINGATAN_SINGKAT[item.jenis].label).join(", ") },
          ],
        }}
      />

      {bolehImpor ? <ImporLevelDialog open={imporOpen} onOpenChange={setImporOpen} rows={wilayah.rows} /> : null}
    </>
  );
}
