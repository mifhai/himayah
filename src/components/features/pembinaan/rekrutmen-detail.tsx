"use client";

import { toast } from "sonner";
import {
  BriefcaseIcon,
  CalendarRangeIcon,
  CheckCircleIcon,
  CheckIcon,
  ChecklistIcon,
  ClockIcon,
  CommentIcon,
  FemalePersonnelIcon,
  FileCheckIcon,
  LandmarkIcon,
  PersonnelIcon,
  PhoneIcon,
  PlusIcon,
  SendIcon,
  UploadIcon,
  WarningIcon,
} from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { pertanyaanUntuk } from "@/components/features/pembinaan/rekrutmen-dialogs";
import {
  akhirPercobaan,
  berkasDiterima,
  jedaBelumDijelaskan,
  kurangUntukBertugas,
  LANGKAH_STATUS_BADGE,
  langkahCalon,
  ringkasRujukan,
  sudahBertugas,
  tanggalPengingatSkck,
  type LangkahView,
} from "@/components/features/pembinaan/rekrutmen-model";
import { formatBulanTahun, formatHariTanggal, HARI_INI, sisaHariTeks } from "@/components/features/pembinaan/tanggal";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
import { SegmentedProgress } from "@/components/ui/progress";
import { TextLink } from "@/components/ui/text-link";
import {
  BERKAS_WAJIB,
  HUBUNGAN_RUJUKAN_LABEL,
  JAWABAN_RUJUKAN_LABEL,
  PENILAIAN_WAWANCARA_LABEL,
  type BerkasId,
  type CalonPersonel,
  type JawabanRujukan,
  type PenilaianWawancara,
} from "@/lib/himayah/demo/pembinaan";
import { personelById } from "@/lib/himayah/demo/people";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { SESI_PELATIHAN } from "@/lib/himayah/demo/safeguard";
import { formatDateId } from "@/lib/formatters";
import { cn } from "@/lib/utils";

/** Aksi yang membuka dialog di halaman Rekrutmen Aman. */
export type AksiCalon =
  | { kind: "pakta" }
  | { kind: "berkas"; berkasId: BerkasId }
  | { kind: "wawancara" }
  | { kind: "rujukan"; rujukanId?: string }
  | { kind: "jeda" }
  | { kind: "kankemenag" }
  | { kind: "mulai" };

interface DetailProps {
  calon: CalonPersonel;
  onAksi: (aksi: AksiCalon) => void;
  /** Perubahan langsung tanpa dialog, lalu pesan untuk toast */
  onUpdate: (patch: Partial<CalonPersonel>, pesan: string) => void;
}

const PENILAIAN_TONE: Record<PenilaianWawancara, "success" | "warning" | "danger"> = {
  memadai: "success",
  pendalaman: "warning",
  "tidak-memadai": "danger",
};

const JAWABAN_RUJUKAN_TONE: Record<JawabanRujukan, "success" | "warning" | "danger"> = {
  "tidak-ada": "success",
  "tidak-menjawab": "warning",
  ada: "danger",
};

/** Orientasi juknis terjadwal berikutnya untuk seluruh personel (pl-04). */
const ORIENTASI = SESI_PELATIHAN.find((sesi) => sesi.terjadwal && sesi.kelompok === "personel");

