"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CalendarIcon,
  ChartPieIcon,
  ExternalLinkIcon,
  EyeOffIcon,
  FlagIcon,
  LockIcon,
  PencilIcon,
  PlusIcon,
  QrCodeIcon,
  ResetIcon,
  UsersIcon,
} from "@/components/icons";
import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { DateField } from "@/components/form";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { kasusSemester } from "@/components/features/safeindeks/laporan-semesteran-data";
import { RtlFormDialog, draftToRtl, rtlToDraft } from "@/components/features/safeindeks/rtl-form-dialog";
import { rtlUntukPernyataan, tambahRtl, useSafeindeksDemo } from "@/components/features/safeindeks/safeindeks-store";
import {
  INDIKATOR_SURVEI,
  RINCIAN_ASRAMA,
  RINCIAN_USIA,
  SURVEI_TOKEN_AWAL,
  surveiTautan,
  type IndikatorSurveiId,
} from "@/components/features/safeindeks/survei-rincian";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { Progress } from "@/components/ui/progress";
import { QrCode } from "@/components/ui/qr-code";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Switch } from "@/components/ui/switch";
import { TextLink } from "@/components/ui/text-link";
import { DEMO_NOW_ISO, formatDueIn } from "@/lib/himayah/clock";
import { KANAL_PESANTREN } from "@/lib/himayah/demo/safeguard";
import { SURVEI_SEMESTER } from "@/lib/himayah/demo/safeindeks";
import { useAllCases } from "@/lib/himayah/demo-store";
import type { ChartTone } from "@/types/chart";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";

const BATAS = SURVEI_SEMESTER.batasTampil;
const HASIL = SURVEI_SEMESTER.hasil;
const persen = (ya: number, jawaban: number) => Math.round((ya / jawaban) * 100);
const akhirHari = (tanggal: string) => `${tanggal}T23:59:59+07:00`;
const awalHari = (tanggal: string) => `${tanggal}T00:00:00+07:00`;

function toneIndikator(id: IndikatorSurveiId, nilai: number): ChartTone {
  const indikator = INDIKATOR_SURVEI.find((item) => item.id === id);
  if (!indikator?.positif) return "neutral";
  if (nilai >= 70) return "success";
  if (nilai >= 50) return "warning";
  return "severe";
}

/** Asrama dengan rasa aman malam hari paling rendah, di antara yang lolos batas tampil. */
const ASRAMA_TERENDAH = RINCIAN_ASRAMA.filter((item) => item.jawaban && item.jawaban >= BATAS && item.amanMalam !== undefined)
  .map((item) => ({ nama: item.nama, nilai: persen(item.amanMalam!, item.jawaban!) }))
  .sort((a, b) => a.nilai - b.nilai)[0];

const USIA_MUDA = RINCIAN_USIA[0];

interface TemuanSurvei {
  kunci: string;
  judul: string;
  temuan: string;
  /** Pernyataan SAFEINDEKS yang celahnya sama; bila sudah punya RTL, temuan ini tidak dibuatkan RTL baru */
  pernyataan?: string;
}

interface UsiaRow {
  id: IndikatorSurveiId;
  label: string;
}

