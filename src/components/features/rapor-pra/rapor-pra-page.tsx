"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AwardIcon,
  CertificateIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CircleIcon,
  FlagIcon,
  LockIcon,
  PencilIcon,
  SendIcon,
  StampIcon,
} from "@/components/icons";
import { SelectField, TextAreaField } from "@/components/form";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import {
  ajukanRapor,
  rtlUntukPernyataan,
  ubahIsianLain,
  useSafeindeksDemo,
} from "@/components/features/safeindeks/safeindeks-store";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FormDialog } from "@/components/ui/form-dialog";
import { Progress } from "@/components/ui/progress";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import {
  AMBANG_SKOR,
  LEVEL_PRA,
  SYARAT_LEVEL_3,
  levelDariSkor,
  levelKeseluruhan,
  safeindeksUntuk,
  type DimensiIsianLain,
  type DimensiPraId,
  type IndikatorLevel,
  type LevelPra,
} from "@/lib/himayah/demo/pra";
import { JAWABAN_LABEL, JAWABAN_TONE, SURVEI_SEMESTER, scoreByDimension } from "@/lib/himayah/demo/safeindeks";
import { DIMENSI_PRA, SAFEINDEKS_DIMENSI, SAFEINDEKS_PERNYATAAN } from "@/lib/himayah/juknis";
import { formatDateId, formatPercent } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const ISIAN_BATAS = 500;

type TahapId = "instrumen" | "penilaian" | "verifikasi" | "penetapan";

interface DimensiRapor {
  id: DimensiPraId;
  title: string;
  level: LevelPra;
  indikator: IndikatorLevel[];
  /** Dimensi yang diisi otomatis dari skor SAFEINDEKS padanannya */
  safeindeks?: { skor: number; romawi: string; title: string };
  /** Dimensi yang diisi pesantren dari data lain */
  isian?: { level: LevelPra; bukti: string };
}

const formatDesimal = (value: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value);

function levelTone(level: number): "severe" | "warning" | "info" | "success" {
  if (level >= 4) return "success";
  if (level === 3) return "info";
  if (level === 2) return "warning";
  return "severe";
}

function isIsianLain(id: string): id is DimensiIsianLain {
  return id === "pengasuhan" || id === "kesehatan" || id === "orang-tua";
}

/** Skala lima level dengan level yang sedang berlaku ditandai. */
function LevelScale({ level, label }: { level: number; label: string }) {
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label={label}>
      {LEVEL_PRA.map((item) => (
        <li
          key={item}
          aria-current={item === level ? "step" : undefined}
          className={cn(
            "rounded-md border py-1.5 text-center text-xs font-semibold tabular-nums",
            item === level
              ? "border-primary bg-primary text-primary-foreground"
              : item < level
                ? "border-primary/30 bg-primary-50 text-primary-700"
                : "border-border text-muted-foreground"
          )}
        >
          {item}
        </li>
      ))}
    </ol>
  );
}

function StatusLine({ done, children }: { done: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      {done ? (
        <CheckCircleIcon size={16} className="mt-0.5 shrink-0 text-success" />
      ) : (
        <CircleIcon size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
      )}
      <span className="min-w-0">
        {children}
        <span className="sr-only">{done ? ", terpenuhi" : ", belum terpenuhi"}</span>
      </span>
    </li>
  );
}

