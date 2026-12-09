"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { ReminderDialog, ThirdPartyDialog, lateStarters } from "@/components/features/safeguard/kode-etik-admin";
import {
  addPersonel,
  nextPersonelId,
  updatePersonel,
  useSafeguardR1,
  type PersonelRecord,
} from "@/components/features/safeguard/safeguard-r1-store";
import { DEMO_TODAY, addMonthsIso, daysBetween } from "@/components/features/safeguard/safeguard-r1-ui";
import {
  CheckboxGroupField,
  DateField,
  Field,
  FileUpload,
  PhoneField,
  RadioField,
  SelectField,
  TextField,
  type UploadedFileMeta,
} from "@/components/form";
import {
  BriefcaseIcon,
  DownloadIcon,
  FileCheckIcon,
  IdCardIcon,
  PersonnelIcon,
  PlusIcon,
  SendIcon,
  TeacherIcon,
  UserCheckIcon,
  UsersIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { Progress } from "@/components/ui/progress";
import { ReminderList, type Reminder } from "@/components/ui/reminder-list";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { TextLink } from "@/components/ui/text-link";
import { useFilters } from "@/hooks/use-filters";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId, formatTimeId } from "@/lib/formatters";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { PERSONEL_KATEGORI_LABEL, SATGAS_UNSUR_LABEL, type PersonelKategori } from "@/lib/himayah/demo/people";
import { EMIS_PRATINJAU, SAFEGUARD_TEXT_LIMITS } from "@/lib/himayah/demo/safeguard-extra";
import { LANGKAH_REKRUTMEN, RENCANA_PELATIHAN } from "@/lib/himayah/juknis";
import { canOpen } from "@/lib/himayah/roles";
import { toOptions } from "@/lib/utils";

type Tone = "success" | "warning" | "danger" | "info" | "muted";
type StatusTtd = "sudah" | "belum";

const KODE_ETIK_OPTIONS = [
  { value: "sudah" as const, label: "Sudah menandatangani" },
  { value: "belum" as const, label: "Belum menandatangani" },
];
const SKCK_ACCEPT = ["application/pdf", "image/jpeg", "image/png"];
/** SKCK yang habis dalam jangka ini diberi peringatan. */
const SKCK_PERINGATAN_HARI = 30;

function pelatihanInfo(person: PersonelRecord): { label: string; note?: string; tone: Tone; stale: boolean } {
  if (!person.pelatihanTerakhir) return { label: "Belum pernah", tone: "warning", stale: true };
  const stale = addMonthsIso(person.pelatihanTerakhir, 12) < DEMO_TODAY;
  return stale
    ? { label: formatDateId(person.pelatihanTerakhir), note: "Lebih dari 12 bulan", tone: "warning", stale }
    : { label: formatDateId(person.pelatihanTerakhir), tone: "success", stale };
}

function skckInfo(person: PersonelRecord): { label: string; note?: string; tone: Tone; soon: boolean } {
  if (!person.skckBerlakuSampai) return { label: "Belum ada", tone: "muted", soon: false };
  const sisa = daysBetween(DEMO_TODAY, person.skckBerlakuSampai);
  if (sisa < 0) return { label: formatDateId(person.skckBerlakuSampai), note: "Sudah habis", tone: "danger", soon: true };
  if (sisa <= SKCK_PERINGATAN_HARI)
    return { label: formatDateId(person.skckBerlakuSampai), note: `Habis dalam ${sisa} hari`, tone: "warning", soon: true };
  return { label: formatDateId(person.skckBerlakuSampai), tone: "success", soon: false };
}

function rekrutmenInfo(person: PersonelRecord): { label: string; tone: Tone } {
  if (person.kategori === "pihak_ketiga") return { label: "Perjanjian kerja sama", tone: "muted" };
  if (person.rekrutmen.status === "lengkap") return { label: "Lengkap", tone: "success" };
  if (person.rekrutmen.status === "berjalan")
    return { label: `Berjalan ${person.rekrutmen.langkahSelesai} dari ${LANGKAH_REKRUTMEN.length}`, tone: "info" };
  return { label: "Personel lama", tone: "muted" };
}

export function PersonelPage() {
  return (
    <RoleGate route="/safeguard/personel">
      <PersonelContent />
    </RoleGate>
  );
}

