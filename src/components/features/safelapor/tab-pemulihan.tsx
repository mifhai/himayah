"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CheckboxGroupField, DateField, SelectField, TextAreaField, TextField } from "@/components/form";
import { CheckCircleIcon, CircleIcon, HeartIcon, InfoIcon, SchoolIcon, WarningIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import type { CaseRecord } from "@/lib/himayah/cases";
import { PERSONEL, SATGAS } from "@/lib/himayah/demo/people";
import { PEMULIHAN_LINGKUNGAN, RANAH_PEMULIHAN, type RanahPemulihanId } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { LIMITS, commitCase, withKronologi, type CaseTabProps } from "./case-logic";

type PemulihanStatus = CaseRecord["pemulihan"][number]["status"];

const STATUS_LABEL: Record<PemulihanStatus, string> = {
  direncanakan: "Direncanakan",
  berjalan: "Berjalan",
  selesai: "Selesai",
  tidak_diperlukan: "Tidak diperlukan",
};

const STATUS_TONE: Record<PemulihanStatus, "info" | "success" | "done" | "muted"> = {
  direncanakan: "info",
  berjalan: "success",
  selesai: "done",
  tidak_diperlukan: "muted",
};

const STATUS_OPTIONS = (Object.keys(STATUS_LABEL) as PemulihanStatus[]).map((value) => ({ value, label: STATUS_LABEL[value] }));

const HONORIFIC = /^(ustadz|ustadzah|nyai|kh\.?|hj\.?|h\.|dr\.?|dra\.?|drs\.?|s\.\w+\.?|lc\.?)$/i;

function nameTokens(name: string): string[] {
  return name
    .split(",")[0]!
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word && !HONORIFIC.test(word));
}

/**
 * Pendamping tidak boleh terlapor atau pihak yang punya hubungan kepentingan dengannya (Tabel 7.1). Dicocokkan
 * dengan nama terlapor dan keluarganya yang tercatat; pernyataan pengisi tetap wajib.
 */
function conflictsWithTerlapor(pendamping: string, record: CaseRecord): boolean {
  const personelId = record.terlapor.personelId;
  if (!personelId || !pendamping.trim()) return false;
  const words = new Set(nameTokens(pendamping));
  const related = [
    PERSONEL.find((person) => person.id === personelId)?.nama,
    ...SATGAS.anggota.filter((member) => "keluargaDari" in member && member.keluargaDari === personelId).map((member) => member.nama),
  ].filter((name): name is string => !!name);
  return related.some((name) => {
    const tokens = nameTokens(name);
    return tokens.length > 0 && tokens.every((token) => words.has(token));
  });
}

/**
 * Pemulihan korban di tujuh ranah Tabel 7.1 (LP-18; PRD menulis enam, juknis memuat ekonomi) dengan pendamping
 * pilihan korban, lalu pemulihan lingkungan dan tinjauan pascakasus yang menjadi RTL perbaikan sistem (LP-19).
 */
