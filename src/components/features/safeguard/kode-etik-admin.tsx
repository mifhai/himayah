"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { KodeEtikAspekList, PaktaDocument } from "@/components/features/safeguard/kode-etik-shared";
import {
  kodeEtikSummary,
  updatePersonel,
  useSafeguardR1,
  type PersonelRecord,
} from "@/components/features/safeguard/safeguard-r1-store";
import { DEMO_TODAY, PrintArea, printDocument } from "@/components/features/safeguard/safeguard-r1-ui";
import {
  CheckboxGroupField,
  DateField,
  Field,
  FileUpload,
  RadioField,
  SelectField,
  type UploadedFileMeta,
} from "@/components/form";
import {
  CheckCircleIcon,
  FileCheckIcon,
  LinkIcon,
  PencilIcon,
  PrinterIcon,
  SendIcon,
  UsersIcon,
  WarningIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { ActionMenu } from "@/components/ui/action-menu";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { FormDialog } from "@/components/ui/form-dialog";
import { Progress } from "@/components/ui/progress";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextLink } from "@/components/ui/text-link";
import { useSessionState } from "@/components/ui/use-session-state";
import { useFilters } from "@/hooks/use-filters";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { PERSONEL_KATEGORI_LABEL, type PersonelKategori } from "@/lib/himayah/demo/people";
import { nomorTandaTerima, tautanPakta } from "@/lib/himayah/demo/safeguard-extra";
import { downloadMockFile } from "@/lib/uploads";
import { toOptions } from "@/lib/utils";

type StatusTtd = "sudah" | "belum";
type Kanal = "whatsapp" | "email";
type TabId = "tanda-tangan" | "isi" | "pakta";

const KANAL_LABEL: Record<Kanal, string> = { whatsapp: "WhatsApp", email: "email" };
const KANAL_OPTIONS = [
  { value: "whatsapp" as const, label: "WhatsApp" },
  { value: "email" as const, label: "Email" },
];
const STATUS_OPTIONS = [
  { value: "sudah" as const, label: "Sudah menandatangani" },
  { value: "belum" as const, label: "Belum menandatangani" },
];
const PINDAIAN_ACCEPT = ["application/pdf", "image/jpeg", "image/png"];

/** Personel baru (bukan personel lama) yang sudah bertugas sebelum menandatangani pakta. */
export function lateStarters(personel: PersonelRecord[]) {
  return personel.filter(
    (person) => person.rekrutmen.status !== "personel-lama" && person.kodeEtik.status === "belum" && person.mulaiBertugas <= DEMO_TODAY
  );
}

function pesanTautan(personelId: string) {
  return `Assalamu'alaikum. Mohon tanda tangani Pakta Komitmen Pelindungan Santri melalui tautan berikut:\n${tautanPakta(personelId)}\nTautan berlaku 7 hari.`;
}

