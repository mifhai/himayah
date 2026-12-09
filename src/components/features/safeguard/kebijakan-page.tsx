"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { KebijakanDocument } from "@/components/features/safeguard/kebijakan-document";
import {
  updateKebijakan,
  useSafeguardR1,
  type KebijakanState,
  type PersonelRecord,
} from "@/components/features/safeguard/safeguard-r1-store";
import {
  CheckList,
  CheckRow,
  DEMO_TODAY,
  GuardedButton,
  Paragraphs,
  PrintArea,
  addDaysIso,
  addMonthsIso,
  daysBetween,
  printDocument,
  type CheckState,
} from "@/components/features/safeguard/safeguard-r1-ui";
import { DateField, RadioField, TextAreaField, TextField } from "@/components/form";
import {
  ArrowRightIcon,
  BellIcon,
  CalendarIcon,
  CheckIcon,
  ChecklistIcon,
  EyeIcon,
  FileTextIcon,
  PencilIcon,
  PrinterIcon,
  StampIcon,
  WarningIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { Progress } from "@/components/ui/progress";
import { ReminderList, type Reminder } from "@/components/ui/reminder-list";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId, formatNumber } from "@/lib/formatters";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { ORANG_TUA, SESI_PELATIHAN } from "@/lib/himayah/demo/safeguard";
import {
  SAFEGUARD_TEXT_LIMITS,
  TEMPLAT_UNSUR_KEBIJAKAN,
  UNSUR_MODUL,
} from "@/lib/himayah/demo/safeguard-extra";
import { LANGKAH_PENETAPAN_KEBIJAKAN, PERLINDUNGAN_DATA, SANKSI, UNSUR_KEBIJAKAN, type RefItem } from "@/lib/himayah/juknis";
import { canOpen, type AppRoute, type Role } from "@/lib/himayah/roles";

/** Peninjauan paling lambat dua tahun sesudah SK (Bab IV A butir 10). */
const MASA_TINJAU_BULAN = 24;
/** Jadwal pengingat sebelum batas peninjauan, dalam hari. */
const PENGINGAT_HARI = [90, 30, 7];

export function KebijakanPage() {
  return (
    <RoleGate route="/safeguard/kebijakan">
      <KebijakanContent />
    </RoleGate>
  );
}

function isiTerisi(kebijakan: KebijakanState, id: string) {
  return Boolean(kebijakan.isi[id]?.trim());
}

