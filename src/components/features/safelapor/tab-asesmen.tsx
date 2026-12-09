"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckboxGroupField, FormErrorText, RadioField, TextAreaField } from "@/components/form";
import { ClipboardIcon, InfoIcon, WarningIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import type { CaseRecord } from "@/lib/himayah/cases";
import { KEBUTUHAN_KORBAN_LABEL, TINGKAT_RISIKO_LABEL, type KebutuhanKorbanId, type TingkatRisiko } from "@/lib/himayah/demo/safelapor";
import { BENTUK_KEKERASAN, KUALIFIKASI, type BentukKekerasanId, type KualifikasiId } from "@/lib/himayah/juknis";
import { addWorkdays } from "@/lib/himayah/workdays";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { formatDateId } from "@/lib/formatters";
import { LIMITS, commitCase, terlaporAnak, withKronologi, type CaseTabProps } from "./case-logic";
import { ChoiceCards, type ChoiceCardOption } from "./case-shared";

const KEBUTUHAN_IDS = Object.keys(KEBUTUHAN_KORBAN_LABEL) as KebutuhanKorbanId[];
const RISIKO_OPTIONS = (Object.keys(TINGKAT_RISIKO_LABEL) as TingkatRisiko[]).map((value) => ({ value, label: TINGKAT_RISIKO_LABEL[value] }));
const KORBAN_LAIN_OPTIONS: { value: CaseRecord["korbanLain"]; label: string }[] = [
  { value: "ya", label: "Ya" },
  { value: "tidak", label: "Tidak" },
  { value: "tidak_diketahui", label: "Tidak diketahui" },
];

/** Alasan sebuah kualifikasi tidak bisa dipilih untuk kasus ini, atau undefined. */
function blockedKualifikasi(id: KualifikasiId, bentuk: BentukKekerasanId[], anak: boolean): string | undefined {
  if (anak && (id === "etik-ringan" || id === "etik-berat")) return "Kode etik mengatur perilaku orang dewasa; terlapor santri.";
  if (anak && id === "pidana") return "Terlapor anak: pilih kekerasan dengan pelaku anak.";
  if (!anak && (id === "perundungan" || id === "pelaku-anak")) return "Hanya untuk terlapor santri atau pengurus santri.";
  if (bentuk.includes("seksual") && id !== "pidana" && id !== "pelaku-anak") return "Seluruh bentuk kekerasan seksual adalah dugaan tindak pidana (Tabel 6.1).";
  if (bentuk.includes("pembalasan") && (id === "etik-ringan" || id === "perundungan")) return "Pembalasan terhadap pelapor adalah pelanggaran berat tersendiri (Bab V E6).";
  return undefined;
}

/**
 * Asesmen awal dan kualifikasi peristiwa (LP-14; juknis Bab VI B, Tabel 6.1): tingkat risiko keberulangan,
 * kebutuhan korban, kemungkinan korban lain, dan kualifikasi yang menentukan jalur penanganan.
 */
export function TabAsesmen({ record, extras, stages, perms, user, onOpenTab }: CaseTabProps) {
  const detail = extras.asesmenDetail;
  const done = !!record.stages.asesmen?.completedAt;
  const anak = terlaporAnak(record);
  const stage = stages.find((item) => item.def.id === "asesmen");
  const [editing, setEditing] = useState(false);
  const [risiko, setRisiko] = useState<TingkatRisiko | "">(detail?.risiko ?? "");
  const [kebutuhan, setKebutuhan] = useState<KebutuhanKorbanId[]>(
    detail?.kebutuhan ?? (record.kebutuhanMendesak ?? []).filter((item): item is KebutuhanKorbanId => KEBUTUHAN_IDS.includes(item as KebutuhanKorbanId))
  );
  const [korbanLain, setKorbanLain] = useState<CaseRecord["korbanLain"]>(record.korbanLain);
  const [bentuk, setBentuk] = useState<BentukKekerasanId[]>(record.bentuk);
  const [kualifikasi, setKualifikasi] = useState<KualifikasiId | "">(record.kualifikasi ?? "");
  const [catatan, setCatatan] = useState(detail?.catatan ?? record.stages.asesmen?.note ?? "");
  const [alasanEtik, setAlasanEtik] = useState(detail?.alasanEtikBerat ?? "");
  const [hakMelapor, setHakMelapor] = useState<"ya"[]>(detail?.hakMelaporDisampaikan ? ["ya"] : []);
  const [errors, setErrors] = useState<Partial<Record<"risiko" | "kualifikasi" | "alasan" | "hak" | "bentuk", string>>>({});

  const cederaFisik = kualifikasi === "etik-berat" && bentuk.includes("fisik");
  const options: ChoiceCardOption<KualifikasiId>[] = KUALIFIKASI.map((item) => ({
    value: item.id,
    title: item.title,
    description: item.contoh,
    meta: (
      <>
        <span className="font-medium">Jalur: </span>
        {item.jalur}
      </>
    ),
    disabledReason: blockedKualifikasi(item.id, bentuk, anak),
  }));

  const save = () => {
    const next: typeof errors = {};
    if (!risiko) next.risiko = "Pilih tingkat risiko keberulangan.";
    if (!kualifikasi) next.kualifikasi = "Pilih kualifikasi peristiwa.";
    else if (blockedKualifikasi(kualifikasi, bentuk, anak)) next.kualifikasi = blockedKualifikasi(kualifikasi, bentuk, anak);
    if (bentuk.length === 0) next.bentuk = "Pilih sedikitnya satu bentuk kekerasan.";
    if (cederaFisik && !alasanEtik.trim()) next.alasan = "Tulis alasan memilih etik berat, bukan dugaan tindak pidana.";
    if (cederaFisik && !hakMelapor.length) next.hak = "Korban dan keluarga wajib diberi tahu haknya melapor ke kepolisian.";
    setErrors(next);
    if (Object.keys(next).length || !kualifikasi || !risiko) return;

    const title = KUALIFIKASI.find((item) => item.id === kualifikasi)!.title;
    const completedAt = record.stages.asesmen?.completedAt ?? DEMO_NOW_ISO;
    const stagesNext: CaseRecord["stages"] = {
      ...record.stages,
      asesmen: { ...record.stages.asesmen, completedAt, note: catatan.trim() || undefined },
      pemeriksaan: { ...record.stages.pemeriksaan, startedAt: record.stages.pemeriksaan?.startedAt ?? completedAt },
    };
    if (kualifikasi === "pidana" && stagesNext.rujukan?.skippedReason) {
      stagesNext.rujukan = { ...stagesNext.rujukan, skippedReason: undefined };
    }
    commitCase(
      record,
      {
        kualifikasi,
        bentuk,
        korbanLain,
        stages: stagesNext,
        asesmenDetail: {
          risiko,
          kebutuhan,
          catatan: catatan.trim() || undefined,
          alasanEtikBerat: cederaFisik ? alasanEtik.trim() : undefined,
          hakMelaporDisampaikan: cederaFisik ? true : detail?.hakMelaporDisampaikan,
          at: DEMO_NOW_ISO,
          oleh: user.name,
        },
        ...withKronologi(record, {
          kegiatan: done ? `Asesmen diubah: ${title.toLowerCase()}` : `Asesmen awal: ${title.toLowerCase()}`,
          pelaksana: user.name,
          hasil: `Risiko keberulangan ${TINGKAT_RISIKO_LABEL[risiko].toLowerCase()}.${cederaFisik ? " Korban dan keluarga diberi tahu hak melapor ke kepolisian." : ""}`,
        }),
      },
      { actor: user, reason: `Asesmen dan kualifikasi: ${title}` }
    );
    const severe = KUALIFIKASI.find((item) => item.id === kualifikasi)!.berat || bentuk.includes("pembalasan");
    const due = severe ? addWorkdays(completedAt, 7, PESANTREN_CALENDAR) : undefined;
    if (kualifikasi === "pidana" || kualifikasi === "pelaku-anak") {
      toast.success(`Asesmen disimpan: ${title.toLowerCase()}.`, {
        description: `Wajib lapor ke kepolisian dan rujuk ke UPTD PPA.${due ? ` Laporan kejadian kasus berat paling lama ${formatDateId(due)}.` : ""}`,
        action: { label: "Buka Rujukan", onClick: () => onOpenTab("rujukan") },
      });
    } else {
      toast.success(`Asesmen disimpan: ${title.toLowerCase()}.`, {
        description: due ? `Kasus berat: laporan kejadian ke Kankemenag dan Kanwil paling lama ${formatDateId(due)}.` : "Pemeriksaan internal dimulai, paling lama 14 hari kerja.",
      });
    }
    setEditing(false);
  };

  const showForm = perms.asesmen && (!done || editing);

  if (!showForm) {
    if (!done) {
      return (
        <Card>
          <EmptyState icon={ClipboardIcon} title="Asesmen belum diisi Satgas" className="p-8" action={stage ? <DeadlineBadge stage={stage} /> : null}>
            Satgas menilai risiko, kebutuhan korban, kemungkinan korban lain, dan kualifikasi peristiwa paling lama 3 × 24 jam.
          </EmptyState>
        </Card>
      );
    }
    const item = KUALIFIKASI.find((entry) => entry.id === record.kualifikasi);
    return (
      <Card>
        <CardHeading
          icon={ClipboardIcon}
          title="Asesmen Awal"
          description={`Selesai ${formatDateId(record.stages.asesmen?.completedAt, true)}${detail ? ` oleh ${detail.oleh}` : ""}.`}
          actions={
            perms.asesmen ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
                Ubah asesmen
              </Button>
            ) : null
          }
        />
        <CardContent className="space-y-4">
          {item ? (
            <div className="space-y-1 rounded-xl border border-border p-4">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                {item.title}
                {item.berat || record.bentuk.includes("pembalasan") ? <Badge variant="danger">Kasus berat</Badge> : null}
              </p>
              <p className="text-xs text-muted-foreground">{item.contoh}</p>
              <p className="text-sm">
                <span className="font-medium">Jalur: </span>
                {item.jalur}
              </p>
            </div>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoRow label="Risiko Keberulangan" value={detail ? TINGKAT_RISIKO_LABEL[detail.risiko] : "—"} />
            <InfoRow label="Kemungkinan Korban Lain" value={KORBAN_LAIN_OPTIONS.find((option) => option.value === record.korbanLain)?.label ?? "—"} />
            <InfoRow label="Kebutuhan Korban" value={detail?.kebutuhan.length ? detail.kebutuhan.map((id) => KEBUTUHAN_KORBAN_LABEL[id]).join(", ") : "—"} />
          </div>
          {record.stages.asesmen?.note ? <InfoRow label="Catatan Asesmen" value={record.stages.asesmen.note} /> : null}
          {detail?.alasanEtikBerat ? (
            <Alert tone="warning" size="sm" icon={WarningIcon} title="Alasan memilih etik berat untuk cedera fisik" description={detail.alasanEtikBerat}>
              {detail.hakMelaporDisampaikan ? <p className="font-medium">Korban dan keluarga sudah diberi tahu haknya melapor ke kepolisian.</p> : null}
            </Alert>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeading
        icon={ClipboardIcon}
        title={done ? "Ubah Asesmen" : "Asesmen Awal dan Kualifikasi"}
        description="Sesudah keselamatan korban terjamin: tingkat risiko keberulangan, kebutuhan korban, kemungkinan korban lain, dan kualifikasi peristiwa (juknis Bab VI B)."
        actions={stage && !done ? <DeadlineBadge stage={stage} /> : null}
      />
      <CardContent className="space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <RadioField id="asesmen-risiko" label="Tingkat risiko keberulangan" value={risiko} onChange={setRisiko} options={RISIKO_OPTIONS} required error={errors.risiko} />
          <RadioField id="asesmen-korban-lain" label="Kemungkinan korban lain" value={korbanLain} onChange={setKorbanLain} options={KORBAN_LAIN_OPTIONS} required />
        </div>
        <CheckboxGroupField
          id="asesmen-kebutuhan"
          label="Kebutuhan korban"
          value={kebutuhan}
          onChange={setKebutuhan}
          options={KEBUTUHAN_IDS.map((id) => ({ value: id, label: KEBUTUHAN_KORBAN_LABEL[id] }))}
          hint="Menjadi dasar rujukan dan rencana pemulihan."
        />
        <CheckboxGroupField
          id="asesmen-bentuk"
          label="Bentuk kekerasan"
          value={bentuk}
          onChange={(value) => {
            setBentuk(value);
            setErrors((current) => ({ ...current, bentuk: undefined }));
          }}
          options={BENTUK_KEKERASAN.map((item) => ({ value: item.id, label: item.title }))}
          required
          error={errors.bentuk}
          hint="Dicatat penerima laporan; pastikan di sini. Pembalasan terhadap pelapor otomatis pelanggaran berat."
        />
        <ChoiceCards
          id="asesmen-kualifikasi"
          label="Kualifikasi peristiwa (Tabel 6.1)"
          value={kualifikasi}
          onChange={(value) => {
            setKualifikasi(value);
            setErrors((current) => ({ ...current, kualifikasi: undefined }));
          }}
          options={options}
          required
          error={errors.kualifikasi}
        />

        {kualifikasi === "pidana" ? (
          <Alert tone="danger" icon={WarningIcon} title="Dugaan tindak pidana">
            <p className="opacity-90">
              Wajib dilaporkan kepada kepolisian dan dirujuk ke UPTD PPA. Pemeriksaan internal tetap berjalan, terbatas
              pada aspek etik dan kepegawaian; penyidikan adalah kewenangan kepolisian. <JuknisRef>Tabel 6.1; Bab V C</JuknisRef>
            </p>
          </Alert>
        ) : null}
        {kualifikasi === "pelaku-anak" ? (
          <Alert tone="severe" icon={InfoIcon} title="Kekerasan dengan pelaku anak">
            <p className="opacity-90">
              Mengacu pada sistem peradilan pidana anak dengan mengutamakan diversi dan kepentingan terbaik bagi kedua anak;
              pendampingan wajib; anak pelaku tidak distigmatisasi tetapi tetap dipisahkan dari korban. <JuknisRef>Tabel 6.1</JuknisRef>
            </p>
          </Alert>
        ) : null}

        {bentuk.includes("fisik") && !anak ? (
          <Alert tone="warning" icon={WarningIcon} title="Batas yang belum jelas di Tabel 6.1">
            <p className="opacity-90">
              Tabel 6.1 menyebut &ldquo;hukuman fisik yang menimbulkan cedera&rdquo; sebagai pelanggaran etik berat, dan
              &ldquo;penganiayaan yang menimbulkan luka&rdquo; sebagai dugaan tindak pidana, tanpa batas di antara keduanya.
              Bila memilih etik berat, tulis alasannya dan pastikan korban dan keluarga sudah diberi tahu haknya melapor ke
              kepolisian.
            </p>
          </Alert>
        ) : null}
        {cederaFisik ? (
          <div className="space-y-4 rounded-xl border border-warning-border p-4">
            <TextAreaField
              id="asesmen-alasan-etik"
              label="Alasan memilih etik berat, bukan dugaan tindak pidana"
              value={alasanEtik}
              onChange={(value) => {
                setAlasanEtik(value);
                setErrors((current) => ({ ...current, alasan: undefined }));
              }}
              required
              error={errors.alasan}
              hint="Mis. memar tanpa luka terbuka menurut catatan perawat; orang tua memilih penanganan internal lebih dulu."
              maxLength={LIMITS.alasan}
            />
            <CheckboxGroupField
              id="asesmen-hak-melapor"
              label="Hak melapor"
              value={hakMelapor}
              onChange={(value) => {
                setHakMelapor(value);
                setErrors((current) => ({ ...current, hak: undefined }));
              }}
              options={[{ value: "ya", label: "Korban dan keluarga sudah diberi tahu haknya melapor ke kepolisian" }]}
              required
              error={errors.hak}
            />
          </div>
        ) : null}

        <TextAreaField id="asesmen-catatan" label="Catatan asesmen" value={catatan} onChange={setCatatan} maxLength={LIMITS.catatan} hint="Tanpa nama korban." />
        {Object.keys(errors).some((key) => errors[key as keyof typeof errors]) ? <FormErrorText>Periksa isian yang ditandai.</FormErrorText> : null}
        <div className="flex flex-wrap justify-end gap-2">
          {done ? (
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>
              Batal
            </Button>
          ) : null}
          <Button type="button" onClick={save}>
            Simpan asesmen
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