function MessagePreview({ personelId, note }: { personelId: string; note: string }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium">Isi pesan</p>
      <p className="whitespace-pre-line rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-sm wrap-anywhere">{pesanTautan(personelId)}</p>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

export function KodeEtikAdmin() {
  const user = useCurrentUser();
  const { personel } = useSafeguardR1();
  const summary = kodeEtikSummary(personel);
  const [tab, setTab] = useSessionState<TabId>("safeguard/kode-etik/tab", "tanda-tangan");
  const { filters, setField, reset } = useFilters(
    { kategori: FILTER_ALL as FilterValue<PersonelKategori>, status: FILTER_ALL as FilterValue<StatusTtd> },
    undefined,
    "safeguard/kode-etik/saringan"
  );

  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderTargets, setReminderTargets] = useState<string[]>([]);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkPreset, setLinkPreset] = useState<string[]>([]);
  const [paperOpen, setPaperOpen] = useState(false);
  const [paperPreset, setPaperPreset] = useState("");

  const late = lateStarters(personel);
  const unsignedInternal = personel.filter((p) => p.kodeEtik.status === "belum" && p.kategori !== "pihak_ketiga");
  const unsignedThird = personel.filter((p) => p.kodeEtik.status === "belum" && p.kategori === "pihak_ketiga");
  const me = personel.find((p) => p.id === user.personelId);

  const rows = personel.filter(
    (p) =>
      (filters.kategori === FILTER_ALL || p.kategori === filters.kategori) &&
      (filters.status === FILTER_ALL || (filters.status === "sudah") === (p.kodeEtik.status === "ditandatangani"))
  );
  const filtered = filters.kategori !== FILTER_ALL || filters.status !== FILTER_ALL;

  const openReminder = (ids: string[]) => {
    if (ids.length === 0) {
      toast.info("Semua personel internal sudah menandatangani. Pihak ketiga memakai tautan tanda tangan.");
      return;
    }
    setReminderTargets(ids);
    setReminderOpen(true);
  };
  const openLink = (ids: string[]) => {
    if (unsignedThird.length === 0) {
      toast.info("Semua pihak ketiga sudah menandatangani pakta.");
      return;
    }
    setLinkPreset(ids);
    setLinkOpen(true);
  };
  const openPaper = (id: string) => {
    if (personel.every((p) => p.kodeEtik.status === "ditandatangani")) {
      toast.info("Semua personel sudah menandatangani pakta.");
      return;
    }
    setPaperPreset(id);
    setPaperOpen(true);
  };
  const filterBy = (status: StatusTtd) => {
    if (filters.status === status && filters.kategori === FILTER_ALL) {
      reset();
      return;
    }
    setField("kategori", FILTER_ALL);
    setField("status", status);
  };

  const columns: ColumnDef<PersonelRecord, unknown>[] = [
    {
      id: "nama",
      header: "Nama dan Jabatan",
      accessorFn: (row) => row.nama,
      cell: ({ row }) => (
        <div className="min-w-0 xl:min-w-56">
          <p className="font-medium">{row.original.nama}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.jabatan}
            {row.original.unit ? ` · ${row.original.unit}` : ""}
          </p>
        </div>
      ),
    },
    {
      id: "kategori",
      header: "Kategori",
      accessorFn: (row) => PERSONEL_KATEGORI_LABEL[row.kategori],
    },
    {
      id: "status",
      header: "Status",
      accessorFn: (row) => row.kodeEtik.status,
      cell: ({ row }) => {
        const p = row.original;
        if (p.kodeEtik.status === "ditandatangani") return <Badge variant="success">Sudah</Badge>;
        const note = p.tautanAt
          ? `Tautan dikirim ${formatDateId(p.tautanAt)}`
          : p.pengingatAt
            ? `Pengingat ${formatDateId(p.pengingatAt)}`
            : p.kategori === "pihak_ketiga"
              ? "Lewat tautan dan OTP"
              : null;
        return (
          <div className="space-y-0.5">
            <Badge variant="warning">Belum</Badge>
            {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
          </div>
        );
      },
    },
    {
      id: "tanggal",
      header: "Tanggal dan Cara",
      accessorFn: (row) => row.kodeEtik.tanggal ?? "",
      cell: ({ row }) => {
        const p = row.original;
        if (!p.kodeEtik.tanggal) return <span className="text-muted-foreground">—</span>;
        return (
          <div className="space-y-0.5">
            <p className="whitespace-nowrap">{formatDateId(p.kodeEtik.tanggal)}</p>
            <p className="text-xs text-muted-foreground">
              {p.kodeEtik.cara === "kertas" ? "Kertas" : "Digital, kode OTP"}
              {p.kodeEtik.cara === "kertas" ? (
                <>
                  {" · "}
                  <TextLink
                    variant="plain"
                    className="text-xs"
                    onClick={() =>
                      downloadMockFile(p.pindaian ?? `pindaian-pakta-${p.id}.pdf`, [
                        "Pindaian Pakta Komitmen Pelindungan Santri",
                        `Nomor tanda terima: ${nomorTandaTerima(p.id, p.kodeEtik.tanggal ?? DEMO_TODAY)}`,
                        "(Dokumen contoh — Mode prototipe HIMAYAH)",
                      ])
                    }
                  >
                    Unduh pindaian
                  </TextLink>
                </>
              ) : null}
            </p>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => {
        const p = row.original;
        if (p.kodeEtik.status === "ditandatangani") return null;
        const third = p.kategori === "pihak_ketiga";
        return (
          <ActionMenu
            label="Tindakan"
            items={[
              third
                ? { id: "tautan", label: "Kirim tautan dan OTP", icon: LinkIcon, onSelect: () => openLink([p.id]) }
                : { id: "pengingat", label: "Kirim pengingat", icon: SendIcon, onSelect: () => openReminder([p.id]) },
              { id: "kertas", label: "Catat tanda tangan kertas", icon: PencilIcon, onSelect: () => openPaper(p.id) },
            ]}
          />
        );
      },
    },
  ];

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="Kode Etik dan Pakta Komitmen"
          titleBadge={<FeatureTag ids={["GD-3"]} />}
          description={
            <>
              Mengumpulkan tanda tangan pakta dari seluruh personel dan pihak ketiga, digital atau kertas. Kode etik melindungi
              santri sekaligus melindungi personel dari tuduhan yang tidak berdasar. <JuknisRef>Tabel 4.1</JuknisRef> ·{" "}
              <JuknisRef>Lampiran 2</JuknisRef>
            </>
          }
          actions={
            <>
              <Button onClick={() => openReminder(unsignedInternal.map((p) => p.id))}>
                <SendIcon size={16} />
                Kirim pengingat
              </Button>
              <Button variant="outline" className="hidden sm:inline-flex" onClick={() => openLink(unsignedThird.map((p) => p.id))}>
                <LinkIcon size={16} />
                Kirim tautan ke pihak ketiga
              </Button>
              <Button variant="outline" className="hidden sm:inline-flex" onClick={() => openPaper("")}>
                <PencilIcon size={16} />
                Catat tanda tangan kertas
              </Button>
              <ActionMenu
                className="sm:hidden"
                items={[
                  { id: "tautan", label: "Kirim tautan ke pihak ketiga", icon: LinkIcon, onSelect: () => openLink(unsignedThird.map((p) => p.id)) },
                  { id: "kertas", label: "Catat tanda tangan kertas", icon: PencilIcon, onSelect: () => openPaper("") },
                ]}
              />
            </>
          }
        />

        {late.map((person) => (
          <Alert
            key={person.id}
            tone="warning"
            icon={WarningIcon}
            title={`${person.nama} mulai bertugas ${formatDateId(person.mulaiBertugas)} sebelum menandatangani pakta`}
            description="Rekrutmen aman langkah 6 mewajibkan pakta ditandatangani sebelum bertugas. Mintakan tanda tangan hari ini, dan selama belum ditandatangani jangan tugaskan ia sendirian bersama santri."
            action={
              <Button size="sm" variant="outline" onClick={() => openReminder([person.id])}>
                <SendIcon size={16} />
                Kirim pengingat
              </Button>
            }
          />
        ))}

        <StatGrid>
          <StatCard
            label="Sudah Menandatangani"
            value={summary.signed}
            icon={CheckCircleIcon}
            tone="success"
            helper={`${summary.signed} dari ${summary.total} personel (${summary.percent}%)`}
            onClick={summary.signed > 0 ? () => filterBy("sudah") : undefined}
            active={filters.status === "sudah" && filters.kategori === FILTER_ALL}
          />
          <StatCard
            label="Belum Menandatangani"
            value={summary.unsigned}
            icon={WarningIcon}
            tone="warning"
            helper={`${unsignedInternal.length} personel, ${unsignedThird.length} pihak ketiga`}
            onClick={summary.unsigned > 0 ? () => filterBy("belum") : undefined}
            active={filters.status === "belum" && filters.kategori === FILTER_ALL}
          />
          <StatCard
            label="Pihak Ketiga"
            value={`${summary.thirdPartySigned} dari ${summary.thirdParty}`}
            icon={UsersIcon}
            tone="info"
            helper="Menandatangani lewat tautan dan OTP"
          />
          <StatCard label="Tanda Tangan Kertas" value={summary.paper} icon={FileCheckIcon} helper="Pindaian tersimpan sebagai bukti" />
        </StatGrid>

        <Tabs value={tab} onValueChange={(value) => setTab(value as TabId)}>
          <TabsList>
            <TabsTrigger value="tanda-tangan">
              Tanda Tangan <TabsCount count={summary.unsigned} />
            </TabsTrigger>
            <TabsTrigger value="isi">Isi Kode Etik</TabsTrigger>
            <TabsTrigger value="pakta">Pakta Komitmen</TabsTrigger>
          </TabsList>

          <TabsContent value="tanda-tangan" className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium">
                  {summary.signed} dari {summary.total} personel sudah menandatangani
                </span>
                <span className="text-xs text-muted-foreground">Target juknis Tabel 8.1: 100%</span>
              </div>
              <Progress value={summary.percent} label="Personel yang sudah menandatangani pakta" tone={summary.percent === 100 ? "success" : "warning"} />
            </div>
            <DataTable
              label="Daftar tanda tangan pakta komitmen"
              columns={columns}
              data={rows}
              stateKey="safeguard/kode-etik/tabel"
              defaultSorting={[{ id: "status", desc: false }]}
              searchPlaceholder="Cari nama atau jabatan…"
              mobileSort
              onResetFilters={filtered ? reset : undefined}
              emptyText="Belum ada personel."
              renderRowNote={(row) =>
                late.some((p) => p.id === row.id) ? (
                  <p className="text-xs font-medium text-warning-strong">
                    Sudah bertugas sejak {formatDateId(row.mulaiBertugas)} tanpa pakta (rekrutmen aman langkah 6).
                  </p>
                ) : null
              }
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
                    value={filters.status}
                    onChange={(value) => setField("status", value)}
                    options={STATUS_OPTIONS}
                    allLabel="Semua status"
                    label="Status tanda tangan"
                    className="w-full sm:w-52"
                  />
                </>
              }
            />
          </TabsContent>

          <TabsContent value="isi" className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Kode etik perilaku orang dewasa terhadap santri. Wajib ditandatangani seluruh personel dan pihak ketiga sebagai
              bagian perjanjian kerja atau kerja sama. <JuknisRef>Tabel 4.1</JuknisRef>
            </p>
            <KodeEtikAspekList />
          </TabsContent>

          <TabsContent value="pakta" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-2xl text-sm text-muted-foreground">
                Format pakta dari juknis. Versi digital ditandatangani lewat HIMAYAH dengan kode OTP; versi kertas dicetak,
                ditandatangani, lalu pindaiannya dicatat. <JuknisRef>Lampiran 2</JuknisRef>
              </p>
              <Button variant="outline" onClick={() => printDocument()}>
                <PrinterIcon size={16} />
                Cetak format kertas
              </Button>
            </div>
            {me ? (
              <Alert
                tone={me.kodeEtik.status === "ditandatangani" ? "success" : "warning"}
                size="sm"
                title={
                  me.kodeEtik.status === "ditandatangani"
                    ? `Pakta Anda sudah ditandatangani ${formatDateId(me.kodeEtik.tanggal)} (${me.kodeEtik.cara === "kertas" ? "kertas" : "digital"})`
                    : "Anda belum menandatangani pakta"
                }
                description="Pimpinan, operator, dan Satgas juga personel yang terikat pakta ini."
              />
            ) : null}
            <PaktaDocument />
          </TabsContent>
        </Tabs>
      </div>

      <ReminderDialog
        open={reminderOpen}
        onOpenChange={setReminderOpen}
        targets={personel.filter((p) => reminderTargets.includes(p.id))}
      />
      <ThirdPartyDialog open={linkOpen} onOpenChange={setLinkOpen} candidates={unsignedThird} preset={linkPreset} />
      <PaperDialog
        open={paperOpen}
        onOpenChange={setPaperOpen}
        candidates={personel.filter((p) => p.kodeEtik.status === "belum")}
        preset={paperPreset}
      />

      <PrintArea>
        <PaktaDocument />
      </PrintArea>
    </>
  );
}