/** Survei anonim rasa aman santri per semester (IX-4; juknis Tabel 8.1). */
export function SurveiPage() {
  const demo = useSafeindeksDemo();
  const allCases = useAllCases();
  const laporanSemester = useMemo(() => kasusSemester(allCases).length, [allCases]);
  const [jadwal, setJadwal] = useState({ dibuka: SURVEI_SEMESTER.dibuka, ditutup: SURVEI_SEMESTER.ditutup });
  const [jadwalOpen, setJadwalOpen] = useState(false);
  const [jadwalDraft, setJadwalDraft] = useState(jadwal);
  const [jadwalError, setJadwalError] = useState<string>();
  const [token, setToken] = useState(SURVEI_TOKEN_AWAL);
  const [tokenConfirm, setTokenConfirm] = useState(false);
  const [tablet, setTablet] = useState(true);
  const [rtlFor, setRtlFor] = useState<TemuanSurvei | null>(null);

  const now = Date.parse(DEMO_NOW_ISO);
  const berjalan = Date.parse(awalHari(jadwal.dibuka)) <= now && now <= Date.parse(akhirHari(jadwal.ditutup));
  const belumDibuka = now < Date.parse(awalHari(jadwal.dibuka));
  const partisipasi = (SURVEI_SEMESTER.jawaban / SURVEI_SEMESTER.sasaran) * 100;
  const pengalaman = Math.round((HASIL.pernahMengalami / 100) * SURVEI_SEMESTER.jawaban);

  const temuan: TemuanSurvei[] = [
    {
      kunci: "aman-malam",
      judul: "Rasa aman malam hari paling rendah",
      temuan: `Baru ${HASIL.amanMalam}% santri merasa aman pada malam hari${
        ASRAMA_TERENDAH ? `, terendah di ${ASRAMA_TERENDAH.nama} (${ASRAMA_TERENDAH.nilai}%)` : ""
      } (survei semester ${SURVEI_SEMESTER.semester}).`,
    },
    ...(USIA_MUDA
      ? [
          {
            kunci: "usia-muda-melapor",
            judul: `Santri ${USIA_MUDA.label} belum tahu cara melapor`,
            temuan: `Baru ${persen(USIA_MUDA.ya.tahuCaraMelapor, USIA_MUDA.jawaban)}% santri ${USIA_MUDA.label} tahu cara dan tempat melapor, dibanding ${HASIL.tahuCaraMelapor}% seluruh santri; informasi kanal belum sesuai usia mereka.`,
          },
        ]
      : []),
    {
      kunci: "penjangkauan",
      judul: "Pengalaman kekerasan lebih banyak daripada laporan",
      temuan: `${HASIL.pernahMengalami}% jawaban (sekitar ${pengalaman} santri) menyatakan pernah mengalami kekerasan semester ini, sedangkan laporan yang masuk semester ini ${laporanSemester}. Sebagian santri mungkin belum melapor; penjangkauan aktif perlu diperkuat (juknis Bab VII C).`,
    },
    {
      kunci: "tiga-orang",
      judul: "Tiga orang dewasa yang dipercaya",
      temuan: `Baru ${HASIL.tigaOrangDewasa}% santri dapat menyebut tiga orang dewasa yang dipercaya.`,
      pernyataan: "V.2",
    },
    {
      kunci: "kamar-mandi",
      judul: "Rasa aman di kamar mandi",
      temuan: `${HASIL.amanKamarMandi}% santri merasa aman di kamar mandi.`,
      pernyataan: "IV.1",
    },
  ];

  const usiaColumns = useMemo<ColumnDef<UsiaRow>[]>(
    () => [
      { accessorKey: "label", header: "Indikator", enableSorting: false, cell: ({ row }) => <span className="text-sm">{row.original.label}</span> },
      ...RINCIAN_USIA.map<ColumnDef<UsiaRow>>((group) => ({
        id: group.label,
        header: `${group.label} (${group.jawaban})`,
        enableSorting: false,
        meta: { headerAlign: "right", cellAlign: "right", headerWrap: true },
        cell: ({ row }) =>
          group.jawaban >= BATAS ? (
            <span className="tabular-nums">{formatPercent(persen(group.ya[row.original.id], group.jawaban))}</span>
          ) : (
            <Badge variant="muted">Disembunyikan</Badge>
          ),
      })),
      {
        id: "semua",
        header: `Semua (${SURVEI_SEMESTER.jawaban})`,
        enableSorting: false,
        meta: { headerAlign: "right", cellAlign: "right" },
        cell: ({ row }) => <span className="font-semibold tabular-nums">{formatPercent(HASIL[row.original.id])}</span>,
      },
    ],
    []
  );

  const asramaColumns = useMemo<ColumnDef<(typeof RINCIAN_ASRAMA)[number]>[]>(
    () => [
      {
        accessorKey: "nama",
        header: "Asrama",
        cell: ({ row }) => (
          <span className="text-sm font-medium">
            {row.original.nama}
            <span className="block text-xs font-normal text-muted-foreground">{row.original.putri ? "Putri" : "Putra"}</span>
          </span>
        ),
      },
      {
        id: "jawaban",
        header: "Jawaban",
        accessorFn: (item) => item.jawaban ?? 0,
        meta: { headerAlign: "right", cellAlign: "right" },
        cell: ({ row }) =>
          row.original.jawaban ? (
            <span className="tabular-nums">{formatNumber(row.original.jawaban)}</span>
          ) : (
            <span className="text-muted-foreground">Kurang dari {BATAS}</span>
          ),
      },
      {
        id: "amanAsrama",
        header: "Merasa Aman di Asrama",
        accessorFn: (item) => (item.jawaban && item.amanAsrama !== undefined ? persen(item.amanAsrama, item.jawaban) : -1),
        meta: { headerAlign: "right", cellAlign: "right", headerWrap: true },
        cell: ({ row }) =>
          row.original.jawaban && row.original.amanAsrama !== undefined ? (
            <span className="tabular-nums">{formatPercent(persen(row.original.amanAsrama, row.original.jawaban))}</span>
          ) : (
            <Badge variant="muted">Disembunyikan</Badge>
          ),
      },
      {
        id: "amanMalam",
        header: "Merasa Aman Malam Hari",
        accessorFn: (item) => (item.jawaban && item.amanMalam !== undefined ? persen(item.amanMalam, item.jawaban) : -1),
        meta: { headerAlign: "right", cellAlign: "right", headerWrap: true },
        cell: ({ row }) =>
          row.original.jawaban && row.original.amanMalam !== undefined ? (
            <span className="tabular-nums">{formatPercent(persen(row.original.amanMalam, row.original.jawaban))}</span>
          ) : (
            <Badge variant="muted">Disembunyikan</Badge>
          ),
      },
    ],
    []
  );

  const tersembunyi = RINCIAN_ASRAMA.filter((item) => !item.jawaban).length;

  function rtlSurvei(kunci: string) {
    return demo.rtl.find((item) => item.sumber.jenis === "survei" && item.sumber.kunci === kunci);
  }

  function simpanJadwal() {
    if (!jadwalDraft.dibuka || !jadwalDraft.ditutup) {
      setJadwalError("Isi tanggal dibuka dan ditutup.");
      return;
    }
    if (jadwalDraft.ditutup < jadwalDraft.dibuka) {
      setJadwalError("Tanggal ditutup harus sesudah tanggal dibuka.");
      return;
    }
    setJadwal(jadwalDraft);
    setJadwalOpen(false);
    toast.success("Jadwal survei diperbarui.", {
      description: `${formatDateId(jadwalDraft.dibuka)} sampai ${formatDateId(jadwalDraft.ditutup)}.`,
    });
  }

  return (
    <RoleGate route="/safeindeks/survei">
      <PageHeader
        title="Survei Rasa Aman Santri"
        description="Survei anonim sekali per semester tentang pengetahuan cara melapor dan rasa aman santri, dengan hasil yang ditindaklanjuti lewat RTL."
        titleBadge={<FeatureTag ids={["IX-4"]} />}
        actions={
          <Button size="sm" variant="outline" asChild>
            <Link href="/survei" target="_blank">
              <ExternalLinkIcon size={16} />
              Pratinjau pertanyaan
            </Link>
          </Button>
        }
      />

      <StatGrid>
        <StatCard
          label="Status Survei"
          value={berjalan ? "Berjalan" : belumDibuka ? "Terjadwal" : "Ditutup"}
          valueSize="sm"
          icon={CalendarIcon}
          tone={berjalan ? "info" : "muted"}
          helper={`${formatDateId(jadwal.dibuka)} sampai ${formatDateId(jadwal.ditutup)}${
            berjalan ? ` · ${formatDueIn(akhirHari(jadwal.ditutup))}` : ""
          }`}
        />
        <StatCard
          label="Jawaban Masuk"
          value={`${formatNumber(SURVEI_SEMESTER.jawaban)} dari ${formatNumber(SURVEI_SEMESTER.sasaran)}`}
          icon={UsersIcon}
          helper={`${formatPercent(Math.round(partisipasi * 10) / 10)} santri mukim`}
        />
        <StatCard
          label="Tahu Cara Melapor"
          value={formatPercent(HASIL.tahuCaraMelapor)}
          icon={ChartPieIcon}
          tone={HASIL.tahuCaraMelapor >= 70 ? "success" : "warning"}
          helper="Pengetahuan santri, Tabel 8.1"
        />
        <StatCard
          label="Merasa Aman Malam Hari"
          value={formatPercent(HASIL.amanMalam)}
          icon={LockIcon}
          tone={HASIL.amanMalam >= 70 ? "success" : "warning"}
          helper="Terendah di antara ukuran rasa aman"
        />
      </StatGrid>

      <Alert
        tone="info"
        icon={EyeOffIcon}
        title={berjalan ? `Hasil sementara; survei ditutup ${formatDateId(jadwal.ditutup)}` : "Hasil survei semester ini"}
        description={`Tanpa nama, tanpa akun, dan satu token untuk seluruh pesantren, jadi jawaban tidak bisa dilacak ke santri. Kelompok dengan kurang dari ${BATAS} jawaban disembunyikan supaya santri di kelompok kecil tidak bisa dikenali.`}
      />

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeading
            icon={ChartPieIcon}
            title="Indikator Tabel 8.1"
            description={
              <>
                Persen santri yang menjawab ya, dari {SURVEI_SEMESTER.jawaban} jawaban · <JuknisRef>Tabel 8.1</JuknisRef>
              </>
            }
          />
          <CardContent>
            <BarChart
              title=""
              ariaLabel="Persen santri yang menjawab ya per indikator Tabel 8.1"
              horizontal
              data={INDIKATOR_SURVEI.map((item) => ({
                name: item.pendek,
                value: HASIL[item.id],
                tone: toneIndikator(item.id, HASIL[item.id]),
              }))}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Hijau 70% ke atas, kuning 50–69%, jingga di bawah 50%. Pengalaman kekerasan berwarna abu-abu karena angkanya
              dibaca sebagai petunjuk penjangkauan, bukan nilai.
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeading icon={UsersIcon} title="Partisipasi" description="Jawaban per kelompok usia" />
          <CardContent className="space-y-4">
            <DonutChart
              title=""
              ariaLabel="Jawaban survei per kelompok usia"
              showSegmentLabels={false}
              data={RINCIAN_USIA.map((group) => ({ name: group.label, value: group.jawaban }))}
            />
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Santri mukim yang sudah mengisi</span>
                <span className="font-medium tabular-nums">
                  {SURVEI_SEMESTER.jawaban} dari {SURVEI_SEMESTER.sasaran}
                </span>
              </div>
              <Progress value={partisipasi} label="Partisipasi survei" tone="info" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeading icon={FlagIcon} title="Tindak Lanjut Hasil" description="Pernyataan VI.1: survei dilaksanakan anonim dan hasilnya ditindaklanjuti." />
        <CardContent>
          <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
            {temuan.map((item) => {
              const lama = item.pernyataan ? rtlUntukPernyataan(demo.rtl, item.pernyataan) : undefined;
              const baru = rtlSurvei(item.kunci);
              const rtl = lama ?? baru;
              return (
                <li key={item.kunci} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                  <div className="min-w-0 flex-1 basis-72">
                    <p className="text-sm font-medium">{item.judul}</p>
                    <p className="text-xs text-muted-foreground">{item.temuan}</p>
                  </div>
                  {rtl ? (
                    <span className="text-xs text-muted-foreground">
                      {lama ? `Sudah masuk ` : "Masuk "}
                      <TextLink href="/safeindeks/rtl">{rtl.id}</TextLink>
                      {lama && item.pernyataan ? ` (pernyataan ${item.pernyataan})` : ""}
                    </span>
                  ) : (
                    <Button size="xs" variant="outline" onClick={() => setRtlFor(item)}>
                      <PlusIcon size={14} />
                      Buat RTL
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Survei anonim bukan kanal laporan. Di halaman terakhir survei, santri ditunjukkan kanal pelaporan dan nomor
            pengaduan Satgas, SAPA 129, dan Telepontren.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <SectionHeader
          title="Rincian per Kelompok Usia"
          description="Persen santri yang menjawab ya di tiap kelompok usia; angka dalam kurung adalah jumlah jawaban."
        />
        <DataTable
          label="Hasil survei per kelompok usia"
          columns={usiaColumns}
          data={INDIKATOR_SURVEI.map((item) => ({ id: item.id, label: item.label }))}
          hideToolbar
          paginated={false}
        />
      </div>

      <div className="space-y-3">
        <SectionHeader
          title="Rasa Aman per Asrama"
          description={`${tersembunyi} asrama punya kurang dari ${BATAS} jawaban sehingga hasilnya tidak ditampilkan; jawabannya tetap masuk hasil seluruh pesantren.`}
        />
        <DataTable
          label="Rasa aman per asrama"
          columns={asramaColumns}
          data={RINCIAN_ASRAMA}
          hideToolbar
          paginated={false}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeading
            icon={QrCodeIcon}
            title="Pengaturan Survei"
            description="Jadwal, token pesantren, dan cara mengisi bagi santri tanpa ponsel."
          />
          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <InfoRow label="Jadwal" value={`${formatDateId(jadwal.dibuka)} sampai ${formatDateId(jadwal.ditutup)}`} helper="Sekali per semester" />
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  setJadwalDraft(jadwal);
                  setJadwalError(undefined);
                  setJadwalOpen(true);
                }}
              >
                <PencilIcon size={14} />
                Ubah jadwal
              </Button>
            </div>
            <div className="flex flex-wrap items-start gap-4">
              <QrCode value={surveiTautan(token)} label="Kode QR survei pesantren" size={112} />
              <div className="min-w-0 flex-1 basis-48 space-y-3">
                <InfoRow label="Token pesantren" value={<span className="font-mono">{token}</span>} copyValue={token} />
                <InfoRow
                  label="Tautan survei"
                  value={<span className="wrap-anywhere text-xs font-normal">{surveiTautan(token)}</span>}
                  copyValue={surveiTautan(token)}
                />
                <Button size="xs" variant="outline" onClick={() => setTokenConfirm(true)}>
                  <ResetIcon size={14} />
                  Buat token baru
                </Button>
              </div>
            </div>
            <div className="flex items-start justify-between gap-3 rounded-lg border border-border/60 px-4 py-3">
              <div className="min-w-0">
                <p id="survei-tablet-label" className="text-sm font-medium">
                  Tablet bersama di {KANAL_PESANTREN.tablet.lokasi.toLowerCase()}
                </p>
                <p className="text-xs text-muted-foreground">
                  Untuk santri tanpa ponsel. Sesi bersih sendiri sesudah jawaban dikirim, jadi santri berikutnya tidak melihat
                  jawaban sebelumnya.
                </p>
              </div>
              <Switch
                checked={tablet}
                aria-labelledby="survei-tablet-label"
                onCheckedChange={(checked) => {
                  setTablet(checked);
                  toast.success(checked ? "Survei tampil di tablet bersama." : "Survei tidak lagi tampil di tablet bersama.");
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeading
            icon={ChartPieIcon}
            title="Pertanyaan Survei"
            description="Tujuh pertanyaan dari indikator Tabel 8.1, dengan bahasa yang dipahami santri."
            actions={
              <Button size="xs" variant="outline" asChild>
                <Link href="/survei" target="_blank">
                  <ExternalLinkIcon size={14} />
                  Pratinjau
                </Link>
              </Button>
            }
          />
          <CardContent>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {INDIKATOR_SURVEI.map((item) => (
                <li key={item.id}>
                  {item.pertanyaan}
                  <span className="block text-xs text-muted-foreground">{item.kelompok}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      <FormDialog
        open={jadwalOpen}
        onOpenChange={setJadwalOpen}
        title="Ubah jadwal survei"
        description="Survei dibuka sekali per semester. Santri hanya bisa mengisi di antara dua tanggal ini."
        onSubmit={simpanJadwal}
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            id="survei-dibuka"
            label="Dibuka"
            value={jadwalDraft.dibuka}
            onChange={(dibuka) => {
              setJadwalDraft((current) => ({ ...current, dibuka }));
              setJadwalError(undefined);
            }}
            minYear={2026}
            maxYear={2027}
            required
          />
          <DateField
            id="survei-ditutup"
            label="Ditutup"
            value={jadwalDraft.ditutup}
            onChange={(ditutup) => {
              setJadwalDraft((current) => ({ ...current, ditutup }));
              setJadwalError(undefined);
            }}
            error={jadwalError}
            minYear={2026}
            maxYear={2027}
            required
          />
        </div>
      </FormDialog>

      <ConfirmDialog
        open={tokenConfirm}
        onOpenChange={setTokenConfirm}
        title="Buat token baru?"
        description="Tautan dan kode QR lama langsung berhenti berlaku, jadi poster survei yang sudah dipasang perlu dicetak ulang. Jawaban yang sudah masuk tetap tersimpan."
        confirmLabel="Buat token baru"
        onConfirm={() => {
          const huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
          const acak = (n: number) => Array.from({ length: n }, () => huruf[Math.floor(Math.random() * huruf.length)]).join("");
          setToken(`${acak(4)}-${acak(4)}`);
          setTokenConfirm(false);
          toast.success("Token survei baru dibuat.", { description: "Cetak ulang poster kode QR." });
        }}
      />

      <RtlFormDialog
        open={rtlFor !== null}
        onOpenChange={(open) => !open && setRtlFor(null)}
        title="Buat RTL dari hasil survei"
        description="RTL baru masuk daftar Rencana Tindak Lanjut dan dipantau tiap semester."
        submitLabel="Buat RTL"
        initial={rtlToDraft({ temuan: rtlFor?.temuan ?? "", status: "belum" })}
        sumber={`Survei santri semester ${SURVEI_SEMESTER.semester}`}
        onSave={(draft) => {
          if (!rtlFor) return;
          const id = tambahRtl({
            ...draftToRtl(draft),
            sumber: { jenis: "survei", semester: SURVEI_SEMESTER.semester, kunci: rtlFor.kunci },
          });
          setRtlFor(null);
          toast.success(`${id} dibuat dari hasil survei.`, { description: "Lengkapi dan pantau di Rencana Tindak Lanjut." });
        }}
      />
    </RoleGate>
  );
}
