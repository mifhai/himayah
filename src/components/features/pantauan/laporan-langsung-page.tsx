"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ClockIcon, FemalePersonnelIcon, InboxIcon, PencilIcon, PersonnelIcon, UsersIcon, WarningIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { TextField } from "@/components/form";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { IconBox } from "@/components/ui/icon-box";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser } from "@/lib/auth/current-user";
import { CASE_STATUS_LABEL, CASE_STATUS_TONE, CHANNEL_LABEL, computeStages, currentStage, nextDeadline } from "@/lib/himayah/cases";
import { PETUGAS_LAPORAN_LANGSUNG, type PetugasLaporanLangsung } from "@/lib/himayah/demo/wilayah";
import { formatDateId } from "@/lib/formatters";
import { catatAkses, LaporanLangsungDrawer } from "@/components/features/pantauan/laporan-langsung-drawer";
import { petugasLengkap, useLaporanLangsung, type LaporanLangsung } from "@/components/features/pantauan/data-hooks";
import { updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";

type Saringan = "semua" | "aktif" | "tindakan" | "lewat";

interface BarisLaporan extends LaporanLangsung {
  langkah?: string;
  tenggat?: ReturnType<typeof nextDeadline>;
  perluTindakan: boolean;
  lewat: boolean;
}

/** Laporan langsung ke Kankemenag (LP-8, keputusan 2): register terpisah, ditangani petugas yang ditunjuk. */
export function LaporanLangsungPage() {
  return (
    <RoleGate route="/pantauan/laporan-langsung">
      <LaporanLangsungContent />
    </RoleGate>
  );
}

function LaporanLangsungContent() {
  const { name, role } = useCurrentUser();
  const items = useLaporanLangsung();
  const store = usePantauan();
  const [openId, setOpenId] = useState<string | null>(null);
  const [saringan, setSaringan] = useState<Saringan>("semua");
  const [petugasOpen, setPetugasOpen] = useState(false);

  const rows = useMemo<BarisLaporan[]>(
    () =>
      items.map((item) => {
        const stages = computeStages(item.record, item.kalender.calendar);
        const tenggat = nextDeadline(stages);
        const lewat = !!tenggat?.overdue;
        return {
          ...item,
          langkah: currentStage(stages)?.def.title,
          tenggat,
          lewat,
          perluTindakan: item.record.status === "baru" || lewat || !!tenggat?.dueSoon,
        };
      }),
    [items]
  );
  const aktif = rows.filter((row) => row.record.status !== "selesai");
  const tindakan = rows.filter((row) => row.perluTindakan);
  const lewat = rows.filter((row) => row.lewat);
  const tampil = saringan === "aktif" ? aktif : saringan === "tindakan" ? tindakan : saringan === "lewat" ? lewat : rows;
  const openItem = items.find((item) => item.record.id === openId) ?? null;
  const lengkap = petugasLengkap(store.petugas);

  const buka = (item: LaporanLangsung) => {
    if (!store.kasusDibuka.includes(item.record.id)) {
      catatAkses(item, { actorName: name, actorRole: role, action: "buka-kasus" });
      updatePantauan((current) => ({ ...current, kasusDibuka: [...current.kasusDibuka, item.record.id] }));
    }
    setOpenId(item.record.id);
  };
  const saring = (next: Saringan) => setSaringan((current) => (current === next ? "semua" : next));

  const columns = useMemo<ColumnDef<BarisLaporan, unknown>[]>(
    () => [
      {
        id: "nomor",
        header: "No. Register",
        accessorFn: (row) => `${row.nomor} ${row.nomorPesantren ?? ""} ${row.pesantren?.nama ?? ""}`,
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="font-medium tabular-nums">{row.original.nomor}</p>
            <p className="text-xs text-muted-foreground">{row.original.nomorPesantren ? `Register pesantren ${row.original.nomorPesantren}` : "Hanya di register Kankemenag"}</p>
            {row.original.record.petugasDiinginkan ? (
              <p className="text-xs text-muted-foreground">Ingin dihubungi petugas {row.original.record.petugasDiinginkan === "P" ? "perempuan" : "laki-laki"}</p>
            ) : null}
          </div>
        ),
      },
      {
        id: "pesantren",
        header: "Pesantren",
        accessorFn: (row) => row.pesantren?.nama ?? "",
        cell: ({ row }) => (
          <div className="min-w-0">
            <p>{row.original.pesantren?.nama ?? "—"}</p>
            <p className="text-xs text-muted-foreground">{row.original.pesantren ? `Kec. ${row.original.pesantren.kecamatan}` : ""}</p>
          </div>
        ),
      },
      {
        id: "diterima",
        header: "Diterima",
        accessorFn: (row) => Date.parse(row.record.receivedAt),
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="whitespace-nowrap">{formatDateId(row.original.record.receivedAt, true)}</p>
            <p className="text-xs text-muted-foreground">{CHANNEL_LABEL[row.original.record.channel]}</p>
          </div>
        ),
      },
      {
        id: "jalur",
        header: "Jalur",
        accessorFn: (row) => row.jalur,
        meta: { hideOnMobile: true },
        cell: ({ row }) => <span className="text-sm">{row.original.jalur}</span>,
      },
      {
        id: "langkah",
        header: "Langkah Berjalan",
        accessorFn: (row) => row.langkah ?? "",
        cell: ({ row }) => <span className="text-sm">{row.original.langkah ?? "Semua langkah selesai"}</span>,
      },
      {
        id: "tenggat",
        header: "Tenggat Berikutnya",
        accessorFn: (row) => (row.tenggat?.dueAt ? Date.parse(row.tenggat.dueAt) : Number.MAX_SAFE_INTEGER),
        cell: ({ row }) => (row.original.tenggat ? <DeadlineBadge stage={row.original.tenggat} /> : <span className="text-xs text-muted-foreground">—</span>),
      },
      {
        id: "status",
        header: "Status",
        accessorFn: (row) => row.record.status,
        cell: ({ row }) => <Badge variant={CASE_STATUS_TONE[row.original.record.status]}>{CASE_STATUS_LABEL[row.original.record.status]}</Badge>,
      },
    ],
    []
  );

  return (
    <>
      <PageHeader
        title="Laporan Langsung"
        description="Laporan yang dikirim langsung ke Kankemenag atau yang terlapornya pimpinan atau anggota Satgas. Petugas yang ditunjuk menanganinya seperti Satgas, dengan tenggat yang sama."
        titleBadge={<FeatureTag ids={["LP-8", "LP-10"]} />}
      />

      <PetugasCard petugas={store.petugas} lengkap={lengkap} onUbah={() => setPetugasOpen(true)} />

      <StatGrid>
        <StatCard label="Laporan Aktif" value={aktif.length} icon={InboxIcon} tone="info" onClick={aktif.length ? () => saring("aktif") : undefined} active={saringan === "aktif"} />
        <StatCard
          label="Perlu Tindakan"
          value={tindakan.length}
          icon={ClockIcon}
          tone={tindakan.length ? "warning" : "success"}
          helper="Baru, lewat tenggat, atau tenggat kurang dari 6 jam"
          onClick={tindakan.length ? () => saring("tindakan") : undefined}
          active={saringan === "tindakan"}
        />
        <StatCard
          label="Lewat Tenggat"
          value={lewat.length}
          icon={WarningIcon}
          tone={lewat.length ? "danger" : "success"}
          onClick={lewat.length ? () => saring("lewat") : undefined}
          active={saringan === "lewat"}
        />
        <StatCard label="Petugas Ditunjuk" value={store.petugas.length} icon={UsersIcon} tone={lengkap ? "success" : "danger"} helper={lengkap ? "Laki-laki dan perempuan" : "Belum lengkap"} />
      </StatGrid>

      <DataTable
        label="Register laporan langsung"
        columns={columns}
        data={tampil}
        searchPlaceholder="Cari nomor atau pesantren…"
        onRowClick={buka}
        defaultSorting={[{ id: "diterima", desc: true }]}
        onResetFilters={saringan !== "semua" ? () => setSaringan("semua") : undefined}
        emptyText={saringan !== "semua" ? undefined : "Belum ada laporan langsung."}
      />
      <p className="text-xs text-muted-foreground">
        Membuka laporan tercatat di jejak akses. Identitas hanya terbuka di kasus yang Anda tangani, dengan alasan · <JuknisRef>Bab VIII D</JuknisRef>
      </p>

      <LaporanLangsungDrawer item={openItem} onClose={() => setOpenId(null)} />
      <PetugasDialog open={petugasOpen} onOpenChange={setPetugasOpen} petugas={store.petugas} />
    </>
  );
}

