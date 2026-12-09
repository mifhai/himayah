"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { CheckIcon, LinkIcon, MosqueIcon, PencilIcon, PlusIcon, ShieldCheckIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { RadioField, SelectField, TextField, YesNoField } from "@/components/form";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { FormDialog } from "@/components/ui/form-dialog";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser } from "@/lib/auth/current-user";
import { MS } from "@/lib/himayah/clock";
import { DIREKTORI_RUJUKAN_BOGOR, VERIFIKASI_RUJUKAN, type LayananWilayah } from "@/lib/himayah/demo/wilayah";
import { LAYANAN_RUJUKAN, type LayananRujukanId } from "@/lib/himayah/juknis";
import { formatDateId, formatNumber } from "@/lib/formatters";
import { LAYANAN_SINGKAT, NOW_MS, useWilayah } from "@/components/features/pantauan/model";
import { idBaru, updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";
import { CakupanNote } from "@/components/features/pantauan/shared";

const HARI_INI = "2026-12-09";

type Kesegaran = "terkini" | "perhatian" | "kedaluwarsa";

function kesegaran(tanggal: string): { status: Kesegaran; hari: number } {
  const hari = Math.floor((NOW_MS - Date.parse(`${tanggal}T00:00:00+07:00`)) / MS.DAY);
  if (hari > VERIFIKASI_RUJUKAN.kedaluwarsaHari) return { status: "kedaluwarsa", hari };
  if (hari > VERIFIKASI_RUJUKAN.perhatianHari) return { status: "perhatian", hari };
  return { status: "terkini", hari };
}

const KESEGARAN: Record<Kesegaran, { label: string; tone: "success" | "warning" | "danger" }> = {
  terkini: { label: "Terkini", tone: "success" },
  perhatian: { label: "Perlu diverifikasi ulang", tone: "warning" },
  kedaluwarsa: { label: "Lewat satu tahun", tone: "danger" },
};

interface FormLayanan {
  layanan: LayananRujukanId | "";
  nama: string;
  alamat: string;
  telepon: string;
  penghubung: string;
  jam: string;
  gernas: "ya" | "tidak" | "";
  cakupan: "kabupaten" | "nasional";
}

const FORM_KOSONG: FormLayanan = { layanan: "", nama: "", alamat: "", telepon: "", penghubung: "", jam: "", gernas: "", cakupan: "kabupaten" };

/** Direktori rujukan per kab/kota yang dikelola Kankemenag dan otomatis dipakai pesantren di wilayahnya (keputusan 4). */
export function RujukanWilayahPage() {
  return (
    <RoleGate route="/pantauan/rujukan">
      <RujukanContent />
    </RoleGate>
  );
}

function RujukanContent() {
  const { name } = useCurrentUser();
  const wilayah = useWilayah();
  const { rujukan, rujukanBaru } = usePantauan();
  const [jenis, setJenis] = useState<FilterValue<LayananRujukanId>>(FILTER_ALL);
  const [hanyaPerlu, setHanyaPerlu] = useState(false);
  const [edit, setEdit] = useState<string | null>(null);
  const [form, setForm] = useState<FormLayanan>(FORM_KOSONG);
  const [salah, setSalah] = useState(false);

  const daftar: LayananWilayah[] = [...DIREKTORI_RUJUKAN_BOGOR, ...rujukanBaru].map((item) => ({ ...item, ...rujukan[item.id] }));
  const perlu = daftar.filter((item) => kesegaran(item.diverifikasi).status !== "terkini");
  const tampil = daftar.filter((item) => (jenis === FILTER_ALL || item.layanan === jenis) && (!hanyaPerlu || kesegaran(item.diverifikasi).status !== "terkini"));

  const bukaForm = (item?: LayananWilayah) => {
    setForm(
      item
        ? {
            layanan: item.layanan,
            nama: item.nama,
            alamat: item.alamat,
            telepon: item.telepon,
            penghubung: item.penghubung ?? "",
            jam: item.jam,
            gernas: item.gernasRana ? "ya" : "tidak",
            cakupan: item.cakupan,
          }
        : FORM_KOSONG
    );
    setSalah(false);
    setEdit(item ? item.id : "baru");
  };
  const set = <K extends keyof FormLayanan>(key: K) => (value: FormLayanan[K]) => setForm((current) => ({ ...current, [key]: value }));

  const simpan = () => {
    if (!form.layanan || !form.nama.trim() || !form.telepon.trim() || !form.gernas) {
      setSalah(true);
      return;
    }
    const data = {
      layanan: form.layanan,
      nama: form.nama.trim(),
      alamat: form.alamat.trim() || "—",
      telepon: form.telepon.trim(),
      penghubung: form.penghubung.trim() || undefined,
      jam: form.jam.trim() || "—",
      gernasRana: form.gernas === "ya",
      cakupan: form.cakupan,
      diverifikasi: HARI_INI,
      diverifikasiOleh: name,
    };
    if (edit === "baru") {
      updatePantauan((current) => ({ ...current, rujukanBaru: [...current.rujukanBaru, { id: idBaru("rujukan"), ...data }] }));
      toast.success(`${data.nama} ditambahkan ke direktori.`, { description: `Langsung tampil di direktori rujukan ${formatNumber(wilayah.rows.length)} pesantren di ${wilayah.nama}.` });
    } else if (edit) {
      updatePantauan((current) => ({ ...current, rujukan: { ...current.rujukan, [edit]: { ...current.rujukan[edit], ...data } } }));
      toast.success(`${data.nama} diperbarui dan ditandai terverifikasi hari ini.`);
    }
    setEdit(null);
  };

  const verifikasi = (item: LayananWilayah) => {
    updatePantauan((current) => ({ ...current, rujukan: { ...current.rujukan, [item.id]: { ...current.rujukan[item.id], diverifikasi: HARI_INI, diverifikasiOleh: name } } }));
    toast.success(`Kontak ${item.nama} ditandai terverifikasi hari ini.`);
  };

  const columns: ColumnDef<LayananWilayah, unknown>[] = [
    {
      id: "nama",
      header: "Layanan",
      accessorFn: (row) => `${row.nama} ${LAYANAN_SINGKAT[row.layanan]}`,
      cell: ({ row }) => (
        <div className="min-w-0 xl:min-w-56">
          <p className="font-medium">{row.original.nama}</p>
          <p className="text-xs text-muted-foreground">
            {LAYANAN_SINGKAT[row.original.layanan]} · {row.original.alamat}
          </p>
        </div>
      ),
    },
    {
      id: "kontak",
      header: "Kontak",
      accessorFn: (row) => row.telepon,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="whitespace-nowrap tabular-nums">{row.original.telepon}</p>
          {row.original.penghubung ? <p className="text-xs text-muted-foreground">{row.original.penghubung}</p> : null}
        </div>
      ),
    },
    { id: "jam", header: "Jam Layanan", accessorFn: (row) => row.jam, meta: { hideOnMobile: true }, cell: ({ row }) => <span className="text-xs">{row.original.jam}</span> },
    {
      id: "jaringan",
      header: "Jaringan",
      accessorFn: (row) => (row.gernasRana ? 1 : 0),
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.gernasRana ? <Badge variant="info">Gernas RANA</Badge> : null}
          {row.original.cakupan === "nasional" ? <Badge variant="muted">Nasional</Badge> : null}
          {!row.original.gernasRana && row.original.cakupan !== "nasional" ? <span className="text-xs text-muted-foreground">—</span> : null}
        </div>
      ),
    },
    {
      id: "verifikasi",
      header: "Terakhir Diverifikasi",
      accessorFn: (row) => row.diverifikasi,
      cell: ({ row }) => {
        const segar = kesegaran(row.original.diverifikasi);
        return (
          <div className="space-y-1">
            <p className="whitespace-nowrap text-sm">{formatDateId(row.original.diverifikasi)}</p>
            <Badge variant={KESEGARAN[segar.status].tone}>{KESEGARAN[segar.status].label}</Badge>
            {row.original.diverifikasiOleh ? <p className="text-xs text-muted-foreground">{row.original.diverifikasiOleh}</p> : null}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex flex-wrap justify-end gap-1">
          {row.original.diverifikasi !== HARI_INI ? (
            <Button type="button" size="xs" variant="outline" onClick={() => verifikasi(row.original)}>
              <CheckIcon size={14} />
              Terverifikasi
            </Button>
          ) : null}
          <Button type="button" size="xs" variant="ghost" onClick={() => bukaForm(row.original)}>
            <PencilIcon size={14} />
            Ubah
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Direktori Rujukan Wilayah"
        description={`Layanan rujukan SAFEMITRA di ${wilayah.nama}, termasuk Jaringan Gernas RANA. Dikelola Kankemenag dan otomatis dipakai pesantren pilot di wilayah ini.`}
        titleBadge={<FeatureTag ids={["LP-16"]} />}
        actions={
          <Button type="button" onClick={() => bukaForm()}>
            <PlusIcon size={16} />
            Tambah layanan
          </Button>
        }
      />
      <CakupanNote wilayah={wilayah} />
      <Alert
        tone="info"
        icon={LinkIcon}
        size="sm"
        description={
          <>
            Keputusan 4: Jaringan Gernas RANA diperlakukan sebagai jaringan layanan rujukan SAFEMITRA. Mitra belum diberi akun sampai Rilis 3; rujukan dikirim lewat kanal resmi dan
            dicatat Satgas. Daftar ini harus diperbarui sekurang-kurangnya sekali setahun (pernyataan III.4) · <JuknisRef>Tabel 6.2</JuknisRef>
          </>
        }
      />

      <StatGrid>
        <StatCard label="Layanan" value={daftar.length} icon={LinkIcon} tone="info" />
        <StatCard label="Jaringan Gernas RANA" value={daftar.filter((item) => item.gernasRana).length} icon={ShieldCheckIcon} tone="success" />
        <StatCard
          label="Perlu Diverifikasi Ulang"
          value={perlu.length}
          icon={WarningIcon}
          tone={perlu.length ? "warning" : "success"}
          helper={`Lebih dari ${VERIFIKASI_RUJUKAN.perhatianHari} hari sejak diverifikasi`}
          onClick={perlu.length ? () => setHanyaPerlu((value) => !value) : undefined}
          active={hanyaPerlu}
        />
        <StatCard label="Dipakai Pesantren" value={wilayah.rows.length} icon={MosqueIcon} tone="muted" helper="Otomatis tampil di Layanan Rujukan pesantren" />
      </StatGrid>

      <DataTable
        label="Direktori rujukan wilayah"
        columns={columns}
        data={tampil}
        searchPlaceholder="Cari layanan atau kontak…"
        onResetFilters={
          jenis !== FILTER_ALL || hanyaPerlu
            ? () => {
                setJenis(FILTER_ALL);
                setHanyaPerlu(false);
              }
            : undefined
        }
        emptyText="Belum ada layanan di direktori."
        filters={
          <FilterSelect
            value={jenis}
            onChange={setJenis}
            options={LAYANAN_RUJUKAN.map((item) => ({ value: item.id, label: LAYANAN_SINGKAT[item.id] }))}
            allLabel="Semua layanan"
            label="Jenis layanan"
          />
        }
        exportCsv={{
          fileName: `direktori-rujukan-${wilayah.nama}`,
          columns: [
            { header: "Layanan", value: (row) => LAYANAN_SINGKAT[row.layanan] },
            { header: "Nama", value: (row) => row.nama },
            { header: "Alamat", value: (row) => row.alamat },
            { header: "Telepon", value: (row) => row.telepon },
            { header: "Penghubung", value: (row) => row.penghubung },
            { header: "Jam Layanan", value: (row) => row.jam },
            { header: "Jaringan Gernas RANA", value: (row) => row.gernasRana },
            { header: "Terakhir Diverifikasi", value: (row) => row.diverifikasi },
          ],
        }}
      />

      <FormDialog
        open={!!edit}
        onOpenChange={(next) => (next ? undefined : setEdit(null))}
        title={edit === "baru" ? "Tambah layanan" : "Ubah layanan"}
        description="Perubahan langsung terbaca di direktori rujukan pesantren di wilayah ini dan ditandai terverifikasi hari ini."
        onSubmit={simpan}
      >
        <div className="space-y-4">
          <SelectField
            id="rujukan-jenis"
            label="Jenis layanan"
            value={form.layanan}
            onChange={set("layanan")}
            options={LAYANAN_RUJUKAN.map((item) => ({ value: item.id, label: item.title }))}
            required
            error={salah && !form.layanan ? "Pilih jenis layanan." : undefined}
          />
          <TextField id="rujukan-nama" label="Nama layanan" value={form.nama} onChange={set("nama")} required maxLength={160} error={salah && !form.nama.trim() ? "Isi nama layanan." : undefined} />
          <TextField id="rujukan-alamat" label="Alamat atau kecamatan" value={form.alamat} onChange={set("alamat")} maxLength={200} />
          <TextField
            id="rujukan-telepon"
            label="Telepon"
            value={form.telepon}
            onChange={set("telepon")}
            inputMode="tel"
            required
            maxLength={40}
            hint="Nomor resmi layanan, bukan nomor pribadi petugas."
            error={salah && !form.telepon.trim() ? "Isi nomor telepon layanan." : undefined}
          />
          <TextField id="rujukan-penghubung" label="Petugas penghubung" value={form.penghubung} onChange={set("penghubung")} maxLength={120} hint="Juknis Tabel 6.2: catat nama petugas penghubung." />
          <TextField id="rujukan-jam" label="Jam layanan" value={form.jam} onChange={set("jam")} maxLength={120} />
          <YesNoField id="rujukan-gernas" label="Bagian dari Jaringan Gernas RANA" value={form.gernas} onChange={set("gernas")} required error={salah && !form.gernas ? "Pilih Ya atau Tidak." : undefined} />
          <RadioField
            id="rujukan-cakupan"
            label="Cakupan"
            value={form.cakupan}
            onChange={set("cakupan")}
            options={[
              { value: "kabupaten", label: `Layanan di ${wilayah.nama}` },
              { value: "nasional", label: "Layanan nasional" },
            ]}
          />
        </div>
      </FormDialog>
    </>
  );
}
