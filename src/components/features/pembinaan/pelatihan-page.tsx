"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarIcon, FlagIcon, InfoIcon, ShieldCheckIcon, UserCheckIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { CatatKehadiranDialog, JadwalkanSesiDialog } from "@/components/features/pembinaan/pelatihan-dialogs";
import {
  cakupanPelatihan,
  hitungRencana,
  KELOMPOK_PENDEK,
  pelatihanTerakhir,
  sesiAwal,
  STATUS_RENCANA_BADGE,
  terlatih,
  type RencanaView,
  type SesiRow,
} from "@/components/features/pembinaan/pelatihan-model";
import { formatHariTanggal, HARI_INI } from "@/components/features/pembinaan/tanggal";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { Progress } from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { TextLink } from "@/components/ui/text-link";
import { PERSONEL, PERSONEL_KATEGORI_LABEL, SATGAS, type Personel } from "@/lib/himayah/demo/people";
import type { KelompokPelatihanId } from "@/lib/himayah/juknis";
import { formatDateId, formatPercent } from "@/lib/formatters";

type DialogState =
  | { key: number; open: boolean; kind: "jadwal"; kelompok?: KelompokPelatihanId }
  | { key: number; open: boolean; kind: "hadir"; sesiId: string };

type SaringCakupan = "belum" | "sudah";

interface BarisPersonel {
  person: Personel;
  terakhir?: string;
  terlatih: boolean;
}

function rencanaColumns(onJadwal: (kelompok: KelompokPelatihanId) => void): ColumnDef<RencanaView, unknown>[] {
  return [
    {
      id: "kelompok",
      accessorKey: "kelompok",
      header: "Kelompok Sasaran",
      cell: ({ row }) => (
        <div className="min-w-0 xl:min-w-64">
          <p className="font-medium">{row.original.kelompok}</p>
          <p className="text-xs text-muted-foreground">{row.original.materi}</p>
        </div>
      ),
    },
    { id: "frekuensi", accessorKey: "frekuensi", header: "Frekuensi Minimal", meta: { headerWrap: true } },
    {
      id: "terakhir",
      accessorFn: (row) => row.terakhir?.tanggal ?? "",
      header: "Sesi Terakhir",
      cell: ({ row }) =>
        row.original.terakhir ? (
          <div>
            <p>{formatDateId(row.original.terakhir.tanggal)}</p>
            <p className="text-xs text-muted-foreground">{row.original.terakhir.judul}</p>
          </div>
        ) : (
          <span className="text-muted-foreground">Belum ada</span>
        ),
    },
    {
      id: "jatuhTempo",
      accessorFn: (row) => row.jatuhTempo ?? "",
      header: "Jatuh Tempo",
      cell: ({ row }) => (row.original.jatuhTempo ? formatDateId(row.original.jatuhTempo) : "—"),
    },
    {
      id: "status",
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const badge = STATUS_RENCANA_BADGE[row.original.status];
        return (
          <div className="space-y-1">
            <Badge variant={badge.tone}>{badge.label}</Badge>
            <p className="text-xs text-muted-foreground">{row.original.keterangan}</p>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.id === "orang-tua" ? (
          <TextLink href="/safeguard/orang-tua">Pertemuan wali</TextLink>
        ) : (
          <Button size="xs" variant="outline" onClick={() => onJadwal(row.original.id)}>
            Jadwalkan
          </Button>
        ),
    },
  ];
}

function sesiColumns(onHadir: (sesi: SesiRow) => void): ColumnDef<SesiRow, unknown>[] {
  return [
    {
      id: "tanggal",
      accessorKey: "tanggal",
      header: "Tanggal",
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatDateId(row.original.tanggal)}
          {row.original.tanggal === HARI_INI ? <span className="block text-xs text-muted-foreground">Hari ini</span> : null}
        </span>
      ),
    },
    {
      id: "judul",
      accessorKey: "judul",
      header: "Sesi",
      cell: ({ row }) => (
        <div className="min-w-0 xl:min-w-56">
          <p className="font-medium">{row.original.judul}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.penyelenggara}
            {row.original.tempat ? ` · ${row.original.tempat}` : ""}
          </p>
        </div>
      ),
    },
    {
      id: "kelompok",
      accessorFn: (row) => KELOMPOK_PENDEK[row.kelompok],
      header: "Kelompok",
    },
    {
      id: "cara",
      accessorKey: "cara",
      header: "Cara",
      cell: ({ row }) => <Badge variant="muted">{row.original.cara === "daring" ? "Daring" : "Luring"}</Badge>,
    },
    {
      id: "peserta",
      accessorKey: "peserta",
      header: "Peserta",
      meta: { headerAlign: "right", cellAlign: "right" },
      cell: ({ row }) =>
        row.original.terjadwal ? <Badge variant="info">Terjadwal</Badge> : <span className="tabular-nums">{row.original.peserta} orang</span>,
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => {
        const sesi = row.original;
        if (!sesi.terjadwal) return null;
        const belumHari = sesi.tanggal > HARI_INI;
        return (
          <Button
            size="xs"
            variant="outline"
            aria-disabled={belumHari || undefined}
            onClick={() => {
              if (belumHari) {
                toast.info(`Kehadiran dicatat pada hari pelaksanaan, ${formatHariTanggal(sesi.tanggal)}.`);
                return;
              }
              onHadir(sesi);
            }}
          >
            Catat kehadiran
          </Button>
        );
      },
    },
  ];
}

