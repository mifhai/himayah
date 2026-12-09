"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckboxGroupField, TextAreaField, TextField } from "@/components/form";
import { FileTextIcon, InfoIcon, PlusIcon, PrinterIcon, StampIcon, WarningIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { CHANNEL_LABEL, TERLAPOR_LABEL } from "@/lib/himayah/cases";
import { logAccess } from "@/lib/himayah/demo-store";
import { DEMO_PESANTREN, PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { TINGKAT_SANKSI_LABEL, type KeputusanSanksi, type TingkatSanksi } from "@/lib/himayah/demo/safelapor";
import { LARANGAN_PENANGANAN } from "@/lib/himayah/juknis";
import { addWorkdays } from "@/lib/himayah/workdays";
import { formatDateId } from "@/lib/formatters";
import { LIMITS, commitCase, sanksiRowFor, terlaporAnak, toWibIso, wibDate, wibTime, withKronologi, type CaseTabProps } from "./case-logic";
import { ChoiceCards, DateTimeFields } from "./case-shared";

const TINGKAT_TONE: Record<TingkatSanksi, "warning" | "severe" | "danger" | "success"> = {
  ringan: "warning",
  sedang: "severe",
  berat: "danger",
  "tidak-terbukti": "success",
};

const NAMA_BAIK = "Pemulihan nama baik terlapor. Pelapor tetap dilindungi dan tidak dikenai sanksi, karena laporan yang tidak terbukti bukan laporan palsu (juknis Bab V A3).";

function KeputusanView({ value, label }: { value: KeputusanSanksi; label: string }) {
  return (
    <div className="space-y-2 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold">{label}</p>
        <Badge variant={TINGKAT_TONE[value.tingkat]}>{TINGKAT_SANKSI_LABEL[value.tingkat]}</Badge>
      </div>
      <p className="text-sm">{value.sanksi}</p>
      <p className="text-xs text-muted-foreground">Alasan: {value.alasan}</p>
      <p className="text-xs text-muted-foreground">
        {value.oleh} · {formatDateId(value.at, true)}
      </p>
    </div>
  );
}

/**
 * Pemeriksaan internal dan keputusan (LP-15, LP-17): kronologi dan berita acara format Lampiran 4, lalu
 * sanksi menurut kedudukan terlapor (Tabel 6.3) atau pemulihan nama baik. Sembilan larangan penanganan
 * (Bab VI D) wajib dibaca saat keputusan diambil.
 */
export function TabPemeriksaan({ record, extras, stages, perms, user }: CaseTabProps) {
  const row = sanksiRowFor(record.terlapor.kedudukan);
  const anak = terlaporAnak(record);
  const hidden = record.disembunyikanDariPimpinan;
  const pemeriksaan = stages.find((stage) => stage.def.id === "pemeriksaan");
  const keputusanStage = stages.find((stage) => stage.def.id === "keputusan");
  const started = !!record.stages.pemeriksaan?.startedAt || !!record.stages.asesmen?.completedAt;
  const finished = !!record.stages.pemeriksaan?.completedAt;
  const rekomendasi = extras.keputusanSanksi?.rekomendasi;
  const putusan = extras.keputusanSanksi?.putusan;
  const pidana = record.kualifikasi === "pidana";

  const kronologi = [
    {
      id: "diterima",
      at: record.receivedAt,
      kegiatan: `Laporan diterima lewat ${CHANNEL_LABEL[record.channel].toLowerCase()} dan dicatat pada formulir laporan awal`,
      pelaksana: record.channel === "personel" ? "Personel pesantren (penerus laporan)" : record.receivedBy,
      hasil: `Nomor kasus ${record.id}.`,
    },
    ...extras.kronologi,
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));

  // Tambah catatan kronologi
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState(wibDate());
  const [time, setTime] = useState(wibTime());
  const [kegiatan, setKegiatan] = useState("");
  const [pelaksana, setPelaksana] = useState(user.name);
  const [hasil, setHasil] = useState("");
  const [errors, setErrors] = useState<{ waktu?: string; kegiatan?: string; pelaksana?: string }>({});

  // Selesaikan pemeriksaan
  const [closing, setClosing] = useState(false);
  const [ringkasan, setRingkasan] = useState("");
  const [ringkasanError, setRingkasanError] = useState<string>();

  // Rekomendasi atau keputusan
  const [deciding, setDeciding] = useState<"rekomendasi" | "putusan" | null>(null);
  const [tingkat, setTingkat] = useState<TingkatSanksi | "">("");
  const [sanksi, setSanksi] = useState("");
  const [alasan, setAlasan] = useState("");
  const [dibaca, setDibaca] = useState<"ya"[]>([]);
  const [decideErrors, setDecideErrors] = useState<{ tingkat?: string; sanksi?: string; alasan?: string; dibaca?: string }>({});

  const defaultSanksi = (value: TingkatSanksi): string => {
    if (value === "tidak-terbukti") return NAMA_BAIK;
    return row ? row[value] : "";
  };

  const openAdd = () => {
    setDate(wibDate());
    setTime(wibTime());
    setKegiatan("");
    setPelaksana(user.name);
    setHasil("");
    setErrors({});
    setAdding(true);
  };

  const saveKronologi = () => {
    const at = toWibIso(date, time);
    const next: typeof errors = {};
    if (!at) next.waktu = "Isi tanggal dan jam, mis. 09.00.";
    if (!kegiatan.trim()) next.kegiatan = "Tulis kegiatan atau tindakan.";
    if (!pelaksana.trim()) next.pelaksana = "Tulis pelaksananya.";
    setErrors(next);
    if (Object.keys(next).length || !at) return;
    commitCase(record, withKronologi(record, { at, kegiatan: kegiatan.trim(), pelaksana: pelaksana.trim(), hasil: hasil.trim() || undefined }), {
      actor: user,
      reason: "Catatan kronologi ditambahkan",
    });
    toast.success("Catatan kronologi ditambahkan.");
    setAdding(false);
  };

  const print = () => {
    logAccess({ actorName: user.name, actorRole: user.role, caseId: record.id, action: "cetak", reason: "Kronologi dan berita acara penanganan" });
    toast.success("Pencetakan berita acara tercatat di Jejak Akses.", { description: "Simpan cetakan di lemari terkunci (juknis Bab VIII D3)." });
    window.print();
  };

  const closeExamination = () => {
    if (!ringkasan.trim()) {
      setRingkasanError("Tulis ringkasan hasil pemeriksaan.");
      return;
    }
    commitCase(
      record,
      {
        stages: {
          ...record.stages,
          pemeriksaan: { ...record.stages.pemeriksaan, completedAt: DEMO_NOW_ISO, note: ringkasan.trim() },
          keputusan: { ...record.stages.keputusan, startedAt: record.stages.keputusan?.startedAt ?? DEMO_NOW_ISO },
        },
        ...withKronologi(record, {
          kegiatan: hidden ? "Pemeriksaan selesai; hasil diserahkan kepada yayasan dan Kankemenag" : "Pemeriksaan internal selesai; hasil diserahkan kepada pimpinan",
          pelaksana: user.name,
          hasil: ringkasan.trim(),
        }),
      },
      { actor: user, reason: "Pemeriksaan internal selesai" }
    );
    toast.success(hidden ? "Hasil pemeriksaan diserahkan kepada yayasan dan Kankemenag." : "Hasil pemeriksaan diserahkan kepada pimpinan.", {
      description: "Keputusan paling lama 14 hari kerja, bisa diperpanjang sekali.",
    });
    setClosing(false);
  };

  const openDecide = (mode: "rekomendasi" | "putusan") => {
    // Keputusan berpangkal pada rekomendasi Satgas, bila sudah ada.
    setTingkat(rekomendasi?.tingkat ?? "");
    setSanksi(rekomendasi?.sanksi ?? "");
    setAlasan(rekomendasi?.alasan ?? "");
    setDibaca([]);
    setDecideErrors({});
    setDeciding(mode);
  };

  const saveDecision = () => {
    const next: typeof decideErrors = {};
    if (!tingkat) next.tingkat = "Pilih tingkat sanksi atau pemulihan nama baik.";
    if (!sanksi.trim()) next.sanksi = "Tulis rincian sanksi.";
    if (!alasan.trim()) next.alasan = "Tulis alasan berdasarkan hasil pemeriksaan.";
    if (deciding === "putusan" && !dibaca.length) next.dibaca = "Baca sembilan larangan dan centang pernyataan ini.";
    setDecideErrors(next);
    if (Object.keys(next).length || !tingkat) return;
    const value: KeputusanSanksi = { tingkat, sanksi: sanksi.trim(), alasan: alasan.trim(), at: DEMO_NOW_ISO, oleh: user.name };
    if (deciding === "rekomendasi") {
      commitCase(
        record,
        {
          keputusanSanksi: { ...extras.keputusanSanksi, rekomendasi: value },
          ...withKronologi(record, { kegiatan: "Rekomendasi Satgas disampaikan kepada pimpinan", pelaksana: user.name, hasil: TINGKAT_SANKSI_LABEL[tingkat] }),
        },
        { actor: user, reason: "Rekomendasi sanksi" }
      );
      toast.success("Rekomendasi Satgas disampaikan.", { description: hidden ? "Keputusan diambil yayasan bersama Kankemenag." : "Pimpinan mendapat pemberitahuan untuk memutuskan." });
    } else {
      const pelaporanDue = addWorkdays(DEMO_NOW_ISO, 7, PESANTREN_CALENDAR);
      commitCase(
        record,
        {
          keputusanSanksi: { ...extras.keputusanSanksi, putusan: { ...value, pemutus: hidden ? "yayasan-kankemenag" : "pimpinan", laranganDibaca: true } },
          stages: { ...record.stages, keputusan: { ...record.stages.keputusan, startedAt: record.stages.keputusan?.startedAt ?? DEMO_NOW_ISO, completedAt: DEMO_NOW_ISO, note: sanksi.trim() } },
          ...withKronologi(record, {
            kegiatan: hidden ? "Keputusan yayasan bersama Kankemenag dicatat" : "Pemanggilan terlapor dan keputusan pimpinan",
            pelaksana: user.name,
            hasil: `${TINGKAT_SANKSI_LABEL[tingkat]}: ${sanksi.trim()}`,
          }),
        },
        { actor: user, reason: "Keputusan sanksi ditetapkan" }
      );
      toast.success("Keputusan ditetapkan dan diarsipkan.", {
        description:
          tingkat === "tidak-terbukti"
            ? `Nama baik terlapor dipulihkan; pelapor tetap dilindungi. Pelaporan ke Kankemenag dan Kanwil paling lama ${formatDateId(pelaporanDue)}.`
            : `Pelaporan ke Kankemenag dan Kanwil paling lama ${formatDateId(pelaporanDue)} (7 hari kerja).`,
      });
    }
    setDeciding(null);
  };

  return (
    <div className="space-y-4">
      <Card className="print-area">
        <CardHeading
          icon={FileTextIcon}
          title="Kronologi dan Berita Acara Penanganan"
          description={`${record.id} · ${DEMO_PESANTREN.nama} · Rahasia. Diisi berurutan sejak laporan diterima sampai kasus selesai (Lampiran 4).`}
          actions={
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button type="button" size="sm" variant="outline" onClick={print}>
                <PrinterIcon size={16} />
                Cetak berita acara
              </Button>
              {perms.kronologi ? (
                <Button type="button" size="sm" onClick={openAdd}>
                  <PlusIcon size={16} />
                  Tambah catatan
                </Button>
              ) : null}
            </div>
          }
        />
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Kronologi penanganan {record.id}</caption>
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 text-right font-medium">No.</th>
                  <th scope="col" className="px-3 py-2 font-medium">Tanggal/Waktu</th>
                  <th scope="col" className="px-3 py-2 font-medium">Kegiatan atau Tindakan</th>
                  <th scope="col" className="px-3 py-2 font-medium">Pelaksana</th>
                  <th scope="col" className="px-3 py-2 font-medium">Hasil/Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {kronologi.map((entry, index) => (
                  <tr key={entry.id} className="align-top">
                    <td className="px-3 py-2 text-right tabular-nums">{index + 1}</td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">{formatDateId(entry.at, true)}</td>
                    <td className="px-3 py-2">{entry.kegiatan}</td>
                    <td className="px-3 py-2">{entry.pelaksana}</td>
                    <td className="px-3 py-2 text-muted-foreground">{entry.hasil ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Keterangan tambahan dicatat di sini; korban tidak diminta mengulang cerita kepada banyak pihak. <JuknisRef>Bab VI D9</JuknisRef>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeading
          icon={WarningIcon}
          title="Pemeriksaan Internal"
          description="Satgas memeriksa pelanggaran etik dan disiplin, bukan menyidik tindak pidana (Bab V C; Tabel 5.2 tahap 6)."
          actions={pemeriksaan && started ? <DeadlineBadge stage={pemeriksaan} /> : null}
        />
        <CardContent className="space-y-3">
          {pidana ? (
            <Alert
              tone="danger"
              size="sm"
              icon={InfoIcon}
              description="Dugaan tindak pidana: pemeriksaan internal terbatas pada aspek etik dan kepegawaian; penyidikan adalah kewenangan kepolisian."
            />
          ) : null}
          {!started ? (
            <p className="text-sm text-muted-foreground">Pemeriksaan dimulai sesudah asesmen selesai.</p>
          ) : finished ? (
            <InfoRow label={`Selesai ${formatDateId(record.stages.pemeriksaan?.completedAt, true)}`} value={record.stages.pemeriksaan?.note ?? "Hasil diserahkan kepada pimpinan."} />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">
                Dimulai {formatDateId(record.stages.pemeriksaan?.startedAt ?? record.stages.asesmen?.completedAt, true)}
                {pemeriksaan?.progressNote ? ` · ${pemeriksaan.progressNote}` : ""}
                {pemeriksaan?.dueAt ? ` · batas ${formatDateId(pemeriksaan.dueAt, true)}` : ""}
              </p>
              {perms.selesaikanPemeriksaan ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setRingkasan("");
                    setRingkasanError(undefined);
                    setClosing(true);
                  }}
                >
                  Selesaikan pemeriksaan
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">Ketua Satgas menyerahkan hasil pemeriksaan kepada pimpinan.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeading
          icon={StampIcon}
          title="Keputusan"
          description={
            hidden
              ? "Terlapor pimpinan: keputusan diambil yayasan bersama Kankemenag, lalu dicatat Ketua Satgas."
              : "Pemanggilan terlapor, pembacaan hasil pemeriksaan, lalu sanksi bila terbukti atau pemulihan nama baik bila tidak (Tabel 5.2 tahap 8–9)."
          }
          actions={keputusanStage?.dueAt && !putusan ? <DeadlineBadge stage={keputusanStage} /> : null}
        />
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoRow label="Kedudukan Terlapor" value={TERLAPOR_LABEL[record.terlapor.kedudukan]} />
            <InfoRow
              label="Baris Tabel 6.3"
              value={row ? row.kedudukan : "Tidak diatur Tabel 6.3"}
              helper={
                record.terlapor.kedudukan === "pimpinan"
                  ? "Tabel 6.3 tidak memuat pimpinan pesantren; dipakai baris pendidik sebagai acuan yayasan."
                  : !row
                    ? "Tempuh jalur hukum dan rujukan; sanksi pesantren hanya untuk personel dan santri."
                    : undefined
              }
            />
          </div>
          {row ? (
            <div className="grid gap-2 sm:grid-cols-3">
              {(["ringan", "sedang", "berat"] as const).map((level) => (
                <div key={level} className="rounded-lg border border-border p-3 text-xs">
                  <p className="mb-1 font-semibold">{TINGKAT_SANKSI_LABEL[level]}</p>
                  <p className="text-muted-foreground">{row[level]}</p>
                </div>
              ))}
            </div>
          ) : null}
          {anak ? (
            <Alert tone="severe" size="sm" icon={InfoIcon} title="Terlapor anak">
              <p className="opacity-90">
                {record.kualifikasi === "perundungan"
                  ? "Perundungan antarsantri: keadilan restoratif dengan pengawasan; pendampingan korban dan pelaku anak; pembenahan pengawasan asrama."
                  : "Sistem peradilan pidana anak dengan mengutamakan diversi; pendampingan wajib; pemindahan pendidikan hanya upaya terakhir dan wajib menjamin keberlanjutan pendidikan."}{" "}
                <JuknisRef>Tabel 6.1; Tabel 6.3</JuknisRef>
              </p>
            </Alert>
          ) : null}
          {rekomendasi ? <KeputusanView value={rekomendasi} label="Rekomendasi Satgas" /> : null}
          {putusan ? (
            <>
              <KeputusanView value={putusan} label={putusan.pemutus === "pimpinan" ? "Keputusan pimpinan" : "Keputusan yayasan bersama Kankemenag"} />
              <p className="text-xs text-muted-foreground">Sembilan larangan penanganan dibaca saat keputusan diambil. Keputusan diarsipkan bersama berita acara.</p>
            </>
          ) : !finished ? (
            <p className="text-sm text-muted-foreground">Keputusan diambil sesudah pemeriksaan selesai.</p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {perms.rekomendasi ? (
                <Button type="button" variant={perms.putuskan ? "outline" : "default"} size="sm" onClick={() => openDecide("rekomendasi")}>
                  {rekomendasi ? "Ubah rekomendasi" : "Kirim rekomendasi"}
                </Button>
              ) : null}
              {perms.putuskan ? (
                <Button type="button" size="sm" onClick={() => openDecide("putusan")}>
                  {hidden ? "Catat keputusan yayasan dan Kankemenag" : "Tetapkan keputusan"}
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">Keputusan diambil pimpinan berdasarkan rekomendasi Satgas.</p>
              )}
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Tenggat keputusan mengikuti Tabel 5.2: 14 hari kerja, bisa diperpanjang sekali. Lampiran 5 menulis 7 hari kerja
            sesudah pemeriksaan; HIMAYAH memakai Tabel 5.2 sampai juknis diperjelas.
          </p>
        </CardContent>
      </Card>

      <FormDialog open={adding} onOpenChange={setAdding} title="Tambah catatan kronologi" description="Format Lampiran 4: tanggal, kegiatan, pelaksana, dan hasil." onSubmit={saveKronologi}>
        <DateTimeFields idPrefix="kronologi" dateLabel="Tanggal" date={date} time={time} onDate={setDate} onTime={setTime} error={errors.waktu} required />
        <TextField
          id="kronologi-kegiatan"
          label="Kegiatan atau tindakan"
          value={kegiatan}
          onChange={(value) => {
            setKegiatan(value);
            setErrors((current) => ({ ...current, kegiatan: undefined }));
          }}
          required
          error={errors.kegiatan}
          maxLength={LIMITS.singkat}
        />
        <TextField id="kronologi-pelaksana" label="Pelaksana" value={pelaksana} onChange={setPelaksana} required error={errors.pelaksana} maxLength={LIMITS.singkat} />
        <TextAreaField id="kronologi-hasil" label="Hasil atau keterangan" value={hasil} onChange={setHasil} maxLength={LIMITS.catatan} hint="Pakai inisial atau nomor kasus, bukan nama korban." />
      </FormDialog>

      <FormDialog
        open={closing}
        onOpenChange={setClosing}
        title="Selesaikan pemeriksaan?"
        description={hidden ? "Hasil pemeriksaan diserahkan kepada yayasan dan Kankemenag untuk diputuskan." : "Hasil pemeriksaan diserahkan kepada pimpinan untuk diputuskan."}
        submitLabel="Serahkan hasil"
        onSubmit={closeExamination}
      >
        <TextAreaField
          id="pemeriksaan-ringkasan"
          label="Ringkasan hasil pemeriksaan"
          value={ringkasan}
          onChange={(value) => {
            setRingkasan(value);
            setRingkasanError(undefined);
          }}
          required
          error={ringkasanError}
          hint="Temuan dan kesimpulan, tanpa nama korban. Rincian ada di berita acara."
          maxLength={LIMITS.catatan}
        />
      </FormDialog>

      <FormDialog
        open={deciding !== null}
        onOpenChange={(open) => !open && setDeciding(null)}
        title={deciding === "rekomendasi" ? "Rekomendasi Satgas" : hidden ? "Catat keputusan yayasan dan Kankemenag" : "Tetapkan keputusan"}
        description={
          deciding === "rekomendasi"
            ? "Satgas menyampaikan rekomendasi sanksi dan pemulihan kepada pimpinan (juknis Bab V D2g)."
            : "Sanksi administratif pesantren bersifat mandiri dan tidak menunggu putusan pengadilan (juknis Bab VI D)."
        }
        submitLabel={deciding === "rekomendasi" ? "Kirim rekomendasi" : "Tetapkan keputusan"}
        onSubmit={saveDecision}
      >
        <ChoiceCards
          id="keputusan-tingkat"
          label="Tingkat"
          value={tingkat}
          onChange={(value) => {
            setTingkat(value);
            setSanksi(defaultSanksi(value));
            setDecideErrors((current) => ({ ...current, tingkat: undefined }));
          }}
          options={(["ringan", "sedang", "berat", "tidak-terbukti"] as const).map((value) => ({
            value,
            title: TINGKAT_SANKSI_LABEL[value],
            description: value === "tidak-terbukti" ? "Tidak terbukti ada pelanggaran." : row ? row[value] : "Tulis sanksi sesuai kedudukan terlapor.",
          }))}
          required
          error={decideErrors.tingkat}
          columns={1}
        />
        <TextAreaField
          id="keputusan-sanksi"
          label="Rincian sanksi"
          value={sanksi}
          onChange={(value) => {
            setSanksi(value);
            setDecideErrors((current) => ({ ...current, sanksi: undefined }));
          }}
          required
          error={decideErrors.sanksi}
          maxLength={LIMITS.catatan}
        />
        <TextAreaField
          id="keputusan-alasan"
          label="Alasan"
          value={alasan}
          onChange={(value) => {
            setAlasan(value);
            setDecideErrors((current) => ({ ...current, alasan: undefined }));
          }}
          required
          error={decideErrors.alasan}
          hint="Berdasarkan hasil pemeriksaan dan tanggapan terlapor."
          maxLength={LIMITS.catatan}
        />
        <InfoRow boxed label="Kehendak Korban" value={record.kehendakKorban ?? "Belum dicatat"} helper="Dipertimbangkan untuk keputusan yang menyangkut korban." />
        {deciding === "putusan" ? (
          <div className="space-y-3 rounded-xl border border-danger-border bg-danger-soft/40 p-4">
            <p className="text-sm font-semibold text-danger-strong">Sembilan larangan dalam penanganan kasus</p>
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              {LARANGAN_PENANGANAN.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <CheckboxGroupField
              id="keputusan-larangan"
              label="Pernyataan"
              value={dibaca}
              onChange={(value) => {
                setDibaca(value);
                setDecideErrors((current) => ({ ...current, dibaca: undefined }));
              }}
              options={[{ value: "ya", label: "Saya sudah membaca sembilan larangan ini, dan keputusan ini tidak melanggar satu pun." }]}
              required
              error={decideErrors.dibaca}
            />
            <JuknisRef>Bab VI D</JuknisRef>
          </div>
        ) : null}
      </FormDialog>
    </div>
  );
}