function AksiLangkah({ langkah, calon, onAksi, onUpdate }: DetailProps & { langkah: LangkahView }) {
  if (langkah.terpenuhi) return null;
  switch (langkah.id) {
    case "pengumuman":
      return (
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            onUpdate(
              { pengumuman: { tanggal: HARI_INI, judul: `Lowongan ${calon.jabatan.toLowerCase()}` } },
              "Langkah 1 tercatat: lowongan diumumkan dengan komitmen pelindungan anak."
            )
          }
        >
          Tandai selesai
        </Button>
      );
    case "jeda":
      return (
        <Button size="xs" variant="outline" onClick={() => onAksi({ kind: "jeda" })}>
          Catat penelusuran
        </Button>
      );
    case "pakta":
      return (
        <Button size="xs" variant={langkah.status === "terlewat" ? "destructive" : "outline"} onClick={() => onAksi({ kind: "pakta" })}>
          Catat tanda tangan
        </Button>
      );
    case "pelatihan":
      if (calon.pelatihan?.terjadwal) {
        return <TextLink href="/safeguard/pelatihan">Buka Pelatihan</TextLink>;
      }
      if (!ORIENTASI) return null;
      return (
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            onUpdate(
              { pelatihan: { terjadwal: ORIENTASI.tanggal, judul: ORIENTASI.judul } },
              `${calon.nama} didaftarkan ke ${ORIENTASI.judul.toLowerCase()}, ${formatDateId(ORIENTASI.tanggal)}.`
            )
          }
        >
          Daftarkan ke orientasi
        </Button>
      );
    case "percobaan": {
      if (calon.mulaiBertugas) return null;
      const kurang = kurangUntukBertugas(calon);
      return (
        <Button
          size="xs"
          variant="outline"
          aria-disabled={kurang.length > 0 || undefined}
          onClick={() => {
            if (kurang.length > 0) {
              toast.warning(`Belum bisa mulai bertugas: langkah ${kurang.map((item) => item.no).join(", ")} belum terpenuhi.`, {
                description: "Langkah 1 sampai 6, termasuk pakta komitmen, wajib selesai sebelum bertugas (juknis Bab IV C).",
              });
              return;
            }
            onAksi({ kind: "mulai" });
          }}
        >
          Mulai bertugas
        </Button>
      );
    }
    case "orientasi":
      if (!sudahBertugas(calon)) return null;
      return (
        <Button size="xs" variant="outline" onClick={() => onUpdate({ orientasi: { tanggal: HARI_INI } }, "Orientasi safeguarding tercatat.")}>
          Tandai selesai
        </Button>
      );
    default:
      return null;
  }
}

