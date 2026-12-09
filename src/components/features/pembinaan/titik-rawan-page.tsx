"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import {
  DateField,
  Field,
  FormErrorText,
  PhotoGrid,
  PhotoUpload,
  RadioField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/form";
import {
  CameraIcon,
  ChartPieIcon,
  CheckCircleIcon,
  InfoIcon,
  MapPinIcon,
  PlusIcon,
  PrinterIcon,
  ShieldCheckIcon,
  UsersIcon,
  WarningIcon,
} from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { BATAS_ISIAN, formatHariTanggal, HARI_INI, hariIniLokal, selisihHari, sisaHariTeks } from "@/components/features/pembinaan/tanggal";
import { cetakSekarang, PrintSheet } from "@/components/features/pustaka/print-sheet";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import {
  SESI_PEMETAAN,
  SUMBER_TEMUAN_LABEL,
  TEMUAN_TITIK_RAWAN,
  type StatusTemuan,
  type SumberTemuan,
  type TemuanTitikRawan,
} from "@/lib/himayah/demo/pembinaan";
import { personelById, PERSONEL, satgasMemberById } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { SURVEI_SEMESTER } from "@/lib/himayah/demo/safeindeks";
import { KONTAK_NASIONAL, TITIK_RAWAN } from "@/lib/himayah/juknis";
import { canOpen } from "@/lib/himayah/roles";
import { formatDateId } from "@/lib/formatters";
import type { UploadedPhoto } from "@/lib/uploads";

const STATUS_TEMUAN: Record<StatusTemuan, { label: string; tone: "warning" | "info" | "success"; aksi: string }> = {
  ditemukan: { label: "Belum ditugaskan", tone: "warning", aksi: "Tetapkan penanggung jawab" },
  ditugaskan: { label: "Sedang diperbaiki", tone: "info", aksi: "Unggah foto sesudah" },
  difoto: { label: "Menunggu pemeriksaan", tone: "info", aksi: "Periksa" },
  selesai: { label: "Selesai diperbaiki", tone: "success", aksi: "Lihat" },
};

/** Alur pelacakan: temuan, penanggung jawab dan tenggat, foto tempat sesudah diperbaiki, selesai. */
const ALUR: StepperStep<StatusTemuan>[] = [
  { id: "ditemukan", label: "Temuan dicatat", shortLabel: "Dicatat" },
  { id: "ditugaskan", label: "Penanggung jawab dan tenggat", shortLabel: "Ditugaskan" },
  { id: "difoto", label: "Foto sesudah perbaikan", shortLabel: "Foto" },
  { id: "selesai", label: "Selesai", shortLabel: "Selesai" },
];

const LANGKAH_BERIKUTNYA: Record<StatusTemuan, StatusTemuan> = {
  ditemukan: "ditugaskan",
  ditugaskan: "difoto",
  difoto: "selesai",
  selesai: "selesai",
};

function lokasiLabel(lokasiId: string): string {
  return TITIK_RAWAN.find((item) => item.id === lokasiId)?.lokasi ?? "Lokasi lain";
}

/** Penanggung jawab perbaikan: personel yang tidak sedang dinonaktifkan dari tugas di area santri. */
const PJ_OPTIONS = PERSONEL.filter((person) => !person.nonaktif).map((person) => ({ value: person.id, label: `${person.nama} · ${person.jabatan}` }));

function tenggatTone(tenggat: string): "danger" | "warning" | "muted" {
  const sisa = selisihHari(HARI_INI, tenggat);
  if (sisa < 0) return "danger";
  if (sisa <= 3) return "warning";
  return "muted";
}

// ---------------------------------------------------------------------------------------------