export function ReminderDialog({
  open,
  onOpenChange,
  targets,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targets: PersonelRecord[];
}) {
  const [kanal, setKanal] = useState<Kanal>("whatsapp");
  const first = targets[0];
  const single = targets.length === 1 && first;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={single ? `Kirim pengingat ke ${first.nama}?` : `Kirim pengingat ke ${targets.length} personel?`}
      description="Pesan hanya berisi tautan tanda tangan, tanpa nama, jabatan, atau data lain. Penerima membuka tautan, membaca pakta, lalu mengonfirmasi dengan kode OTP."
      confirmLabel="Kirim pengingat"
      onConfirm={() => {
        updatePersonel(
          targets.map((p) => p.id),
          () => ({ pengingatAt: DEMO_NOW_ISO })
        );
        onOpenChange(false);
        toast.success(
          single ? `Pengingat dikirim ke ${first.nama} lewat ${KANAL_LABEL[kanal]}.` : `Pengingat dikirim ke ${targets.length} personel lewat ${KANAL_LABEL[kanal]}.`
        );
      }}
    >
      {!single && targets.length > 0 ? (
        <p className="text-sm">
          <span className="font-medium">Penerima:</span> {targets.map((p) => p.nama).join(", ")}.
        </p>
      ) : null}
      <RadioField id="kanal-pengingat" label="Kirim lewat" value={kanal} onChange={setKanal} options={KANAL_OPTIONS} />
      {first ? (
        <MessagePreview
          personelId={first.id}
          note={targets.length > 1 ? "Tiap penerima mendapat tautannya sendiri." : "Tautan hanya bisa dipakai pemiliknya, dengan kode OTP."}
        />
      ) : null}
    </ConfirmDialog>
  );
}