const PERSONEL_COLUMNS: ColumnDef<BarisPersonel, unknown>[] = [
  {
    id: "nama",
    accessorFn: (row) => row.person.nama,
    header: "Nama",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.person.nama}</p>
        <p className="text-xs text-muted-foreground">{row.original.person.jabatan}</p>
      </div>
    ),
  },
  {
    id: "kategori",
    accessorFn: (row) => PERSONEL_KATEGORI_LABEL[row.person.kategori],
    header: "Kelompok Personel",
    meta: { hideOnMobile: true },
  },
  {
    id: "terakhir",
    accessorFn: (row) => row.terakhir ?? "",
    header: "Pelatihan Terakhir",
    cell: ({ row }) => (row.original.terakhir ? formatDateId(row.original.terakhir) : <span className="text-muted-foreground">Belum pernah</span>),
  },
  {
    id: "status",
    accessorFn: (row) => (row.terlatih ? 1 : 0),
    header: "Status",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1.5">
        {row.original.terlatih ? (
          <Badge variant="success">Terlatih</Badge>
        ) : row.original.terakhir ? (
          <Badge variant="warning">Lewat 12 bulan</Badge>
        ) : (
          <Badge variant="muted">Belum pernah</Badge>
        )}
        {row.original.person.nonaktif ? <Badge variant="muted">Nonaktif sementara</Badge> : null}
      </div>
    ),
  },
];