function KebijakanContent() {
  const user = useCurrentUser();
  const { kebijakan, personel } = useSafeguardR1();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string>(UNSUR_KEBIJAKAN[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string>();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [skOpen, setSkOpen] = useState(false);
  const [reference, setReference] = useState<"sanksi" | "kerahasiaan" | null>(null);
  const [expanded, setExpanded] = useState<string[]>([]);

  const ditetapkan = kebijakan.status === "ditetapkan";
  const belum = UNSUR_KEBIJAKAN.filter((unsur) => !isiTerisi(kebijakan, unsur.id));
  const terisi = UNSUR_KEBIJAKAN.length - belum.length;
  const lengkap = belum.length === 0;
  const canEdit = user.role === "pimpinan" || user.role === "operator";

  const editBlocked = ditetapkan
    ? "Kebijakan sudah ditetapkan. Perubahan dilakukan lewat peninjauan, lalu ditetapkan ulang dengan SK."
    : canEdit
      ? null
      : "Draf disunting operator atau pimpinan atas nama tim penyusun. Sampaikan masukan Anda dalam musyawarah tim.";
  const setBlocked = ditetapkan
    ? `Kebijakan sudah ditetapkan dengan SK ${kebijakan.skNomor ?? ""}.`
    : user.role !== "pimpinan"
      ? `Kebijakan ditetapkan ${DEMO_USERS.pimpinan.name} selaku pimpinan pesantren melalui SK. Operator dan Satgas menyiapkan draf sampai siap SK.`
      : !lengkap
        ? `Lengkapi dulu ${belum.length} unsur yang belum diisi: ${belum.map((unsur) => unsur.title).join("; ")}.`
        : null;

  const openEditor = (id: string) => {
    setEditingId(id);
    setDraft(kebijakan.isi[id]?.trim() ? (kebijakan.isi[id] ?? "") : (TEMPLAT_UNSUR_KEBIJAKAN[id] ?? ""));
    setDraftError(undefined);
    setEditorOpen(true);
  };

  const reminders: Reminder[] = [];
  if (!ditetapkan) {
    for (const unsur of belum) {
      const nomor = UNSUR_KEBIJAKAN.indexOf(unsur) + 1;
      reminders.push({
        id: unsur.id,
        icon: PencilIcon,
        title: `Isi unsur ${nomor}: ${unsur.title}`,
        detail: "Templat kalimat sudah disiapkan, tinggal disesuaikan",
        action: (
          <GuardedButton size="xs" variant="outline" blockedReason={editBlocked} onClick={() => openEditor(unsur.id)}>
            Isi
          </GuardedButton>
        ),
      });
    }
    reminders.push({
      id: "sk",
      icon: StampIcon,
      title: lengkap ? "Draf siap SK pimpinan" : "Tetapkan dengan SK pimpinan",
      detail: lengkap
        ? "Pimpinan menetapkan kebijakan dengan surat keputusan (langkah d)"
        : "Bisa dilakukan begitu kesepuluh unsur terisi (langkah d)",
      action: (
        <GuardedButton size="xs" variant="outline" blockedReason={setBlocked} onClick={() => setSkOpen(true)}>
          Tetapkan
        </GuardedButton>
      ),
    });
  } else {
    reminders.push({
      id: "sosialisasi",
      icon: BellIcon,
      title: "Sosialisasikan kebijakan kepada warga pesantren dan orang tua",
      detail: "Pasang ringkasannya di tempat yang mudah dibaca santri (langkah e)",
      action: canOpen(user.role, "/safeguard/orang-tua") ? (
        <Button size="xs" variant="outline" asChild>
          <Link href="/safeguard/orang-tua">Buka Orang Tua</Link>
        </Button>
      ) : undefined,
    });
  }

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="Kebijakan Pelindungan Santri"
          titleBadge={<FeatureTag ids={["GD-1", "GD-5"]} />}
          description={
            <>
              Menyusun kebijakan tertulis dari sepuluh unsur juknis sampai menjadi draf siap SK pimpinan. Tanpa kebijakan
              tertulis, pelindungan bergantung pada niat baik perorangan. <JuknisRef>Bab IV A</JuknisRef>
            </>
          }
          actions={
            <>
              <Button variant="outline" onClick={() => setPreviewOpen(true)}>
                <EyeIcon size={16} />
                {ditetapkan ? "Lihat dokumen" : "Pratinjau draf"}
              </Button>
              {ditetapkan ? (
                <Button onClick={() => printDocument()}>
                  <PrinterIcon size={16} />
                  Cetak kebijakan
                </Button>
              ) : (
                <GuardedButton blockedReason={setBlocked} onClick={() => setSkOpen(true)}>
                  <StampIcon size={16} />
                  Tetapkan dengan SK
                </GuardedButton>
              )}
            </>
          }
        />

        <ReminderList reminders={reminders} noun="langkah" ordered collapsedCount={3} />

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="min-w-0 space-y-6 xl:col-span-2">
            <StatusCard
              kebijakan={kebijakan}
              terisi={terisi}
              belum={belum}
              onPreview={() => setPreviewOpen(true)}
            />

            <Card>
              <CardHeading
                icon={FileTextIcon}
                title="Unsur Kebijakan"
                description={
                  <>
                    Sekurang-kurangnya sepuluh unsur ini dimuat kebijakan. Tiap unsur sudah berisi templat kalimat yang bisa
                    disesuaikan. <JuknisRef>Bab IV A butir 1–10</JuknisRef>
                  </>
                }
                actions={
                  <Badge variant={lengkap ? "success" : "warning"}>
                    {terisi} dari {UNSUR_KEBIJAKAN.length} terisi
                  </Badge>
                }
              />
              <CardContent>
                <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
                  {UNSUR_KEBIJAKAN.map((unsur, index) => (
                    <UnsurRow
                      key={unsur.id}
                      unsur={unsur}
                      nomor={index + 1}
                      isi={kebijakan.isi[unsur.id] ?? ""}
                      role={user.role}
                      editBlocked={editBlocked}
                      expanded={expanded.includes(unsur.id)}
                      onToggle={() =>
                        setExpanded((current) =>
                          current.includes(unsur.id) ? current.filter((id) => id !== unsur.id) : [...current, unsur.id]
                        )
                      }
                      onEdit={() => openEditor(unsur.id)}
                      onReference={setReference}
                    />
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>

          <div className="min-w-0 space-y-6">
            <PeninjauanCard kebijakan={kebijakan} />
            <LangkahPenetapanCard kebijakan={kebijakan} personel={personel} role={user.role} />
          </div>
        </div>
      </div>

      <UnsurEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        unsurId={editingId}
        value={draft}
        onChange={(next) => {
          setDraft(next);
          if (draftError) setDraftError(undefined);
        }}
        error={draftError}
        initial={kebijakan.isi[editingId] ?? ""}
        versi={kebijakan.versi}
        role={user.role}
        onSubmit={() => {
          const text = draft.trim();
          if (!text) {
            setDraftError("Isi unsur wajib diisi");
            return;
          }
          if (text.length > SAFEGUARD_TEXT_LIMITS["kebijakan.isi_unsur"]) return;
          const nomor = UNSUR_KEBIJAKAN.findIndex((unsur) => unsur.id === editingId) + 1;
          const wasEmpty = !isiTerisi(kebijakan, editingId);
          const remaining = belum.filter((unsur) => unsur.id !== editingId).length;
          updateKebijakan({
            isi: { ...kebijakan.isi, [editingId]: text },
            diperbarui: DEMO_NOW_ISO,
            diperbaruiOleh: user.name,
          });
          setEditorOpen(false);
          toast.success(`Unsur ${nomor} disimpan ke ${kebijakan.versi}.`, {
            description:
              wasEmpty && remaining === 0
                ? "Kesepuluh unsur sudah terisi. Draf siap ditetapkan pimpinan dengan SK."
                : wasEmpty
                  ? `Masih ${remaining} unsur yang belum diisi.`
                  : undefined,
          });
        }}
      />

      <PreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} kebijakan={kebijakan} lengkap={lengkap} />

      <PenetapanDialog open={skOpen} onOpenChange={setSkOpen} kebijakan={kebijakan} />

      <ReferenceDrawer reference={reference} onClose={() => setReference(null)} />

      <PrintArea>
        <KebijakanDocument kebijakan={kebijakan} />
      </PrintArea>
    </>
  );
}

function StatusCard({
  kebijakan,
  terisi,
  belum,
  onPreview,
}: {
  kebijakan: KebijakanState;
  terisi: number;
  belum: RefItem[];
  onPreview: () => void;
}) {
  const ditetapkan = kebijakan.status === "ditetapkan";
  const lengkap = belum.length === 0;
  const percent = (terisi / UNSUR_KEBIJAKAN.length) * 100;

  return (
    <Card>
      <CardHeading
        icon={StampIcon}
        title="Status Kebijakan"
        description={ditetapkan ? "Kebijakan berlaku dan menjadi acuan seluruh warga pesantren." : "Draf disusun tim, lalu ditetapkan pimpinan."}
        actions={
          <Badge variant={ditetapkan ? "success" : lengkap ? "info" : "muted"}>
            {ditetapkan ? "Berlaku" : lengkap ? "Siap SK pimpinan" : "Draf"}
          </Badge>
        }
      />
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium">
              {terisi} dari {UNSUR_KEBIJAKAN.length} unsur terisi
            </span>
            <span className="text-xs text-muted-foreground">{Math.round(percent)}%</span>
          </div>
          <Progress value={percent} label="Unsur kebijakan terisi" tone={lengkap ? "success" : "warning"} segments={UNSUR_KEBIJAKAN.length} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <InfoRow boxed label="Versi" value={ditetapkan ? `Versi 1 (dari ${kebijakan.versi})` : kebijakan.versi} />
          <InfoRow
            boxed
            label="Diperbarui"
            value={formatDateId(kebijakan.diperbarui)}
            helper={`oleh ${kebijakan.diperbaruiOleh}`}
          />
          <InfoRow
            boxed
            label="Surat Keputusan"
            value={ditetapkan ? (kebijakan.skNomor ?? "-") : "Belum ber-SK"}
            helper={ditetapkan ? formatDateId(kebijakan.ditetapkanAt) : undefined}
            copyValue={ditetapkan ? kebijakan.skNomor : undefined}
          />
        </div>
        {!ditetapkan ? (
          !lengkap ? (
            <Alert
              tone="warning"
              size="sm"
              title="Tombol Tetapkan dengan SK aktif begitu kesepuluh unsur terisi"
              description={`Masih kosong: ${belum.map((unsur) => unsur.title).join("; ")}.`}
            />
          ) : (
            <Alert
              tone="info"
              size="sm"
              title="Draf siap SK pimpinan"
              description="Dokumen utuh bisa dipratinjau dan dicetak untuk ditandatangani pimpinan atau yayasan."
              action={
                <Button size="sm" variant="outline" onClick={onPreview}>
                  <EyeIcon size={16} />
                  Pratinjau
                </Button>
              }
            />
          )
        ) : null}
      </CardContent>
    </Card>
  );
}

function UnsurRow({
  unsur,
  nomor,
  isi,
  role,
  editBlocked,
  expanded,
  onToggle,
  onEdit,
  onReference,
}: {
  unsur: RefItem;
  nomor: number;
  isi: string;
  role: Role;
  editBlocked: string | null;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onReference: (reference: "sanksi" | "kerahasiaan") => void;
}) {
  const filled = Boolean(isi.trim());
  const modul = UNSUR_MODUL[unsur.id];
  const firstParagraph = isi.split(/\n\s*\n/)[0] ?? "";

  return (
    <li className="space-y-2 px-4 py-3">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
        <span
          aria-hidden
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums"
        >
          {nomor}
        </span>
        <div className="min-w-0 flex-1 basis-48">
          <p className="text-sm font-medium">
            <span className="sr-only">Unsur {nomor}: </span>
            {unsur.title}
          </p>
          {unsur.detail ? <p className="text-xs text-muted-foreground">{unsur.detail}</p> : null}
        </div>
        <Badge variant={filled ? "success" : "warning"}>{filled ? "Terisi" : "Belum diisi"}</Badge>
      </div>

      <div className="space-y-2 sm:pl-9">
        {filled ? (
          expanded ? (
            <Paragraphs text={isi} className="rounded-lg bg-muted/40 px-3 py-2 text-sm" />
          ) : (
            <p className="line-clamp-2 text-xs text-muted-foreground">{firstParagraph}</p>
          )
        ) : (
          <p className="text-xs text-warning-strong">Templat kalimat sudah disiapkan; tinggal disesuaikan dengan keadaan pesantren lalu disimpan.</p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <GuardedButton size="xs" variant="outline" blockedReason={editBlocked} onClick={onEdit}>
            <PencilIcon size={14} />
            {filled ? "Sunting" : "Isi dari templat"}
          </GuardedButton>
          {filled ? (
            <TextLink onClick={onToggle} className="text-xs">
              {expanded ? "Ringkas" : "Baca isi"}
            </TextLink>
          ) : null}
          {modul ? (
            "href" in modul ? (
              canOpen(role, modul.href as AppRoute) ? (
                <TextLink href={modul.href} className="text-xs">
                  Buka {modul.label}
                  <ArrowRightIcon size={12} />
                </TextLink>
              ) : (
                <span className="text-xs text-muted-foreground">Rinciannya dikelola di {modul.label} oleh pimpinan dan operator</span>
              )
            ) : (
              <TextLink onClick={() => onReference(modul.ref)} className="text-xs">
                {modul.label}
              </TextLink>
            )
          ) : null}
        </div>
      </div>
    </li>
  );
}

function UnsurEditorDialog({
  open,
  onOpenChange,
  unsurId,
  value,
  onChange,
  error,
  initial,
  versi,
  role,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unsurId: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  initial: string;
  versi: string;
  role: Role;
  onSubmit: () => void;
}) {
  const index = UNSUR_KEBIJAKAN.findIndex((unsur) => unsur.id === unsurId);
  const unsur = UNSUR_KEBIJAKAN[index];
  const templat = TEMPLAT_UNSUR_KEBIJAKAN[unsurId] ?? "";
  const fromTemplate = !initial.trim();
  const modul = UNSUR_MODUL[unsurId];

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={unsur ? `Unsur ${index + 1}: ${unsur.title}` : "Unsur kebijakan"}
      description={
        <>
          {unsur?.detail} Disimpan ke {versi}. <JuknisRef>Bab IV A butir {index + 1}</JuknisRef>
        </>
      }
      submitLabel="Simpan unsur"
      dirty={value !== (fromTemplate ? templat : initial)}
      onSubmit={onSubmit}
      className="sm:max-w-2xl"
    >
      {fromTemplate ? (
        <Alert
          tone="info"
          size="sm"
          title="Isian awal dari templat"
          description="Templat disusun dari juknis untuk pesantren ini. Sesuaikan dengan keadaan pesantren sebelum disimpan; unsur baru terhitung terisi sesudah disimpan."
        />
      ) : null}
      <TextAreaField
        id="isi-unsur"
        label="Isi unsur"
        required
        value={value}
        onChange={onChange}
        error={error}
        rows={14}
        maxLength={SAFEGUARD_TEXT_LIMITS["kebijakan.isi_unsur"]}
        hint="Pisahkan paragraf dengan satu baris kosong."
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        {value !== templat ? (
          <TextLink onClick={() => onChange(templat)} className="text-xs">
            Kembalikan ke templat
          </TextLink>
        ) : null}
        {modul && "href" in modul && canOpen(role, modul.href as AppRoute) ? (
          <span className="text-muted-foreground">
            Rincian unsur ini dikelola di{" "}
            <TextLink href={modul.href} className="text-xs">
              {modul.label}
            </TextLink>
            .
          </span>
        ) : null}
      </div>
    </FormDialog>
  );
}

function PreviewDialog({
  open,
  onOpenChange,
  kebijakan,
  lengkap,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kebijakan: KebijakanState;
  lengkap: boolean;
}) {
  const ditetapkan = kebijakan.status === "ditetapkan";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0">
        <DialogHeader className="shrink-0 border-b border-border/60 px-6 py-4 pr-14">
          <DialogTitle>{ditetapkan ? "Kebijakan Pelindungan Santri" : `Pratinjau ${kebijakan.versi}`}</DialogTitle>
          <DialogDescription>
            {ditetapkan
              ? `Berlaku sejak ${formatDateId(kebijakan.ditetapkanAt)} dengan SK ${kebijakan.skNomor ?? ""}.`
              : lengkap
                ? "Draf siap SK pimpinan. Cetak untuk ditandatangani pimpinan atau yayasan."
                : "Draf belum lengkap. Unsur yang kosong ditandai di dokumen."}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto bg-muted/30 px-4 py-5 sm:px-6">
          <KebijakanDocument kebijakan={kebijakan} />
        </div>
        <DialogFooter className="shrink-0 border-t border-border/60 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false);
              printDocument(350);
            }}
          >
            <PrinterIcon size={16} />
            Cetak atau simpan PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PenetapanDialog({
  open,
  onOpenChange,
  kebijakan,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kebijakan: KebijakanState;
}) {
  const user = useCurrentUser();
  const [nomor, setNomor] = useState("013/SK/PP-DH/XII/2026");
  const [tanggal, setTanggal] = useState(DEMO_TODAY);
  const [penetap, setPenetap] = useState<"pimpinan" | "yayasan">("pimpinan");
  const [errors, setErrors] = useState<{ nomor?: string; tanggal?: string }>({});
  const [confirming, setConfirming] = useState(false);

  const tinjau = tanggal ? addMonthsIso(tanggal, MASA_TINJAU_BULAN) : null;

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setConfirming(false);
      }}
      title="Tetapkan kebijakan dengan SK"
      description={`${kebijakan.versi} sudah memuat kesepuluh unsur. Sesudah ditetapkan, draf terkunci dan pengingat peninjauan dibuat otomatis.`}
      submitLabel="Tetapkan"
      onSubmit={() => {
        const next: typeof errors = {};
        if (!nomor.trim()) next.nomor = "Nomor SK wajib diisi";
        if (!tanggal) next.tanggal = "Tanggal penetapan wajib diisi";
        setErrors(next);
        if (Object.keys(next).length === 0) setConfirming(true);
      }}
      nestedDialog={
        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title="Tetapkan kebijakan?"
          description={`Kebijakan Pelindungan Santri berlaku sejak ${formatDateId(tanggal)} dengan SK ${nomor.trim()}. Perubahan sesudahnya hanya lewat peninjauan dan SK baru.`}
          confirmLabel="Tetapkan"
          onConfirm={() => {
            updateKebijakan({
              status: "ditetapkan",
              skNomor: nomor.trim(),
              ditetapkanAt: tanggal,
              ditetapkanOleh: user.name,
              penetap,
              langkahSelesai: [...new Set([...kebijakan.langkahSelesai, "d"])],
              diperbarui: DEMO_NOW_ISO,
              diperbaruiOleh: user.name,
            });
            setConfirming(false);
            onOpenChange(false);
            toast.success("Kebijakan ditetapkan.", {
              description: tinjau
                ? `Pengingat peninjauan dibuat: paling lambat ${formatDateId(tinjau)}. Langkah berikutnya: sosialisasi kepada warga pesantren dan orang tua.`
                : undefined,
            });
          }}
        />
      }
    >
      <TextField
        id="sk-nomor"
        label="Nomor SK"
        required
        value={nomor}
        onChange={setNomor}
        error={errors.nomor}
        hint="Nomor usulan; sesuaikan dengan buku agenda surat keluar pesantren."
        maxLength={SAFEGUARD_TEXT_LIMITS["kebijakan.nomor_sk"]}
      />
      <DateField
        id="sk-tanggal"
        label="Tanggal penetapan"
        required
        value={tanggal}
        onChange={setTanggal}
        error={errors.tanggal}
        maxDate={demoNow()}
      />
      <RadioField
        id="sk-penetap"
        label="Ditetapkan oleh"
        value={penetap}
        onChange={setPenetap}
        options={[
          { value: "pimpinan", label: "Pimpinan pesantren" },
          { value: "yayasan", label: "Yayasan", description: "Bila kebijakan ditetapkan yayasan; pimpinan tetap pemilik pelaksanaannya." },
        ]}
        layout="stack"
      />
      {tinjau ? (
        <Alert
          tone="info"
          size="sm"
          icon={CalendarIcon}
          title={`Peninjauan berikutnya paling lambat ${formatDateId(tinjau)}`}
          description="Pengingat dikirim ke pimpinan dan operator 90, 30, dan 7 hari sebelumnya."
        />
      ) : null}
    </FormDialog>
  );
}