function TambahTemuanDialog({
  open,
  onOpenChange,
  onSave,
  lokasiAwal,
  nomor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (temuan: TemuanTitikRawan) => void;
  lokasiAwal?: string;
  nomor: number;
}) {
  const [lokasi, setLokasi] = useState(lokasiAwal ?? "");
  const [tempat, setTempat] = useState("");
  const [uraian, setUraian] = useState("");
  const [sumber, setSumber] = useState<SumberTemuan | "">("");
  const [pj, setPj] = useState("");
  const [tenggat, setTenggat] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const submit = () => {
    const next = {
      lokasi: lokasi ? undefined : "Pilih lokasi",
      tempat: tempat.trim() ? undefined : "Tulis tempat persisnya",
      uraian: uraian.trim() ? undefined : "Tulis temuannya",
      sumber: sumber ? undefined : "Pilih sumber temuan",
      tenggat: pj && !tenggat ? "Isi tenggat perbaikan" : undefined,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean) || !sumber) return;
    onSave({
      id: `tr-baru-${nomor}`,
      lokasiId: lokasi,
      tempat: tempat.trim(),
      uraian: uraian.trim(),
      sumber,
      dicatat: HARI_INI,
      status: pj ? "ditugaskan" : "ditemukan",
      penanggungJawabId: pj || undefined,
      tenggat: pj ? tenggat : undefined,
    });
  };

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Tambah temuan" description="Tempat atau waktu rawan yang perlu ditata." submitLabel="Simpan temuan" onSubmit={submit}>
      <Alert
        tone="warning"
        size="sm"
        icon={WarningIcon}
        description="Temuan titik rawan bukan laporan kasus. Jangan menulis nama santri atau cerita kejadian. Bila ada santri yang bercerita, teruskan kepada Satgas dalam 1 × 24 jam."
      />
      <SelectField
        id="temuan-lokasi"
        label="Lokasi"
        required
        value={lokasi}
        onChange={setLokasi}
        error={errors.lokasi}
        options={[...TITIK_RAWAN.map((item) => ({ value: item.id, label: item.lokasi })), { value: "lainnya", label: "Lokasi lain" }]}
        hint={TITIK_RAWAN.find((item) => item.id === lokasi)?.risiko ? `Risiko: ${TITIK_RAWAN.find((item) => item.id === lokasi)?.risiko}.` : undefined}
      />
      <TextField
        id="temuan-tempat"
        label="Tempat persisnya"
        required
        value={tempat}
        onChange={setTempat}
        placeholder="Mis. gudang belakang dapur"
        maxLength={BATAS_ISIAN.tempat}
        error={errors.tempat}
      />
      <TextAreaField id="temuan-uraian" label="Temuan" required rows={3} value={uraian} onChange={setUraian} maxLength={BATAS_ISIAN.catatan} error={errors.uraian} />
      <RadioField
        id="temuan-sumber"
        label="Sumber temuan"
        required
        layout="stack"
        value={sumber}
        onChange={setSumber}
        error={errors.sumber}
        options={(Object.keys(SUMBER_TEMUAN_LABEL) as SumberTemuan[]).map((value) => ({ value, label: SUMBER_TEMUAN_LABEL[value] }))}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField id="temuan-pj" label="Penanggung jawab" value={pj} onChange={setPj} options={PJ_OPTIONS} hint="Boleh diisi nanti." />
        <DateField id="temuan-tenggat" label="Tenggat" required={!!pj} value={tenggat} onChange={setTenggat} minDate={hariIniLokal()} error={errors.tenggat} />
      </div>
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

function TetapkanPj({ temuan, onSave }: { temuan: TemuanTitikRawan; onSave: (patch: Partial<TemuanTitikRawan>) => void }) {
  const [pj, setPj] = useState("");
  const [tenggat, setTenggat] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  return (
    <div className="space-y-3 rounded-xl border border-border/60 p-4">
      <p className="text-sm font-semibold">Tetapkan penanggung jawab dan tenggat</p>
      <SelectField id={`pj-${temuan.id}`} label="Penanggung jawab" required value={pj} onChange={setPj} options={PJ_OPTIONS} error={errors.pj} />
      <DateField id={`tenggat-${temuan.id}`} label="Tenggat perbaikan" required value={tenggat} onChange={setTenggat} minDate={hariIniLokal()} error={errors.tenggat} />
      <Button
        size="sm"
        onClick={() => {
          const next = { pj: pj ? undefined : "Pilih penanggung jawab", tenggat: tenggat ? undefined : "Isi tenggat perbaikan" };
          setErrors(next);
          if (next.pj || next.tenggat) return;
          onSave({ penanggungJawabId: pj, tenggat, status: "ditugaskan" });
        }}
      >
        Simpan penanggung jawab
      </Button>
    </div>
  );
}

