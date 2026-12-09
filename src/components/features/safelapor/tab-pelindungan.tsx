"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SelectField, TextAreaField } from "@/components/form";
import { CheckCircleIcon, CircleIcon, ClockIcon, ShieldCheckIcon, WarningIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import { Progress } from "@/components/ui/progress";
import { DEMO_NOW_ISO, MS, formatDueIn } from "@/lib/himayah/clock";
import type { CaseRecord } from "@/lib/himayah/cases";
import { jenisRujukan } from "@/lib/himayah/demo/rujukan";
import { PELINDUNGAN_SEGERA, type PelindunganSegeraId } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  LIMITS,
  commitCase,
  formatJamMenit,
  terlaporAnak,
  toWibIso,
  wajibLaporPolisi,
  wibDate,
  wibTime,
  withKronologi,
  type CaseTabProps,
} from "./case-logic";
import { DateTimeFields } from "./case-shared";
import { useSafelaporDemo } from "./safelapor-store";

type Mode = "selesai" | "tidak" | "pengecualian";

interface DialogState {
  item: PelindunganSegeraId;
  mode: Mode;
}

/** Keterangan khusus butir menurut jalur kasus. */
function itemNote(record: CaseRecord, id: PelindunganSegeraId): string | null {
  if (id === "nonaktif" && record.disembunyikanDariPimpinan) return "Terlapor pimpinan: penonaktifan diputuskan yayasan bersama Kankemenag, lalu dicatat Ketua Satgas.";
  if (id === "nonaktif" && terlaporAnak(record)) return "Terlapor anak: tidak dinonaktifkan, tetapi dipisahkan dari korban tanpa distigmatisasi.";
  if (id === "medis" && record.bentuk.includes("seksual")) return "Dugaan kekerasan seksual: rujuk medis sesegera mungkin untuk pencegahan kehamilan, penanganan infeksi, dan bukti medis.";
  if (id === "aph" && wajibLaporPolisi(record)) return "Wajib: peristiwa diduga tindak pidana.";
  return null;
}

/**
 * Daftar periksa pelindungan segera 1 × 24 jam (LP-11; juknis Bab VI A): enam butir yang dikerjakan tanpa
 * menunggu kepastian pembuktian. Butir pertama yang dikerjakan menandai laporan sudah ditindaklanjuti.
 */
