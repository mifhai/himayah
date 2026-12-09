"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ComboboxField, RadioField, SelectField, TextAreaField, TextField } from "@/components/form";
import { HistoryIcon, InfoIcon, LinkIcon, PlusIcon, WarningIcon } from "@/components/icons";
import { DueBadge } from "@/components/features/himayah/deadline-badge";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormDialog } from "@/components/ui/form-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Timeline } from "@/components/ui/timeline";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { STATUS_HUKUM_LABEL, obligationsOf, type CaseRecord, type StatusHukumTahap } from "@/lib/himayah/cases";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { jenisRujukan, type JenisRujukanId } from "@/lib/himayah/demo/rujukan";
import { LAYANAN_RUJUKAN, type LayananRujukanId } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { LIMITS, commitCase, toWibIso, wajibLaporPolisi, wibDate, wibTime, withKronologi, type CaseTabProps } from "./case-logic";
import { DateTimeFields } from "./case-shared";
import { useSafelaporDemo } from "./safelapor-store";

type RujukanStatus = CaseRecord["rujukan"][number]["status"];

const RUJUKAN_STATUS_LABEL: Record<RujukanStatus, string> = {
  dikirim: "Dikirim",
  diterima: "Diterima layanan",
  selesai: "Selesai",
};

const RUJUKAN_STATUS_TONE: Record<RujukanStatus, "info" | "success" | "done"> = {
  dikirim: "info",
  diterima: "success",
  selesai: "done",
};

const HUKUM_OPTIONS = (Object.keys(STATUS_HUKUM_LABEL) as StatusHukumTahap[]).map((value) => ({ value, label: STATUS_HUKUM_LABEL[value] }));

function layananTitle(id: LayananRujukanId): string {
  return LAYANAN_RUJUKAN.find((item) => item.id === id)?.title ?? id;
}

/**
 * Rujukan layanan (LP-16; Tabel 5.2 tahap 5; Tabel 6.2): pesantren bukan lembaga layanan korban, jadi
 * tugasnya memastikan korban sampai ke layanan yang berkompeten. Dugaan tindak pidana wajib dilaporkan ke
 * kepolisian dan dirujuk ke UPTD PPA; perkembangan proses hukumnya dilacak untuk laporan 7 hari.
 */
