"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CheckCircleIcon, InfoIcon, LockIcon, SendIcon } from "@/components/icons";
import { DueBadge } from "@/components/features/himayah/deadline-badge";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import {
  CASE_STATUS_LABEL,
  STATUS_HUKUM_LABEL,
  TERLAPOR_LABEL,
  isSevere,
  obligationsOf,
  type CaseRecord,
} from "@/lib/himayah/cases";
import { logAccess } from "@/lib/himayah/demo-store";
import { DEMO_PESANTREN, DEMO_WILAYAH, PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { TINGKAT_SANKSI_LABEL } from "@/lib/himayah/demo/safelapor";
import { BENTUK_KEKERASAN, LAYANAN_RUJUKAN, PELINDUNGAN_SEGERA } from "@/lib/himayah/juknis";
import { addWorkdays } from "@/lib/himayah/workdays";
import { formatDateId } from "@/lib/formatters";
import { commitCase, kualifikasiOf, withKronologi, withStage, type CaseTabProps } from "./case-logic";

interface ReportItem {
  id: string;
  title: string;
  dasar: string;
  dueAt?: string;
  sentAt?: string;
  /** Laporan per kasus ke Kankemenag dan Kanwil, atau cukup lewat laporan semesteran agregat */
  kind: "kasus" | "semesteran";
  waiting?: string;
}

function reportItems(record: CaseRecord, laporanSemesteranAt: string | undefined): ReportItem[] {
  const items: ReportItem[] = obligationsOf(record, PESANTREN_CALENDAR).map((item) => ({
    id: item.id,
    title: item.title,
    dasar: item.dasar,
    dueAt: item.dueAt,
    sentAt: item.sentAt,
    kind: "kasus",
  }));
  const decidedAt = record.stages.keputusan?.completedAt;
  const dueAt = decidedAt ? addWorkdays(decidedAt, 7, PESANTREN_CALENDAR) : undefined;
  if (isSevere(record)) {
    items.push({
      id: "akhir",
      title: "Laporan akhir sesudah keputusan",
      dasar: "Tabel 5.2 tahap 11: 7 hari kerja sesudah keputusan administrasi",
      dueAt,
      sentAt: record.laporanBerat?.akhirSentAt,
      kind: "kasus",
      waiting: decidedAt ? undefined : "Menunggu keputusan",
    });
  } else {
    items.push({
      id: "semesteran",
      title: "Masuk laporan semesteran",
      dasar: "Bukan kasus berat: dilaporkan dalam angka agregat tanpa identitas (Bab VIII C3)",
      dueAt,
      sentAt: laporanSemesteranAt,
      kind: "semesteran",
      waiting: decidedAt ? undefined : "Menunggu keputusan",
    });
  }
  return items;
}

/** Isi laporan ke Kankemenag dan Kanwil: nomor kasus, kualifikasi, tindakan, dan rujukan, tanpa identitas korban. */
function ReportPreview({ record, item, extrasTingkat }: { record: CaseRecord; item: ReportItem; extrasTingkat?: string }) {
  const tindakan = PELINDUNGAN_SEGERA.filter((entry) => record.pelindungan[entry.id]?.doneAt).map((entry) => entry.title);
  if (record.stages["tindakan-sementara"]?.completedAt) tindakan.push("Tindakan administratif sementara terhadap terlapor");
  if (record.stages.pemeriksaan?.completedAt) tindakan.push("Pemeriksaan internal selesai");
  if (extrasTingkat) tindakan.push(`Keputusan: ${extrasTingkat.toLowerCase()}`);
  const hukum = record.statusHukum?.at(-1);
  const rows: [string, ReactNode][] = [
    ["Kepada", `${DEMO_WILAYAH.kankemenag}; ${DEMO_WILAYAH.kanwil}`],
    ["Dari", `${DEMO_PESANTREN.nama} (NSPP ${DEMO_PESANTREN.nspp})`],
    ["Jenis laporan", item.title],
    ["Nomor kasus", record.id],
    ["Diterima", formatDateId(record.receivedAt)],
    ["Kualifikasi", kualifikasiOf(record.kualifikasi)?.title ?? "Belum diasesmen"],
    ["Bentuk", record.bentuk.map((id) => BENTUK_KEKERASAN.find((entry) => entry.id === id)?.title ?? id).join(", ") || "—"],
    ["Ringkasan tersamar", record.ringkasan],
    ["Kedudukan terlapor", TERLAPOR_LABEL[record.terlapor.kedudukan]],
    ["Tindakan yang diambil", tindakan.length ? tindakan.map((item, index) => (index ? item.charAt(0).toLowerCase() + item.slice(1) : item)).join("; ") : "—"],
    [
      "Rujukan",
      record.rujukan.length
        ? record.rujukan.map((entry) => `${LAYANAN_RUJUKAN.find((layanan) => layanan.id === entry.layanan)?.title ?? entry.layanan}: ${entry.nama}`).join("; ")
        : "—",
    ],
    ...(hukum ? [["Status hukum", `${STATUS_HUKUM_LABEL[hukum.tahap]}, ${formatDateId(hukum.at)}`] as [string, ReactNode]] : []),
    ["Status penanganan", CASE_STATUS_LABEL[record.status]],
  ];
  return (
    <div className="space-y-3">
      <dl className="divide-y divide-border/60 rounded-xl border border-border text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 px-3 py-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Alert
        tone="success"
        size="sm"
        icon={LockIcon}
        description="Tanpa nama, inisial, kelas, asrama, atau uraian kata-kata korban. Kankemenag dan Kanwil hanya menerima nomor kasus (PRD bagian 3 dan 8)."
      />
    </div>
  );
}

/**
 * Kewajiban lapor ke Kankemenag dan Kanwil (LP-13): laporan kejadian kasus berat 7 hari kerja sejak
 * kualifikasi, laporan perkembangan 7 hari sesudah tiap penetapan status hukum, dan laporan tahap 11
 * sesudah keputusan. Pratinjau memastikan tidak ada identitas korban yang ikut terkirim.
 */
export function TabPelaporan({ record, extras, perms, user, onOpenTab }: CaseTabProps) {
  const items = reportItems(record, extras.laporanSemesteranAt);
  const [sending, setSending] = useState<ReportItem | null>(null);
  const [marking, setMarking] = useState(false);
  const tinjauan = extras.lingkungan?.tinjauan;
  const putusan = extras.keputusanSanksi?.putusan;

  const send = () => {
    if (!sending) return;
    let patch: Parameters<typeof commitCase>[1] = {};
    if (sending.id === "kejadian") patch = { laporanBerat: { ...record.laporanBerat, kejadianSentAt: DEMO_NOW_ISO } };
    else if (sending.id === "akhir") {
      patch = {
        laporanBerat: { ...record.laporanBerat, akhirSentAt: DEMO_NOW_ISO },
        stages: withStage(record, "pelaporan", { completedAt: DEMO_NOW_ISO, note: "Laporan akhir dikirim ke Kankemenag dan Kanwil." }),
      };
    } else if (sending.id.startsWith("hukum-")) {
      const tahap = sending.id.slice("hukum-".length);
      patch = { statusHukum: (record.statusHukum ?? []).map((step) => (step.tahap === tahap && !step.dilaporkanAt ? { ...step, dilaporkanAt: DEMO_NOW_ISO } : step)) };
    }
    commitCase(record, { ...patch, ...withKronologi(record, { kegiatan: `${sending.title} dikirim ke Kankemenag dan Kanwil`, pelaksana: user.name, hasil: "Dengan nomor kasus, tanpa identitas korban." }) });
    logAccess({ actorName: user.name, actorRole: user.role, caseId: record.id, action: "kirim-laporan", reason: `${sending.title} ke Kankemenag dan Kanwil` });
    toast.success(`${sending.title} ${record.id} terkirim.`, {
      description: `Diterima ${DEMO_WILAYAH.kankemenag} dan ${DEMO_WILAYAH.kanwil}. Notifikasi email dan WhatsApp hanya berisi ajakan membuka HIMAYAH.`,
    });
    setSending(null);
  };

  const markSemesteran = () => {
    commitCase(
      record,
      {
        laporanSemesteranAt: DEMO_NOW_ISO,
        stages: withStage(record, "pelaporan", { completedAt: DEMO_NOW_ISO, note: "Masuk laporan semesteran (agregat); tanpa laporan per kasus." }),
        ...withKronologi(record, { kegiatan: "Kasus masuk laporan semesteran (agregat)", pelaksana: user.name }),
      },
      { actor: user, reason: "Pelaporan tahap 11 lewat laporan semesteran" }
    );
    toast.success("Kasus masuk laporan semesteran.", { description: "Kankemenag menerima angkanya saja, tanpa nomor kasus." });
    setMarking(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeading
          icon={SendIcon}
          title="Kewajiban Lapor ke Kankemenag dan Kanwil"
          description="Satu-satunya jalur yang membawa informasi kasus ke Kemenag, dan itu pun hanya dengan nomor kasus (PRD bagian 3)."
        />
        <CardContent>
          <ul className="divide-y divide-border/60">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.dasar}</p>
                  {item.dueAt ? <p className="text-xs text-muted-foreground">Jatuh tempo {formatDateId(item.dueAt, true)}</p> : null}
                  {item.sentAt ? (
                    <p className="text-xs text-success">
                      {item.kind === "semesteran" ? "Masuk laporan semesteran" : "Terkirim"} {formatDateId(item.sentAt, true)}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {item.waiting && !item.sentAt ? (
                    <Badge variant="muted">{item.waiting}</Badge>
                  ) : item.dueAt ? (
                    <DueBadge dueAt={item.dueAt} doneAt={item.sentAt} />
                  ) : null}
                  {!item.sentAt && !item.waiting ? (
                    perms.pelaporan ? (
                      item.kind === "semesteran" ? (
                        <Button type="button" size="xs" onClick={() => setMarking(true)}>
                          Tandai masuk laporan semesteran
                        </Button>
                      ) : (
                        <Button type="button" size="xs" onClick={() => setSending(item)}>
                          Kirim laporan
                        </Button>
                      )
                    ) : (
                      <span className="text-xs text-muted-foreground">Dikirim Ketua Satgas atau pimpinan.</span>
                    )
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeading icon={CheckCircleIcon} title="Evaluasi Perbaikan Sistem" description="Tahap 11 Tabel 5.2 juga mencakup evaluasi perbaikan sistem lewat tinjauan pascakasus." />
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            {tinjauan
              ? `Tinjauan pascakasus selesai ${formatDateId(tinjauan.at)}; RTL perbaikan sistem ${tinjauan.rtlAt ? "sudah dibuat" : "belum dibuat"}.`
              : "Tinjauan pascakasus belum diisi."}
          </p>
          <Button type="button" size="sm" variant="outline" onClick={() => onOpenTab("pemulihan")}>
            Buka pemulihan lingkungan
          </Button>
        </CardContent>
      </Card>

      <Alert tone="info" size="sm" icon={InfoIcon}>
        <p>
          Notifikasi email dan WhatsApp ke Kankemenag dan Kanwil tidak memuat nomor atau rincian kasus; isi laporan dibuka di
          HIMAYAH dan pembukaannya tercatat. <JuknisRef>Bab VIII C4</JuknisRef>
        </p>
      </Alert>

      {sending ? (
        <FormDialog
          open
          onOpenChange={(open) => !open && setSending(null)}
          title={`Kirim ${sending.title.toLowerCase()}?`}
          description="Periksa isi laporan sebelum dikirim. Laporan yang sudah terkirim tidak bisa ditarik kembali."
          submitLabel="Kirim laporan"
          onSubmit={send}
        >
          <ReportPreview record={record} item={sending} extrasTingkat={putusan ? TINGKAT_SANKSI_LABEL[putusan.tingkat] : undefined} />
        </FormDialog>
      ) : null}

      <ConfirmDialog
        open={marking}
        onOpenChange={setMarking}
        title="Tandai masuk laporan semesteran?"
        description={`${record.id} bukan kasus berat, jadi dilaporkan dalam angka agregat di laporan semesteran tanpa nomor kasus. Langkah Pelaporan ditandai selesai.`}
        confirmLabel="Tandai"
        onConfirm={markSemesteran}
      />
    </div>
  );
}
