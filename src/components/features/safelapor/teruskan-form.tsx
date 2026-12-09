"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { RadioField, SelectField, TextAreaField, TextField } from "@/components/form";
import { CheckCircleIcon, ClockIcon, HeartIcon, HistoryIcon, LockIcon, PhoneIcon, SendIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, MS, formatDueIn } from "@/lib/himayah/clock";
import { TERLAPOR_LABEL, type TerlaporKedudukan } from "@/lib/himayah/cases";
import { submitReport, useAllCases } from "@/lib/himayah/demo-store";
import { personelById } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { KONTAK_NASIONAL, LIMA_LANGKAH_AMAN } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { LIMITS, formatJamMenit, memberName, toWibIso, wibDate, wibTime } from "./case-logic";
import { DateTimeFields } from "./case-shared";
import { useSafelaporDemo } from "./safelapor-store";

interface Receipt {
  id: string;
  receivedAt: string;
  gap: number;
}

/** Kedudukan terlapor yang bisa dipilih personel: tanpa kedudukan Satgas, yang dipakai pencatat Satgas. */
const KEDUDUKAN_OPTIONS = (Object.keys(TERLAPOR_LABEL) as TerlaporKedudukan[])
  .filter((value) => value !== "ketua_satgas" && value !== "anggota_satgas")
  .map((value) => ({ value, label: TERLAPOR_LABEL[value] }));

/**
 * Penerusan wajib oleh personel dalam 1 × 24 jam (LP-7; Tabel 4.1, Lampiran 2 butir 5). Penghitung waktu
 * berjalan dari saat personel mengetahui. Sesudah dikirim, personel hanya melihat nomor kasus: rincian
 * penanganan rahasia dan isi laporan tidak lagi dibuka baginya (minimisasi data, rekomendasi tinjauan PRD).
 */