export function TabRujukan({ record, perms, user, onOpenTab }: CaseTabProps) {
  const { direktori } = useSafelaporDemo();
  const wajib = wajibLaporPolisi(record);
  const hasPolisi = record.rujukan.some((item) => item.layanan === "polisi");
  const hasUptd = record.rujukan.some((item) => item.layanan === "uptd");
  const asesmenDone = !!record.stages.asesmen?.completedAt;
  const stage = record.stages.rujukan;
  const canComplete = asesmenDone && record.rujukan.length > 0 && (!wajib || (hasPolisi && hasUptd));
  const hukumObligations = obligationsOf(record, PESANTREN_CALENDAR).filter((item) => item.id.startsWith("hukum-"));
  const showHukum = wajib || hasPolisi || (record.statusHukum?.length ?? 0) > 0;

  // Dialog tambah rujukan
  const [adding, setAdding] = useState(false);
  const [sumber, setSumber] = useState<"direktori" | "lain">("direktori");
  const [entryId, setEntryId] = useState("");
  const [layanan, setLayanan] = useState<LayananRujukanId | "">("");
  const [nama, setNama] = useState("");
  const [status, setStatus] = useState<RujukanStatus>("dikirim");
  const [date, setDate] = useState(wibDate());
  const [time, setTime] = useState(wibTime());
  const [errors, setErrors] = useState<{ entry?: string; layanan?: string; nama?: string; waktu?: string }>({});

  // Dialog lain
  const [skipping, setSkipping] = useState(false);
  const [skipReason, setSkipReason] = useState("");
  const [skipError, setSkipError] = useState<string>();
  const [hukumOpen, setHukumOpen] = useState(false);
  const [tahap, setTahap] = useState<StatusHukumTahap | "">("");
  const [hukumDate, setHukumDate] = useState(wibDate());
  const [hukumTime, setHukumTime] = useState(wibTime());
  const [hukumErrors, setHukumErrors] = useState<{ tahap?: string; waktu?: string }>({});

  const openAdd = (jenis?: JenisRujukanId) => {
    const preset = jenis ? direktori.find((entry) => entry.jenis === jenis) : undefined;
    setSumber("direktori");
    setEntryId(preset?.id ?? "");
    setLayanan("");
    setNama("");
    setStatus("dikirim");
    setDate(wibDate());
    setTime(wibTime());
    setErrors({});
    setAdding(true);
  };

  const saveRujukan = () => {
    const at = toWibIso(date, time);
    const entry = direktori.find((item) => item.id === entryId);
    const next: typeof errors = {};
    if (sumber === "direktori" && !entry) next.entry = "Pilih lembaga dari direktori.";
    if (sumber === "lain" && !layanan) next.layanan = "Pilih jenis layanan.";
    if (sumber === "lain" && !nama.trim()) next.nama = "Tulis nama lembaga.";
    if (!at) next.waktu = "Isi tanggal dan jam, mis. 09.00.";
    setErrors(next);
    if (Object.keys(next).length || !at) return;

    const layananId: LayananRujukanId = sumber === "direktori" && entry ? jenisRujukan(entry.jenis).layanan : (layanan as LayananRujukanId);
    const namaLembaga = sumber === "direktori" && entry ? entry.nama : nama.trim();
    const rujukan = [...record.rujukan, { layanan: layananId, nama: namaLembaga, at, status }];
    const polisiNext = rujukan.some((item) => item.layanan === "polisi");
    const uptdNext = rujukan.some((item) => item.layanan === "uptd");
    const complete = asesmenDone && !stage?.completedAt && (!wajib || (polisiNext && uptdNext));
    commitCase(
      record,
      {
        rujukan,
        ...(complete ? { stages: { ...record.stages, rujukan: { ...stage, completedAt: at, skippedReason: undefined } } } : {}),
        ...withKronologi(record, { at, kegiatan: `Rujukan ke ${namaLembaga}`, pelaksana: user.name, hasil: `${layananTitle(layananId)}; status ${RUJUKAN_STATUS_LABEL[status].toLowerCase()}.` }),
      },
      { actor: user, reason: `Rujukan ke ${namaLembaga}` }
    );
    toast.success(`Rujukan ke ${namaLembaga} dicatat.`, {
      description: complete ? "Langkah Rujukan selesai." : wajib && !(polisiNext && uptdNext) ? "Dugaan tindak pidana: kepolisian dan UPTD PPA keduanya wajib." : undefined,
    });
    setAdding(false);
  };

  const changeStatus = (index: number, value: RujukanStatus) => {
    const item = record.rujukan[index]!;
    const rujukan = record.rujukan.map((entry, i) => (i === index ? { ...entry, status: value } : entry));
    commitCase(record, {
      rujukan,
      ...withKronologi(record, { kegiatan: `Status rujukan ${item.nama}: ${RUJUKAN_STATUS_LABEL[value].toLowerCase()}`, pelaksana: user.name }),
    });
    toast.success(`Status rujukan ${item.nama}: ${RUJUKAN_STATUS_LABEL[value].toLowerCase()}.`);
  };

  const completeStage = () => {
    commitCase(
      record,
      {
        stages: { ...record.stages, rujukan: { ...stage, completedAt: DEMO_NOW_ISO, skippedReason: undefined } },
        ...withKronologi(record, { kegiatan: "Langkah rujukan dinyatakan selesai", pelaksana: user.name, hasil: `${record.rujukan.length} rujukan tercatat.` }),
      },
      { actor: user, reason: "Langkah rujukan selesai" }
    );
    toast.success("Langkah Rujukan selesai.");
  };

  const saveSkip = () => {
    if (!skipReason.trim()) {
      setSkipError("Tulis alasan rujukan tidak diperlukan.");
      return;
    }
    commitCase(
      record,
      {
        stages: { ...record.stages, rujukan: { ...stage, skippedReason: skipReason.trim() } },
        ...withKronologi(record, { kegiatan: "Rujukan layanan luar tidak diperlukan", pelaksana: user.name, hasil: skipReason.trim() }),
      },
      { actor: user, reason: "Rujukan tidak diperlukan" }
    );
    toast.success("Langkah Rujukan ditandai tidak diperlukan.");
    setSkipping(false);
  };

  const saveHukum = () => {
    const at = toWibIso(hukumDate, hukumTime);
    const next: typeof hukumErrors = {};
    if (!tahap) next.tahap = "Pilih perkembangan proses hukum.";
    if (!at) next.waktu = "Isi tanggal dan jam, mis. 09.00.";
    setHukumErrors(next);
    if (Object.keys(next).length || !at || !tahap) return;
    const statusHukum = [...(record.statusHukum ?? []), { tahap, at }].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    commitCase(
      record,
      {
        statusHukum,
        ...withKronologi(record, { at, kegiatan: `Proses hukum: ${STATUS_HUKUM_LABEL[tahap].toLowerCase()}`, pelaksana: user.name }),
      },
      { actor: user, reason: `Status hukum: ${STATUS_HUKUM_LABEL[tahap]}` }
    );
    const wajibLapor = tahap === "tersangka" || tahap === "terdakwa" || tahap === "putusan";
    toast.success(`${STATUS_HUKUM_LABEL[tahap]} dicatat.`, {
      description: wajibLapor ? `Laporan perkembangan ke Kankemenag dan Kanwil paling lama ${formatDateId(new Date(Date.parse(at) + 7 * 24 * 3600 * 1000).toISOString())}.` : undefined,
      action: wajibLapor ? { label: "Buka Pelaporan", onClick: () => onOpenTab("pelaporan") } : undefined,
    });
    setHukumOpen(false);
  };

  const comboOptions = direktori.map((entry) => ({
    value: entry.id,
    label: `${entry.nama} · ${jenisRujukan(entry.jenis).title}`,
    keywords: `${entry.nama} ${jenisRujukan(entry.jenis).title}`,
  }));

  return (
    <div className="space-y-4">
      {wajib && !(hasPolisi && hasUptd) ? (
        <Alert
          tone="danger"
          icon={WarningIcon}
          title="Dugaan tindak pidana: rujukan wajib belum lengkap"
          action={
            perms.rujukan ? (
              <div className="flex flex-wrap gap-2">
                {!hasPolisi ? (
                  <Button type="button" size="xs" onClick={() => openAdd("polisi")}>
                    Rujuk ke kepolisian
                  </Button>
                ) : null}
                {!hasUptd ? (
                  <Button type="button" size="xs" onClick={() => openAdd("uptd-kab")}>
                    Rujuk ke UPTD PPA
                  </Button>
                ) : null}
              </div>
            ) : null
          }
        >
          <p className="opacity-90">
            Wajib dilaporkan kepada kepolisian (Unit PPA) dan dirujuk ke UPTD PPA. Penundaan dengan alasan menjaga nama
            baik lembaga adalah larangan penanganan. <JuknisRef>Tabel 6.1; Bab VI D7</JuknisRef>
          </p>
        </Alert>
      ) : null}

      <Card>
        <CardHeading
          icon={LinkIcon}
          title="Rujukan Layanan"
          description="Dikirim lewat kanal resmi lembaga. Mitra rujukan belum punya akun HIMAYAH, jadi setiap rujukan dicatat di sini."
          actions={
            perms.rujukan ? (
              <Button type="button" size="sm" onClick={() => openAdd()}>
                <PlusIcon size={16} />
                Tambah rujukan
              </Button>
            ) : null
          }
        />
        <CardContent className="space-y-3">
          {record.rujukan.length === 0 ? (
            <EmptyState framed icon={LinkIcon}>
              {stage?.skippedReason ? `Rujukan tidak diperlukan: ${stage.skippedReason}` : "Belum ada rujukan untuk kasus ini."}
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border/60 rounded-xl border border-border">
              {record.rujukan.map((item, index) => (
                <li key={`${item.nama}-${item.at}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.nama}</p>
                    <p className="text-xs text-muted-foreground">
                      {layananTitle(item.layanan)} · dikirim {formatDateId(item.at, true)}
                    </p>
                  </div>
                  {perms.rujukan ? (
                    <Select value={item.status} onValueChange={(value) => changeStatus(index, value as RujukanStatus)}>
                      <SelectTrigger className="w-44" aria-label={`Status rujukan ${item.nama}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(RUJUKAN_STATUS_LABEL) as RujukanStatus[]).map((value) => (
                          <SelectItem key={value} value={value}>
                            {RUJUKAN_STATUS_LABEL[value]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant={RUJUKAN_STATUS_TONE[item.status]}>{RUJUKAN_STATUS_LABEL[item.status]}</Badge>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Langkah Rujukan:</span>
            {stage?.completedAt ? (
              <Badge variant="success">Selesai {formatDateId(stage.completedAt, true)}</Badge>
            ) : stage?.skippedReason ? (
              <Badge variant="muted">Tidak diperlukan</Badge>
            ) : (
              <Badge variant="warning">{asesmenDone ? "Belum selesai" : "Menunggu asesmen"}</Badge>
            )}
            {perms.rujukan && canComplete && !stage?.completedAt ? (
              <Button type="button" size="xs" variant="outline" onClick={completeStage}>
                Tandai langkah rujukan selesai
              </Button>
            ) : null}
            {perms.rujukan && !stage?.completedAt && !stage?.skippedReason && record.rujukan.length === 0 ? (
              wajib ? (
                <span className="text-xs text-muted-foreground">Tidak bisa dilewati untuk dugaan tindak pidana.</span>
              ) : (
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setSkipReason("");
                    setSkipError(undefined);
                    setSkipping(true);
                  }}
                >
                  Rujukan tidak diperlukan
                </Button>
              )
            ) : null}
          </div>
          {!asesmenDone && record.rujukan.length > 0 ? (
            <p className="text-xs text-muted-foreground">Rujukan sebelum asesmen (mis. medis segera) sudah dicatat; langkah Rujukan diselesaikan sesudah asesmen.</p>
          ) : null}
        </CardContent>
      </Card>

      {showHukum ? (
        <Card>
          <CardHeading
            icon={HistoryIcon}
            title="Status Hukum"
            description="Satgas memantau proses hukum yang dijalani terlapor (Bab V D2h). Setiap penetapan tersangka, terdakwa, dan putusan wajib dilaporkan ke Kankemenag dan Kanwil paling lama 7 hari."
            actions={
              perms.rujukan ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTahap("");
                    setHukumDate(wibDate());
                    setHukumTime(wibTime());
                    setHukumErrors({});
                    setHukumOpen(true);
                  }}
                >
                  Catat perkembangan
                </Button>
              ) : null
            }
          />
          <CardContent className="space-y-4">
            {record.statusHukum?.length ? (
              <Timeline
                items={record.statusHukum.map((step, index) => ({
                  id: `${step.tahap}-${index}`,
                  icon: HistoryIcon,
                  tone: step.tahap === "tersangka" || step.tahap === "terdakwa" || step.tahap === "putusan" ? "severe" : "info",
                  title: STATUS_HUKUM_LABEL[step.tahap],
                  meta: formatDateId(step.at, true),
                }))}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada perkembangan proses hukum yang dicatat.</p>
            )}
            {hukumObligations.length ? (
              <ul className="space-y-2">
                {hukumObligations.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                    <span>
                      {item.title}
                      <span className="block text-xs text-muted-foreground">
                        Jatuh tempo {formatDateId(item.dueAt, true)} · {item.dasar}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      <DueBadge dueAt={item.dueAt} doneAt={item.sentAt} />
                      {!item.sentAt ? (
                        <Button type="button" size="xs" variant="outline" onClick={() => onOpenTab("pelaporan")}>
                          Kirim di Pelaporan
                        </Button>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="text-xs text-muted-foreground">
              Juknis juga mewajibkan laporan sesudah terpidana bebas murni atau bersyarat dari lembaga pemasyarakatan; tahap itu
              belum ada di pilihan status hukum. <JuknisRef>Tabel 5.2 tahap 11</JuknisRef>
            </p>
          </CardContent>
        </Card>
      ) : null}

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Tambah rujukan"
        description="Pilih lembaga dari direktori layanan rujukan Kabupaten Bogor, atau tulis lembaga lain."
        submitLabel="Catat rujukan"
        onSubmit={saveRujukan}
      >
        <RadioField
          id="rujukan-sumber"
          label="Lembaga"
          value={sumber}
          onChange={(value) => {
            setSumber(value);
            setErrors({});
          }}
          options={[
            { value: "direktori", label: "Dari direktori" },
            { value: "lain", label: "Lembaga lain" },
          ]}
        />
        {sumber === "direktori" ? (
          <ComboboxField
            id="rujukan-direktori"
            label="Lembaga layanan"
            value={entryId}
            onChange={(value) => {
              setEntryId(value);
              setErrors((current) => ({ ...current, entry: undefined }));
            }}
            options={comboOptions}
            required
            error={errors.entry}
            searchPlaceholder="Cari lembaga…"
            emptyText="Lembaga tidak ditemukan."
            hint="Direktori diperbarui di menu Layanan Rujukan."
          />
        ) : (
          <>
            <SelectField
              id="rujukan-layanan"
              label="Jenis layanan (Tabel 6.2)"
              value={layanan}
              onChange={(value) => {
                setLayanan(value);
                setErrors((current) => ({ ...current, layanan: undefined }));
              }}
              options={LAYANAN_RUJUKAN.map((item) => ({ value: item.id, label: item.title }))}
              required
              error={errors.layanan}
            />
            <TextField
              id="rujukan-nama"
              label="Nama lembaga"
              value={nama}
              onChange={(value) => {
                setNama(value);
                setErrors((current) => ({ ...current, nama: undefined }));
              }}
              required
              error={errors.nama}
              maxLength={LIMITS.singkat}
            />
          </>
        )}
        <DateTimeFields idPrefix="rujukan" dateLabel="Tanggal dirujuk" date={date} time={time} onDate={setDate} onTime={setTime} error={errors.waktu} required />
        <RadioField
          id="rujukan-status"
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "dikirim", label: "Dikirim" },
            { value: "diterima", label: "Diterima layanan" },
          ]}
        />
        <Alert
          tone="info"
          size="sm"
          icon={InfoIcon}
          description="Kirim lewat kanal resmi lembaga. Identitas korban tidak dibagikan lewat kanal pesan umum (juknis Bab VIII D3)."
        />
      </FormDialog>

      <FormDialog open={skipping} onOpenChange={setSkipping} title="Rujukan tidak diperlukan?" description="Mis. pendampingan cukup oleh guru BK pesantren." submitLabel="Simpan" onSubmit={saveSkip}>
        <TextAreaField
          id="rujukan-tidak-perlu"
          label="Alasan"
          value={skipReason}
          onChange={(value) => {
            setSkipReason(value);
            setSkipError(undefined);
          }}
          required
          error={skipError}
          maxLength={LIMITS.alasan}
        />
      </FormDialog>

      <FormDialog open={hukumOpen} onOpenChange={setHukumOpen} title="Catat perkembangan proses hukum" onSubmit={saveHukum}>
        <SelectField id="hukum-tahap" label="Perkembangan" value={tahap} onChange={setTahap} options={HUKUM_OPTIONS} required error={hukumErrors.tahap} />
        <DateTimeFields idPrefix="hukum" dateLabel="Tanggal penetapan" date={hukumDate} time={hukumTime} onDate={setHukumDate} onTime={setHukumTime} error={hukumErrors.waktu} required />
      </FormDialog>
    </div>
  );
}