function UnggahFoto({ temuan, onSave }: { temuan: TemuanTitikRawan; onSave: (patch: Partial<TemuanTitikRawan>) => void }) {
  const [foto, setFoto] = useState<UploadedPhoto[]>([]);
  const [error, setError] = useState<string>();

  return (
    <div className="space-y-3 rounded-xl border border-border/60 p-4">
      <Field id={`foto-${temuan.id}`} label="Foto tempat sesudah diperbaiki" required>
        <PhotoUpload id={`foto-${temuan.id}`} value={foto} onChange={setFoto} max={4} />
      </Field>
      {error ? <FormErrorText>{error}</FormErrorText> : null}
      <Alert
        tone="info"
        size="sm"
        icon={CameraIcon}
        description="Foto tempatnya saja, bukan orang. Pastikan tidak ada santri atau personel yang terlihat, dan jangan memotret bagian dalam kamar mandi yang sedang dipakai."
      />
      <Button
        size="sm"
        onClick={() => {
          if (foto.length === 0) {
            setError("Unggah paling sedikit satu foto tempat sesudah diperbaiki");
            return;
          }
          onSave({ foto, status: "difoto" });
        }}
      >
        Simpan foto
      </Button>
    </div>
  );
}

function TemuanDetail({
  temuan,
  onUpdate,
  onSelesai,
}: {
  temuan: TemuanTitikRawan;
  onUpdate: (patch: Partial<TemuanTitikRawan>, pesan: string) => void;
  onSelesai: () => void;
}) {
  const acuan = TITIK_RAWAN.find((item) => item.id === temuan.lokasiId);
  const pj = temuan.penanggungJawabId ? personelById(temuan.penanggungJawabId) : undefined;
  const lewat = !!temuan.tenggat && temuan.status !== "selesai" && temuan.tenggat < HARI_INI;
  const aktif = LANGKAH_BERIKUTNYA[temuan.status];
  const steps = ALUR.map((step) => ({
    ...step,
    state: temuan.status === "selesai" ? ("completed" as const) : step.id === aktif && lewat ? ("attention" as const) : undefined,
  }));

  return (
    <div className="space-y-5">
      <Stepper steps={steps} active={aktif} label="Alur perbaikan titik rawan" />
      <div className="grid gap-3 sm:grid-cols-2">
        <InfoRow label="Tempat" value={temuan.tempat} />
        <InfoRow
          label="Sumber"
          value={`${SUMBER_TEMUAN_LABEL[temuan.sumber]}${temuan.rujukanPenilaian ? ` ${temuan.rujukanPenilaian}` : ""}`}
          helper={`Dicatat ${formatDateId(temuan.dicatat)}`}
        />
        <InfoRow label="Temuan" value={temuan.uraian} className="sm:col-span-2" />
        {pj ? <InfoRow label="Penanggung jawab" value={pj.nama} helper={pj.jabatan} /> : null}
        {temuan.tenggat ? <InfoRow label="Tenggat" value={formatDateId(temuan.tenggat)} helper={temuan.status === "selesai" ? undefined : sisaHariTeks(temuan.tenggat)} /> : null}
      </div>
      {acuan ? (
        <div className="space-y-1 rounded-xl border border-border/60 bg-muted/30 px-4 py-3 text-sm">
          <p className="font-medium">Langkah penataan (juknis Tabel 4.2)</p>
          <p className="text-muted-foreground">{acuan.langkah}</p>
        </div>
      ) : null}
      {pj && pj.kategori === "pihak_ketiga" && pj.kodeEtik.status === "belum" && temuan.status !== "selesai" ? (
        <Alert
          tone="warning"
          size="sm"
          icon={WarningIcon}
          title="Penanggung jawab pihak ketiga yang belum menandatangani kode etik"
          description="Kerjakan saat area santri kosong, atau dampingi dengan personel. Minta tanda tangan kode etiknya sebelum pekerjaan berikutnya."
        />
      ) : null}
      {lewat ? <Alert tone="danger" size="sm" icon={WarningIcon} description={`Tenggat ${sisaHariTeks(temuan.tenggat!)}. Tanyakan kendalanya kepada penanggung jawab.`} /> : null}

      {temuan.status === "ditemukan" ? (
        <TetapkanPj
          temuan={temuan}
          onSave={(patch) => onUpdate(patch, `Penanggung jawab ditetapkan dengan tenggat ${formatDateId(patch.tenggat)}.`)}
        />
      ) : null}
      {temuan.status === "ditugaskan" ? <UnggahFoto temuan={temuan} onSave={(patch) => onUpdate(patch, "Foto sesudah perbaikan tersimpan.")} /> : null}
      {temuan.foto?.length ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Foto sesudah perbaikan</p>
          <PhotoGrid photos={temuan.foto} />
        </div>
      ) : null}
      {temuan.status === "difoto" ? (
        <div className="space-y-2 rounded-xl border border-border/60 p-4">
          <p className="text-sm text-muted-foreground">
            Periksa tempatnya langsung, sebaiknya bersama perwakilan santri, lalu tandai selesai.
          </p>
          <Button size="sm" onClick={onSelesai}>
            <CheckCircleIcon size={16} />
            Tandai selesai
          </Button>
        </div>
      ) : null}
      {temuan.status === "selesai" ? (
        <Alert tone="success" size="sm" icon={CheckCircleIcon} description={`Selesai diperbaiki ${formatDateId(temuan.selesai)}.`} />
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------

function LembarPemetaan() {
  return (
    <PrintSheet
      title="Lembar Pemetaan Titik Rawan"
      subtitle={`Sesi bersama santri · ${formatHariTanggal(SESI_PEMETAAN.tanggal)}`}
      footer={`Ada yang ingin diceritakan? Satgas PPK ${DEMO_PESANTREN.nomorPengaduan} · ${KONTAK_NASIONAL.sapa.title} · ${KONTAK_NASIONAL.telepontren.title} ${KONTAK_NASIONAL.telepontren.kontak}`}
    >
      <p>
        Tandai tempat dan waktu yang membuatmu merasa tidak aman atau tidak nyaman. Kamu tidak perlu menulis nama atau menceritakan
        pengalamanmu. Bila ada yang ingin kamu ceritakan, sampaikan kepada pendamping sesudah sesi.
      </p>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            {["Tempat atau waktu", "Di pesantren kita, di mana?", "Mengapa terasa tidak aman? (boleh dikosongkan)", "Usul perbaikan"].map((judul) => (
              <th key={judul} scope="col" className="border border-border px-2 py-1.5 text-left font-semibold">
                {judul}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...TITIK_RAWAN.map((item) => item.lokasi), "Tempat lain", "Tempat lain"].map((lokasi, index) => (
            <tr key={`${lokasi}-${index}`}>
              <td className="w-1/4 border border-border px-2 py-3 align-top">{lokasi}</td>
              <td className="border border-border px-2 py-3" />
              <td className="border border-border px-2 py-3" />
              <td className="border border-border px-2 py-3" />
            </tr>
          ))}
        </tbody>
      </table>
    </PrintSheet>
  );
}

function templatColumns(temuan: TemuanTitikRawan[], onTambah: (lokasiId: string) => void): ColumnDef<(typeof TITIK_RAWAN)[number], unknown>[] {
  return [
    {
      id: "lokasi",
      accessorKey: "lokasi",
      header: "Lokasi atau Waktu",
      cell: ({ row }) => <span className="font-medium">{row.original.lokasi}</span>,
    },
    { id: "risiko", accessorKey: "risiko", header: "Risiko" },
    {
      id: "langkah",
      accessorKey: "langkah",
      header: "Langkah Penataan",
      enableSorting: false,
      cell: ({ row }) => <span className="block min-w-0 text-xs text-muted-foreground xl:min-w-72">{row.original.langkah}</span>,
      meta: { hideOnMobile: true },
    },
    {
      id: "status",
      accessorFn: (row) => temuan.filter((item) => item.lokasiId === row.id).length,
      header: "Pemetaan",
      cell: ({ row }) => {
        const milik = temuan.filter((item) => item.lokasiId === row.original.id);
        const dariSantri = milik.some((item) => item.sumber === "pemetaan-santri");
        const terbuka = milik.filter((item) => item.status !== "selesai").length;
        return (
          <div className="space-y-1">
            <Badge variant={dariSantri ? "success" : "muted"}>{dariSantri ? "Dipetakan bersama santri" : "Belum dipetakan"}</Badge>
            {milik.length ? (
              <p className="text-xs text-muted-foreground">
                {milik.length} temuan{terbuka ? `, ${terbuka} belum selesai` : ", semua selesai"}
              </p>
            ) : null}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => (
        <Button size="xs" variant="outline" onClick={() => onTambah(row.original.id)}>
          <PlusIcon size={14} />
          Temuan
        </Button>
      ),
    },
  ];
}

function TitikRawanIsi() {
  const { role } = useCurrentUser();
  const [temuan, setTemuan] = useState<TemuanTitikRawan[]>(TEMUAN_TITIK_RAWAN);
  const [dialog, setDialog] = useState<{ key: number; open: boolean; lokasi?: string }>({ key: 0, open: false });
  // Id tetap disimpan sesudah laci ditutup, supaya isinya tidak hilang selama animasi tutup.
  const [laci, setLaci] = useState<{ id: string; open: boolean } | null>(null);
  const [tanyaSelesai, setTanyaSelesai] = useState(false);
  const [cetak, setCetak] = useState(false);

  const detail = temuan.find((item) => item.id === laci?.id);
  const setDetailId = (id: string) => setLaci({ id, open: true });
  const selesai = temuan.filter((item) => item.status === "selesai").length;
  const dipetakanSantri = new Set(temuan.filter((item) => item.sumber === "pemetaan-santri").map((item) => item.lokasiId));
  const belumDipetakan = TITIK_RAWAN.filter((item) => !dipetakanSantri.has(item.id)).length;
  const sumberAwal = [...new Set(temuan.map((item) => SUMBER_TEMUAN_LABEL[item.sumber].toLowerCase()))].join(", ");
  const pendamping = SESI_PEMETAAN.pendamping
    .map((item) => {
      const person = personelById(item.personelId);
      return person ? `${person.nama} (${item.kelompok})` : null;
    })
    .filter(Boolean)
    .join(" dan ");
  const fasilitator = SESI_PEMETAAN.fasilitator
    .map((id) => satgasMemberById(id))
    .map((member) => (member ? `${member.nama}${member.unsur === "santri" ? " (perwakilan santri di Satgas)" : member.jabatan === "ketua" ? " (Ketua Satgas)" : ""}` : null))
    .filter(Boolean)
    .join(" dan ");

  const ubah = (id: string, patch: Partial<TemuanTitikRawan>, pesan: string) => {
    setTemuan((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    toast.success(pesan);
  };
  const bukaTambah = (lokasi?: string) => setDialog((prev) => ({ key: prev.key + 1, open: true, lokasi }));
  const cetakLembar = () => cetakSekarang(() => setCetak(true));

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="Pemetaan Titik Rawan"
          description="Tempat dan waktu rawan dipetakan bersama santri, lalu perbaikannya dilacak sampai selesai."
          titleBadge={<FeatureTag ids={["GD-10"]} />}
          actions={
            <>
              <Button variant="outline" onClick={cetakLembar}>
                <PrinterIcon size={16} />
                Cetak lembar pemetaan
              </Button>
              <Button onClick={() => bukaTambah()}>
                <PlusIcon size={16} />
                Tambah temuan
              </Button>
            </>
          }
        />

        {dipetakanSantri.size === 0 ? (
          <Alert
            tone="warning"
            icon={WarningIcon}
            title="Pemetaan bersama santri belum dilakukan"
            action={canOpen(role, "/safeindeks") ? <TextLink href="/safeindeks">Lihat penilaian mandiri</TextLink> : undefined}
          >
            <p>
              Pernyataan IV.3 penilaian mandiri masih Belum. Sesi pertama {formatHariTanggal(SESI_PEMETAAN.tanggal)}. Temuan di bawah berasal dari{" "}
              {sumberAwal || "penilaian mandiri"}, belum dari santri.
            </p>
          </Alert>
        ) : null}

        <StatGrid>
          <StatCard label="Titik Rawan Teridentifikasi" value={temuan.length} icon={MapPinIcon} helper={`${temuan.length - selesai} belum selesai`} />
          <StatCard
            label="Sudah Ditangani"
            value={selesai}
            icon={ShieldCheckIcon}
            tone={selesai === temuan.length && temuan.length > 0 ? "success" : "warning"}
            helper="Indikator lingkungan fisik, Tabel 8.1"
          />
          <StatCard label="Lokasi Belum Dipetakan" value={`${belumDipetakan} dari ${TITIK_RAWAN.length}`} icon={UsersIcon} helper="Bersama santri, templat Tabel 4.2" />
          <StatCard
            label="Merasa Aman di Kamar Mandi"
            value={`${SURVEI_SEMESTER.hasil.amanKamarMandi}%`}
            icon={ChartPieIcon}
            tone="info"
            helper={`Malam hari ${SURVEI_SEMESTER.hasil.amanMalam}% · survei semester ini, ${SURVEI_SEMESTER.jawaban} jawaban`}
          />
        </StatGrid>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
          <Card>
            <CardHeading
              icon={MapPinIcon}
              title="Temuan dan Perbaikan"
              description="Temuan, penanggung jawab dan tenggat, foto tempat sesudah diperbaiki, lalu selesai."
            />
            <CardContent>
              {temuan.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada temuan.</p>
              ) : (
                <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
                  {temuan.map((item) => {
                    const status = STATUS_TEMUAN[item.status];
                    const pj = item.penanggungJawabId ? personelById(item.penanggungJawabId) : undefined;
                    return (
                      <li key={item.id} className="flex flex-wrap items-start gap-3 px-4 py-3">
                        <div className="min-w-0 flex-1 basis-64 space-y-1">
                          <p className="text-sm font-medium">{lokasiLabel(item.lokasiId)}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.tempat} · {item.uraian}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <Badge variant="muted">
                              {SUMBER_TEMUAN_LABEL[item.sumber]}
                              {item.rujukanPenilaian ? ` ${item.rujukanPenilaian}` : ""}
                            </Badge>
                            {pj ? <span className="text-xs text-muted-foreground">Penanggung jawab: {pj.nama}</span> : null}
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                          <Badge variant={status.tone}>{status.label}</Badge>
                          {item.tenggat && item.status !== "selesai" ? (
                            <Badge variant={tenggatTone(item.tenggat)}>Tenggat {formatDateId(item.tenggat)}, {sisaHariTeks(item.tenggat)}</Badge>
                          ) : null}
                          <Button size="xs" variant="outline" onClick={() => setDetailId(item.id)}>
                            {status.aksi}
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeading
              icon={UsersIcon}
              title="Sesi Pemetaan Bersama Santri"
              description={
                <>
                  Santri paling tahu titik rawan · <JuknisRef>Bab IV D, Bab IV G5</JuknisRef>
                </>
              }
              actions={<Badge variant="info">Terjadwal</Badge>}
            />
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <InfoRow label="Waktu" value={`${formatHariTanggal(SESI_PEMETAAN.tanggal)} · ${SESI_PEMETAAN.jam}`} helper={sisaHariTeks(SESI_PEMETAAN.tanggal)} />
                <InfoRow label="Tempat" value={SESI_PEMETAAN.tempat} />
                <InfoRow
                  label="Perwakilan santri"
                  value={`${SESI_PEMETAAN.santri.putra} putra dan ${SESI_PEMETAAN.santri.putri} putri`}
                  helper={`${SESI_PEMETAAN.santri.keterangan}. Nama santri tidak dicatat di HIMAYAH.`}
                />
                <InfoRow label="Pendamping sejenis kelamin" value={pendamping} />
                <InfoRow label="Fasilitator" value={fasilitator} />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold">Cara Aman Melibatkan Santri</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>Kelompok putra dan putri terpisah, masing-masing didampingi pengasuh yang sejenis kelamin.</li>
                  <li>Santri menandai tempat dan waktu yang terasa tidak aman tanpa harus menulis nama atau menceritakan pengalaman.</li>
                  <li>
                    Bila ada santri yang bercerita tentang kejadian, pendamping memakai lima langkah aman dan meneruskannya kepada Satgas; ceritanya
                    tidak ditulis di lembar pemetaan.
                  </li>
                  <li>Temuan, penanggung jawab, dan tenggat perbaikan disampaikan kembali di forum santri.</li>
                </ul>
              </div>
              <Button variant="outline" size="sm" onClick={cetakLembar}>
                <PrinterIcon size={16} />
                Cetak lembar pemetaan
              </Button>
            </CardContent>
          </Card>
        </div>

        <section className="space-y-3" aria-label="Templat pemetaan per lokasi">
          <SectionHeader
            title="Templat Pemetaan per Lokasi"
            description={
              <>
                Sembilan lokasi dan waktu rawan beserta langkah penataannya · <JuknisRef>Tabel 4.2</JuknisRef>
              </>
            }
          />
          <DataTable
            label="Templat pemetaan titik rawan"
            columns={templatColumns(temuan, (lokasi) => bukaTambah(lokasi))}
            data={TITIK_RAWAN}
            hideToolbar
            paginated={false}
          />
        </section>

        <Alert tone="info" icon={InfoIcon} title="Foto tempat, bukan foto orang">
          <p>
            Bukti perbaikan berupa foto tempat sesudah ditata. Foto santri tidak diunggah, dan foto korban tidak pernah diambil kecuali untuk
            proses hukum atas permintaan pihak berwenang (juknis Bab VIII D5).
          </p>
        </Alert>
      </div>

      <TambahTemuanDialog
        key={dialog.key}
        open={dialog.open}
        onOpenChange={(open) => {
          if (!open) setDialog((prev) => ({ ...prev, open: false }));
        }}
        lokasiAwal={dialog.lokasi}
        nomor={dialog.key}
        onSave={(baru) => {
          setTemuan((current) => [...current, baru]);
          setDialog((prev) => ({ ...prev, open: false }));
          toast.success(baru.penanggungJawabId ? "Temuan tersimpan dan penanggung jawab ditetapkan." : "Temuan tersimpan. Tetapkan penanggung jawabnya.");
        }}
      />
      <DetailDrawer
        open={!!laci?.open && !!detail}
        onOpenChange={(open) => {
          if (!open) setLaci((prev) => (prev ? { ...prev, open: false } : prev));
        }}
        title={detail ? lokasiLabel(detail.lokasiId) : "Temuan"}
      >
        {detail ? (
          <>
            <TemuanDetail
              key={`${detail.id}-${detail.status}`}
              temuan={detail}
              onUpdate={(patch, pesan) => ubah(detail.id, patch, pesan)}
              onSelesai={() => setTanyaSelesai(true)}
            />
            {/* Di dalam laci, supaya klik di dialog ini tidak terbaca sebagai klik di luar yang menutup laci. */}
            <ConfirmDialog
              open={tanyaSelesai}
              onOpenChange={setTanyaSelesai}
              title="Tandai perbaikan selesai?"
              description={`${lokasiLabel(detail.lokasiId)}, ${detail.tempat}. Temuan dihitung sudah ditangani pada indikator lingkungan fisik.`}
              confirmLabel="Tandai selesai"
              onConfirm={() => {
                ubah(detail.id, { status: "selesai", selesai: HARI_INI }, "Perbaikan ditandai selesai.");
                setTanyaSelesai(false);
              }}
            />
          </>
        ) : null}
      </DetailDrawer>
      {cetak ? <LembarPemetaan /> : null}
    </>
  );
}

/** Halaman Pemetaan Titik Rawan (GD-10): sesi bersama santri, templat Tabel 4.2, dan pelacakan perbaikan. */
export function TitikRawanPage() {
  return (
    <RoleGate route="/safeguard/titik-rawan">
      <TitikRawanIsi />
    </RoleGate>
  );
}
