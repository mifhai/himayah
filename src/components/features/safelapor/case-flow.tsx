"use client";

import { Fragment, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { RadioField, TextAreaField } from "@/components/form";
import { CheckIcon, ChecklistIcon, InfoIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import type { CurrentUser } from "@/lib/auth/current-user";
import { ESCALATION_LABEL, escalationOf, type CaseRecord, type StageDeadline, type StageId } from "@/lib/himayah/cases";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { KUALIFIKASI } from "@/lib/himayah/juknis";
import { addWorkdays, describeCalendar } from "@/lib/himayah/workdays";
import { formatDateId } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  LIMITS,
  commitCase,
  terlaporAnak,
  toWibIso,
  wibDate,
  wibTime,
  withKronologi,
  withStage,
  type CasePermissions,
  type CaseTabId,
} from "./case-logic";
import { DateTimeFields } from "./case-shared";

interface FlowProps {
  record: CaseRecord;
  stages: StageDeadline[];
  perms: CasePermissions;
  user: CurrentUser;
  onOpenTab: (tab: CaseTabId) => void;
}

function StepMark({ number, stage }: { number: number; stage: StageDeadline }) {
  const base = "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums";
  if (stage.state === "selesai") {
    return (
      <span aria-hidden className={cn(base, "bg-primary text-primary-foreground")}>
        <CheckIcon size={14} strokeWidth={3} />
      </span>
    );
  }
  if (stage.state === "dilewati") return <span aria-hidden className={cn(base, "border border-border bg-muted text-muted-foreground")}>–</span>;
  if (stage.overdue) return <span aria-hidden className={cn(base, "border border-danger-border bg-danger-soft text-danger")}>!</span>;
  if (stage.state === "berjalan") return <span aria-hidden className={cn(base, "border-2 border-primary bg-card text-primary")}>{number}</span>;
  return <span aria-hidden className={cn(base, "border border-border bg-card text-muted-foreground")}>{number}</span>;
}

const STATE_TEXT: Record<StageDeadline["state"], string> = {
  selesai: "Selesai",
  dilewati: "Tidak diperlukan",
  berjalan: "Berjalan",
  menunggu: "Menunggu",
};

/** Titik keputusan sesudah asesmen: dugaan tindak pidana menentukan jalur (PRD bagian 7, Lampiran 5). */
function DecisionPoint({ record }: { record: CaseRecord }) {
  const pidana = record.kualifikasi === "pidana" || record.kualifikasi === "pelaku-anak";
  const jalur = KUALIFIKASI.find((item) => item.id === record.kualifikasi)?.jalur;
  return (
    <li className="flex gap-3 py-2.5 pl-1">
      <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 rotate-45 items-center justify-center rounded-sm border-2 border-warning-solid bg-warning-soft">
        <span className="-rotate-45 text-2xs font-bold text-warning-strong">?</span>
      </span>
      <div className="min-w-0 space-y-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
          Dugaan tindak pidana?
          {record.kualifikasi ? <Badge variant={pidana ? "danger" : "muted"}>{pidana ? "Ya" : "Tidak"}</Badge> : <Badge variant="muted">Ditentukan saat asesmen</Badge>}
        </p>
        <p className="text-xs text-muted-foreground">
          {!record.kualifikasi
            ? "Bila ya: lapor kepolisian dan rujuk UPTD PPA; pemeriksaan internal terbatas pada aspek etik dan kepegawaian. Bila tidak: pemeriksaan internal Satgas atas pelanggaran etik dan disiplin."
            : pidana
              ? jalur
              : "Pemeriksaan internal Satgas atas pelanggaran etik dan disiplin, paling lama 14 hari kerja."}
          {!record.kualifikasi && record.bentuk.includes("seksual") ? " Seluruh bentuk kekerasan seksual adalah dugaan tindak pidana (Tabel 6.1)." : ""}
        </p>
      </div>
    </li>
  );
}

/**
 * Alur sepuluh langkah Tabel 5.2 beserta tenggat, hari kerja pesantren, eskalasi, dan aksi tiap langkah
 * (LP-10). Tahap 8 dan 9 Tabel 5.2 digabung dalam langkah Keputusan.
 */
export function CaseFlow({ record, stages, perms, user, onOpenTab }: FlowProps) {
  const [dialog, setDialog] = useState<"lapor" | "tindakan" | { extend: StageId } | null>(null);
  const hidden = record.disembunyikanDariPimpinan;

  const openTabButton = (tab: CaseTabId, label: string) => (
    <Button type="button" size="xs" variant="outline" onClick={() => onOpenTab(tab)}>
      {label}
    </Button>
  );

  const extendControl = (stage: StageDeadline): ReactNode => {
    if (stage.state !== "berjalan" || !stage.dueAt || stage.extended) return null;
    if (stage.overdue) {
      return <p className="text-xs text-muted-foreground">Tidak bisa diperpanjang: batasnya sudah lewat. Perpanjangan diajukan sebelum batas berakhir.</p>;
    }
    if (!perms.perpanjang) return null;
    return (
      <Button type="button" size="xs" variant="outline" onClick={() => setDialog({ extend: stage.def.id })}>
        Perpanjang satu kali
      </Button>
    );
  };

  const actionsFor = (stage: StageDeadline): ReactNode => {
    const open = stage.state === "berjalan" || stage.state === "menunggu";
    if (!open) return null;
    switch (stage.def.id) {
      case "pelindungan":
        return openTabButton("pelindungan", "Buka daftar periksa");
      case "lapor-pimpinan":
        return perms.laporPimpinan ? (
          <Button type="button" size="xs" variant="outline" onClick={() => setDialog("lapor")}>
            {hidden ? "Catat laporan ke Kankemenag dan yayasan" : "Catat laporan ke pimpinan"}
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">Dicatat Ketua Satgas.</p>
        );
      case "asesmen":
        return openTabButton("asesmen", perms.asesmen ? "Isi asesmen" : "Lihat asesmen");
      case "rujukan":
        return openTabButton("rujukan", "Buka rujukan");
      case "pemeriksaan":
        return stage.dueAt ? (
          <>
            {openTabButton("pemeriksaan", "Buka pemeriksaan")}
            {extendControl(stage)}
          </>
        ) : null;
      case "tindakan-sementara": {
        const done = record.pelindungan.nonaktif?.doneAt;
        return (
          <>
            {done ? <p className="text-xs text-muted-foreground">Butir 5 pelindungan segera sudah dicatat {formatDateId(done, true)}.</p> : null}
            {perms.tindakanSementara ? (
              <Button type="button" size="xs" variant="outline" onClick={() => setDialog("tindakan")}>
                {hidden ? "Catat keputusan yayasan dan Kankemenag" : "Catat tindakan sementara"}
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">{hidden ? "Diputuskan yayasan bersama Kankemenag." : "Diputuskan pimpinan."}</p>
            )}
          </>
        );
      }
      case "keputusan":
        return stage.dueAt ? (
          <>
            {openTabButton("pemeriksaan", "Buka keputusan")}
            {extendControl(stage)}
          </>
        ) : null;
      case "pemulihan":
        return openTabButton("pemulihan", "Buka pemulihan");
      case "pelaporan":
        return stage.dueAt ? openTabButton("pelaporan", "Buka pelaporan") : null;
      default:
        return null;
    }
  };

  const row = (stage: StageDeadline, number: number) => {
    const progress = record.stages[stage.def.id];
    const level = escalationOf(stage, record);
    const actions = actionsFor(stage);
    return (
      <li key={stage.def.id} className="flex gap-3 py-2.5">
        <StepMark number={number} stage={stage} />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <p className="text-sm font-medium">
              {stage.def.title}
              <span className="sr-only">: {STATE_TEXT[stage.state]}</span>
            </p>
            <DeadlineBadge stage={stage} />
          </div>
          <p className="text-xs text-muted-foreground">
            {stage.def.actor} · {stage.def.tenggat}
            {stage.state === "selesai" && stage.doneAt ? ` · selesai ${formatDateId(stage.doneAt, true)}` : ""}
            {(stage.state === "berjalan" || stage.state === "menunggu") && stage.dueAt && stage.def.rule.kind !== "segera"
              ? ` · batas ${formatDateId(stage.dueAt, true)}`
              : ""}
          </p>
          {stage.progressNote ? <p className="text-xs text-foreground/80">{stage.progressNote} hari kerja pesantren</p> : null}
          {stage.extended && progress?.extensionReason ? (
            <p className="text-xs text-foreground/80">Diperpanjang satu kali: {progress.extensionReason}</p>
          ) : null}
          {level ? <p className="text-xs font-medium text-danger">{ESCALATION_LABEL[level]}</p> : null}
          {progress?.skippedReason ? <p className="text-xs text-muted-foreground">{progress.skippedReason}</p> : null}
          {progress?.note && !progress.skippedReason ? <p className="text-xs text-muted-foreground">{progress.note}</p> : null}
          {actions ? <div className="flex flex-wrap items-center gap-2 pt-0.5">{actions}</div> : null}
        </div>
      </li>
    );
  };

  const first = stages.slice(0, 5);
  const second = stages.slice(5);
  const extendStage = dialog && typeof dialog === "object" ? stages.find((stage) => stage.def.id === dialog.extend) : undefined;

  return (
    <Card>
      <CardHeading
        icon={ChecklistIcon}
        title="Alur Penanganan"
        description={`Sepuluh langkah Tabel 5.2 dengan tenggatnya. Hari kerja memakai kalender pesantren (${describeCalendar(PESANTREN_CALENDAR)}). Tenggat lewat diingatkan ke Ketua Satgas, lalu pimpinan sesudah 24 jam, lalu Kankemenag sesudah 72 jam.`}
      />
      <CardContent className="grid gap-x-8 xl:grid-cols-2">
        <ol aria-label="Langkah 1 sampai 5" className="divide-y divide-border/60">
          {first.map((stage, index) => (
            <Fragment key={stage.def.id}>
              {row(stage, index + 1)}
              {stage.def.id === "asesmen" ? <DecisionPoint record={record} /> : null}
            </Fragment>
          ))}
        </ol>
        <ol start={6} aria-label="Langkah 6 sampai 10" className="divide-y divide-border/60 border-t border-border/60 xl:border-t-0">
          {second.map((stage, index) => row(stage, index + 6))}
        </ol>
      </CardContent>

      <LaporPimpinanDialog open={dialog === "lapor"} onOpenChange={(open) => !open && setDialog(null)} record={record} user={user} />
      <TindakanSementaraDialog open={dialog === "tindakan"} onOpenChange={(open) => !open && setDialog(null)} record={record} user={user} />
      {extendStage ? (
        <ExtendDialog open onOpenChange={(open) => !open && setDialog(null)} record={record} stage={extendStage} user={user} />
      ) : null}
    </Card>
  );
}

function ExtendDialog({
  open,
  onOpenChange,
  record,
  stage,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: CaseRecord;
  stage: StageDeadline;
  user: CurrentUser;
}) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState<string>();
  const rule = stage.def.rule;
  if (rule.kind !== "hari-kerja") return null;
  const start = record.stages[rule.after]?.completedAt;
  const newDue = start ? addWorkdays(start, rule.days * 2, PESANTREN_CALENDAR) : undefined;

  const submit = () => {
    if (!alasan.trim()) {
      setError("Alasan perpanjangan wajib diisi.");
      return;
    }
    if (!newDue) return;
    commitCase(
      record,
      {
        stages: withStage(record, stage.def.id, { extendedTo: newDue, extensionReason: alasan.trim() }),
        ...withKronologi(record, { kegiatan: `${stage.def.title} diperpanjang satu kali`, pelaksana: user.name, hasil: alasan.trim() }),
      },
      { actor: user, reason: `Perpanjangan ${stage.def.title.toLowerCase()}` }
    );
    toast.success(`${stage.def.title} diperpanjang sampai ${formatDateId(newDue)}.`, {
      description: "Perpanjangan hanya satu kali; tercatat di kronologi dan Jejak Akses.",
    });
    onOpenChange(false);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Perpanjang ${stage.def.title.toLowerCase()}?`}
      description={`Tabel 5.2 membolehkan perpanjangan satu kali, ${rule.days} hari kerja lagi.`}
      submitLabel="Perpanjang"
      onSubmit={submit}
    >
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">Batas sekarang</p>
          <p className="font-medium">{stage.dueAt ? formatDateId(stage.dueAt, true) : "—"}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Batas baru</p>
          <p className="font-medium">{newDue ? formatDateId(newDue, true) : "—"}</p>
        </div>
      </div>
      <TextAreaField
        id="perpanjang-alasan"
        label="Alasan perpanjangan"
        value={alasan}
        onChange={(value) => {
          setAlasan(value);
          setError(undefined);
        }}
        required
        error={error}
        hint="Mis. menunggu keterangan saksi yang sedang pulang libur."
        maxLength={LIMITS.alasan}
      />
    </FormDialog>
  );
}

function LaporPimpinanDialog({
  open,
  onOpenChange,
  record,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: CaseRecord;
  user: CurrentUser;
}) {
  const hidden = record.disembunyikanDariPimpinan;
  const [date, setDate] = useState(wibDate());
  const [time, setTime] = useState(wibTime());
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState<string>();
  const orangTua = record.pelindungan["orang-tua"];

  const submit = () => {
    const at = toWibIso(date, time);
    if (!at) {
      setError("Isi tanggal dan jam, mis. 09.00.");
      return;
    }
    const note = catatan.trim() || (hidden ? "Terlapor pimpinan: dilaporkan kepada Kankemenag dan ketua yayasan." : undefined);
    commitCase(
      record,
      {
        stages: withStage(record, "lapor-pimpinan", { completedAt: at, note }),
        ...withKronologi(record, {
          at,
          kegiatan: hidden ? "Laporan kepada Kankemenag dan ketua yayasan" : "Laporan kepada pimpinan",
          pelaksana: user.name,
          hasil: catatan.trim() || undefined,
        }),
      },
      { actor: user, reason: "Laporan kepada pimpinan dicatat" }
    );
    toast.success(hidden ? "Laporan kepada Kankemenag dan yayasan dicatat." : "Laporan kepada pimpinan dicatat.");
    onOpenChange(false);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={hidden ? "Catat laporan kepada Kankemenag dan yayasan" : "Catat laporan kepada pimpinan"}
      description={
        hidden
          ? "Terlapor pimpinan: tahap 3 Tabel 5.2 dijalankan kepada Kankemenag dan ketua yayasan, bukan kepada pimpinan."
          : "Tahap 3 Tabel 5.2, paling lama 2 × 24 jam sejak laporan diterima."
      }
      onSubmit={submit}
    >
      <DateTimeFields idPrefix="lapor-pimpinan" dateLabel="Tanggal dilaporkan" date={date} time={time} onDate={setDate} onTime={setTime} error={error} required />
      <TextAreaField id="lapor-pimpinan-catatan" label="Catatan" value={catatan} onChange={setCatatan} maxLength={LIMITS.catatan} hint="Tanpa nama korban; cukup nomor kasus." />
      {orangTua?.doneAt ? (
        <Alert tone="success" size="sm" icon={InfoIcon} description={`Orang tua atau wali korban sudah diberi tahu ${formatDateId(orangTua.doneAt, true)} (butir 4 pelindungan segera).`} />
      ) : (
        <Alert
          tone="warning"
          size="sm"
          icon={InfoIcon}
          description="Tahap 3 juga mencakup pemberitahuan kepada orang tua atau wali korban. Catat di Pelindungan Segera butir 4, atau pakai pengecualian bila pemberitahuan membahayakan korban."
        />
      )}
    </FormDialog>
  );
}

type Tindakan = "nonaktif" | "pisah" | "tidak";

function TindakanSementaraDialog({
  open,
  onOpenChange,
  record,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: CaseRecord;
  user: CurrentUser;
}) {
  const anak = terlaporAnak(record);
  const hidden = record.disembunyikanDariPimpinan;
  const [tindakan, setTindakan] = useState<Tindakan | "">(anak ? "pisah" : "nonaktif");
  const [date, setDate] = useState(wibDate());
  const [time, setTime] = useState(wibTime());
  const [catatan, setCatatan] = useState("");
  const [errors, setErrors] = useState<{ waktu?: string; catatan?: string }>({});

  const submit = () => {
    const at = toWibIso(date, time);
    const next: typeof errors = {};
    if (!at) next.waktu = "Isi tanggal dan jam, mis. 09.00.";
    if (tindakan === "tidak" && !catatan.trim()) next.catatan = "Tulis alasan tindakan sementara tidak diperlukan.";
    setErrors(next);
    if (Object.keys(next).length || !at || !tindakan) return;
    const label =
      tindakan === "nonaktif"
        ? "Terlapor dinonaktifkan dari tugas yang berhubungan dengan santri"
        : tindakan === "pisah"
          ? "Terlapor anak dipisahkan dari korban"
          : "Tindakan administratif sementara tidak diperlukan";
    const note = [hidden ? "Atas keputusan yayasan bersama Kankemenag." : "", catatan.trim()].filter(Boolean).join(" ") || undefined;
    const pelindungan =
      tindakan !== "tidak" && !record.pelindungan.nonaktif?.doneAt
        ? { ...record.pelindungan, nonaktif: { doneAt: at, note: label } }
        : record.pelindungan;
    commitCase(
      record,
      {
        stages: withStage(record, "tindakan-sementara", tindakan === "tidak" ? { skippedReason: catatan.trim() } : { completedAt: at, note }),
        pelindungan,
        ...withKronologi(record, { at, kegiatan: label, pelaksana: hidden ? `${user.name} (mencatat keputusan yayasan dan Kankemenag)` : user.name, hasil: note }),
      },
      { actor: user, reason: "Tindakan administratif sementara" }
    );
    toast.success("Tindakan sementara dicatat.", { description: "Pengamanan, bukan penghukuman (juknis Bab VI A5)." });
    onOpenChange(false);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={hidden ? "Catat keputusan yayasan dan Kankemenag" : "Catat tindakan administratif sementara"}
      description="Tahap 7 Tabel 5.2: penonaktifan terlapor dari tugas yang berhubungan dengan santri, sebagai pengamanan dan bukan penghukuman."
      onSubmit={submit}
    >
      <RadioField
        id="tindakan-pilihan"
        label="Tindakan"
        value={tindakan}
        onChange={setTindakan}
        layout="stack"
        required
        options={[
          ...(anak
            ? [{ value: "pisah" as const, label: "Terlapor anak dipisahkan dari korban", description: "Pelaku anak tidak distigmatisasi, tetapi dipisahkan dari korban (Tabel 6.1)." }]
            : [{ value: "nonaktif" as const, label: "Terlapor dinonaktifkan dari tugas yang berhubungan dengan santri" }]),
          { value: "tidak" as const, label: "Tidak diperlukan", description: "Mis. pelanggaran ringan yang cukup dengan pengalihan tugas." },
        ]}
      />
      <DateTimeFields idPrefix="tindakan" dateLabel="Tanggal berlaku" date={date} time={time} onDate={setDate} onTime={setTime} error={errors.waktu} required />
      <TextAreaField
        id="tindakan-catatan"
        label={tindakan === "tidak" ? "Alasan" : "Catatan"}
        value={catatan}
        onChange={setCatatan}
        required={tindakan === "tidak"}
        error={errors.catatan}
        maxLength={LIMITS.catatan}
      />
    </FormDialog>
  );
}