export function TeruskanForm() {
  const user = useCurrentUser();
  const cases = useAllCases();
  const { penerima } = useSafelaporDemo();
  const [formRef, expectErrors] = useFieldErrorFocus<HTMLDivElement>(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [date, setDate] = useState(wibDate());
  const [time, setTime] = useState(wibTime());
  const [bahaya, setBahaya] = useState<"ya" | "tidak" | "">("");
  const [uraian, setUraian] = useState("");
  const [inisial, setInisial] = useState("");
  const [kelas, setKelas] = useState("");
  const [jk, setJk] = useState<"L" | "P" | "">("");
  const [kedudukan, setKedudukan] = useState<TerlaporKedudukan | "">("");
  const [terlaporInisial, setTerlaporInisial] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const jabatan = user.personelId ? personelById(user.personelId)?.jabatan : undefined;
  const diketahuiAt = toWibIso(date, time);
  const dueAt = diketahuiAt ? new Date(Date.parse(diketahuiAt) + 24 * MS.HOUR).toISOString() : undefined;
  const late = !!dueAt && Date.parse(dueAt) < Date.parse(DEMO_NOW_ISO);
  const soon = !!dueAt && !late && Date.parse(dueAt) - Date.parse(DEMO_NOW_ISO) < 6 * MS.HOUR;
  const forwarded = useMemo(
    () => cases.filter((record) => record.personelForward?.personelId === user.personelId).sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt)),
    [cases, user.personelId]
  );
  const clear = (key: string) => setErrors((current) => ({ ...current, [key]: undefined }));

  const submit = () => {
    expectErrors();
    const next: Record<string, string> = {};
    if (!diketahuiAt) next.waktu = "Isi tanggal dan jam Anda mengetahui, mis. 19.30.";
    else if (Date.parse(diketahuiAt) > Date.parse(DEMO_NOW_ISO)) next.waktu = "Tidak boleh sesudah saat ini.";
    if (!uraian.trim()) next.uraian = "Tulis cerita santri dengan kata-katanya sendiri.";
    if (!inisial.trim()) next.inisial = "Tulis inisial santri, bukan nama lengkap.";
    if (!jk) next.jk = "Pilih jenis kelamin santri.";
    if (!kedudukan) next.kedudukan = "Pilih kedudukan terduga pelaku, atau Belum diketahui.";
    setErrors(next);
    if (Object.keys(next).length || !diketahuiAt || !jk || !kedudukan || !user.personelId) return;

    const record = submitReport({
      channel: "personel",
      receivedBy: `${user.name}${jabatan ? `, ${jabatan.toLowerCase()}` : ""}`,
      anonim: false,
      pelapor: { kedudukan: "personel", nama: user.name },
      korban: { inisial: inisial.trim(), jenisKelamin: jk, kelas: kelas.trim() || undefined },
      terlapor: { inisial: terlaporInisial.trim() || "Belum diketahui", kedudukan },
      bentuk: [],
      uraian: uraian.trim(),
      masihBerlangsung: "tidak_diketahui",
      korbanLain: "tidak_diketahui",
      kebutuhanMendesak: bahaya === "ya" ? ["keamanan"] : undefined,
      personelForward: { personelId: user.personelId, diketahuiAt },
    });
    const gap = Date.parse(record.receivedAt) - Date.parse(diketahuiAt);
    toast.success(`Laporan diteruskan ke Satgas sebagai ${record.id}.`, { description: "Terima kasih. Rincian penanganan bersifat rahasia." });
    setReceipt({ id: record.id, receivedAt: record.receivedAt, gap });
  };

  const reset = () => {
    setReceipt(null);
    setDate(wibDate());
    setTime(wibTime());
    setBahaya("");
    setUraian("");
    setInisial("");
    setKelas("");
    setJk("");
    setKedudukan("");
    setTerlaporInisial("");
    setErrors({});
  };

  const history = (
    <Card>
      <CardHeading icon={HistoryIcon} title="Laporan yang Pernah Anda Teruskan" description="Hanya nomor kasus dan waktu diterima Satgas." />
      <CardContent>
        {forwarded.length ? (
          <ul className="divide-y divide-border/60">
            {forwarded.map((record) => (
              <li key={record.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="font-medium tabular-nums">{record.id}</span>
                <span className="text-muted-foreground">Diterima {formatDateId(record.receivedAt, true)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Belum ada laporan yang Anda teruskan.</p>
        )}
      </CardContent>
    </Card>
  );

  if (receipt) {
    const tepat = receipt.gap <= 24 * MS.HOUR;
    return (
      <>
        <PageHeader title="Teruskan Laporan" titleBadge={<FeatureTag ids={["LP-7"]} />} />
        <Card>
          <CardHeading
            icon={CheckCircleIcon}
            title="Laporan diteruskan ke Satgas"
            description={`Diterima ${formatDateId(receipt.receivedAt, true)}.`}
            actions={tepat ? <Badge variant="success">Tepat waktu</Badge> : <Badge variant="danger">Terlambat</Badge>}
          />
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow boxed label="Nomor Kasus" value={<span className="tabular-nums">{receipt.id}</span>} />
              <InfoRow boxed label="Diteruskan Sesudah Mengetahui" value={formatJamMenit(receipt.gap)} />
            </div>
            <Alert tone="muted" size="sm" icon={LockIcon}>
              <p>
                Rincian penanganan bersifat rahasia. Demi kerahasiaan santri, Anda tidak lagi melihat isi laporan ini; yang Anda
                simpan cukup nomor kasusnya. Jangan menceritakan isi laporan kepada siapa pun selain Satgas.
              </p>
            </Alert>
            {!tepat ? (
              <p className="text-sm text-danger">
                Penerusan lebih dari 1 × 24 jam sesudah mengetahui dicatat sebagai keterlambatan kewajiban melapor (kode etik Tabel 4.1).
              </p>
            ) : null}
            <Button type="button" onClick={reset}>
              Teruskan laporan lain
            </Button>
          </CardContent>
        </Card>
        {history}
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Teruskan Laporan"
        description="Teruskan cerita santri atau dugaan kekerasan yang Anda ketahui kepada Satgas, paling lama 1 × 24 jam."
        titleBadge={<FeatureTag ids={["LP-7"]} />}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div ref={formRef} className="space-y-4">
          <Card>
            <CardHeading icon={ClockIcon} title="Kapan Anda Mengetahui?" description="Batas 1 × 24 jam dihitung dari saat Anda mengetahui atau santri bercerita." />
            <CardContent className="space-y-4">
              <DateTimeFields
                idPrefix="teruskan-diketahui"
                dateLabel="Tanggal mengetahui"
                date={date}
                time={time}
                onDate={(value) => {
                  setDate(value);
                  clear("waktu");
                }}
                onTime={(value) => {
                  setTime(value);
                  clear("waktu");
                }}
                error={errors.waktu}
                required
              />
              {dueAt ? (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge variant={late ? "danger" : soon ? "warning" : "info"}>{formatDueIn(dueAt)}</Badge>
                  <span className="text-muted-foreground">Batas meneruskan {formatDateId(dueAt, true)}</span>
                </div>
              ) : null}
              {late ? (
                <Alert
                  tone="danger"
                  size="sm"
                  icon={WarningIcon}
                  description="Sudah lewat 1 × 24 jam. Teruskan sekarang juga: keterlambatan dicatat, dan menyimpan sendiri informasi dugaan kekerasan dilarang kode etik."
                />
              ) : null}
              <RadioField
                id="teruskan-bahaya"
                label="Apakah santri dalam bahaya sekarang?"
                value={bahaya}
                onChange={setBahaya}
                onClear={() => setBahaya("")}
                options={[
                  { value: "ya", label: "Ya" },
                  { value: "tidak", label: "Tidak" },
                ]}
              />
              {bahaya === "ya" ? (
                <Alert tone="danger" icon={PhoneIcon} title="Hubungi Satgas sekarang, jangan menunggu formulir ini">
                  <p className="opacity-90">
                    {memberName(penerima.P)} atau {memberName(penerima.L)}, nomor pengaduan Satgas {DEMO_PESANTREN.nomorPengaduan}. Dalam
                    keadaan darurat, hubungi polisi {KONTAK_NASIONAL.polisi.kontak}.
                  </p>
                </Alert>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={SendIcon} title="Yang Anda Ketahui" description="Tulis dengan kata-kata santri sendiri. Tanyakan hanya yang perlu untuk keselamatannya." />
            <CardContent className="space-y-4">
              <TextAreaField
                id="teruskan-uraian"
                label="Cerita santri dengan kata-katanya sendiri"
                value={uraian}
                onChange={(value) => {
                  setUraian(value);
                  clear("uraian");
                }}
                required
                error={errors.uraian}
                rows={6}
                hint="Jangan ditafsirkan atau diringkas, dan jangan meminta santri mengulang ceritanya."
                maxLength={LIMITS.uraian}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id="teruskan-inisial"
                  label="Inisial santri"
                  value={inisial}
                  onChange={(value) => {
                    setInisial(value);
                    clear("inisial");
                  }}
                  required
                  error={errors.inisial}
                  maxLength={20}
                />
                <TextField id="teruskan-kelas" label="Kelas atau asrama" value={kelas} onChange={setKelas} maxLength={LIMITS.singkat} />
              </div>
              <RadioField
                id="teruskan-jk"
                label="Jenis kelamin santri"
                value={jk}
                onChange={(value) => {
                  setJk(value);
                  clear("jk");
                }}
                options={[
                  { value: "L", label: "Laki-laki" },
                  { value: "P", label: "Perempuan" },
                ]}
                required
                error={errors.jk}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id="teruskan-kedudukan"
                  label="Kedudukan terduga pelaku"
                  value={kedudukan}
                  onChange={(value) => {
                    setKedudukan(value);
                    clear("kedudukan");
                  }}
                  options={KEDUDUKAN_OPTIONS}
                  required
                  error={errors.kedudukan}
                />
                <TextField id="teruskan-terlapor" label="Inisial terduga pelaku" value={terlaporInisial} onChange={setTerlaporInisial} maxLength={20} hint="Kosongkan bila tidak tahu." />
              </div>
              {kedudukan === "pimpinan" ? (
                <Alert
                  tone="info"
                  size="sm"
                  icon={LockIcon}
                  description="Laporan tentang pimpinan pesantren tidak terlihat oleh pimpinan; Satgas menanganinya bersama Kankemenag."
                />
              ) : null}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="button" onClick={submit}>
              <SendIcon size={16} />
              Teruskan ke Satgas
            </Button>
          </div>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20">
          <Card>
            <CardHeading icon={HeartIcon} title="Lima Langkah Aman" description="Saat santri mulai bercerita (juknis Bab III F)." />
            <CardContent>
              <ol className="space-y-2.5">
                {LIMA_LANGKAH_AMAN.map((step, index) => (
                  <li key={step.id} className="flex gap-2.5 text-sm">
                    <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700">
                      {index + 1}
                    </span>
                    <span>
                      <span className="font-medium">{step.title}.</span> <span className="text-muted-foreground">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
          <Alert tone="muted" size="sm" icon={LockIcon}>
            <p>
              Sesudah diteruskan, Anda hanya melihat nomor kasus. Menyimpan sendiri informasi dugaan kekerasan atau menyelesaikannya
              secara pribadi dilarang. <JuknisRef>Tabel 4.1</JuknisRef>
            </p>
          </Alert>
          {history}
        </div>
      </div>
    </>
  );
}