function LangkahCard(props: DetailProps & { langkah: LangkahView[] }) {
  const { langkah } = props;
  return (
    <Card>
      <CardHeading
        icon={ChecklistIcon}
        title="Sepuluh Langkah"
        description={
          <>
            {langkah.filter((item) => item.terpenuhi).length} dari {langkah.length} terpenuhi · <JuknisRef>Bab IV C</JuknisRef>
          </>
        }
      />
      <CardContent>
        <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
          {langkah.map((item) => {
            const badge = LANGKAH_STATUS_BADGE[item.status];
            return (
              <li key={item.id} className="flex flex-wrap items-start gap-x-3 gap-y-1.5 px-4 py-3">
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                    item.terpenuhi
                      ? "bg-primary text-primary-foreground"
                      : item.status === "terlewat"
                        ? "bg-danger-soft text-danger"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {item.terpenuhi ? <CheckIcon size={12} strokeWidth={3} /> : item.no}
                </span>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-sm font-medium">
                    <span className="sr-only">Langkah {item.no}: </span>
                    {item.title}
                  </p>
                  <p className={cn("text-xs", item.status === "terlewat" ? "text-danger" : "text-muted-foreground")}>{item.keterangan}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Badge variant={badge.tone}>{badge.label}</Badge>
                  <AksiLangkah {...props} langkah={item} />
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}

function BerkasCard({ calon, onAksi }: DetailProps) {
  return (
    <Card>
      <CardHeading
        icon={FileCheckIcon}
        title="Berkas Wajib"
        description={
          <>
            {berkasDiterima(calon)} dari {BERKAS_WAJIB.length} diterima · <JuknisRef>Bab IV C2</JuknisRef>
          </>
        }
      />
      <CardContent>
        <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
          {BERKAS_WAJIB.map((meta) => {
            const berkas = calon.berkas[meta.id];
            const diterima = berkas.status === "diterima";
            return (
              <li key={meta.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-sm font-medium">{meta.title}</p>
                  <p className="text-xs text-muted-foreground wrap-anywhere">
                    {diterima
                      ? [
                          berkas.namaBerkas,
                          formatDateId(berkas.tanggal),
                          berkas.berlakuSampai ? `berlaku sampai ${formatDateId(berkas.berlakuSampai)}` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")
                      : (meta.detail ?? "Belum diterima")}
                  </p>
                </div>
                {diterima ? (
                  <Badge variant="success">Diterima</Badge>
                ) : (
                  <div className="flex items-center gap-2">
                    <Badge variant="muted">Belum</Badge>
                    <Button size="xs" variant="outline" onClick={() => onAksi({ kind: "berkas", berkasId: meta.id })}>
                      <UploadIcon size={14} />
                      Unggah
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function KankemenagCard({ calon, onAksi }: DetailProps) {
  const cek = calon.cekKankemenag;
  return (
    <Card>
      <CardHeading
        icon={LandmarkIcon}
        title="Cek Referensi ke Kankemenag"
        description={
          <>
            Mencegah pelaku berpindah lembaga · <JuknisRef>Bab VI D butir 6</JuknisRef>
          </>
        }
        actions={<Badge variant="muted">Usulan, belum di PRD</Badge>}
      />
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Kankemenag menjawab ada atau tidak ada catatan sanksi berat atas calon di pesantren lain, tanpa rincian kasus, korban, atau pelapor.
        </p>
        {cek.status === "belum" ? (
          <Button size="sm" variant="outline" onClick={() => onAksi({ kind: "kankemenag" })}>
            <SendIcon size={16} />
            Minta cek ke Kankemenag
          </Button>
        ) : null}
        {cek.status === "diminta" ? (
          <Alert
            tone="info"
            size="sm"
            icon={ClockIcon}
            title={`Diminta ${formatDateId(cek.diminta)}`}
            description={`Menunggu jawaban ${DEMO_WILAYAH.kankemenag}. Jawaban masuk ke halaman ini dan ke notifikasi operator.`}
          />
        ) : null}
        {cek.status === "dijawab" && cek.hasil === "tidak-ada" ? (
          <Alert
            tone="success"
            size="sm"
            icon={CheckCircleIcon}
            title="Tidak ada catatan sanksi berat"
            description={`Dijawab ${formatDateId(cek.dijawab)} oleh ${DEMO_WILAYAH.kankemenag}; diminta ${formatDateId(cek.diminta)}.`}
          />
        ) : null}
        {cek.status === "dijawab" && cek.hasil === "ada" ? (
          <Alert
            tone="danger"
            size="sm"
            icon={WarningIcon}
            title="Ada catatan sanksi berat"
            description="Bahas secara tertutup dengan Kankemenag sebelum memutuskan. Rincian kasus tidak dibagikan lewat HIMAYAH."
          />
        ) : null}
      </CardContent>
    </Card>
  );
}

function WawancaraCard({ calon, onAksi }: DetailProps) {
  const wawancara = calon.wawancara;
  const pertanyaan = pertanyaanUntuk(calon.kategori);
  const selesai = !!wawancara?.jawaban;
  const hari = wawancara ? (wawancara.tanggal === HARI_INI ? "Hari ini" : formatHariTanggal(wawancara.tanggal)) : "";

  return (
    <Card>
      <CardHeading
        icon={CommentIcon}
        title="Wawancara Berbasis Pelindungan Anak"
        description={
          <>
            Pertanyaan situasional, jawaban dicatat dan dinilai · <JuknisRef>Bab IV C3</JuknisRef>
          </>
        }
        actions={
          selesai ? null : (
            <Button size="sm" variant="outline" onClick={() => onAksi({ kind: "wawancara" })}>
              Catat hasil
            </Button>
          )
        }
      />
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          {wawancara
            ? `${selesai ? "Dilaksanakan" : "Terjadwal"} ${hari}${wawancara.jam && !selesai ? ` pukul ${wawancara.jam} WIB` : ""} · ${wawancara.pewawancara}`
            : "Belum dijadwalkan. Pertanyaan berikut dipakai saat wawancara."}
        </p>
        <ol className="space-y-3">
          {pertanyaan.map((item, index) => {
            const jawaban = wawancara?.jawaban?.find((answer) => answer.pertanyaanId === item.id);
            return (
              <li key={item.id} className="space-y-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 basis-56 text-sm font-medium">
                    {index + 1}. {item.teks}
                  </p>
                  {jawaban ? <Badge variant={PENILAIAN_TONE[jawaban.penilaian]}>{PENILAIAN_WAWANCARA_LABEL[jawaban.penilaian]}</Badge> : null}
                </div>
                {jawaban ? <p className="text-xs text-muted-foreground">{jawaban.ringkasan}</p> : null}
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}

function RujukanCard({ calon, onAksi }: DetailProps) {
  const ringkas = ringkasRujukan(calon);
  return (
    <Card>
      <CardHeading
        icon={PhoneIcon}
        title="Pemeriksaan Rujukan"
        description={
          <>
            {ringkas.dihubungi} dihubungi; paling sedikit dua, termasuk atasan terakhir · <JuknisRef>Bab IV C4</JuknisRef>
          </>
        }
        actions={
          <Button size="sm" variant="outline" onClick={() => onAksi({ kind: "rujukan" })}>
            <PlusIcon size={16} />
            Tambah
          </Button>
        }
      />
      <CardContent className="space-y-3">
        {calon.rujukan.length === 0 ? (
          <EmptyState framed className="p-5">
            Belum ada pemberi rujukan. Tambahkan atasan di tempat kerja terakhir lebih dulu.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
            {calon.rujukan.map((rujukan) => (
              <li key={rujukan.id} className="space-y-1 px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="text-sm font-medium">{rujukan.nama}</p>
                    <p className="text-xs text-muted-foreground">
                      {HUBUNGAN_RUJUKAN_LABEL[rujukan.hubungan]} · {rujukan.lembaga}
                    </p>
                  </div>
                  {rujukan.dihubungi && rujukan.jawaban ? (
                    <Badge variant={JAWABAN_RUJUKAN_TONE[rujukan.jawaban]}>{JAWABAN_RUJUKAN_LABEL[rujukan.jawaban]}</Badge>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Badge variant="muted">Belum dihubungi</Badge>
                      <Button size="xs" variant="outline" onClick={() => onAksi({ kind: "rujukan", rujukanId: rujukan.id })}>
                        Catat hasil
                      </Button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {rujukan.dihubungi ? `Dihubungi ${formatDateId(rujukan.dihubungi)}` : null}
                  {rujukan.dihubungi && rujukan.catatan ? " · " : null}
                  {rujukan.catatan}
                </p>
              </li>
            ))}
          </ul>
        )}
        {calon.rujukan.length > 0 && !ringkas.atasanTerakhir ? (
          <Alert tone="warning" size="sm" icon={WarningIcon} description="Atasan di tempat kerja terakhir belum dihubungi. Langkah 4 belum terpenuhi tanpa jawabannya." />
        ) : null}
      </CardContent>
    </Card>
  );
}

type BarisRiwayat =
  | { kind: "kerja"; mulai: string; lembaga: string; jabatan: string; selesai?: string }
  | { kind: "jeda"; mulai: string; sampai: string; penjelasan?: string };

function RiwayatCard({ calon, onAksi }: DetailProps) {
  const belum = jedaBelumDijelaskan(calon);
  const baris: BarisRiwayat[] = [
    ...calon.riwayat.map((item): BarisRiwayat => ({ kind: "kerja", mulai: item.mulai, lembaga: item.lembaga, jabatan: item.jabatan, selesai: item.selesai })),
    ...calon.jeda.map((item): BarisRiwayat => ({ kind: "jeda", mulai: item.dari, sampai: item.sampai, penjelasan: item.penjelasan })),
  ].sort((a, b) => a.mulai.localeCompare(b.mulai));

  return (
    <Card>
      <CardHeading
        icon={BriefcaseIcon}
        title="Riwayat Pekerjaan"
        description={
          <>
            Setiap jeda ditanyakan dan dicatat · <JuknisRef>Bab IV C5</JuknisRef>
          </>
        }
        actions={
          belum.length > 0 || !calon.jedaDitelusuri ? (
            <Button size="sm" variant="outline" onClick={() => onAksi({ kind: "jeda" })}>
              Catat penelusuran
            </Button>
          ) : null
        }
      />
      <CardContent className="space-y-2">
        {baris.length === 0 ? (
          <EmptyState framed className="p-5">
            Riwayat pekerjaan diambil dari formulir lamaran. Unggah formulir lamaran lebih dulu.
          </EmptyState>
        ) : (
          <ul className="space-y-2">
            {baris.map((item) =>
              item.kind === "kerja" ? (
                <li key={`kerja-${item.mulai}`} className="rounded-lg border border-border/60 px-4 py-2.5">
                  <p className="text-sm font-medium">{item.lembaga}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.jabatan} · {formatBulanTahun(item.mulai)} sampai {item.selesai ? formatBulanTahun(item.selesai) : "sekarang"}
                  </p>
                </li>
              ) : (
                <li
                  key={`jeda-${item.mulai}`}
                  className={cn(
                    "rounded-lg border px-4 py-2.5",
                    item.penjelasan ? "border-border/60 bg-muted/40" : "border-warning-border bg-warning-soft text-warning-strong"
                  )}
                >
                  <p className="text-sm font-medium">
                    Jeda {formatBulanTahun(item.mulai)} sampai {formatBulanTahun(item.sampai)}
                  </p>
                  <p className={cn("text-xs", item.penjelasan ? "text-muted-foreground" : null)}>
                    {item.penjelasan ?? "Belum dijelaskan; tanyakan kepada calon dan minta buktinya."}
                  </p>
                </li>
              )
            )}
          </ul>
        )}
        {calon.jedaDitelusuri && belum.length === 0 ? (
          <p className="text-xs text-muted-foreground">Ditelusuri {formatDateId(calon.jedaDitelusuri)}.</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function PercobaanCard({ calon }: DetailProps) {
  const akhir = akhirPercobaan(calon);
  const pembimbing = calon.pembimbingId ? personelById(calon.pembimbingId) : undefined;
  const pantau = calon.wawancara?.jawaban?.filter((item) => item.penilaian !== "memadai") ?? [];
  const skck = calon.berkas.skck.berlakuSampai;

  return (
    <Card>
      <CardHeading
        icon={CalendarRangeIcon}
        title="Masa Percobaan dan Pembaruan"
        description={
          <>
            Paling sedikit tiga bulan dengan supervisi · <JuknisRef>Bab IV C8 dan C10</JuknisRef>
          </>
        }
      />
      <CardContent className="space-y-4">
        {calon.mulaiBertugas && akhir ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoRow label="Mulai bertugas" value={formatDateId(calon.mulaiBertugas)} />
            <InfoRow label="Masa percobaan berakhir" value={formatDateId(akhir)} helper={sisaHariTeks(akhir)} />
            <InfoRow label="Pembimbing" value={pembimbing?.nama ?? "Belum ditetapkan"} helper={pembimbing?.jabatan} />
            <InfoRow label="Dinilai pada akhir masa" value="Kepatuhan kode etik dan mutu interaksi dengan santri" />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Dimulai sesudah langkah 1 sampai 6 terpenuhi. Penilaiannya mencakup kepatuhan kode etik dan mutu interaksi dengan santri.
          </p>
        )}
        {calon.mulaiBertugas && pantau.length > 0 ? (
          <Alert tone="warning" size="sm" icon={WarningIcon} title="Dipantau pembimbing selama masa percobaan">
            <ul className="list-disc space-y-1 pl-4">
              {pantau.map((item) => (
                <li key={item.pertanyaanId}>{item.ringkasan}</li>
              ))}
            </ul>
          </Alert>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoRow
            label="SKCK berlaku sampai"
            value={skck ? formatDateId(skck) : "Belum ada SKCK"}
            helper={skck ? sisaHariTeks(skck) : "Unggah di Berkas Wajib"}
          />
          <InfoRow
            label="Pengingat pembaruan"
            value={skck && calon.mulaiBertugas ? formatDateId(tanggalPengingatSkck(skck)) : "Belum terpasang"}
            helper="Pernyataan diri dan SKCK diperbarui sesuai kebijakan pesantren"
          />
        </div>
      </CardContent>
    </Card>
  );
}

/** Rincian satu calon atau personel baru: sepuluh langkah beserta bukti tiap langkahnya. */
export function CalonDetail(props: DetailProps) {
  const { calon } = props;
  const langkah = langkahCalon(calon);
  const terpenuhi = langkah.filter((item) => item.terpenuhi).length;
  const bertugas = sudahBertugas(calon);
  const akhir = akhirPercobaan(calon);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeading
          icon={calon.jenisKelamin === "P" ? FemalePersonnelIcon : PersonnelIcon}
          title={calon.nama}
          description={[calon.jabatan, calon.unit].filter(Boolean).join(" · ")}
          actions={<Badge variant={bertugas ? "info" : "muted"}>{bertugas ? "Masa percobaan" : "Calon"}</Badge>}
        />
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p className="text-sm font-medium">
              {terpenuhi} dari {langkah.length} langkah terpenuhi
            </p>
            {bertugas && calon.mulaiBertugas && akhir ? (
              <p className="text-xs text-muted-foreground">
                Bertugas sejak {formatDateId(calon.mulaiBertugas)} · masa percobaan sampai {formatDateId(akhir)}
              </p>
            ) : null}
          </div>
          <SegmentedProgress
            label={`Langkah rekrutmen aman ${calon.nama}`}
            segments={langkah.map((item) => ({ id: item.id, label: `${item.no}. ${item.title}`, done: item.terpenuhi, detail: item.keterangan }))}
          />
          {calon.rekomendasi ? (
            <Alert
              tone="warning"
              size="sm"
              icon={WarningIcon}
              title={calon.rekomendasi}
              description="Rekomendasi, kedekatan keluarga, atau status alumni tidak menggantikan prosedur. Sepuluh langkah tetap berlaku (juknis Bab IV C)."
            />
          ) : null}
        </CardContent>
      </Card>
      <div className="grid gap-6 xl:grid-cols-2">
        <LangkahCard {...props} langkah={langkah} />
        <div className="space-y-6">
          <BerkasCard {...props} />
          <KankemenagCard {...props} />
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <WawancaraCard {...props} />
        <RujukanCard {...props} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <RiwayatCard {...props} />
        <PercobaanCard {...props} />
      </div>
    </div>
  );
}