function PetugasCard({ petugas, lengkap, onUbah }: { petugas: PetugasLaporanLangsung[]; lengkap: boolean; onUbah: () => void }) {
  return (
    <Card>
      <CardHeading
        icon={UsersIcon}
        title="Petugas yang Ditunjuk"
        description={`${PETUGAS_LAPORAN_LANGSUNG.sk}, ${formatDateId(PETUGAS_LAPORAN_LANGSUNG.skTanggal)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {lengkap ? <Badge variant="success">Lengkap: laki-laki dan perempuan</Badge> : <Badge variant="danger">Belum lengkap</Badge>}
            <Button type="button" variant="outline" size="sm" onClick={onUbah}>
              <PencilIcon size={16} />
              Ubah penunjukan
            </Button>
          </div>
        }
      />
      <CardContent className="space-y-3">
        <ul className="grid gap-3 sm:grid-cols-2">
          {petugas.map((item) => (
            <li key={item.id} className="flex items-start gap-3 rounded-xl border border-border/60 px-4 py-3">
              <IconBox icon={item.jenisKelamin === "P" ? FemalePersonnelIcon : PersonnelIcon} tone="primary" />
              <div className="min-w-0">
                <p className="text-sm font-medium">{item.nama}</p>
                <p className="text-xs text-muted-foreground">
                  {item.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"} · {item.jabatan}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.kontak}
                  {item.pelatihan ? ` · pelatihan ${formatDateId(item.pelatihan)}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {lengkap ? (
          <p className="text-xs text-muted-foreground">
            Selama petugas laki-laki dan perempuan belum ditunjuk, laporan langsung baru diteruskan ke {PETUGAS_LAPORAN_LANGSUNG.cadangan} (keputusan 2).
          </p>
        ) : (
          <Alert
            tone="danger"
            size="sm"
            title={`Laporan langsung baru diteruskan ke ${PETUGAS_LAPORAN_LANGSUNG.cadangan}`}
            description="Tunjuk minimal dua petugas, laki-laki dan perempuan, supaya pelapor bisa memilih petugas yang membuatnya nyaman (keputusan 2)."
          />
        )}
      </CardContent>
    </Card>
  );
}

function PetugasDialog({ open, onOpenChange, petugas }: { open: boolean; onOpenChange: (open: boolean) => void; petugas: PetugasLaporanLangsung[] }) {
  const awal = (jk: "L" | "P") => petugas.find((item) => item.jenisKelamin === jk);
  const [form, setForm] = useState({ pNama: "", pJabatan: "", pKontak: "", lNama: "", lJabatan: "", lKontak: "" });
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const p = awal("P");
      const l = awal("L");
      setForm({ pNama: p?.nama ?? "", pJabatan: p?.jabatan ?? "", pKontak: p?.kontak ?? "", lNama: l?.nama ?? "", lJabatan: l?.jabatan ?? "", lKontak: l?.kontak ?? "" });
    }
  }
  const set = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  const simpan = () => {
    const next: PetugasLaporanLangsung[] = [];
    if (form.pNama.trim()) next.push({ id: "kk-p", nama: form.pNama.trim(), jenisKelamin: "P", jabatan: form.pJabatan.trim() || "Petugas laporan langsung", kontak: form.pKontak.trim(), pelatihan: awal("P")?.pelatihan });
    if (form.lNama.trim()) next.push({ id: "kk-l", nama: form.lNama.trim(), jenisKelamin: "L", jabatan: form.lJabatan.trim() || "Petugas laporan langsung", kontak: form.lKontak.trim(), pelatihan: awal("L")?.pelatihan });
    updatePantauan((current) => ({ ...current, petugas: next }));
    onOpenChange(false);
    if (petugasLengkap(next)) toast.success("Penunjukan petugas laporan langsung disimpan.");
    else toast.warning(`Petugas belum lengkap. Laporan langsung baru diteruskan ke ${PETUGAS_LAPORAN_LANGSUNG.cadangan}.`);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Ubah penunjukan petugas"
      description="Minimal dua petugas, laki-laki dan perempuan, dengan register terpisah dan tenggat yang sama dengan Satgas (keputusan 2)."
      onSubmit={simpan}
    >
      <div className="space-y-5">
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Petugas perempuan</legend>
          <TextField id="petugas-p-nama" label="Nama" value={form.pNama} onChange={set("pNama")} maxLength={120} />
          <TextField id="petugas-p-jabatan" label="Jabatan" value={form.pJabatan} onChange={set("pJabatan")} maxLength={120} />
          <TextField id="petugas-p-kontak" label="Kontak dinas" value={form.pKontak} onChange={set("pKontak")} maxLength={120} hint="Email atau telepon kantor, bukan nomor pribadi." />
        </fieldset>
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Petugas laki-laki</legend>
          <TextField id="petugas-l-nama" label="Nama" value={form.lNama} onChange={set("lNama")} maxLength={120} />
          <TextField id="petugas-l-jabatan" label="Jabatan" value={form.lJabatan} onChange={set("lJabatan")} maxLength={120} />
          <TextField id="petugas-l-kontak" label="Kontak dinas" value={form.lKontak} onChange={set("lKontak")} maxLength={120} hint="Email atau telepon kantor, bukan nomor pribadi." />
        </fieldset>
        <Alert tone="info" size="sm" description="Mengosongkan salah satu nama membuat penunjukan belum lengkap: laporan langsung baru diteruskan ke Kanwil sampai petugasnya ditunjuk." />
      </div>
    </FormDialog>
  );
}