export function TabPelindungan({ record, stages, perms, user }: CaseTabProps) {
  const { direktori } = useSafelaporDemo();
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [date, setDate] = useState(wibDate());
  const [time, setTime] = useState(wibTime());
  const [catatan, setCatatan] = useState("");
  const [lembaga, setLembaga] = useState("");
  const [errors, setErrors] = useState<{ waktu?: string; catatan?: string; lembaga?: string }>({});

  const stage = stages.find((item) => item.def.id === "pelindungan");
  const resolved = PELINDUNGAN_SEGERA.filter((item) => record.pelindungan[item.id]?.doneAt || record.pelindungan[item.id]?.tidakBerlaku).length;
  const completedAt = record.stages.pelindungan?.completedAt;
  const dueAt = stage?.dueAt ?? new Date(Date.parse(record.receivedAt) + 24 * MS.HOUR).toISOString();
  const overdue = !completedAt && Date.parse(dueAt) < Date.parse(DEMO_NOW_ISO);
  const soon = !completedAt && !overdue && Date.parse(dueAt) - Date.parse(DEMO_NOW_ISO) < 6 * MS.HOUR;

  const layananOptions = direktori
    .filter((entry) => ["uptd-kab", "uptd-prov", "dinas", "sapa"].includes(entry.jenis))
    .map((entry) => ({ value: entry.nama, label: `${entry.nama} · ${jenisRujukan(entry.jenis).title}` }));

  const openDialog = (item: PelindunganSegeraId, mode: Mode) => {
    const current = record.pelindungan[item];
    setDialog({ item, mode });
    setDate(wibDate(current?.doneAt ?? DEMO_NOW_ISO));
    setTime(wibTime(current?.doneAt ?? DEMO_NOW_ISO));
    setCatatan(mode === "tidak" ? (current?.tidakBerlaku ?? "") : mode === "selesai" ? (current?.note ?? "") : "");
    setLembaga("");
    setErrors({});
  };

  const save = () => {
    if (!dialog) return;
    const { item, mode } = dialog;
    const def = PELINDUNGAN_SEGERA.find((entry) => entry.id === item)!;
    const at = toWibIso(date, time);
    const next: typeof errors = {};
    if (mode !== "tidak" && !at) next.waktu = "Isi tanggal dan jam, mis. 09.00.";
    if ((mode === "tidak" || mode === "pengecualian") && !catatan.trim()) next.catatan = "Alasan wajib diisi.";
    if (mode === "pengecualian" && !lembaga) next.lembaga = "Pilih lembaga layanan yang diberi tahu.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const when = at ?? DEMO_NOW_ISO;
    const noteText =
      mode === "pengecualian" ? `Pengecualian Bab VI A4: diberitahukan kepada ${lembaga}. ${catatan.trim()}` : catatan.trim() || undefined;
    const value = mode === "tidak" ? { tidakBerlaku: catatan.trim() } : { doneAt: when, note: noteText };
    const pelindungan = { ...record.pelindungan, [item]: value };
    const allResolved = PELINDUNGAN_SEGERA.every((entry) => pelindungan[entry.id]?.doneAt || pelindungan[entry.id]?.tidakBerlaku);
    const previous = record.stages.pelindungan ?? {};
    const startedAt = previous.startedAt ?? (mode === "tidak" ? undefined : when);
    let stagesNext: CaseRecord["stages"] = {
      ...record.stages,
      pelindungan: { ...previous, startedAt, completedAt: allResolved ? (previous.completedAt ?? DEMO_NOW_ISO) : previous.completedAt },
    };
    const tindakan = record.stages["tindakan-sementara"];
    if (item === "nonaktif" && mode === "selesai" && !tindakan?.completedAt && !tindakan?.skippedReason) {
      stagesNext = { ...stagesNext, "tindakan-sementara": { ...tindakan, completedAt: when, note: catatan.trim() || def.title } };
    }

    commitCase(
      record,
      {
        pelindungan,
        stages: stagesNext,
        ...(mode === "pengecualian" ? { pengecualianOrangTua: { lembaga, alasan: catatan.trim(), at: when } } : {}),
        ...withKronologi(record, {
          at: when,
          kegiatan: `Pelindungan segera: ${def.title.charAt(0).toLowerCase()}${def.title.slice(1)}${mode === "tidak" ? " (tidak berlaku)" : ""}`,
          pelaksana: user.name,
          hasil: mode === "tidak" ? catatan.trim() : noteText,
        }),
      },
      { actor: user, reason: `Pelindungan segera: ${def.title}` }
    );
    toast.success(allResolved && !completedAt ? "Pelindungan segera lengkap." : "Butir pelindungan segera dicatat.", {
      description: allResolved && !completedAt ? "Keenam butir sudah dikerjakan atau dinyatakan tidak berlaku." : undefined,
    });
    setDialog(null);
  };

  const current = dialog ? PELINDUNGAN_SEGERA.find((entry) => entry.id === dialog.item) : undefined;

  return (
    <div className="space-y-4">
      <Alert tone="severe" icon={ShieldCheckIcon} title="Keselamatan lebih dahulu, penyelidikan kemudian">
        <p className="opacity-90">
          Jangan menunda pemisahan korban dari terduga pelaku hanya karena menunggu kepastian bukti. Pelindungan juga
          diberikan kepada pelapor dan saksi. <JuknisRef>Bab V C; Tabel 5.2 tahap 2</JuknisRef>
        </p>
      </Alert>

      <Card>
        <CardHeading
          icon={ClockIcon}
          title="Batas 1 × 24 Jam"
          description={`Sejak laporan diterima ${formatDateId(record.receivedAt, true)}.`}
          actions={
            completedAt ? (
              <Badge variant="success">Selesai</Badge>
            ) : (
              <Badge variant={overdue ? "danger" : soon ? "warning" : "info"}>{formatDueIn(dueAt)}</Badge>
            )
          }
        />
        <CardContent className="space-y-2">
          <Progress value={(resolved / PELINDUNGAN_SEGERA.length) * 100} label="Butir pelindungan segera yang sudah dikerjakan" tone={overdue ? "danger" : "success"} />
          <p className="text-sm">
            {resolved} dari {PELINDUNGAN_SEGERA.length} butir dikerjakan atau dinyatakan tidak berlaku.{" "}
            {completedAt
              ? `Lengkap ${formatDateId(completedAt, true)}, ${formatJamMenit(Date.parse(completedAt) - Date.parse(record.receivedAt))} sesudah laporan diterima.`
              : `Batasnya ${formatDateId(dueAt, true)}.`}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeading icon={ShieldCheckIcon} title="Daftar Periksa Pelindungan Segera" description="Enam langkah juknis Bab VI A, tanpa menunggu kepastian pembuktian." />
        <CardContent>
          <ol className="divide-y divide-border/60">
            {PELINDUNGAN_SEGERA.map((item, index) => {
              const state = record.pelindungan[item.id];
              const note = itemNote(record, item.id);
              const wajib = item.id === "aph" && wajibLaporPolisi(record);
              const nonaktifPimpinan = item.id === "nonaktif" && record.disembunyikanDariPimpinan;
              return (
                <li key={item.id} className="flex gap-3 py-3">
                  {state?.doneAt ? (
                    <CheckCircleIcon size={20} className="mt-0.5 shrink-0 text-success" />
                  ) : state?.tidakBerlaku ? (
                    <CircleIcon size={20} className="mt-0.5 shrink-0 text-muted-foreground" />
                  ) : (
                    <WarningIcon size={20} className={cn("mt-0.5 shrink-0", overdue ? "text-danger" : "text-warning")} />
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">
                        {index + 1}. {item.title}
                      </p>
                      {wajib ? <Badge variant="danger" size="sm">Wajib</Badge> : null}
                      {state?.doneAt ? (
                        <Badge variant="success" size="sm">Selesai {formatDateId(state.doneAt, true)}</Badge>
                      ) : state?.tidakBerlaku ? (
                        <Badge variant="muted" size="sm">Tidak berlaku</Badge>
                      ) : (
                        <Badge variant={overdue ? "danger" : "warning"} size="sm">Belum</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                    {note ? <p className="text-xs font-medium text-foreground/80">{note}</p> : null}
                    {state?.note ? <p className="text-xs">Catatan: {state.note}</p> : null}
                    {state?.tidakBerlaku ? <p className="text-xs">Alasan: {state.tidakBerlaku}</p> : null}
                    {perms.pelindungan ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button type="button" size="xs" variant={state?.doneAt ? "outline" : "default"} onClick={() => openDialog(item.id, "selesai")}>
                          {state?.doneAt ? "Ubah" : nonaktifPimpinan ? "Catat keputusan yayasan dan Kankemenag" : "Tandai selesai"}
                        </Button>
                        {!state?.doneAt && !wajib ? (
                          <Button type="button" size="xs" variant="outline" onClick={() => openDialog(item.id, "tidak")}>
                            {state?.tidakBerlaku ? "Ubah alasan" : "Tidak berlaku"}
                          </Button>
                        ) : null}
                        {!state?.doneAt && wajib ? (
                          <span className="text-xs text-muted-foreground">Tidak bisa dinyatakan tidak berlaku untuk dugaan tindak pidana.</span>
                        ) : null}
                        {item.id === "orang-tua" && !state?.doneAt ? (
                          <Button type="button" size="xs" variant="outline" onClick={() => openDialog(item.id, "pengecualian")}>
                            Pemberitahuan membahayakan korban
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      {dialog && current ? (
        <FormDialog
          open
          onOpenChange={(open) => !open && setDialog(null)}
          title={
            dialog.mode === "tidak"
              ? `${current.title}: tidak berlaku`
              : dialog.mode === "pengecualian"
                ? "Pengecualian pemberitahuan orang tua"
                : current.title
          }
          description={
            dialog.mode === "pengecualian"
              ? "Juknis Bab VI A4: bila ada dugaan kuat pemberitahuan kepada orang tua justru membahayakan korban, pemberitahuan dilakukan kepada lembaga layanan yang berwenang."
              : current.detail
          }
          submitLabel={dialog.mode === "tidak" ? "Simpan alasan" : "Simpan"}
          onSubmit={save}
        >
          {dialog.mode === "pengecualian" ? (
            <SelectField
              id="pelindungan-lembaga"
              label="Lembaga layanan yang diberi tahu"
              value={lembaga}
              onChange={setLembaga}
              options={layananOptions}
              required
              error={errors.lembaga}
            />
          ) : null}
          {dialog.mode !== "tidak" ? (
            <DateTimeFields idPrefix="pelindungan" dateLabel="Tanggal dikerjakan" date={date} time={time} onDate={setDate} onTime={setTime} error={errors.waktu} required />
          ) : null}
          <TextAreaField
            id="pelindungan-catatan"
            label={dialog.mode === "selesai" ? "Catatan" : "Alasan"}
            value={catatan}
            onChange={setCatatan}
            required={dialog.mode !== "selesai"}
            error={errors.catatan}
            hint={
              dialog.mode === "selesai"
                ? "Mis. kamar dipindah atas kehendak korban. Tanpa nama korban."
                : dialog.mode === "pengecualian"
                  ? "Alasan pemberitahuan membahayakan korban. Hanya dibaca yang menangani."
                  : "Mis. tidak ada cedera, atau terlapor sudah tidak bertugas."
            }
            maxLength={LIMITS.catatan}
          />
        </FormDialog>
      ) : null}
    </div>
  );
}