function PersonelContent() {
  const user = useCurrentUser();
  const { personel, satgas } = useSafeguardR1();
  const { filters, setField, reset } = useFilters(
    { kategori: FILTER_ALL as FilterValue<PersonelKategori>, kodeEtik: FILTER_ALL as FilterValue<StatusTtd> },
    undefined,
    "safeguard/personel/saringan"
  );
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailId, setDetailId] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [emisOpen, setEmisOpen] = useState(false);
  const [skckOpen, setSkckOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);

  const detail = personel.find((person) => person.id === detailId);
  const rows = personel.filter(
    (person) =>
      (filters.kategori === FILTER_ALL || person.kategori === filters.kategori) &&
      (filters.kodeEtik === FILTER_ALL || (filters.kodeEtik === "sudah") === (person.kodeEtik.status === "ditandatangani"))
  );
  const filtered = filters.kategori !== FILTER_ALL || filters.kodeEtik !== FILTER_ALL;

  const count = (kategori: PersonelKategori[]) => personel.filter((person) => kategori.includes(person.kategori)).length;
  const skckSoon = personel.filter((person) => skckInfo(person).soon);
  const late = lateStarters(personel);
  const stale = personel.filter((person) => pelatihanInfo(person).stale);

  const openDetail = (id: string) => {
    setDetailId(id);
    setDetailOpen(true);
  };
  const openSkck = (id: string) => {
    setDetailId(id);
    setDetailOpen(true);
    setSkckOpen(true);
  };

  const reminders: Reminder[] = [
    ...skckSoon.map((person) => {
      const info = skckInfo(person);
      return {
        id: `skck-${person.id}`,
        icon: IdCardIcon,
        title: `SKCK ${person.nama} ${info.tone === "danger" ? "sudah habis" : "segera habis"}`,
        detail: `Berlaku sampai ${info.label}${info.note ? ` · ${info.note.toLowerCase()}` : ""}`,
        action: (
          <Button size="xs" variant="outline" onClick={() => openSkck(person.id)}>
            Perbarui
          </Button>
        ),
      } satisfies Reminder;
    }),
    ...late.map(
      (person) =>
        ({
          id: `pakta-${person.id}`,
          icon: FileCheckIcon,
          title: `${person.nama} bertugas sejak ${formatDateId(person.mulaiBertugas)} tanpa pakta`,
          detail: "Rekrutmen aman langkah 6: pakta sebelum bertugas",
          action: (
            <Button size="xs" variant="outline" onClick={() => openDetail(person.id)}>
              Lihat
            </Button>
          ),
        }) satisfies Reminder
    ),
    ...(stale.length
      ? [
          {
            id: "pelatihan",
            icon: TeacherIcon,
            title: `${stale.length} personel belum dilatih dalam 12 bulan terakhir`,
            detail: "Penyegaran seluruh personel sekali setahun (Tabel 4.4)",
            action: canOpen(user.role, "/safeguard/pelatihan") ? (
              <Button size="xs" variant="outline" asChild>
                <Link href="/safeguard/pelatihan">Buka Pelatihan</Link>
              </Button>
            ) : undefined,
          } satisfies Reminder,
        ]
      : []),
  ];

  const columns: ColumnDef<PersonelRecord, unknown>[] = [
    {
      id: "nama",
      header: "Nama dan Jabatan",
      accessorFn: (row) => row.nama,
      cell: ({ row }) => (
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium">{row.original.nama}</span>
            {row.original.nonaktif ? <Badge variant="muted">Nonaktif sementara</Badge> : null}
            {row.original.sumber === "baru" ? <Badge variant="info">Baru</Badge> : null}
            {row.original.sumber === "emis" ? <Badge variant="info">Dari EMIS</Badge> : null}
          </div>
          <p className="text-xs text-muted-foreground">
            {row.original.jabatan}
            {row.original.unit ? ` · ${row.original.unit}` : ""}
          </p>
        </div>
      ),
    },
    { id: "kategori", header: "Kategori", accessorFn: (row) => PERSONEL_KATEGORI_LABEL[row.kategori] },
    {
      id: "mulai",
      header: "Mulai Bertugas",
      accessorFn: (row) => row.mulaiBertugas,
      cell: ({ row }) => formatDateId(row.original.mulaiBertugas),
    },
    {
      id: "kodeEtik",
      header: "Kode Etik",
      accessorFn: (row) => row.kodeEtik.status,
      cell: ({ row }) =>
        row.original.kodeEtik.status === "ditandatangani" ? <Badge variant="success">Sudah</Badge> : <Badge variant="warning">Belum</Badge>,
    },
    {
      id: "pelatihan",
      header: "Pelatihan Terakhir",
      accessorFn: (row) => row.pelatihanTerakhir ?? "",
      cell: ({ row }) => {
        const info = pelatihanInfo(row.original);
        return (
          <div className="space-y-0.5">
            {info.tone === "success" ? <span className="whitespace-nowrap">{info.label}</span> : <Badge variant={info.tone}>{info.label}</Badge>}
            {info.note ? <p className="text-xs text-warning-strong">{info.note}</p> : null}
          </div>
        );
      },
    },
    {
      id: "rekrutmen",
      header: "Rekrutmen Aman",
      accessorFn: (row) => rekrutmenInfo(row).label,
      cell: ({ row }) => {
        const info = rekrutmenInfo(row.original);
        return <Badge variant={info.tone}>{info.label}</Badge>;
      },
    },
    {
      id: "skck",
      header: "SKCK",
      accessorFn: (row) => row.skckBerlakuSampai ?? "",
      cell: ({ row }) => {
        const info = skckInfo(row.original);
        return (
          <div className="space-y-0.5">
            {info.tone === "muted" || info.tone === "success" ? (
              <span className={info.tone === "muted" ? "text-muted-foreground" : "whitespace-nowrap"}>{info.label}</span>
            ) : (
              <Badge variant={info.tone}>{info.label}</Badge>
            )}
            {info.note ? <p className="text-xs text-warning-strong">{info.note}</p> : null}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personel dan Pihak Ketiga"
        titleBadge={<FeatureTag ids={["FD-3"]} />}
        description={
          <>
            Daftar semua orang dewasa yang bertugas atau berkegiatan di pesantren, dengan status kode etik, pelatihan, rekrutmen
            aman, dan SKCK. Data ini menjadi bukti otomatis di SAFEINDEKS. <JuknisRef>Bab IV B–C</JuknisRef>
          </>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setEmisOpen(true)}>
              <DownloadIcon size={16} />
              Impor dari EMIS
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <PlusIcon size={16} />
              Tambah personel
            </Button>
          </>
        }
      />

      <ReminderList reminders={reminders} noun="pengingat" collapsedCount={2} />

      <StatGrid>
        <StatCard label="Total Personel" value={personel.length} icon={UsersIcon} helper="Termasuk pihak ketiga" />
        <StatCard
          label="Pendidik dan Pengasuh"
          value={count(["pimpinan", "pendidik", "pengasuh"])}
          icon={PersonnelIcon}
          tone="info"
          helper="Termasuk pimpinan dan pengasuh pesantren"
        />
        <StatCard
          label="Tendik dan Tenaga Pendukung"
          value={count(["tendik", "pendukung"])}
          icon={BriefcaseIcon}
          tone="info"
          helper="Tata usaha, klinik, dapur, keamanan"
        />
        <StatCard label="Pihak Ketiga" value={count(["pihak_ketiga"])} icon={UserCheckIcon} tone="warning" helper="Kantin, teknisi, pengajar tamu" />
      </StatGrid>

      <section>
        <DataTable
          label="Daftar personel dan pihak ketiga"
          columns={columns}
          data={rows}
          stateKey="safeguard/personel/tabel"
          defaultSorting={[{ id: "nama", desc: false }]}
          searchPlaceholder="Cari nama, jabatan, atau unit…"
          mobileSort
          onRowClick={(row) => openDetail(row.id)}
          onResetFilters={filtered ? reset : undefined}
          emptyText="Belum ada personel."
          renderCardSummary={(row) => {
            const pelatihan = pelatihanInfo(row);
            const skck = skckInfo(row);
            const rekrutmen = rekrutmenInfo(row);
            return (
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">
                  {PERSONEL_KATEGORI_LABEL[row.kategori]} · mulai bertugas {formatDateId(row.mulaiBertugas)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={row.kodeEtik.status === "ditandatangani" ? "success" : "warning"}>
                    Kode etik {row.kodeEtik.status === "ditandatangani" ? "sudah" : "belum"}
                  </Badge>
                  <Badge variant={pelatihan.tone === "success" ? "muted" : "warning"}>
                    Pelatihan {pelatihan.label === "Belum pernah" ? "belum pernah" : pelatihan.label}
                  </Badge>
                  <Badge variant={rekrutmen.tone}>{rekrutmen.label}</Badge>
                  {skck.soon ? <Badge variant={skck.tone}>SKCK {skck.note?.toLowerCase()}</Badge> : null}
                </div>
              </div>
            );
          }}
          filters={
            <>
              <FilterSelect
                value={filters.kategori}
                onChange={(value) => setField("kategori", value)}
                options={toOptions(PERSONEL_KATEGORI_LABEL)}
                allLabel="Semua kategori"
                label="Kategori personel"
                className="w-full sm:w-56"
              />
              <FilterSelect
                value={filters.kodeEtik}
                onChange={(value) => setField("kodeEtik", value)}
                options={KODE_ETIK_OPTIONS}
                allLabel="Semua status kode etik"
                label="Status kode etik"
                className="w-full sm:w-56"
              />
            </>
          }
        />
      </section>

      {/* Dialog yang dibuka dari laci dirender di dalam laci, supaya klik di dialog tidak terbaca sebagai klik di luar laci. */}
      <DetailDrawer open={detailOpen} onOpenChange={setDetailOpen} title={detail?.nama ?? "Detail personel"}>
        {detail ? (
          <>
            <PersonelDetail
              person={detail}
              satgasJabatan={satgas.anggota.find((member) => member.personelId === detail.id)}
              role={user.role}
              onReminder={() => (detail.kategori === "pihak_ketiga" ? setLinkOpen(true) : setReminderOpen(true))}
              onSkck={() => setSkckOpen(true)}
            />
            <SkckDialog open={skckOpen} onOpenChange={setSkckOpen} person={detail} />
            <ReminderDialog open={reminderOpen} onOpenChange={setReminderOpen} targets={[detail]} />
            <ThirdPartyDialog
              open={linkOpen}
              onOpenChange={setLinkOpen}
              candidates={personel.filter((person) => person.kategori === "pihak_ketiga" && person.kodeEtik.status === "belum")}
              preset={[detail.id]}
            />
          </>
        ) : null}
      </DetailDrawer>

      <TambahPersonelDialog open={addOpen} onOpenChange={setAddOpen} personel={personel} />
      <EmisDialog open={emisOpen} onOpenChange={setEmisOpen} personel={personel} />
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2 rounded-xl border border-border/60 p-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function PersonelDetail({
  person,
  satgasJabatan,
  role,
  onReminder,
  onSkck,
}: {
  person: PersonelRecord;
  satgasJabatan?: { jabatan: "ketua" | "sekretaris" | "anggota"; unsur: keyof typeof SATGAS_UNSUR_LABEL };
  role: ReturnType<typeof useCurrentUser>["role"];
  onReminder: () => void;
  onSkck: () => void;
}) {
  const pelatihan = pelatihanInfo(person);
  const skck = skckInfo(person);
  const rekrutmen = rekrutmenInfo(person);
  const jadwal = RENCANA_PELATIHAN.filter((item) => person.kelompokPelatihan.includes(item.id));
  const bulanTerdekat = Math.min(...jadwal.map((item) => item.bulan ?? 12));
  const penyegaran = person.pelatihanTerakhir ? addMonthsIso(person.pelatihanTerakhir, bulanTerdekat) : null;
  const langkahBerikut = LANGKAH_REKRUTMEN[person.rekrutmen.langkahSelesai];
  const signed = person.kodeEtik.status === "ditandatangani";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="muted">{PERSONEL_KATEGORI_LABEL[person.kategori]}</Badge>
        {person.nonaktif ? <Badge variant="muted">Nonaktif sementara</Badge> : <Badge variant="success">Aktif</Badge>}
        {satgasJabatan ? (
          <Badge variant="info">
            Satgas PPK · {satgasJabatan.jabatan === "ketua" ? "Ketua" : satgasJabatan.jabatan === "sekretaris" ? "Sekretaris" : "Anggota"}
          </Badge>
        ) : null}
      </div>
      {person.nonaktif ? (
        <Alert tone="muted" size="sm" description="Dinonaktifkan sementara dari tugas yang berhubungan dengan santri." />
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <InfoRow label="Jabatan" value={person.jabatan} />
        <InfoRow label="Unit" value={person.unit ?? "—"} />
        <InfoRow label="Jenis Kelamin" value={person.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"} />
        <InfoRow label="Mulai Bertugas" value={formatDateId(person.mulaiBertugas)} />
      </div>

      <DetailSection title="Kode Etik dan Pakta">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant={signed ? "success" : "warning"}>{signed ? "Sudah ditandatangani" : "Belum ditandatangani"}</Badge>
          {signed ? (
            <span className="text-muted-foreground">
              {formatDateId(person.kodeEtik.tanggal)} · {person.kodeEtik.cara === "kertas" ? "kertas" : "digital"}
            </span>
          ) : person.pengingatAt || person.tautanAt ? (
            <span className="text-muted-foreground">
              {person.tautanAt ? "Tautan dikirim" : "Pengingat dikirim"} {formatDateId(person.tautanAt ?? person.pengingatAt)}
            </span>
          ) : null}
        </div>
        {!signed ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button size="sm" variant="outline" onClick={onReminder}>
              <SendIcon size={16} />
              {person.kategori === "pihak_ketiga" ? "Kirim tautan dan OTP" : "Kirim pengingat"}
            </Button>
            <TextLink href="/safeguard/kode-etik" className="text-xs">
              Catat tanda tangan kertas di Kode Etik
            </TextLink>
          </div>
        ) : null}
      </DetailSection>

      <DetailSection title="Pelatihan">
        <p className="text-sm">
          Terakhir: <span className="font-medium">{pelatihan.label}</span>
          {pelatihan.note ? <span className="text-warning-strong"> · {pelatihan.note.toLowerCase()}</span> : null}
        </p>
        <p className="text-xs text-muted-foreground">
          Kelompok sasaran: {jadwal.map((item) => `${item.kelompok} (${item.frekuensi.toLowerCase()})`).join("; ")}.
          {penyegaran ? ` Penyegaran berikutnya paling lambat ${formatDateId(penyegaran)}.` : ""}
        </p>
        {canOpen(role, "/safeguard/pelatihan") ? (
          <TextLink href="/safeguard/pelatihan" className="text-xs">
            Buka Pelatihan
          </TextLink>
        ) : null}
      </DetailSection>

      <DetailSection title="Rekrutmen Aman">
        <Badge variant={rekrutmen.tone}>{rekrutmen.label}</Badge>
        {person.kategori === "pihak_ketiga" ? (
          <p className="text-xs text-muted-foreground">
            Pihak ketiga tidak melalui sepuluh langkah rekrutmen aman. Kewajiban pakta dan pemeriksaan latar dimuat dalam
            perjanjian kerja sama.
          </p>
        ) : person.rekrutmen.status === "berjalan" ? (
          <div className="space-y-1.5">
            <Progress
              value={(person.rekrutmen.langkahSelesai / LANGKAH_REKRUTMEN.length) * 100}
              label="Kemajuan rekrutmen aman"
              tone="info"
              segments={LANGKAH_REKRUTMEN.length}
            />
            {langkahBerikut ? (
              <p className="text-xs text-muted-foreground">
                Langkah berikutnya: {person.rekrutmen.langkahSelesai + 1}. {langkahBerikut.title}
              </p>
            ) : null}
          </div>
        ) : person.rekrutmen.status === "personel-lama" ? (
          <p className="text-xs text-muted-foreground">
            Bertugas sebelum rekrutmen aman diterapkan. Cukup pakta, pelatihan, dan pembaruan berkala (langkah 10).
          </p>
        ) : null}
        {canOpen(role, "/safeguard/rekrutmen") && person.kategori !== "pihak_ketiga" ? (
          <TextLink href="/safeguard/rekrutmen" className="text-xs">
            Buka Rekrutmen Aman
          </TextLink>
        ) : null}
      </DetailSection>

      <DetailSection title="SKCK">
        <p className="text-sm">
          {skck.tone === "muted" ? "Belum dicatat di HIMAYAH" : `Berlaku sampai ${skck.label}`}
          {skck.note ? <span className="text-warning-strong"> · {skck.note.toLowerCase()}</span> : null}
        </p>
        <Button size="sm" variant="outline" onClick={onSkck}>
          <IdCardIcon size={16} />
          {skck.tone === "muted" ? "Catat SKCK" : "Perbarui SKCK"}
        </Button>
      </DetailSection>
    </div>
  );
}

function TambahPersonelDialog({
  open,
  onOpenChange,
  personel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personel: PersonelRecord[];
}) {
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState<"L" | "P" | "">("");
  const [kategori, setKategori] = useState<PersonelKategori | "">("");
  const [jabatan, setJabatan] = useState("");
  const [unit, setUnit] = useState("");
  const [mulai, setMulai] = useState("");
  const [telepon, setTelepon] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"nama" | "jenisKelamin" | "kategori" | "jabatan" | "mulai", string>>>({});
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setNama("");
      setJenisKelamin("");
      setKategori("");
      setJabatan("");
      setUnit("");
      setMulai("");
      setTelepon("");
      setErrors({});
    }
  }
  const pihakKetiga = kategori === "pihak_ketiga";
  const clear = (key: keyof typeof errors) => setErrors((current) => ({ ...current, [key]: undefined }));

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambah personel"
      description="Untuk personel atau pihak ketiga yang baru akan bertugas. Personel yang sudah tercatat di EMIS lebih baik diimpor."
      submitLabel="Tambah personel"
      onSubmit={() => {
        const next: typeof errors = {};
        if (!nama.trim()) next.nama = "Nama wajib diisi";
        if (!jenisKelamin) next.jenisKelamin = "Pilih jenis kelamin";
        if (!kategori) next.kategori = "Pilih kategori";
        if (!jabatan.trim()) next.jabatan = "Jabatan wajib diisi";
        if (!mulai) next.mulai = "Tanggal mulai bertugas wajib diisi";
        setErrors(next);
        if (Object.keys(next).length > 0 || !jenisKelamin || !kategori) return;
        const record: PersonelRecord = {
          id: nextPersonelId(personel),
          nama: nama.trim(),
          jenisKelamin,
          jabatan: jabatan.trim(),
          kategori,
          unit: unit.trim() || undefined,
          mulaiBertugas: mulai,
          kodeEtik: { status: "belum" },
          kelompokPelatihan: kategori === "pengasuh" ? ["personel", "pengasuh"] : ["personel"],
          rekrutmen: pihakKetiga ? { status: "personel-lama", langkahSelesai: 0 } : { status: "berjalan", langkahSelesai: 0 },
          sumber: "baru",
        };
        addPersonel([record]);
        onOpenChange(false);
        toast.success(
          pihakKetiga ? `${record.nama} ditambahkan sebagai pihak ketiga.` : `${record.nama} ditambahkan dan masuk alur Rekrutmen Aman.`,
          {
            description: pihakKetiga
              ? "Kirim tautan tanda tangan pakta dari halaman Kode Etik sebelum ia berkegiatan."
              : `Langkah 1 dari ${LANGKAH_REKRUTMEN.length}: ${LANGKAH_REKRUTMEN[0]?.title ?? ""}. Pakta wajib ditandatangani sebelum bertugas.`,
            action: pihakKetiga
              ? { label: "Buka Kode Etik", onClick: () => router.push("/safeguard/kode-etik") }
              : { label: "Buka Rekrutmen Aman", onClick: () => router.push("/safeguard/rekrutmen") },
          }
        );
      }}
    >
      <TextField
        id="nama-personel"
        label="Nama lengkap"
        required
        value={nama}
        onChange={(value) => {
          setNama(value);
          clear("nama");
        }}
        error={errors.nama}
        maxLength={SAFEGUARD_TEXT_LIMITS["personel.nama"]}
      />
      <RadioField
        id="jk-personel"
        label="Jenis kelamin"
        required
        value={jenisKelamin}
        onChange={(value) => {
          setJenisKelamin(value);
          clear("jenisKelamin");
        }}
        error={errors.jenisKelamin}
        options={[
          { value: "L", label: "Laki-laki" },
          { value: "P", label: "Perempuan" },
        ]}
      />
      <SelectField
        id="kategori-personel"
        label="Kategori"
        required
        value={kategori}
        onChange={(value) => {
          setKategori(value);
          clear("kategori");
        }}
        error={errors.kategori}
        options={toOptions(PERSONEL_KATEGORI_LABEL)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="jabatan-personel"
          label="Jabatan atau tugas"
          required
          value={jabatan}
          onChange={(value) => {
            setJabatan(value);
            clear("jabatan");
          }}
          error={errors.jabatan}
          placeholder="Mis. Musyrif asrama putra"
          maxLength={SAFEGUARD_TEXT_LIMITS["personel.jabatan"]}
        />
        <TextField
          id="unit-personel"
          label="Unit atau asrama"
          value={unit}
          onChange={setUnit}
          placeholder="Mis. Asrama Al-Fatih"
          maxLength={SAFEGUARD_TEXT_LIMITS["personel.unit"]}
        />
      </div>
      <DateField
        id="mulai-personel"
        label="Rencana mulai bertugas"
        required
        value={mulai}
        onChange={(value) => {
          setMulai(value);
          clear("mulai");
        }}
        error={errors.mulai}
        hint={mulai && mulai <= DEMO_TODAY ? "Tanggal ini sudah lewat: pastikan pakta ditandatangani sebelum ia bertugas." : undefined}
      />
      <PhoneField
        id="telepon-personel"
        label="Nomor WhatsApp"
        value={telepon}
        onChange={setTelepon}
        autoComplete="off"
        hint="Untuk tautan tanda tangan pakta dan kode OTP. Tidak tampil di daftar."
      />
      <Alert
        tone={pihakKetiga ? "muted" : "info"}
        size="sm"
        title={pihakKetiga ? "Pihak ketiga tanpa rekrutmen aman" : "Otomatis masuk alur Rekrutmen Aman"}
        description={
          pihakKetiga
            ? "Pihak ketiga tidak melalui sepuluh langkah rekrutmen aman, tetapi wajib menandatangani pakta lewat tautan dan kode OTP sebelum berkegiatan. Masukkan kewajiban ini ke perjanjian kerja sama."
            : "Sepuluh langkah juknis Bab IV C, termasuk SKCK, wawancara, pemeriksaan rujukan, dan pakta komitmen sebelum mulai bertugas (langkah 6)."
        }
      />
    </FormDialog>
  );
}

function EmisDialog({
  open,
  onOpenChange,
  personel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personel: PersonelRecord[];
}) {
  const baru = EMIS_PRATINJAU.baru.filter((calon) => !personel.some((person) => person.nama === calon.nama));
  const berbeda = EMIS_PRATINJAU.berbeda.filter((item) => {
    const person = personel.find((p) => p.id === item.personelId);
    return person && person.jabatan !== item.diEmis;
  });
  const [pilihBaru, setPilihBaru] = useState<string[]>([]);
  const [pilihUbah, setPilihUbah] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPilihBaru(baru.map((calon) => calon.id));
      setPilihUbah(berbeda.map((item) => item.personelId));
    }
  }
  const total = pilihBaru.length + pilihUbah.length;

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Impor dari EMIS"
      description="Rekomendasi integrasi data induk: pendidik dan tenaga kependidikan diambil dari EMIS supaya tidak diketik dua kali. HIMAYAH hanya menambahkan status kode etik, pelatihan, rekrutmen aman, dan SKCK."
      submitLabel={total === 0 ? "Tutup" : `Impor ${total} perubahan`}
      busy={busy}
      dirty={false}
      className="sm:max-w-2xl"
      onSubmit={() => {
        if (total === 0) {
          onOpenChange(false);
          return;
        }
        setBusy(true);
        window.setTimeout(() => {
          const records: PersonelRecord[] = baru
            .filter((calon) => pilihBaru.includes(calon.id))
            .map((calon, index) => ({
              id: nextPersonelId(personel, index),
              nama: calon.nama,
              jenisKelamin: calon.jenisKelamin,
              jabatan: calon.jabatan,
              kategori: calon.kategori,
              unit: calon.unit,
              mulaiBertugas: calon.mulaiBertugas,
              kodeEtik: { status: "belum" },
              kelompokPelatihan: ["personel"],
              rekrutmen: { status: "personel-lama", langkahSelesai: 0 },
              sumber: "emis",
            }));
          if (records.length) addPersonel(records);
          for (const item of berbeda.filter((entry) => pilihUbah.includes(entry.personelId))) {
            updatePersonel([item.personelId], () => ({ jabatan: item.diEmis }));
          }
          setBusy(false);
          onOpenChange(false);
          toast.success(
            [records.length ? `${records.length} personel diimpor dari EMIS` : null, pilihUbah.length ? `${pilihUbah.length} jabatan diperbarui` : null]
              .filter(Boolean)
              .join("; ") + ".",
            { description: records.length ? "Personel hasil impor belum menandatangani pakta; kirim pengingat dari halaman Kode Etik." : undefined }
          );
        }, 900);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <InfoRow boxed label="Cocok" value={`${EMIS_PRATINJAU.cocok} personel`} helper="Tidak ada perubahan" />
        <InfoRow boxed label="Belum Ada di HIMAYAH" value={`${baru.length} personel`} />
        <InfoRow boxed label="Berbeda" value={`${berbeda.length} data`} />
      </div>
      <p className="text-xs text-muted-foreground">
        Diambil dari EMIS Pesantren (NSPP {EMIS_PRATINJAU.nspp}) {formatDateId(EMIS_PRATINJAU.diambil)}, {formatTimeId(EMIS_PRATINJAU.diambil)}.
      </p>

      {baru.length ? (
        <CheckboxGroupField
          id="emis-baru"
          label="Tambahkan ke HIMAYAH"
          value={pilihBaru}
          onChange={setPilihBaru}
          options={baru.map((calon) => ({
            value: calon.id,
            label: `${calon.nama} · ${calon.jabatan}, ${calon.unit} · mulai ${formatDateId(calon.mulaiBertugas)}`,
          }))}
        />
      ) : (
        <Alert tone="success" size="sm" description="Semua personel EMIS sudah ada di HIMAYAH." />
      )}

      {berbeda.length ? (
        <CheckboxGroupField
          id="emis-berbeda"
          label="Perbarui dari EMIS"
          value={pilihUbah}
          onChange={setPilihUbah}
          options={berbeda.map((item) => {
            const person = personel.find((p) => p.id === item.personelId);
            return {
              value: item.personelId,
              label: `${person?.nama ?? item.personelId}: ${item.bidang.toLowerCase()} "${item.diHimayah}" menjadi "${item.diEmis}"`,
            };
          })}
        />
      ) : null}

      <Alert
        tone="muted"
        size="sm"
        description="Yang disalin hanya nama, jenis kelamin, jabatan, unit, dan tanggal mulai tugas; NIK tidak disalin. Tenaga pendukung dan pihak ketiga tidak tercatat di EMIS, jadi tetap dikelola di HIMAYAH."
      />
    </FormDialog>
  );
}

function SkckDialog({ open, onOpenChange, person }: { open: boolean; onOpenChange: (open: boolean) => void; person: PersonelRecord }) {
  const [sampai, setSampai] = useState("");
  const [file, setFile] = useState<UploadedFileMeta | null>(null);
  const [errors, setErrors] = useState<{ sampai?: string; file?: string }>({});
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSampai("");
      setFile(null);
      setErrors({});
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Perbarui SKCK ${person.nama}`}
      description="Rekrutmen aman langkah 10: SKCK diperbarui sebelum masa berlakunya habis."
      submitLabel="Simpan SKCK"
      onSubmit={() => {
        const next: typeof errors = {};
        if (!sampai) next.sampai = "Tanggal berlaku wajib diisi";
        else if (sampai <= DEMO_TODAY) next.sampai = "Tanggal berlaku harus sesudah hari ini";
        if (!file) next.file = "Unggah pindaian SKCK";
        setErrors(next);
        if (Object.keys(next).length > 0) return;
        updatePersonel([person.id], () => ({ skckBerlakuSampai: sampai }));
        onOpenChange(false);
        toast.success(`SKCK ${person.nama} diperbarui.`, { description: `Berlaku sampai ${formatDateId(sampai)}.` });
      }}
    >
      <DateField
        id="skck-sampai"
        label="Berlaku sampai"
        required
        value={sampai}
        onChange={(value) => {
          setSampai(value);
          setErrors((current) => ({ ...current, sampai: undefined }));
        }}
        error={errors.sampai}
        minDate={demoNow()}
      />
      <Field id="skck-berkas" label="Pindaian SKCK" required error={errors.file}>
        <FileUpload
          id="skck-berkas"
          value={file}
          onChange={(next) => {
            setFile(next ? { ...next, uploadedAt: DEMO_NOW_ISO } : null);
            if (next) setErrors((current) => ({ ...current, file: undefined }));
          }}
          accept={SKCK_ACCEPT}
          label="Pilih pindaian SKCK atau seret ke sini"
        />
      </Field>
    </FormDialog>
  );
}