function PeninjauanCard({ kebijakan }: { kebijakan: KebijakanState }) {
  const ditetapkan = kebijakan.status === "ditetapkan" && kebijakan.ditetapkanAt;
  const batas = ditetapkan ? addMonthsIso(kebijakan.ditetapkanAt ?? DEMO_TODAY, MASA_TINJAU_BULAN) : null;
  const contoh = addMonthsIso(DEMO_TODAY, MASA_TINJAU_BULAN);

  return (
    <Card>
      <CardHeading
        icon={CalendarIcon}
        title="Peninjauan Berikutnya"
        description={
          <>
            Paling sedikit sekali dalam dua tahun. <JuknisRef>Bab IV A butir 10</JuknisRef>
          </>
        }
      />
      <CardContent className="space-y-3">
        {batas ? (
          <>
            <div>
              <p className="text-lg font-semibold">{formatDateId(batas)}</p>
              <p className="text-xs text-muted-foreground">
                Dua tahun sesudah SK {kebijakan.skNomor} · sisa {formatNumber(daysBetween(DEMO_TODAY, batas))} hari
              </p>
            </div>
            <ul className="space-y-1.5 text-xs" aria-label="Jadwal pengingat peninjauan">
              {PENGINGAT_HARI.map((hari) => (
                <li key={hari} className="flex items-center gap-2">
                  <BellIcon size={14} className="shrink-0 text-muted-foreground" />
                  <span>
                    {formatDateId(addDaysIso(batas, -hari))} · pengingat {hari} hari sebelumnya ke pimpinan dan operator
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm">
            Belum ada tanggal. Pengingat peninjauan dibuat otomatis begitu kebijakan ditetapkan dengan SK, paling lambat dua
            tahun sesudah tanggal SK. Bila ditetapkan hari ini, batasnya {formatDateId(contoh)}.
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Peninjauan dilakukan lebih awal sesudah kasus berat (juknis Bab VII C7), perubahan peraturan, atau temuan penilaian
          mandiri. Hasilnya menjadi bukti SAFEINDEKS butir VI.5.
        </p>
      </CardContent>
    </Card>
  );
}

function LangkahPenetapanCard({
  kebijakan,
  personel,
  role,
}: {
  kebijakan: KebijakanState;
  personel: PersonelRecord[];
  role: Role;
}) {
  const ditetapkan = kebijakan.status === "ditetapkan";
  const lengkap = UNSUR_KEBIJAKAN.every((unsur) => isiTerisi(kebijakan, unsur.id));
  const tim = kebijakan.timPenyusun;
  const unsurTim = [
    { label: "Pengasuh", ada: tim.some((nama) => personel.some((p) => (p.kategori === "pimpinan" || p.kategori === "pengasuh") && p.nama.startsWith(nama))) },
    { label: "Ustadz/ustadzah", ada: tim.some((nama) => /^ustad/i.test(nama)) },
    { label: "Perwakilan santri", ada: tim.some((nama) => /santri/i.test(nama)) },
    { label: "Perwakilan orang tua", ada: tim.some((nama) => /orang tua/i.test(nama)) },
  ];
  const timLengkap = unsurTim.every((item) => item.ada);
  const personelBaruBelumPakta = personel.filter(
    (p) => p.rekrutmen.status !== "personel-lama" && p.kodeEtik.status === "belum" && p.mulaiBertugas <= DEMO_TODAY
  );
  const satgasDilatih = SESI_PELATIHAN.find((sesi) => sesi.kelompok === "satgas" && !sesi.terjadwal);
  const orientasi = SESI_PELATIHAN.find((sesi) => sesi.kelompok === "personel" && sesi.terjadwal);

  const link = (href: AppRoute, label: string) =>
    canOpen(role, href) ? (
      <TextLink href={href} className="text-xs">
        {label}
        <ArrowRightIcon size={12} />
      </TextLink>
    ) : null;

  const done = (id: string): CheckState => (kebijakan.langkahSelesai.includes(id) ? "ok" : "pending");
  const doneLabel = (id: string) => (kebijakan.langkahSelesai.includes(id) ? "Selesai" : "Belum");

  const rows: { id: string; state: CheckState; label?: string; detail: React.ReactNode; action?: React.ReactNode }[] = [
    {
      id: "a",
      state: done("a") === "ok" && !timLengkap ? "warning" : done("a"),
      label: doneLabel("a"),
      detail: (
        <div className="space-y-1.5">
          <p>{tim.join(", ")}.</p>
          <ul className="flex flex-wrap gap-1.5" aria-label="Unsur tim penyusun yang diwajibkan juknis">
            {unsurTim.map((item) => (
              <li key={item.label}>
                <Badge variant={item.ada ? "success" : "warning"} size="sm" className="gap-1">
                  {item.ada ? <CheckIcon size={12} aria-hidden /> : <WarningIcon size={12} aria-hidden />}
                  {item.label}
                  <span className="sr-only">{item.ada ? ", ada" : ", belum ada"}</span>
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    { id: "b", state: done("b"), label: doneLabel("b"), detail: `Rancangan mengacu juknis; versi terakhir ${kebijakan.versi}.` },
    {
      id: "c",
      state: done("c"),
      label: doneLabel("c"),
      detail: "Dibahas bersama seluruh personel supaya ada pemahaman dan kepemilikan bersama.",
    },
    {
      id: "d",
      state: ditetapkan ? "ok" : "pending",
      label: ditetapkan ? "Selesai" : lengkap ? "Siap" : "Menunggu unsur",
      detail: ditetapkan
        ? `SK ${kebijakan.skNomor}, ${formatDateId(kebijakan.ditetapkanAt)}.`
        : lengkap
          ? "Draf lengkap; menunggu penetapan pimpinan."
          : "Bisa dilakukan sesudah kesepuluh unsur terisi.",
    },
    {
      id: "e",
      state: ditetapkan ? "warning" : "pending",
      label: ditetapkan ? "Belum dikirim" : "Sesudah SK",
      detail: ditetapkan
        ? `Belum dikirim ke ${formatNumber(ORANG_TUA.jumlahWali)} wali santri; ringkasan belum dipasang.`
        : "Dimulai sesudah kebijakan ditetapkan.",
      action: ditetapkan ? link("/safeguard/orang-tua", "Buka Orang Tua") : null,
    },
    {
      id: "f",
      state: personelBaruBelumPakta.length > 0 ? "warning" : "ok",
      label: personelBaruBelumPakta.length > 0 ? "Perlu perhatian" : "Berjalan",
      detail:
        personelBaruBelumPakta.length > 0
          ? `${personelBaruBelumPakta.map((p) => p.nama).join(", ")} mulai bertugas sebelum menandatangani pakta. Rekrutmen aman langkah 6 mewajibkan pakta sebelum bertugas.`
          : "Diterapkan lewat Rekrutmen Aman langkah 6: pakta ditandatangani sebelum bertugas.",
      action: link("/safeguard/kode-etik", "Buka Kode Etik"),
    },
    {
      id: "g",
      state: "warning",
      label: "Berjalan",
      detail: `${satgasDilatih ? `Satgas dilatih ${formatDateId(satgasDilatih.tanggal)}` : "Satgas belum dilatih"}${
        orientasi ? `; orientasi personel terjadwal ${formatDateId(orientasi.tanggal)}` : ""
      }.`,
      action: link("/safeguard/pelatihan", "Buka Pelatihan"),
    },
  ];

  return (
    <Card>
      <CardHeading
        icon={ChecklistIcon}
        title="Langkah Penetapan"
        description={
          <>
            Butir 11 juknis bukan unsur isi, melainkan cara menetapkan kebijakan. <JuknisRef>Bab IV A butir 11</JuknisRef>
          </>
        }
      />
      <CardContent>
        <CheckList label="Langkah penetapan kebijakan">
          {LANGKAH_PENETAPAN_KEBIJAKAN.map((langkah) => {
            const row = rows.find((item) => item.id === langkah.id);
            if (!row) return null;
            return (
              <CheckRow
                key={langkah.id}
                marker={langkah.id}
                state={row.state}
                label={row.label}
                title={langkah.title}
                detail={row.detail}
                action={row.action}
              />
            );
          })}
        </CheckList>
      </CardContent>
    </Card>
  );
}

function ReferenceDrawer({ reference, onClose }: { reference: "sanksi" | "kerahasiaan" | null; onClose: () => void }) {
  return (
    <DetailDrawer
      open={reference !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={reference === "kerahasiaan" ? "Kerahasiaan dan Pelindungan Data" : "Jenis Sanksi Menurut Kedudukan Pelaku"}
    >
      {reference === "kerahasiaan" ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Ringkasan juknis Bab VIII D yang dimuat unsur 9. HIMAYAH menerapkannya di register kasus dan Jejak Akses.
          </p>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            {PERLINDUNGAN_DATA.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Ringkasan juknis Tabel 6.3 yang dimuat unsur 8. Sanksi dipilih di register kasus sesudah pemeriksaan.
          </p>
          {SANKSI.map((item) => (
            <div key={item.id} className="space-y-2 rounded-xl border border-border/60 p-3">
              <p className="text-sm font-semibold">{item.kedudukan}</p>
              <InfoRow label="Ringan" value={<span className="font-normal">{item.ringan}</span>} />
              <InfoRow label="Sedang" value={<span className="font-normal">{item.sedang}</span>} />
              <InfoRow label="Berat" value={<span className="font-normal">{item.berat}</span>} />
            </div>
          ))}
        </div>
      )}
    </DetailDrawer>
  );
}