export function ThirdPartyDialog({
  open,
  onOpenChange,
  candidates,
  preset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidates: PersonelRecord[];
  preset: string[];
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [kanal, setKanal] = useState<Kanal>("whatsapp");
  const [error, setError] = useState<string>();
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSelected(preset.filter((id) => candidates.some((p) => p.id === id)));
      setError(undefined);
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Kirim tautan ke pihak ketiga"
      description="Pihak ketiga menandatangani lewat tautan dan kode OTP, tanpa membuat akun HIMAYAH."
      submitLabel="Kirim tautan"
      onSubmit={() => {
        if (selected.length === 0) {
          setError("Pilih sekurang-kurangnya satu penerima");
          return;
        }
        const names = candidates.filter((p) => selected.includes(p.id)).map((p) => p.nama);
        updatePersonel(selected, () => ({ tautanAt: DEMO_NOW_ISO }));
        onOpenChange(false);
        toast.success(`Tautan tanda tangan dikirim lewat ${KANAL_LABEL[kanal]}.`, { description: names.join(", ") });
      }}
    >
      <CheckboxGroupField
        id="penerima-tautan"
        label="Penerima"
        required
        value={selected}
        onChange={(next) => {
          setSelected(next);
          if (next.length) setError(undefined);
        }}
        error={error}
        options={candidates.map((p) => ({ value: p.id, label: `${p.nama} · ${p.jabatan}` }))}
      />
      <RadioField id="kanal-tautan" label="Kirim lewat" value={kanal} onChange={setKanal} options={KANAL_OPTIONS} />
      {candidates[0] ? (
        <MessagePreview
          personelId={selected[0] ?? candidates[0].id}
          note="Kode OTP dikirim terpisah ke nomor atau email yang tercatat di perjanjian kerja sama. Tautan berlaku 7 hari dan sekali pakai."
        />
      ) : null}
      <Alert
        tone="info"
        size="sm"
        title="Rekomendasi: tanpa akun untuk pihak ketiga"
        description="Pengelola kantin, teknisi, dan pengajar tamu cukup menandatangani lewat tautan. Pesantren tidak perlu membuat dan mengelola akun mereka, sementara tanda tangannya tetap tercatat dengan waktu, kode OTP, dan nomor tanda terima."
      />
    </FormDialog>
  );
}