export function TabPemulihan({ record, extras, perms, user }: CaseTabProps) {
  const router = useRouter();
  const plans = new Map(record.pemulihan.map((item) => [item.ranah, item]));
  const decided = RANAH_PEMULIHAN.filter((ranah) => {
    const status = plans.get(ranah.id)?.status;
    return status === "selesai" || status === "tidak_diperlukan";
  }).length;
  const served = record.pemulihan.some((item) => item.status === "berjalan" || item.status === "selesai");
  const stageDone = record.stages.pemulihan?.completedAt;
  const lingkungan = extras.lingkungan ?? { langkah: {} };
  const tinjauan = lingkungan.tinjauan;

  // Rencana per ranah
  const [ranah, setRanah] = useState<RanahPemulihanId | null>(null);
  const [rencana, setRencana] = useState("");
  const [status, setStatus] = useState<PemulihanStatus | "">("");
  const [pendamping, setPendamping] = useState("");
  const [dipilih, setDipilih] = useState<"ya"[]>([]);
  const [errors, setErrors] = useState<{ rencana?: string; status?: string; pendamping?: string; dipilih?: string }>({});

  // Lingkungan
  const [langkah, setLangkah] = useState<string | null>(null);
  const [catatan, setCatatan] = useState("");
  const [review, setReview] = useState(false);
  const [celah, setCelah] = useState("");
  const [perbaikan, setPerbaikan] = useState("");
  const [penanggungJawab, setPenanggungJawab] = useState("");
  const [tenggat, setTenggat] = useState("");
  const [reviewErrors, setReviewErrors] = useState<{ celah?: string; perbaikan?: string; pj?: string; tenggat?: string }>({});

  const openRanah = (id: RanahPemulihanId) => {
    const plan = plans.get(id);
    setRanah(id);
    setRencana(plan?.rencana ?? "");
    setStatus(plan?.status ?? "direncanakan");
    setPendamping(plan?.pendamping ?? "");
    setDipilih(plan?.pendamping ? ["ya"] : []);
    setErrors({});
  };

  const saveRanah = () => {
    if (!ranah) return;
    const next: typeof errors = {};
    if (!rencana.trim()) next.rencana = "Tulis rencana layanan untuk ranah ini.";
    if (!status) next.status = "Pilih status.";
    if (pendamping.trim() && conflictsWithTerlapor(pendamping, record)) next.pendamping = "Pendamping tidak boleh terlapor atau keluarganya.";
    if (pendamping.trim() && !dipilih.length) next.dipilih = "Pastikan pendamping dipilih korban dan tidak berkepentingan dengan terlapor.";
    setErrors(next);
    if (Object.keys(next).length || !status) return;
    const title = RANAH_PEMULIHAN.find((item) => item.id === ranah)!.title;
    const item = { ranah, rencana: rencana.trim(), status, pendamping: pendamping.trim() || undefined };
    const pemulihan = plans.has(ranah) ? record.pemulihan.map((entry) => (entry.ranah === ranah ? item : entry)) : [...record.pemulihan, item];
    const confirmed = new Set(extras.pendampingDikonfirmasi ?? []);
    if (item.pendamping) confirmed.add(ranah);
    else confirmed.delete(ranah);
    commitCase(
      record,
      {
        pemulihan,
        pendampingDikonfirmasi: [...confirmed],
        ...withKronologi(record, { kegiatan: `Rencana pemulihan ${title.toLowerCase()}: ${STATUS_LABEL[status].toLowerCase()}`, pelaksana: user.name, hasil: item.rencana }),
      },
      { actor: user, reason: `Rencana pemulihan ${title.toLowerCase()}` }
    );
    toast.success(`Rencana pemulihan ${title.toLowerCase()} disimpan.`);
    setRanah(null);
  };

  const completeRecovery = () => {
    commitCase(
      record,
      {
        stages: { ...record.stages, pemulihan: { ...record.stages.pemulihan, completedAt: DEMO_NOW_ISO } },
        ...withKronologi(record, { kegiatan: "Pemulihan korban dinyatakan selesai", pelaksana: user.name, hasil: "Seluruh ranah selesai atau tidak diperlukan." }),
      },
      { actor: user, reason: "Pemulihan korban selesai" }
    );
    toast.success("Pemulihan korban dinyatakan selesai.", { description: "Pendampingan lanjutan tetap bisa dicatat bila korban membutuhkannya." });
  };

  const saveLangkah = () => {
    if (!langkah) return;
    const step = PEMULIHAN_LINGKUNGAN.find((item) => item.id === langkah)!;
    commitCase(
      record,
      {
        lingkungan: { ...lingkungan, langkah: { ...lingkungan.langkah, [langkah]: { at: DEMO_NOW_ISO, catatan: catatan.trim() || undefined } } },
        ...withKronologi(record, { kegiatan: `Pemulihan lingkungan: ${step.title.charAt(0).toLowerCase()}${step.title.slice(1)}`, pelaksana: user.name, hasil: catatan.trim() || undefined }),
      },
      { actor: user, reason: "Pemulihan lingkungan" }
    );
    toast.success("Langkah pemulihan lingkungan dicatat.");
    setLangkah(null);
  };

  const openReview = () => {
    setCelah(tinjauan?.celah ?? "");
    setPerbaikan(tinjauan?.perbaikan ?? "");
    setPenanggungJawab(tinjauan?.penanggungJawab ?? "");
    setTenggat(tinjauan?.tenggat ?? "");
    setReviewErrors({});
    setReview(true);
  };

  const saveReview = () => {
    const next: typeof reviewErrors = {};
    if (!celah.trim()) next.celah = "Tulis celah sistem yang memungkinkan peristiwa terjadi.";
    if (!perbaikan.trim()) next.perbaikan = "Tulis rencana perbaikan.";
    if (!penanggungJawab.trim()) next.pj = "Tulis penanggung jawab.";
    if (!tenggat) next.tenggat = "Isi tenggat perbaikan.";
    setReviewErrors(next);
    if (Object.keys(next).length) return;
    commitCase(
      record,
      {
        lingkungan: {
          langkah: { ...lingkungan.langkah, "6": { at: DEMO_NOW_ISO } },
          tinjauan: { celah: celah.trim(), perbaikan: perbaikan.trim(), penanggungJawab: penanggungJawab.trim(), tenggat, at: DEMO_NOW_ISO, rtlAt: DEMO_NOW_ISO },
        },
        ...withKronologi(record, { kegiatan: "Tinjauan pascakasus; RTL perbaikan sistem dibuat", pelaksana: user.name, hasil: perbaikan.trim() }),
      },
      { actor: user, reason: "Tinjauan pascakasus dan RTL perbaikan sistem" }
    );
    toast.success(`RTL perbaikan sistem dibuat dari tinjauan ${record.id}.`, {
      description: "Dipantau di SAFEINDEKS sebagai fakta kelembagaan, tanpa isi kasus.",
      action: { label: "Buka RTL", onClick: () => router.push("/safeindeks/rtl") },
    });
    setReview(false);
  };

  const currentRanah = ranah ? RANAH_PEMULIHAN.find((item) => item.id === ranah) : undefined;
  const currentLangkah = langkah ? PEMULIHAN_LINGKUNGAN.find((item) => item.id === langkah) : undefined;

  return (
    <div className="space-y-4">
      <Alert tone="info" icon={InfoIcon} title="Pemulihan bukan tahap tambahan">
        <p className="opacity-90">
          Dimulai sejak laporan diterima dan berlanjut sesuai kebutuhan korban: berpusat pada korban, menyeluruh, tanpa stigma,
          dan menjamin keberlanjutan pendidikan. PRD menulis enam ranah; juknis Tabel 7.1 memuat tujuh, termasuk ekonomi.{" "}
          <JuknisRef>Bab VII A–B</JuknisRef>
        </p>
      </Alert>

      <Card>
        <CardHeading
          icon={HeartIcon}
          title="Rencana Pemulihan Korban"
          description={`${decided} dari ${RANAH_PEMULIHAN.length} ranah selesai atau tidak diperlukan. Pendamping dipilih korban.`}
          actions={served ? <Badge variant="success">Korban memperoleh layanan pemulihan</Badge> : <Badge variant="warning">Belum ada layanan berjalan</Badge>}
        />
        <CardContent className="space-y-4">
          {record.kehendakKorban ? <InfoRow boxed label="Kehendak Korban" value={record.kehendakKorban} /> : null}
          <ul className="grid gap-3 md:grid-cols-2">
            {RANAH_PEMULIHAN.map((item) => {
              const plan = plans.get(item.id);
              return (
                <li key={item.id} className="flex flex-col gap-2 rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{item.title}</p>
                    {plan ? <Badge variant={STATUS_TONE[plan.status]}>{STATUS_LABEL[plan.status]}</Badge> : <Badge variant="muted">Belum direncanakan</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">{item.layanan}</p>
                  {plan ? <p className="text-sm">{plan.rencana}</p> : null}
                  <p className="text-xs text-muted-foreground">
                    Penanggung jawab: {item.penanggungJawab}
                    {plan?.pendamping ? (
                      <>
                        <br />
                        Pendamping: <span className="font-medium text-foreground">{plan.pendamping}</span>
                        {(extras.pendampingDikonfirmasi ?? []).includes(item.id) ? " (dipilih korban)" : ""}
                      </>
                    ) : null}
                  </p>
                  {perms.pemulihan ? (
                    <div className="mt-auto pt-1">
                      <Button type="button" size="xs" variant="outline" onClick={() => openRanah(item.id)}>
                        {plan ? "Ubah rencana" : "Buat rencana"}
                      </Button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Langkah Pemulihan:</span>
            {stageDone ? (
              <Badge variant="success">Selesai {formatDateId(stageDone, true)}</Badge>
            ) : decided === RANAH_PEMULIHAN.length && perms.pemulihan ? (
              <Button type="button" size="xs" onClick={completeRecovery}>
                Tandai pemulihan selesai
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">Berkelanjutan; bisa ditandai selesai bila ketujuh ranah selesai atau tidak diperlukan.</span>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeading
          icon={SchoolIcon}
          title="Pemulihan Lingkungan Pesantren"
          description="Kasus kekerasan menimbulkan luka kolektif; pemulihan lingkungan dirancang dengan sengaja (juknis Bab VII C). Sesuaikan dengan dampak kasus."
        />
        <CardContent className="space-y-4">
          <ol className="divide-y divide-border/60">
            {PEMULIHAN_LINGKUNGAN.map((step) => {
              const done = lingkungan.langkah[step.id];
              const isReview = step.id === "6";
              return (
                <li key={step.id} className="flex gap-3 py-2.5">
                  {done ? <CheckCircleIcon size={18} className="mt-0.5 shrink-0 text-success" /> : <CircleIcon size={18} className="mt-0.5 shrink-0 text-muted-foreground" />}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm">
                      {step.id}. {step.title}
                    </p>
                    {done ? (
                      <p className="text-xs text-muted-foreground">
                        Dilakukan {formatDateId(done.at)}
                        {done.catatan ? ` · ${done.catatan}` : ""}
                      </p>
                    ) : null}
                    {perms.lingkungan ? (
                      isReview ? (
                        <Button type="button" size="xs" variant={tinjauan ? "outline" : "default"} onClick={openReview}>
                          {tinjauan ? "Ubah tinjauan" : "Isi tinjauan pascakasus"}
                        </Button>
                      ) : !done ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setCatatan("");
                            setLangkah(step.id);
                          }}
                        >
                          Tandai dilakukan
                        </Button>
                      ) : null
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
          {tinjauan ? (
            <div className="space-y-3 rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Tinjauan Pascakasus</p>
                {tinjauan.rtlAt ? <Badge variant="success">RTL dibuat {formatDateId(tinjauan.rtlAt)}</Badge> : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoRow label="Celah Sistem" value={tinjauan.celah} />
                <InfoRow label="Rencana Perbaikan" value={tinjauan.perbaikan} />
                <InfoRow label="Penanggung Jawab" value={tinjauan.penanggungJawab} />
                <InfoRow label="Tenggat" value={formatDateId(tinjauan.tenggat)} />
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => router.push("/safeindeks/rtl")}>
                Buka RTL di SAFEINDEKS
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Tinjauan pascakasus menghasilkan RTL perbaikan sistem yang ikut dipantau di SAFEINDEKS (PRD bagian 7).
            </p>
          )}
        </CardContent>
      </Card>

      <FormDialog
        open={ranah !== null}
        onOpenChange={(open) => !open && setRanah(null)}
        title={`Pemulihan ${currentRanah?.title.toLowerCase() ?? ""}`}
        description={currentRanah ? `${currentRanah.layanan} Penanggung jawab: ${currentRanah.penanggungJawab}.` : undefined}
        onSubmit={saveRanah}
      >
        <TextAreaField
          id="pemulihan-rencana"
          label="Rencana layanan"
          value={rencana}
          onChange={(value) => {
            setRencana(value);
            setErrors((current) => ({ ...current, rencana: undefined }));
          }}
          required
          error={errors.rencana}
          hint="Berdasarkan kebutuhan dan kehendak korban, bukan kenyamanan lembaga."
          maxLength={LIMITS.catatan}
        />
        <SelectField id="pemulihan-status" label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} required error={errors.status} />
        <TextField
          id="pemulihan-pendamping"
          label="Pendamping pilihan korban"
          value={pendamping}
          onChange={(value) => {
            setPendamping(value);
            setErrors((current) => ({ ...current, pendamping: undefined, dipilih: undefined }));
          }}
          error={errors.pendamping}
          hint="Boleh dikosongkan bila layanan diberikan lembaga rujukan."
          maxLength={LIMITS.singkat}
        />
        {pendamping.trim() ? (
          <CheckboxGroupField
            id="pemulihan-dipilih"
            label="Pernyataan"
            value={dipilih}
            onChange={(value) => {
              setDipilih(value);
              setErrors((current) => ({ ...current, dipilih: undefined }));
            }}
            options={[{ value: "ya", label: "Pendamping dipilih korban dan tidak punya hubungan kepentingan dengan terlapor" }]}
            required
            error={errors.dipilih}
          />
        ) : null}
        {ranah === "spiritual" ? (
          <Alert tone="warning" size="sm" icon={WarningIcon} title="Kaidah pendampingan spiritual">
            <p className="opacity-90">
              Korban kekerasan adalah pihak yang dizalimi, bukan pihak yang berdosa. Pendampingan tidak boleh mengajak diam,
              memaafkan agar kasus ditutup, menganggap peristiwa sebagai ujian yang disembunyikan, atau menyiratkan korban
              ikut bersalah. <JuknisRef>Tabel 7.1</JuknisRef>
            </p>
          </Alert>
        ) : null}
      </FormDialog>

      <FormDialog
        open={langkah !== null}
        onOpenChange={(open) => !open && setLangkah(null)}
        title="Catat pemulihan lingkungan"
        description={currentLangkah?.title}
        onSubmit={saveLangkah}
      >
        <TextAreaField id="lingkungan-catatan" label="Catatan" value={catatan} onChange={setCatatan} maxLength={LIMITS.catatan} hint="Tanpa identitas korban." />
      </FormDialog>

      <FormDialog
        open={review}
        onOpenChange={setReview}
        title="Tinjauan pascakasus"
        description="Celah sistem yang memungkinkan peristiwa terjadi, rencana perbaikan, penanggung jawab, dan tenggatnya (juknis Bab VII C6)."
        submitLabel="Buat RTL perbaikan sistem"
        onSubmit={saveReview}
      >
        <Alert
          tone="warning"
          size="sm"
          icon={WarningIcon}
          description="Tulis tanpa identitas atau rincian kasus: RTL dibaca tim SAFEINDEKS dan Kankemenag, yang tidak membuka isi kasus."
        />
        <TextAreaField
          id="tinjauan-celah"
          label="Celah sistem"
          value={celah}
          onChange={setCelah}
          required
          error={reviewErrors.celah}
          hint="Mis. piket malam asrama hanya satu pengasuh."
          maxLength={LIMITS.catatan}
        />
        <TextAreaField id="tinjauan-perbaikan" label="Rencana perbaikan" value={perbaikan} onChange={setPerbaikan} required error={reviewErrors.perbaikan} maxLength={LIMITS.catatan} />
        <TextField id="tinjauan-pj" label="Penanggung jawab" value={penanggungJawab} onChange={setPenanggungJawab} required error={reviewErrors.pj} maxLength={LIMITS.singkat} hint="Jabatan, mis. koordinator musyrif." />
        <DateField id="tinjauan-tenggat" label="Tenggat" value={tenggat} onChange={setTenggat} required error={reviewErrors.tenggat} minDate={demoNow()} />
      </FormDialog>
    </div>
  );
}