/** Rapor PRA pesantren (PR-3, PR-4, PR-5; juknis Bab II E; keputusan 5, 10–13 PRD). */
export function RaporPraPage() {
  const demo = useSafeindeksDemo();
  const { role, name } = useCurrentUser();
  const [isianFor, setIsianFor] = useState<DimensiIsianLain | null>(null);
  const [isianDraft, setIsianDraft] = useState<{ level: string; bukti: string }>({ level: "", bukti: "" });
  const [isianError, setIsianError] = useState<string>();
  const [ajukanOpen, setAjukanOpen] = useState(false);

  const disahkan = demo.instrumen.status === "disahkan";
  const diajukan = !!demo.rapor.diajukanAt;
  const perDimensi = scoreByDimension(demo.answers);

  const dims: DimensiRapor[] = DIMENSI_PRA.map((dimensi) => {
    const id = dimensi.id as DimensiPraId;
    const sid = safeindeksUntuk(id);
    const indikator = demo.instrumen.isi[id];
    if (sid) {
      const skor = perDimensi.find((item) => item.dimensi === sid)?.skor ?? 0;
      const ref = SAFEINDEKS_DIMENSI.find((item) => item.id === sid);
      return { id, title: dimensi.title, level: levelDariSkor(skor), indikator, safeindeks: { skor, romawi: ref?.romawi ?? "", title: ref?.title ?? "" } };
    }
    const isian = isIsianLain(id) ? demo.rapor.isianLain[id] : { level: 1 as LevelPra, bukti: "" };
    return { id, title: dimensi.title, level: isian.level, indikator, isian };
  });

  const syaratPernyataan = SAFEINDEKS_PERNYATAAN.filter((item) => SYARAT_LEVEL_3.includes(item.dimensi));
  const kurangSafeindeks = syaratPernyataan.filter(
    (item) => demo.answers.find((answer) => answer.id === item.id)?.jawaban !== "sudah"
  );
  const syarat3 = kurangSafeindeks.length === 0;
  const surveiSelesai = Date.parse(`${SURVEI_SEMESTER.ditutup}T23:59:59+07:00`) < Date.parse(DEMO_NOW_ISO);
  const laporanTerkirim = demo.laporan.status === "dikirim";
  const syarat4 = surveiSelesai && laporanTerkirim;
  const hasil = levelKeseluruhan(
    dims.map((item) => item.level),
    { level3: syarat3, level4: syarat4 }
  );

  const berlaku = DEMO_PESANTREN.levelAwal;
  const target = Math.min(5, berlaku + 1);
  const dimsKurang = dims.filter((item) => item.level < target);

  const aktif: TahapId = !disahkan ? "instrumen" : diajukan ? "verifikasi" : "penilaian";
  const steps: StepperStep<TahapId>[] = [
    { id: "instrumen", label: "Instrumen versi 1 disahkan Ditjen", shortLabel: "Instrumen", state: disahkan ? "completed" : "attention" },
    { id: "penilaian", label: "Penilaian dan bukti pesantren", shortLabel: "Penilaian", state: diajukan ? "completed" : undefined },
    { id: "verifikasi", label: "Verifikasi tim PRA Kankemenag", shortLabel: "Verifikasi" },
    { id: "penetapan", label: "Penetapan Ditjen lewat berita acara", shortLabel: "Penetapan" },
  ];

  function openIsian(id: DimensiIsianLain) {
    const isian = demo.rapor.isianLain[id];
    setIsianDraft({ level: String(isian.level), bukti: isian.bukti });
    setIsianError(undefined);
    setIsianFor(id);
  }

  function saveIsian() {
    if (!isianFor) return;
    if (!isianDraft.bukti.trim()) {
      setIsianError("Tulis bukti yang mendukung level ini.");
      return;
    }
    if (isianDraft.bukti.trim().length > ISIAN_BATAS) {
      setIsianError(`Bukti paling panjang ${ISIAN_BATAS} karakter`);
      return;
    }
    const level = Number(isianDraft.level) as LevelPra;
    ubahIsianLain(isianFor, { level, bukti: isianDraft.bukti.trim() });
    setIsianFor(null);
    toast.success(
      disahkan ? "Isian disimpan di draf penilaian." : "Isian simulasi disimpan.",
      { description: disahkan ? "Belum diajukan untuk verifikasi." : "Tidak dikirim, karena Rapor PRA belum dibuka." }
    );
  }

  const judulIsian = isianFor ? DIMENSI_PRA.find((item) => item.id === isianFor)?.title ?? "" : "";

  return (
    <RoleGate route="/rapor-pra">
      <PageHeader
        title="Rapor PRA"
        description="Posisi Pesantren Ramah Anak level 1–5 dan yang kurang untuk naik satu level."
        titleBadge={<FeatureTag ids={["PR-3", "PR-4", "PR-5"]} />}
        actions={
          disahkan ? (
            diajukan ? (
              <Badge variant="info">Diajukan {formatDateId(demo.rapor.diajukanAt)}</Badge>
            ) : role === "pimpinan" ? (
              <Button size="sm" onClick={() => setAjukanOpen(true)}>
                <SendIcon size={16} />
                Ajukan verifikasi
              </Button>
            ) : null
          ) : null
        }
      />

      {disahkan ? (
        <Alert
          tone="success"
          icon={CheckCircleIcon}
          title={`Instrumen versi 1 disahkan Ditjen Pesantren pada ${formatDateId(demo.instrumen.disahkanAt)}`}
          description={
            diajukan
              ? `Rapor PRA diajukan ${demo.rapor.diajukanOleh ?? "pimpinan"} dan menunggu verifikasi tim PRA ${DEMO_WILAYAH.kankemenag}. Level ditetapkan Ditjen lewat berita acara per siklus.`
              : role === "pimpinan"
                ? "Rapor PRA terbuka. Isian di bawah menjadi draf penilaian; periksa lalu ajukan untuk verifikasi tim PRA Kankemenag."
                : "Rapor PRA terbuka. Isian di bawah menjadi draf penilaian, yang diajukan pimpinan untuk verifikasi tim PRA Kankemenag."
          }
        />
      ) : (
        <Alert
          tone="warning"
          icon={LockIcon}
          title="Instrumen versi 1 belum disahkan"
          description="Rapor PRA resmi baru dibuka sesudah Ditjen Pesantren mengesahkan instrumen PRA versi 1 (keputusan 5 PRD). Sampai saat itu yang berlaku level awal hasil impor baseline. Simulasi di bawah memakai instrumen draf; hasilnya tidak dikirim dan tidak mengubah level."
        />
      )}

      <Card>
        <CardContent className="pt-6">
          <Stepper label="Tahap penetapan level PRA" steps={steps} active={aktif} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeading
            icon={AwardIcon}
            title="Level Berlaku"
            description={`Hasil impor baseline (PR-2), ${formatDateId(DEMO_PESANTREN.pilotSejak)}`}
          />
          <CardContent className="space-y-3">
            <p className="text-3xl font-bold tabular-nums">Level {berlaku}</p>
            <LevelScale level={berlaku} label={`Level berlaku ${berlaku} dari 5`} />
            <p className="text-xs text-muted-foreground">
              Level berubah hanya lewat penetapan Ditjen Pesantren dalam berita acara per siklus, sesudah diverifikasi tim PRA
              Kankemenag. Penilaian dilakukan setahun sekali (keputusan 10, 11, dan 13 PRD).
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeading
            icon={ChartBarIcon}
            title={disahkan ? "Perkiraan dari Draf Penilaian" : "Perkiraan dari Simulasi"}
            description={disahkan ? "Instrumen versi 1" : "Instrumen draf, bukan penilaian resmi"}
            actions={<Badge variant="muted">{disahkan ? "Draf penilaian" : "Simulasi"}</Badge>}
          />
          <CardContent className="space-y-3">
            <p className="text-3xl font-bold tabular-nums">Level {hasil.level}</p>
            <LevelScale level={hasil.level} label={`Perkiraan level ${hasil.level} dari 5`} />
            <p className="text-xs text-muted-foreground">
              Rata-rata level sembilan dimensi {formatDesimal(hasil.rataRata)}, dibulatkan ke bawah
              {hasil.dibatasi
                ? `, lalu dibatasi syarat level ${hasil.dibatasi} yang belum terpenuhi (keputusan 12 PRD).`
                : "."}{" "}
              Aturan penggabungan ini draf contoh dan ditetapkan Ditjen.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeading
          icon={ChartBarIcon}
          title={disahkan ? "Draf Penilaian dengan Instrumen Versi 1" : "Simulasi dengan Instrumen Draf"}
          description={
            <>
              Sembilan dimensi Pesantren Ramah Anak · <JuknisRef>Bab II E</JuknisRef>
            </>
          }
          actions={disahkan ? undefined : <Badge variant="warning">Draf contoh, isi disahkan Ditjen</Badge>}
        />
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Enam dimensi diisi otomatis dari skor SAFEINDEKS dimensi padanannya (
            {AMBANG_SKOR.map((ambang, index) => {
              const next = AMBANG_SKOR[index + 1];
              return `${next ? `${ambang.dari}–${next.dari - 1}%` : `${ambang.dari}% ke atas`} level ${ambang.level}`;
            }).join(", ")}
            ). Pengasuhan, layanan kesehatan dan gizi, serta keterlibatan orang tua diisi pesantren dari data lain. Indikator
            kunci diperiksa verifikator saat penilaian resmi.
          </p>
          <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
            {dims.map((item) => {
              const next = item.indikator.find((indikator) => indikator.level === item.level + 1);
              return (
                <li key={item.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
                  <div className="min-w-0 space-y-1.5">
                    <p className="text-sm font-medium">{item.title}</p>
                    {item.safeindeks ? (
                      <p className="text-xs text-muted-foreground">
                        Dari SAFEINDEKS {item.safeindeks.romawi}. {item.safeindeks.title}, skor {formatPercent(item.safeindeks.skor)} ·{" "}
                        <TextLink href="/safeindeks">Buka penilaian</TextLink>
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Isian pesantren:</span> {item.isian?.bukti}
                      </p>
                    )}
                    {next ? (
                      <p className="text-xs">
                        <span className="font-medium">Untuk level {next.level}:</span> {next.teks}
                        {next.kunci ? (
                          <Badge size="sm" variant="warning" className="ml-1.5">
                            Indikator kunci
                          </Badge>
                        ) : null}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={levelTone(item.level)}>Level {item.level}</Badge>
                      {isIsianLain(item.id) && !diajukan ? (
                        <Button size="xs" variant="ghost" onClick={() => isIsianLain(item.id) && openIsian(item.id)}>
                          <PencilIcon size={14} />
                          Ubah isian
                        </Button>
                      ) : null}
                    </div>
                    <Progress value={item.level * 20} segments={5} size="sm" label={`Perkiraan level ${item.title}`} tone={levelTone(item.level)} />
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeading
            icon={FlagIcon}
            title={`Jalan Naik Level ke Level ${target}`}
            description="Yang masih kurang untuk naik satu level dari level berlaku (PR-5)."
          />
          <CardContent className="space-y-6">
            {target === 3 ? (
              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">Syarat SAFEINDEKS</h3>
                  <Badge variant={syarat3 ? "success" : "warning"}>
                    {syaratPernyataan.length - kurangSafeindeks.length} dari {syaratPernyataan.length} bernilai Sudah
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Level 3 mensyaratkan seluruh pernyataan dimensi Kebijakan serta Prosedur dan Kelembagaan bernilai Sudah
                  (keputusan 12 PRD). Tanpa safeguarding, predikat ramah anak hanya menjadi label administratif.
                </p>
                {kurangSafeindeks.length ? (
                  <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
                    {kurangSafeindeks.map((item) => {
                      const answer = demo.answers.find((entry) => entry.id === item.id);
                      const rtl = rtlUntukPernyataan(demo.rtl, item.id);
                      return (
                        <li key={item.id} className="flex flex-wrap items-start gap-x-3 gap-y-1.5 px-4 py-3">
                          <div className="min-w-0 flex-1 basis-64">
                            <p className="text-sm">
                              <span className="mr-1.5 tabular-nums text-muted-foreground">{item.id}</span>
                              {item.text}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {answer?.bukti ? `${answer.bukti.teks}. ` : ""}
                              {rtl ? (
                                <>
                                  Perbaikannya di <TextLink href="/safeindeks/rtl">{rtl.id}</TextLink>.
                                </>
                              ) : null}
                            </p>
                          </div>
                          {answer?.jawaban ? (
                            <Badge variant={JAWABAN_TONE[answer.jawaban]}>{JAWABAN_LABEL[answer.jawaban]}</Badge>
                          ) : (
                            <Badge variant="muted">Belum dijawab</Badge>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-success">Seluruh pernyataan syarat sudah bernilai Sudah.</p>
                )}
              </section>
            ) : null}

            <section className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Indikator Level {target} di Instrumen</h3>
                <Badge variant={dimsKurang.length ? "warning" : "success"}>
                  {dims.length - dimsKurang.length} dari {dims.length} dimensi sudah level {target}
                </Badge>
              </div>
              {dimsKurang.length ? (
                <ul className="space-y-2">
                  {dimsKurang.map((item) => {
                    const indikator = item.indikator.find((entry) => entry.level === target);
                    return (
                      <li key={item.id} className="rounded-lg border border-border/60 px-4 py-2.5 text-sm">
                        <span className="font-medium">{item.title}</span>
                        <span className="text-muted-foreground"> · sekarang level {item.level}</span>
                        {indikator ? (
                          <span className="mt-0.5 block text-xs">
                            {indikator.teks}
                            {indikator.kunci ? (
                              <Badge size="sm" variant="warning" className="ml-1.5">
                                Indikator kunci
                              </Badge>
                            ) : null}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-success">Semua dimensi sudah mencapai level {target}.</p>
              )}
            </section>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeading icon={StampIcon} title={`Sesudahnya: Level ${Math.min(5, target + 1)}`} description="Keputusan 12 PRD" />
            <CardContent>
              <ul className="space-y-2.5">
                <StatusLine done={surveiSelesai}>
                  Survei anonim santri berjalan sekurang-kurangnya satu siklus
                  <span className="block text-xs text-muted-foreground">
                    {surveiSelesai
                      ? "Siklus semester ini selesai."
                      : `Siklus pertama ditutup ${formatDateId(SURVEI_SEMESTER.ditutup)}.`}{" "}
                    <TextLink href="/safeindeks/survei">Buka survei</TextLink>
                  </span>
                </StatusLine>
                <StatusLine done={laporanTerkirim}>
                  Laporan semesteran sudah berjalan
                  <span className="block text-xs text-muted-foreground">
                    {laporanTerkirim
                      ? `Laporan semester ini terkirim ${formatDateId(demo.laporan.dikirimAt)}.`
                      : "Laporan pertama jatuh tempo 15 Januari 2027."}{" "}
                    <TextLink href="/safeindeks/laporan-semesteran">Buka laporan</TextLink>
                  </span>
                </StatusLine>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={CertificateIcon} title="Piagam Digital" description="Keputusan 13 PRD" />
            <CardContent>
              <EmptyState icon={LockIcon} title="Tersedia mulai level 3" className="py-4">
                Piagam ber-kode QR bisa diperiksa keasliannya oleh siapa pun. Pesantren boleh memilih tidak memajangnya, dan level
                ditetapkan lewat berita acara Ditjen per siklus, tanpa SK per pesantren.
              </EmptyState>
            </CardContent>
          </Card>
        </div>
      </div>

      <FormDialog
        open={isianFor !== null}
        onOpenChange={(open) => !open && setIsianFor(null)}
        title={`Ubah isian ${judulIsian.toLowerCase()}`}
        description="Dimensi ini tidak punya padanan SAFEINDEKS, jadi pesantren mengisi perkiraan level beserta buktinya."
        onSubmit={saveIsian}
        noValidate
      >
        <SelectField
          id="rapor-isian-level"
          label="Perkiraan level"
          value={isianDraft.level}
          onChange={(level) => setIsianDraft((current) => ({ ...current, level }))}
          options={LEVEL_PRA.map((level) => ({ value: String(level), label: `Level ${level}` }))}
          required
        />
        <TextAreaField
          id="rapor-isian-bukti"
          label="Bukti"
          value={isianDraft.bukti}
          onChange={(bukti) => {
            setIsianDraft((current) => ({ ...current, bukti }));
            setIsianError(undefined);
          }}
          maxLength={ISIAN_BATAS}
          error={isianError}
          hint="Tulis data kelembagaan yang bisa diperiksa verifikator. Jangan menulis nama santri atau isi kasus."
          required
          rows={4}
        />
      </FormDialog>

      <ConfirmDialog
        open={ajukanOpen}
        onOpenChange={setAjukanOpen}
        title="Ajukan Rapor PRA untuk verifikasi?"
        description={`Isian sembilan dimensi beserta buktinya dikirim ke tim PRA ${DEMO_WILAYAH.kankemenag}. Perkiraan level ${hasil.level} belum menjadi level resmi; level ditetapkan Ditjen Pesantren lewat berita acara per siklus.`}
        confirmLabel="Ajukan"
        onConfirm={() => {
          ajukanRapor(name);
          setAjukanOpen(false);
          toast.success("Rapor PRA diajukan untuk verifikasi.", { description: `Tim PRA ${DEMO_WILAYAH.kankemenag} akan memeriksanya.` });
        }}
      />
    </RoleGate>
  );
}