function PaperDialog({
  open,
  onOpenChange,
  candidates,
  preset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidates: PersonelRecord[];
  preset: string;
}) {
  const [personelId, setPersonelId] = useState("");
  const [tanggal, setTanggal] = useState(DEMO_TODAY);
  const [file, setFile] = useState<UploadedFileMeta | null>(null);
  const [checked, setChecked] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ personel?: string; tanggal?: string; file?: string; checked?: string }>({});
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPersonelId(candidates.some((p) => p.id === preset) ? preset : "");
      setTanggal(DEMO_TODAY);
      setFile(null);
      setChecked([]);
      setErrors({});
    }
  }
  const person = candidates.find((p) => p.id === personelId);

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat tanda tangan kertas"
      description="Untuk personel yang menandatangani format kertas Lampiran 2. Pindaiannya disimpan sebagai bukti."
      submitLabel="Catat tanda tangan"
      onSubmit={() => {
        const next: typeof errors = {};
        if (!personelId) next.personel = "Pilih personel";
        if (!tanggal) next.tanggal = "Tanggal tanda tangan wajib diisi";
        if (!file) next.file = "Unggah pindaian pakta";
        if (checked.length === 0) next.checked = "Pastikan pindaian sudah diperiksa";
        setErrors(next);
        if (Object.keys(next).length > 0 || !person || !file) return;
        updatePersonel([person.id], () => ({
          kodeEtik: { status: "ditandatangani", tanggal, cara: "kertas" },
          pindaian: file.fileName,
        }));
        onOpenChange(false);
        toast.success(`Tanda tangan kertas ${person.nama} dicatat.`, {
          description: `Nomor tanda terima ${nomorTandaTerima(person.id, tanggal)}.`,
        });
      }}
    >
      <SelectField
        id="personel-kertas"
        label="Personel"
        required
        value={personelId}
        onChange={(value) => {
          setPersonelId(value);
          setErrors((current) => ({ ...current, personel: undefined }));
        }}
        error={errors.personel}
        options={candidates.map((p) => ({ value: p.id, label: `${p.nama} · ${p.jabatan}` }))}
        placeholder="Pilih personel yang belum menandatangani"
      />
      <DateField
        id="tanggal-kertas"
        label="Tanggal tanda tangan"
        required
        value={tanggal}
        onChange={setTanggal}
        error={errors.tanggal}
        maxDate={demoNow()}
      />
      <Field id="pindaian-pakta" label="Pindaian pakta" required error={errors.file} hint="Seluruh halaman, termasuk tanda tangan dan kolom Mengetahui.">
        <FileUpload
          id="pindaian-pakta"
          value={file}
          onChange={(next) => {
            setFile(next ? { ...next, uploadedAt: DEMO_NOW_ISO } : null);
            if (next) setErrors((current) => ({ ...current, file: undefined }));
          }}
          accept={PINDAIAN_ACCEPT}
          label="Pilih pindaian atau seret ke sini"
        />
      </Field>
      <CheckboxGroupField
        id="pindaian-diperiksa"
        label="Pemeriksaan"
        required
        value={checked}
        onChange={(next) => {
          setChecked(next);
          if (next.length) setErrors((current) => ({ ...current, checked: undefined }));
        }}
        error={errors.checked}
        options={[{ value: "ya", label: "Kesembilan butir utuh, bertanda tangan, dan diketahui pimpinan" }]}
      />
      <TextLink
        className="text-xs"
        onClick={() => {
          onOpenChange(false);
          printDocument(350);
        }}
      >
        Belum punya format kertas? Cetak format Lampiran 2
      </TextLink>
    </FormDialog>
  );
}