function PelatihanIsi() {
  const [sesi, setSesi] = useState<SesiRow[]>(sesiAwal);
  const [dialog, setDialog] = useState<DialogState>({ key: 0, open: false, kind: "jadwal" });
  const [saring, setSaring] = useState<FilterValue<SaringCakupan>>("belum");

  const rencana = useMemo(() => hitungRencana(sesi), [sesi]);
  const cakupan = useMemo(() => cakupanPelatihan(sesi), [sesi]);
  const barisPersonel = useMemo(
    () =>
      PERSONEL.map((person) => {
        const terakhir = pelatihanTerakhir(person, sesi);
        return { person, terakhir, terlatih: terlatih(terakhir) };
      }),
    [sesi]
  );
  const barisTersaring = barisPersonel.filter((baris) => saring === FILTER_ALL || (saring === "sudah" ? baris.terlatih : !baris.terlatih));

  const terlambat = rencana.filter((item) => item.status === "terlambat");
  const perlu = rencana.filter((item) => item.status === "perlu");
  const berikutnya = [...sesi].filter((item) => item.terjadwal && item.tanggal >= HARI_INI).sort((a, b) => a.tanggal.localeCompare(b.tanggal))[0];

  const penangan = SATGAS.anggota.filter((anggota) => anggota.aksesKasus);
  const penanganTerlatih = penangan.filter((anggota) => "pelatihanPPK" in anggota && anggota.pelatihanPPK);
  const penanganBelum = penangan.filter((anggota) => !("pelatihanPPK" in anggota && anggota.pelatihanPPK));
  const sesiSatgas = sesi.filter((item) => item.kelompok === "satgas" && !item.terjadwal).sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0];

  const buka = useCallback(
    (next: { kind: "jadwal"; kelompok?: KelompokPelatihanId } | { kind: "hadir"; sesiId: string }) =>
      setDialog((prev) => ({ ...next, key: prev.key + 1, open: true })),
    []
  );
  const tutup = (open: boolean) => {
    if (!open) setDialog((prev) => ({ ...prev, open: false }));
  };
  const sesiDialog = dialog.kind === "hadir" ? sesi.find((item) => item.id === dialog.sesiId) : undefined;

  const rencanaCols = useMemo(() => rencanaColumns((kelompok) => buka({ kind: "jadwal", kelompok })), [buka]);
  const sesiCols = useMemo(() => sesiColumns((item) => buka({ kind: "hadir", sesiId: item.id })), [buka]);

  return (
    <>
      <PageHeader
        title="Pelatihan Safeguarding"
        description="Rencana per kelompok sasaran menurut frekuensi minimal juknis, beserta sesi dan daftar hadirnya."
        titleBadge={<FeatureTag ids={["GD-8"]} />}
        actions={
          <Button onClick={() => buka({ kind: "jadwal" })}>
            <CalendarIcon size={16} />
            Jadwalkan sesi
          </Button>
        }
      />

      <StatGrid>
        <StatCard
          label="Personel Terlatih 12 Bulan"
          value={formatPercent(cakupan.percent)}
          icon={UserCheckIcon}
          tone={cakupan.trained === cakupan.total ? "success" : "warning"}
          helper={`${cakupan.trained} dari ${cakupan.total} personel`}
        />
        <StatCard
          label="Kelompok Terlambat"
          value={terlambat.length}
          icon={WarningIcon}
          tone={terlambat.length ? "danger" : "success"}
          helper={terlambat.length ? terlambat.map((item) => KELOMPOK_PENDEK[item.id]).join(", ") : "Semua kelompok tepat waktu"}
        />
        <StatCard
          label="Perlu Dijadwalkan"
          value={perlu.length}
          icon={FlagIcon}
          tone={perlu.length ? "warning" : "success"}
          helper={perlu.length ? perlu.map((item) => KELOMPOK_PENDEK[item.id]).join(", ") : "Tidak ada dalam 30 hari"}
        />
        <StatCard
          label="Sesi Berikutnya"
          value={berikutnya ? formatDateId(berikutnya.tanggal) : "Belum ada"}
          valueSize="sm"
          icon={CalendarIcon}
          helper={berikutnya ? berikutnya.judul : "Jadwalkan sesi berikutnya"}
        />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <Alert tone="info" icon={InfoIcon} title="Langkah awal Bab IX e">
          <p>
            Pelatihan adalah langkah awal kelima: diselenggarakan sesuai kemampuan anggaran pesantren, daring maupun luring. Orientasi untuk
            personel baru disampaikan pada hari pertama bertugas.
          </p>
        </Alert>
        <Alert tone={penanganBelum.length ? "warning" : "success"} icon={ShieldCheckIcon} title="Pelatihan Satgas dari mitra">
          <p>
            {penanganTerlatih.length} dari {penangan.length} anggota yang menangani kasus sudah mengikuti pelatihan dasar
            {sesiSatgas ? ` dari ${sesiSatgas.penyelenggara} pada ${formatDateId(sesiSatgas.tanggal)}` : ""}
            {penanganBelum.length ? `; ${penanganBelum.map((anggota) => anggota.nama).join(", ")} belum` : ""}. Perwakilan santri mengikuti materi
            pencegahan, bukan penanganan kasus (juknis Bab V D1g).
          </p>
        </Alert>
      </div>

      <section className="space-y-3" aria-label="Rencana per kelompok sasaran">
        <SectionHeader
          title="Rencana per Kelompok Sasaran"
          description={
            <>
              Frekuensi minimal dan jatuh tempo berikutnya · <JuknisRef>Tabel 4.4</JuknisRef>
            </>
          }
        />
        <DataTable label="Rencana pelatihan per kelompok sasaran" columns={rencanaCols} data={rencana} hideToolbar paginated={false} />
      </section>

      <section className="space-y-3" aria-label="Sesi pelatihan">
        <SectionHeader title="Sesi Pelatihan" description="Sesi yang sudah dan akan berlangsung. Kehadiran dicatat pada hari pelaksanaan." count={sesi.length} />
        <DataTable
          label="Sesi pelatihan"
          columns={sesiCols}
          data={sesi}
          searchPlaceholder="Cari judul sesi…"
          defaultSorting={[{ id: "tanggal", desc: true }]}
          paginated={false}
        />
      </section>

      <section className="space-y-3" aria-label="Cakupan personel">
        <SectionHeader
          title="Cakupan Personel"
          description={
            <>
              Personel yang mengikuti pelatihan dalam 12 bulan terakhir, termasuk tenaga pendukung dan pihak ketiga · <JuknisRef>Tabel 8.1</JuknisRef>
            </>
          }
        />
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-medium">
              {cakupan.trained} dari {cakupan.total} personel terlatih
            </span>
            <span className="tabular-nums text-muted-foreground">{formatPercent(cakupan.percent)}</span>
          </div>
          <Progress value={cakupan.percent} label="Personel terlatih dalam 12 bulan" tone={cakupan.percent >= 100 ? "success" : "warning"} />
        </div>
        <DataTable
          label="Cakupan pelatihan personel"
          columns={PERSONEL_COLUMNS}
          data={barisTersaring}
          searchPlaceholder="Cari nama personel…"
          defaultSorting={[{ id: "nama", desc: false }]}
          emptyText="Semua personel sudah terlatih dalam 12 bulan terakhir."
          onResetFilters={saring !== FILTER_ALL ? () => setSaring(FILTER_ALL) : undefined}
          filters={
            <FilterSelect<SaringCakupan>
              value={saring}
              onChange={setSaring}
              allLabel="Semua personel"
              label="Saring status pelatihan"
              options={[
                { value: "belum", label: "Belum terlatih" },
                { value: "sudah", label: "Terlatih" },
              ]}
            />
          }
        />
      </section>

      {dialog.kind === "jadwal" ? (
        <JadwalkanSesiDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          kelompokAwal={dialog.kelompok}
          nomor={dialog.key}
          onSave={(baru) => {
            setSesi((current) => [...current, baru]);
            setDialog((prev) => ({ ...prev, open: false }));
            toast.success(`Sesi dijadwalkan ${formatHariTanggal(baru.tanggal)} untuk ${KELOMPOK_PENDEK[baru.kelompok].toLowerCase()}.`);
          }}
        />
      ) : null}
      {sesiDialog ? (
        <CatatKehadiranDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          sesi={sesiDialog}
          onSave={(hasil) => {
            const nextSesi = sesi.map((item) => (item.id === sesiDialog.id ? { ...item, ...hasil, terjadwal: false } : item));
            const nextCakupan = cakupanPelatihan(nextSesi);
            setSesi(nextSesi);
            setDialog((prev) => ({ ...prev, open: false }));
            toast.success(`Kehadiran ${hasil.peserta} peserta dicatat.`, {
              description: hasil.hadir ? `Cakupan pelatihan sekarang ${nextCakupan.trained} dari ${nextCakupan.total} personel.` : undefined,
            });
          }}
        />
      ) : null}
    </>
  );
}

/** Halaman Pelatihan Safeguarding (GD-8): rencana Tabel 4.4, sesi, kehadiran, dan cakupan personel. */
export function PelatihanPage() {
  return (
    <RoleGate route="/safeguard/pelatihan">
      <PelatihanIsi />
    </RoleGate>
  );
}
