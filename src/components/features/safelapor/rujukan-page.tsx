"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DateField, SelectField, TextAreaField, TextField } from "@/components/form";
import { BookOpenIcon, CheckCircleIcon, InfoIcon, LandmarkIcon, LinkIcon, PlusIcon, ShieldCheckIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { FormDialog } from "@/components/ui/form-dialog";
import { ReminderList, type Reminder } from "@/components/ui/reminder-list";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import { demoNow } from "@/lib/himayah/clock";
import type { CaseRecord } from "@/lib/himayah/cases";
import { useVisibleCases } from "@/lib/himayah/demo-store";
import {
  JENIS_RUJUKAN,
  SUMBER_DIREKTORI_LABEL,
  jenisRujukan,
  type DirektoriRujukan,
  type JenisRujukanId,
  type SumberDirektori,
} from "@/lib/himayah/demo/rujukan";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { LAYANAN_RUJUKAN, type LayananRujukanId } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { LIMITS, daysBetween, rememberCaseTab, useHydrated, wibDate } from "./case-logic";
import { CaseSkeleton } from "./case-shared";
import { updateSafelaporDemo, useSafelaporDemo } from "./safelapor-store";

const SUMBER_TONE: Record<SumberDirektori, "info" | "muted" | "success"> = {
  kankemenag: "info",
  pesantren: "muted",
  nasional: "success",
};

const STATUS_LABEL: Record<CaseRecord["rujukan"][number]["status"], string> = {
  dikirim: "Dikirim",
  diterima: "Diterima layanan",
  selesai: "Selesai",
};

const LAYANAN_OPTIONS = LAYANAN_RUJUKAN.map((item) => ({ value: item.id, label: item.title }));
const SUMBER_OPTIONS = (Object.keys(SUMBER_DIREKTORI_LABEL) as SumberDirektori[]).map((value) => ({ value, label: SUMBER_DIREKTORI_LABEL[value] }));
const JENIS_OPTIONS = JENIS_RUJUKAN.filter((item) => item.id !== "sapa" && item.id !== "darurat" && item.id !== "telepontren").map((item) => ({ value: item.id, label: item.title }));

interface HistoryRow {
  caseId: string;
  layanan: LayananRujukanId;
  nama: string;
  at: string;
  status: CaseRecord["rujukan"][number]["status"];
}

export function RujukanPage() {
  return (
    <RoleGate route="/safelapor/rujukan">
      <RujukanContent />
    </RoleGate>
  );
}

/**
 * Direktori layanan rujukan dan riwayat rujukan (LP-16; Lampiran 6; Tabel 6.2). Entri dari direktori wilayah
 * Kankemenag dipakai otomatis (keputusan 4 PRD) dan perbaikannya diusulkan ke Kankemenag; pesantren boleh
 * menambah kontaknya sendiri. Daftar wajib diverifikasi paling sedikit setahun sekali.
 */
function RujukanContent() {
  const hydrated = useHydrated();
  const router = useRouter();
  const user = useCurrentUser();
  const cases = useVisibleCases();
  const { direktori, usulanDirektori } = useSafelaporDemo();
  const satgas = user.role === "ketua_satgas" || user.role === "anggota_satgas";
  const today = wibDate();

  const [layanan, setLayanan] = useState<FilterValue<LayananRujukanId>>(FILTER_ALL);
  const [sumber, setSumber] = useState<FilterValue<SumberDirektori>>(FILTER_ALL);
  const [editing, setEditing] = useState<DirektoriRujukan | "baru" | null>(null);
  const [form, setForm] = useState({ jenis: "" as JenisRujukanId | "", nama: "", alamat: "", kontak: "", penghubung: "", diverifikasi: today });
  const [errors, setErrors] = useState<Partial<Record<"jenis" | "nama" | "kontak" | "diverifikasi", string>>>({});
  const [proposing, setProposing] = useState<DirektoriRujukan | null>(null);
  const [usulan, setUsulan] = useState("");
  const [usulanError, setUsulanError] = useState<string>();

  const stale = (entry: DirektoriRujukan) => daysBetween(entry.diverifikasi, today) > 365;
  const history = useMemo<HistoryRow[]>(
    () => cases.flatMap((record) => record.rujukan.map((item) => ({ caseId: record.id, ...item }))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)),
    [cases]
  );
  const filtered = direktori.filter(
    (entry) => (layanan === FILTER_ALL || jenisRujukan(entry.jenis).layanan === layanan) && (sumber === FILTER_ALL || entry.sumber === sumber)
  );

  const verify = (entry: DirektoriRujukan) => {
    updateSafelaporDemo((current) => ({
      ...current,
      direktori: current.direktori.map((item) => (item.id === entry.id ? { ...item, diverifikasi: today } : item)),
    }));
    toast.success(`${entry.nama} ditandai sudah diverifikasi.`, { description: "Verifikasi berikutnya paling lambat setahun lagi (Lampiran 6)." });
  };

  const openEdit = (entry: DirektoriRujukan | "baru") => {
    setForm(
      entry === "baru"
        ? { jenis: "", nama: "", alamat: "", kontak: "", penghubung: "", diverifikasi: today }
        : { jenis: entry.jenis, nama: entry.nama, alamat: entry.alamat, kontak: entry.kontak, penghubung: entry.penghubung ?? "", diverifikasi: entry.diverifikasi }
    );
    setErrors({});
    setEditing(entry);
  };

  const save = () => {
    const next: typeof errors = {};
    if (!form.jenis) next.jenis = "Pilih jenis layanan.";
    if (!form.nama.trim()) next.nama = "Tulis nama lembaga.";
    if (!form.kontak.trim()) next.kontak = "Tulis nomor kontak.";
    if (!form.diverifikasi) next.diverifikasi = "Isi tanggal verifikasi.";
    setErrors(next);
    if (Object.keys(next).length || !form.jenis || !editing) return;
    const value = {
      jenis: form.jenis,
      nama: form.nama.trim(),
      alamat: form.alamat.trim(),
      kontak: form.kontak.trim(),
      penghubung: form.penghubung.trim() || undefined,
      diverifikasi: form.diverifikasi,
    };
    if (editing === "baru") {
      updateSafelaporDemo((current) => ({
        ...current,
        direktori: [...current.direktori, { ...value, id: `dr-${Date.now()}`, sumber: "pesantren" }],
      }));
      toast.success(`${value.nama} ditambahkan ke direktori.`, { description: "Langsung bisa dipilih saat mencatat rujukan kasus." });
    } else {
      updateSafelaporDemo((current) => ({
        ...current,
        direktori: current.direktori.map((item) => (item.id === editing.id ? { ...item, ...value } : item)),
      }));
      toast.success(`${value.nama} diperbarui.`);
    }
    setEditing(null);
  };

  const openUsulan = (entry: DirektoriRujukan) => {
    setUsulan(usulanDirektori[entry.id] ?? "");
    setUsulanError(undefined);
    setProposing(entry);
  };

  const sendUsulan = () => {
    if (!proposing) return;
    if (!usulan.trim()) {
      setUsulanError("Tulis perbaikan yang diusulkan, mis. nomor kontak yang baru.");
      return;
    }
    updateSafelaporDemo((current) => ({ ...current, usulanDirektori: { ...current.usulanDirektori, [proposing.id]: usulan.trim() } }));
    toast.success(`Usulan perbaikan dikirim ke ${DEMO_WILAYAH.kankemenag}.`, { description: "Kankemenag memperbarui direktori wilayah untuk semua pesantren." });
    setProposing(null);
  };

  const reminders: Reminder[] = direktori.filter(stale).map((entry) => ({
    id: `verif-${entry.id}`,
    icon: WarningIcon,
    title: `${entry.nama} belum diverifikasi lebih dari setahun`,
    detail: `Terakhir ${formatDateId(entry.diverifikasi)}`,
    action: satgas ? (
      <Button type="button" size="xs" onClick={() => verify(entry)}>
        Tandai sudah diverifikasi
      </Button>
    ) : undefined,
  }));

  // Tanpa useMemo: kolom aksi memakai pengubah dan tanggal hari ini yang dibaca tiap gambar.
  const columns: ColumnDef<DirektoriRujukan, unknown>[] = [
    {
      id: "nama",
      accessorFn: (row) => row.nama,
      header: "Lembaga",
      cell: ({ row }) => (
        <div className="xl:min-w-36">
          <p className="font-medium">{row.original.nama}</p>
          <p className="text-xs text-muted-foreground">{jenisRujukan(row.original.jenis).title}</p>
        </div>
      ),
    },
    { id: "alamat", accessorFn: (row) => row.alamat, header: "Alamat", enableSorting: false, meta: { hideOnMobile: true }, cell: ({ row }) => <p className="text-sm xl:min-w-32">{row.original.alamat || "—"}</p> },
    {
      id: "kontak",
      accessorFn: (row) => row.kontak,
      header: "Kontak",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="space-y-0.5 xl:min-w-32">
          <p className="flex flex-wrap items-center gap-1.5 tabular-nums">
            {row.original.kontak}
            {row.original.sumber !== "nasional" ? <Badge variant="muted" size="sm">Data contoh</Badge> : null}
          </p>
          {row.original.penghubung ? <p className="text-xs text-muted-foreground">Penghubung: {row.original.penghubung}</p> : null}
        </div>
      ),
    },
    {
      id: "diverifikasi",
      accessorFn: (row) => row.diverifikasi,
      header: "Diverifikasi",
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="whitespace-nowrap tabular-nums">{formatDateId(row.original.diverifikasi)}</p>
          {stale(row.original) ? <Badge variant="warning">Lebih dari setahun</Badge> : null}
          {satgas && row.original.diverifikasi !== today ? (
            <TextLink className="block text-xs" onClick={() => verify(row.original)}>
              Tandai sudah diverifikasi
            </TextLink>
          ) : null}
        </div>
      ),
    },
    {
      id: "sumber",
      accessorFn: (row) => SUMBER_DIREKTORI_LABEL[row.sumber],
      header: "Sumber",
      cell: ({ row }) => (
        <div className="space-y-1">
          <Badge variant={SUMBER_TONE[row.original.sumber]} className="whitespace-normal">
            {SUMBER_DIREKTORI_LABEL[row.original.sumber]}
          </Badge>
          {usulanDirektori[row.original.id] ? <p className="text-xs text-muted-foreground">Usulan perbaikan terkirim</p> : null}
        </div>
      ),
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => {
        if (!satgas) return null;
        const entry = row.original;
        if (entry.sumber === "pesantren") {
          return (
            <Button type="button" size="xs" variant="outline" onClick={() => openEdit(entry)}>
              Ubah
            </Button>
          );
        }
        if (entry.sumber === "kankemenag") {
          return (
            <Button type="button" size="xs" variant="outline" onClick={() => openUsulan(entry)}>
              Usulkan perbaikan
            </Button>
          );
        }
        return null;
      },
    },
  ];

  const historyColumns = useMemo<ColumnDef<HistoryRow, unknown>[]>(
    () => [
      { id: "caseId", accessorFn: (row) => row.caseId, header: "Nomor Kasus", cell: ({ row }) => <span className="font-medium tabular-nums">{row.original.caseId}</span> },
      { id: "layanan", accessorFn: (row) => LAYANAN_RUJUKAN.find((item) => item.id === row.layanan)?.title ?? row.layanan, header: "Layanan" },
      { id: "nama", accessorFn: (row) => row.nama, header: "Lembaga" },
      { id: "at", accessorFn: (row) => row.at, header: "Tanggal", cell: ({ row }) => <span className="tabular-nums">{formatDateId(row.original.at, true)}</span> },
      { id: "status", accessorFn: (row) => STATUS_LABEL[row.status], header: "Status", cell: ({ row }) => <Badge variant={row.original.status === "dikirim" ? "info" : row.original.status === "diterima" ? "success" : "done"}>{STATUS_LABEL[row.original.status]}</Badge> },
    ],
    []
  );

  if (!hydrated) return <CaseSkeleton />;

  const fromKankemenag = direktori.filter((entry) => entry.sumber === "kankemenag").length;
  const staleCount = direktori.filter(stale).length;
  const filtersActive = layanan !== FILTER_ALL || sumber !== FILTER_ALL;

  return (
    <>
      <PageHeader
        title="Layanan Rujukan"
        description="Direktori layanan rujukan Kabupaten Bogor dan riwayat rujukan per nomor kasus."
        titleBadge={<FeatureTag ids={["LP-16"]} />}
        actions={
          satgas ? (
            <Button type="button" onClick={() => openEdit("baru")}>
              <PlusIcon size={16} />
              Tambah lembaga
            </Button>
          ) : null
        }
      />
      <Alert tone="warning" icon={InfoIcon} title="Data contoh">
        <p className="opacity-90">
          Alamat, nomor telepon, dan nama petugas penghubung di direktori ini rekaan untuk prototipe. Nomor nasional (SAPA 129, 110,
          Telepontren 0822-2666-1854) diambil dari juknis.
        </p>
      </Alert>
      <ReminderList reminders={reminders} noun="lembaga" storageKey="himayah/safelapor/rujukan-pengingat" />

      <StatGrid>
        <StatCard label="Lembaga di Direktori" value={direktori.length} icon={LinkIcon} tone="info" helper={`${JENIS_RUJUKAN.filter((item) => item.lampiran6).length} jenis layanan Lampiran 6`} />
        <StatCard label="Dari Direktori Kankemenag" value={fromKankemenag} icon={LandmarkIcon} tone="info" helper="Dipakai otomatis (keputusan 4 PRD)" />
        <StatCard label="Perlu Diverifikasi" value={staleCount} icon={WarningIcon} tone={staleCount ? "warning" : "success"} helper="Lebih dari setahun sejak diverifikasi" />
        <StatCard label="Rujukan Tercatat" value={history.length} icon={CheckCircleIcon} tone="success" helper={user.role === "anggota_satgas" ? "Dari kasus yang ditugaskan kepada Anda" : "Dari seluruh register"} />
      </StatGrid>

      <SectionHeader
        title="Direktori Layanan"
        description="Diisi dan diperbarui Satgas sekurang-kurangnya sekali setahun, lalu dipasang di ruang Satgas (Lampiran 6). Entri Kankemenag diperbaiki lewat usulan."
      />
      <DataTable
        label="Direktori layanan rujukan"
        columns={columns}
        data={filtered}
        stateKey="safelapor/rujukan/direktori"
        searchPlaceholder="Cari lembaga atau penghubung…"
        emptyText="Belum ada lembaga di direktori."
        onResetFilters={
          filtersActive
            ? () => {
                setLayanan(FILTER_ALL);
                setSumber(FILTER_ALL);
              }
            : undefined
        }
        filters={
          <>
            <FilterSelect value={layanan} onChange={setLayanan} options={LAYANAN_OPTIONS} allLabel="Semua layanan" label="Saring jenis layanan" className="lg:w-[240px]" />
            <FilterSelect value={sumber} onChange={setSumber} options={SUMBER_OPTIONS} allLabel="Semua sumber" label="Saring sumber" />
          </>
        }
      />
      {!satgas ? <p className="text-xs text-muted-foreground">Direktori diperbarui Satgas; pimpinan melihat dan memakainya untuk rujukan.</p> : null}

      <SectionHeader title="Riwayat Rujukan" description="Rujukan lintas kasus, hanya dengan nomor kasus. Identitas korban tidak tampil di sini." count={history.length} />
      <DataTable
        label="Riwayat rujukan"
        columns={historyColumns}
        data={history}
        stateKey="safelapor/rujukan/riwayat"
        searchPlaceholder="Cari nomor kasus atau lembaga…"
        emptyText="Belum ada rujukan yang tercatat."
        onRowClick={(row) => {
          rememberCaseTab(row.caseId, "rujukan");
          router.push(`/safelapor/kasus/${row.caseId}`);
        }}
      />

      <Card>
        <CardHeading icon={BookOpenIcon} title="Fungsi Layanan Rujukan" description="Pesantren bukan lembaga layanan korban: tugasnya memastikan korban sampai ke layanan yang berkompeten (Tabel 6.2)." />
        <CardContent>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {LAYANAN_RUJUKAN.map((item) => (
              <li key={item.id} className="space-y-1 rounded-xl border border-border p-3">
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.fungsi}</p>
                <p className="text-xs">
                  <ShieldCheckIcon size={12} className="mr-1 inline-block align-[-1px] text-primary-600" />
                  {item.catatan}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Lampiran 6 memuat dinas sosial atau dinas PPPA yang tidak ada di Tabel 6.2, sedangkan Tabel 6.2 memuat LPSK dan KPAI yang
            tidak ada di Lampiran 6; direktori ini memuat keduanya. <JuknisRef>Lampiran 6; Tabel 6.2</JuknisRef>
          </p>
        </CardContent>
      </Card>

      <FormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing === "baru" ? "Tambah lembaga" : "Ubah lembaga"}
        description="Kontak tambahan pesantren. Entri dari direktori Kankemenag diperbaiki lewat usulan."
        onSubmit={save}
      >
        <SelectField
          id="direktori-jenis"
          label="Jenis layanan"
          value={form.jenis}
          onChange={(value) => {
            setForm((current) => ({ ...current, jenis: value }));
            setErrors((current) => ({ ...current, jenis: undefined }));
          }}
          options={JENIS_OPTIONS}
          required
          error={errors.jenis}
        />
        <TextField id="direktori-nama" label="Nama lembaga" value={form.nama} onChange={(value) => setForm((current) => ({ ...current, nama: value }))} required error={errors.nama} maxLength={LIMITS.singkat} />
        <TextField id="direktori-alamat" label="Alamat" value={form.alamat} onChange={(value) => setForm((current) => ({ ...current, alamat: value }))} maxLength={LIMITS.singkat} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="direktori-kontak" label="Nomor kontak" value={form.kontak} onChange={(value) => setForm((current) => ({ ...current, kontak: value }))} required error={errors.kontak} inputMode="tel" maxLength={40} />
          <TextField id="direktori-penghubung" label="Petugas penghubung" value={form.penghubung} onChange={(value) => setForm((current) => ({ ...current, penghubung: value }))} maxLength={LIMITS.singkat} />
        </div>
        <DateField
          id="direktori-diverifikasi"
          label="Terakhir diverifikasi"
          value={form.diverifikasi}
          onChange={(value) => setForm((current) => ({ ...current, diverifikasi: value }))}
          required
          error={errors.diverifikasi}
          maxDate={demoNow()}
          hint="Tanggal kontak terakhir dihubungi dan dipastikan masih berlaku."
        />
      </FormDialog>

      <FormDialog
        open={proposing !== null}
        onOpenChange={(open) => !open && setProposing(null)}
        title="Usulkan perbaikan"
        description={`${proposing?.nama ?? ""} berasal dari direktori ${DEMO_WILAYAH.kankemenag}, yang dipakai semua pesantren di wilayahnya.`}
        submitLabel="Kirim usulan"
        onSubmit={sendUsulan}
      >
        <TextAreaField
          id="direktori-usulan"
          label="Perbaikan yang diusulkan"
          value={usulan}
          onChange={(value) => {
            setUsulan(value);
            setUsulanError(undefined);
          }}
          required
          error={usulanError}
          hint="Mis. nomor kontak berganti atau petugas penghubung pindah tugas."
          maxLength={LIMITS.catatan}
        />
      </FormDialog>
    </>
  );
}
