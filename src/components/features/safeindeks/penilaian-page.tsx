"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  ChartBarIcon,
  CheckCircleIcon,
  CheckIcon,
  ChecklistIcon,
  CircleIcon,
  FileCheckIcon,
  FlagIcon,
  LinkIcon,
  PencilIcon,
  SendIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@/components/icons";
import { RadioField, TextAreaField } from "@/components/form";
import { EvidenceSource, JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import {
  jawabanAwal,
  kirimPenilaian,
  konfirmasiJawaban,
  nextRtlId,
  rtlUntukPernyataan,
  setCatatan,
  setJawaban,
  skorTone,
  useSafeindeksDemo,
} from "@/components/features/safeindeks/safeindeks-store";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { Progress } from "@/components/ui/progress";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextLink } from "@/components/ui/text-link";
import { useSessionState } from "@/components/ui/use-session-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { rtlLengkap, type RencanaTindakLanjut } from "@/lib/himayah/demo/rtl";
import {
  JAWABAN_LABEL,
  PENILAIAN_2026,
  overallScore,
  scoreByDimension,
  type SafeindeksAnswer,
  type SafeindeksJawaban,
} from "@/lib/himayah/demo/safeindeks";
import { SAFEINDEKS_DIMENSI, SAFEINDEKS_PERNYATAAN, type SafeindeksDimensiId } from "@/lib/himayah/juknis";
import { formatDateId, formatPercent } from "@/lib/formatters";

const JAWABAN_OPTIONS = (["sudah", "sebagian", "belum"] as SafeindeksJawaban[]).map((value) => ({
  value,
  label: JAWABAN_LABEL[value],
}));

/** Target PRD: sekurang-kurangnya separuh pernyataan terisi otomatis dari modul lain (bagian 9). */
const TARGET_OTOMATIS = 50;

/** Batas catatan tim di prototipe, sampai batas kolom database ditetapkan di `TEXT_LIMITS`. */
const CATATAN_BATAS = 500;

const TAB_KEY = "pesantren/pp-darul-hikmah/safeindeks/dimensi";

/** Tim penilai dari data contoh, mis. "Fatimah Azzahra (Perwakilan santri)". */
const TIM = PENILAIAN_2026.tim.map((entry) => {
  const match = /^(.*) \((.*)\)$/.exec(entry);
  return { nama: match?.[1] ?? entry, peran: match?.[2] ?? "" };
});
const ADA_SANTRI = TIM.some((anggota) => /santri/i.test(anggota.peran));
const ADA_ORANG_TUA = TIM.some((anggota) => /orang tua/i.test(anggota.peran));

function isDimensi(value: unknown): value is SafeindeksDimensiId {
  return SAFEINDEKS_DIMENSI.some((dimensi) => dimensi.id === value);
}

/** Penilaian mandiri SAFEINDEKS 2026 (IX-1, IX-2, IX-3; Lampiran 1, Bab VIII B). */
export function PenilaianPage() {
  const demo = useSafeindeksDemo();
  const { name } = useCurrentUser();
  const [storedTab, setTab] = useSessionState<SafeindeksDimensiId>(TAB_KEY, "kebijakan");
  const tab = isDimensi(storedTab) ? storedTab : "kebijakan";
  const [catatanId, setCatatanId] = useState<string | null>(null);
  const [catatanDraft, setCatatanDraft] = useState("");
  const [catatanError, setCatatanError] = useState<string>();
  const [kirimOpen, setKirimOpen] = useState(false);

  const answers = demo.answers;
  const total = SAFEINDEKS_PERNYATAAN.length;
  const terjawab = answers.filter((answer) => answer.jawaban).length;
  const dikonfirmasi = answers.filter((answer) => answer.dikonfirmasi).length;
  const otomatis = answers.filter((answer) => answer.sumber === "otomatis").length;
  const diubahTim = answers.filter((answer) => isDiubahTim(answer)).length;
  const otomatisPersen = (otomatis / total) * 100;
  const skor = overallScore(answers);
  const perDimensi = scoreByDimension(answers);
  const terkirim = demo.penilaian.status === "dikirim";
  const siap = terjawab === total && dikonfirmasi === total;
  const belumKonfirmasi = total - dikonfirmasi;

  const unconfirmedIn = (dimensi: SafeindeksDimensiId) =>
    SAFEINDEKS_PERNYATAAN.filter((item) => item.dimensi === dimensi).filter(
      (item) => !answers.find((answer) => answer.id === item.id)?.dikonfirmasi
    ).length;

  function openTab(dimensi: SafeindeksDimensiId) {
    setTab(dimensi);
    document.getElementById("pernyataan-safeindeks")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function requestKirim() {
    if (siap) {
      setKirimOpen(true);
      return;
    }
    const first = SAFEINDEKS_DIMENSI.find((dimensi) => unconfirmedIn(dimensi.id) > 0);
    if (first) openTab(first.id);
    toast.info(
      terjawab < total
        ? `Masih ada ${total - terjawab} pernyataan yang belum dijawab.`
        : `Masih ada ${belumKonfirmasi} jawaban yang belum dikonfirmasi tim. Jawaban otomatis tetap diperiksa tim supaya penilaian tidak menjadi formalitas.`
    );
  }

  function changeJawaban(answer: SafeindeksAnswer, value: SafeindeksJawaban) {
    const covering = rtlUntukPernyataan(demo.rtl, answer.id);
    const newId = nextRtlId(demo.rtl);
    setJawaban(answer.id, value);
    if (value !== "sudah" && !covering) {
      toast.success(`${newId} dibuat otomatis untuk pernyataan ${answer.id}.`, {
        description: "Lengkapi kegiatan, penanggung jawab, dan tenggatnya di Rencana Tindak Lanjut.",
      });
    } else if (value === "sudah" && covering?.otomatis) {
      toast.info(`${covering.id} dihapus karena pernyataan ${answer.id} kini bernilai Sudah.`);
    }
  }

  function openCatatan(answer: SafeindeksAnswer) {
    setCatatanId(answer.id);
    setCatatanDraft(answer.catatan ?? "");
    setCatatanError(undefined);
  }

  function saveCatatan() {
    if (!catatanId) return;
    if (catatanDraft.trim().length > CATATAN_BATAS) {
      setCatatanError(`Catatan paling panjang ${CATATAN_BATAS} karakter`);
      return;
    }
    setCatatan(catatanId, catatanDraft.trim());
    toast.success(catatanDraft.trim() ? `Catatan ${catatanId} disimpan.` : `Catatan ${catatanId} dihapus.`);
    setCatatanId(null);
  }

  return (
    <RoleGate route="/safeindeks">
      <PageHeader
        title="Penilaian Mandiri SAFEINDEKS 2026"
        description="Tiga puluh pernyataan indikator minimum safeguarding, dijawab tim penilai yang melibatkan santri dan orang tua sekurang-kurangnya setahun sekali."
        titleBadge={<FeatureTag ids={["IX-1", "IX-2", "IX-3"]} />}
        actions={
          terkirim ? (
            <Badge variant="info">Terkirim {formatDateId(demo.penilaian.dikirimAt)}</Badge>
          ) : (
            <Button size="sm" aria-disabled={!siap} onClick={requestKirim}>
              <SendIcon size={16} />
              Kirim ke Kankemenag
            </Button>
          )
        }
      />

      {terkirim ? (
        <Alert
          tone="success"
          icon={CheckCircleIcon}
          title={`Penilaian 2026 terkirim ke ${DEMO_WILAYAH.kankemenag}`}
          description={`Dikirim ${demo.penilaian.dikirimOleh ?? "tim penilai"} pada ${formatDateId(demo.penilaian.dikirimAt, true)}. Jawaban dikunci; perbaikan berjalan lewat rencana tindak lanjut. Kankemenag memeriksa sampel sekurang-kurangnya 20% pesantren per tahun, dan verifikator membuka bukti yang ditautkan tanpa meminta berkas ulang.`}
          action={
            <Button size="sm" variant="outline" asChild>
              <Link href="/safeindeks/rtl">
                <FlagIcon size={16} />
                Buka RTL
              </Link>
            </Button>
          }
        />
      ) : null}

      <StatGrid>
        <StatCard
          label="Skor Keseluruhan"
          value={formatPercent(skor)}
          icon={ChartBarIcon}
          tone={skorTone(skor)}
          helper="Sudah 1, Sebagian ½, Belum 0"
        />
        <StatCard label="Terjawab" value={`${terjawab} dari ${total}`} icon={ChecklistIcon} helper="Pernyataan Lampiran 1" />
        <StatCard
          label="Dikonfirmasi Tim"
          value={`${dikonfirmasi} dari ${total}`}
          icon={UsersIcon}
          tone={belumKonfirmasi ? "warning" : "success"}
          helper={belumKonfirmasi ? `${belumKonfirmasi} menunggu konfirmasi` : "Siap dikirim"}
        />
        <StatCard
          label="Terisi Otomatis"
          value={`${otomatis} dari ${total}`}
          icon={LinkIcon}
          tone={otomatisPersen >= TARGET_OTOMATIS ? "success" : "warning"}
          helper={`${formatPercent(Math.round(otomatisPersen))} · target PRD ≥ ${TARGET_OTOMATIS}%${diubahTim ? ` · ${diubahTim} diubah tim` : ""}`}
        />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeading
            icon={UsersIcon}
            title="Tim Penilai"
            description={
              <>
                Dimulai {formatDateId(PENILAIAN_2026.dimulai)} · <JuknisRef>Bab VIII B</JuknisRef>
              </>
            }
            actions={<Badge variant={terkirim ? "info" : "muted"}>{terkirim ? "Terkirim" : "Draf"}</Badge>}
          />
          <CardContent className="space-y-4">
            <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
              {TIM.map((anggota) => {
                const wakil = /santri|orang tua/i.test(anggota.peran);
                return (
                  <li key={anggota.nama} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5">
                    <span className="text-sm font-medium">{anggota.nama}</span>
                    <Badge variant={wakil ? "info" : "muted"}>{anggota.peran}</Badge>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-muted-foreground">
              Perwakilan santri dan orang tua ikut menilai supaya hasilnya tidak bersifat administratif belaka.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Jawaban dikonfirmasi tim</span>
                <span className="font-medium tabular-nums">
                  {dikonfirmasi} dari {total}
                </span>
              </div>
              <Progress value={(dikonfirmasi / total) * 100} label="Jawaban dikonfirmasi tim" tone={belumKonfirmasi ? "warning" : "success"} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeading
            icon={ChartBarIcon}
            title="Skor per Dimensi"
            description="Pilih dimensi untuk membuka pernyataannya."
          />
          <CardContent>
            <ul className="space-y-1">
              {SAFEINDEKS_DIMENSI.map((dimensi) => {
                const item = perDimensi.find((entry) => entry.dimensi === dimensi.id);
                const nilai = item?.skor ?? 0;
                const sisa = unconfirmedIn(dimensi.id);
                return (
                  <li key={dimensi.id}>
                    <button
                      type="button"
                      onClick={() => openTab(dimensi.id)}
                      className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="min-w-0 text-sm">
                        <span className="font-medium">
                          {dimensi.romawi}. {dimensi.title}
                        </span>
                        {sisa ? <span className="text-xs text-muted-foreground"> · {sisa} belum dikonfirmasi</span> : null}
                      </span>
                      <span className="text-sm font-semibold tabular-nums">{formatPercent(nilai)}</span>
                      <Progress className="col-span-2" size="sm" value={nilai} label={`Skor ${dimensi.title}`} tone={skorTone(nilai)} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      <section id="pernyataan-safeindeks" className="scroll-mt-24 space-y-4">
        {!terkirim ? (
          <Alert
            tone="info"
            icon={ShieldCheckIcon}
            title="Jawaban otomatis tetap dikonfirmasi tim"
            description="Jawaban berlabel Otomatis diisi dari SAFEGUARD dan SAFELAPOR, dengan bukti yang ditautkan, bukan diunggah ulang. Periksa buktinya lalu tekan Konfirmasi satu per satu; tidak ada konfirmasi sekaligus supaya penilaian tidak menjadi formalitas. Jawaban Belum dan Sebagian langsung masuk rencana tindak lanjut (RTL)."
          />
        ) : null}

        <Tabs value={tab} onValueChange={(value) => isDimensi(value) && setTab(value)}>
          <TabsList>
            {SAFEINDEKS_DIMENSI.map((dimensi) => {
              const sisa = unconfirmedIn(dimensi.id);
              return (
                <TabsTrigger key={dimensi.id} value={dimensi.id}>
                  {dimensi.title}
                  {sisa ? (
                    <>
                      <TabsCount count={sisa} />
                      <span className="sr-only">belum dikonfirmasi</span>
                    </>
                  ) : null}
                </TabsTrigger>
              );
            })}
          </TabsList>
          {SAFEINDEKS_DIMENSI.map((dimensi) => {
            const item = perDimensi.find((entry) => entry.dimensi === dimensi.id);
            const pernyataan = SAFEINDEKS_PERNYATAAN.filter((entry) => entry.dimensi === dimensi.id);
            const confirmed = pernyataan.length - unconfirmedIn(dimensi.id);
            return (
              <TabsContent key={dimensi.id} value={dimensi.id}>
                <Card>
                  <CardHeading
                    icon={ChecklistIcon}
                    title={`${dimensi.romawi}. Dimensi ${dimensi.title}`}
                    description={
                      <>
                        Skor {formatPercent(item?.skor ?? 0)} · {item?.terjawab ?? 0} dari {pernyataan.length} terjawab · {confirmed}{" "}
                        dikonfirmasi · <JuknisRef>Lampiran 1</JuknisRef>
                      </>
                    }
                  />
                  <CardContent>
                    <ol className="divide-y divide-border/60">
                      {pernyataan.map((entry) => {
                        const answer = answers.find((candidate) => candidate.id === entry.id);
                        if (!answer) return null;
                        return (
                          <PernyataanItem
                            key={entry.id}
                            answer={answer}
                            text={entry.text}
                            locked={terkirim}
                            rtl={rtlUntukPernyataan(demo.rtl, entry.id)}
                            onJawaban={(value) => changeJawaban(answer, value)}
                            onCatatan={() => openCatatan(answer)}
                          />
                        );
                      })}
                    </ol>
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      </section>

      {!terkirim ? (
        <Card>
          <CardHeading
            icon={SendIcon}
            title="Kirim ke Kankemenag"
            description={`Penilaian dikirim ke ${DEMO_WILAYAH.kankemenag} sesudah semua syarat di bawah terpenuhi.`}
          />
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm">
              <SyaratItem done={terjawab === total} label={`Semua pernyataan terjawab (${terjawab} dari ${total})`} />
              <SyaratItem
                done={dikonfirmasi === total}
                label={`Semua jawaban dikonfirmasi tim (${dikonfirmasi} dari ${total})`}
                note="Termasuk jawaban otomatis, yang tetap harus diperiksa tim."
              />
              <SyaratItem
                done={ADA_SANTRI && ADA_ORANG_TUA}
                label="Tim penilai melibatkan perwakilan santri dan orang tua"
              />
            </ul>
            <Alert
              tone="muted"
              icon={FileCheckIcon}
              size="sm"
              description="Penilaian SAFEINDEKS tetap penilaian mandiri. Kankemenag memeriksa sampel sekurang-kurangnya 20% pesantren per tahun (keputusan 10 PRD); bila pesantren ini terpilih, verifikator membuka bukti yang ditautkan di tiap jawaban."
            />
            <Button aria-disabled={!siap} onClick={requestKirim}>
              <SendIcon size={16} />
              Kirim ke Kankemenag
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={kirimOpen}
        onOpenChange={setKirimOpen}
        title="Kirim penilaian mandiri 2026?"
        description={`${total} jawaban beserta buktinya dikirim ke ${DEMO_WILAYAH.kankemenag} dan tidak bisa diubah lagi. Skor keseluruhan ${formatPercent(skor)}.`}
        confirmLabel="Kirim"
        onConfirm={() => {
          kirimPenilaian(name);
          setKirimOpen(false);
          toast.success(`Penilaian mandiri 2026 terkirim ke ${DEMO_WILAYAH.kankemenag}.`);
        }}
      />

      <FormDialog
        open={catatanId !== null}
        onOpenChange={(open) => !open && setCatatanId(null)}
        title={`Catatan ${catatanId ?? ""}`}
        description="Catatan tim untuk verifikator, mis. alasan jawaban atau bukti yang belum ada di modul lain."
        onSubmit={saveCatatan}
      >
        <TextAreaField
          id="catatan-safeindeks"
          label="Catatan tim"
          value={catatanDraft}
          onChange={(value) => {
            setCatatanDraft(value);
            setCatatanError(undefined);
          }}
          maxLength={CATATAN_BATAS}
          error={catatanError}
          hint="Kosongkan untuk menghapus catatan. Jangan menulis nama korban, pelapor, atau isi kasus."
          rows={4}
        />
      </FormDialog>
    </RoleGate>
  );
}

/** Jawaban otomatis yang diganti tim; tetap tampil supaya verifikator tahu jawabannya diubah. */
function isDiubahTim(answer: SafeindeksAnswer): boolean {
  const awal = jawabanAwal(answer.id);
  return answer.sumber === "otomatis" && !!awal?.jawaban && awal.jawaban !== answer.jawaban;
}

function SyaratItem({ done, label, note }: { done: boolean; label: string; note?: string }) {
  return (
    <li className="flex items-start gap-2">
      {done ? (
        <CheckCircleIcon size={16} className="mt-0.5 shrink-0 text-success" />
      ) : (
        <CircleIcon size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
      )}
      <span>
        <span className={done ? undefined : "font-medium"}>{label}</span>
        <span className="sr-only">{done ? ", terpenuhi" : ", belum terpenuhi"}</span>
        {note ? <span className="block text-xs text-muted-foreground">{note}</span> : null}
      </span>
    </li>
  );
}

function PernyataanItem({
  answer,
  text,
  locked,
  rtl,
  onJawaban,
  onCatatan,
}: {
  answer: SafeindeksAnswer;
  text: string;
  locked: boolean;
  rtl?: RencanaTindakLanjut;
  onJawaban: (value: SafeindeksJawaban) => void;
  onCatatan: () => void;
}) {
  const awal = jawabanAwal(answer.id);
  const diubah = isDiubahTim(answer);
  const perluRtl = answer.jawaban === "belum" || answer.jawaban === "sebagian";
  const fieldId = `jawaban-${answer.id.replace(".", "-")}`;

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <p className="min-w-0 flex-1 basis-72 text-sm font-medium">
          <span className="mr-1.5 tabular-nums text-muted-foreground">{answer.id}</span>
          {text}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={answer.sumber === "otomatis" ? "info" : "muted"}>
            {answer.sumber === "otomatis" ? "Otomatis" : "Manual"}
          </Badge>
          <Badge variant={answer.dikonfirmasi ? "success" : "warning"}>
            {answer.dikonfirmasi ? "Dikonfirmasi" : "Belum dikonfirmasi"}
          </Badge>
        </div>
      </div>

      <RadioField
        id={fieldId}
        label={`Jawaban ${answer.id}`}
        value={answer.jawaban ?? ""}
        onChange={onJawaban}
        options={JAWABAN_OPTIONS}
        disabled={locked}
      />

      {answer.bukti ? (
        <EvidenceSource modul={answer.bukti.modul} teks={answer.bukti.teks} href={answer.bukti.href} />
      ) : (
        <p className="text-xs text-muted-foreground">Diisi tim tanpa bukti dari modul lain; bukti ditunjukkan saat verifikasi sampel.</p>
      )}

      {diubah && awal?.jawaban ? (
        <p className="text-xs text-muted-foreground">
          Jawaban otomatis <span className="font-medium text-foreground">{JAWABAN_LABEL[awal.jawaban]}</span> diubah tim
          menjadi <span className="font-medium text-foreground">{answer.jawaban ? JAWABAN_LABEL[answer.jawaban] : "kosong"}</span>.
        </p>
      ) : null}

      {answer.catatan ? (
        <p className="text-xs">
          <span className="font-medium">Catatan tim:</span> {answer.catatan}
        </p>
      ) : null}

      {perluRtl && rtl ? (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
          <FlagIcon size={12} className="text-primary-600" />
          RTL dibuat otomatis:
          <TextLink href="/safeindeks/rtl">{rtl.id}</TextLink>
          <span>· {rtlLengkap(rtl) ? "lengkap" : "belum lengkap"}</span>
          {rtl.sumber.jenis === "safeindeks" && rtl.sumber.pernyataan.length > 1 ? (
            <span>· mencakup {rtl.sumber.pernyataan.join(", ")}</span>
          ) : null}
        </p>
      ) : null}

      {!locked ? (
        <div className="flex flex-wrap gap-2">
          {!answer.dikonfirmasi ? (
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                konfirmasiJawaban(answer.id);
                toast.success(`Jawaban ${answer.id} dikonfirmasi tim.`);
              }}
            >
              <CheckIcon size={14} />
              Konfirmasi
            </Button>
          ) : null}
          <Button size="xs" variant="ghost" onClick={onCatatan}>
            <PencilIcon size={14} />
            {answer.catatan ? "Ubah catatan" : "Tambah catatan"}
          </Button>
        </div>
      ) : null}
    </li>
  );
}
