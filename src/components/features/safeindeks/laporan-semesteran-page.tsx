"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BellIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  FileChartIcon,
  InboxIcon,
  InfoIcon,
  LockIcon,
  PrinterIcon,
  SendIcon,
  StampIcon,
  TrendingUpIcon,
} from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import {
  SEMESTER_LAPORAN,
  hitungAngka,
  hitungRingkasan,
  kasusSemester,
  type LaporanIsi,
} from "@/components/features/safeindeks/laporan-semesteran-data";
import {
  kirimLaporan,
  setujuiLaporan,
  useSafeindeksDemo,
  type LaporanStatus,
} from "@/components/features/safeindeks/safeindeks-store";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, formatDueIn } from "@/lib/himayah/clock";
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { SURVEI_SEMESTER } from "@/lib/himayah/demo/safeindeks";
import { PILAR, SAFEINDEKS_DIMENSI, type PilarId, type SafeindeksDimensiId } from "@/lib/himayah/juknis";
import { useAllCases } from "@/lib/himayah/demo-store";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";

const STEPS: StepperStep<LaporanStatus>[] = [
  { id: "draf", label: "Draf otomatis", hint: "Dihitung dari register, SAFEGUARD, dan SAFEINDEKS" },
  { id: "disetujui", label: "Disetujui pimpinan", shortLabel: "Disetujui" },
  { id: "dikirim", label: "Dikirim ke Kankemenag", shortLabel: "Dikirim" },
];

/** Pilar safeguarding dan dimensi SAFEINDEKS yang mengukurnya. */
const PILAR_DIMENSI: Record<PilarId, SafeindeksDimensiId> = {
  kebijakan: "kebijakan",
  sdm: "sdm",
  prosedur: "prosedur",
  akuntabilitas: "pemantauan",
};

function pilarStatus(skor: number): { label: string; tone: "success" | "warning" | "severe" } {
  if (skor >= 80) return { label: "Terpenuhi", tone: "success" };
  if (skor >= 40) return { label: "Berjalan", tone: "warning" };
  return { label: "Perlu percepatan", tone: "severe" };
}

/** Laporan berkala semesteran ke Kankemenag (IX-5; juknis Bab VIII C3; keputusan 7 PRD). */
export function LaporanSemesteranPage() {
  const demo = useSafeindeksDemo();
  const { role, name } = useCurrentUser();
  const allCases = useAllCases();
  const [confirm, setConfirm] = useState<"setujui" | "kirim" | null>(null);

  const status = demo.laporan.status;
  const isiLive = useMemo<LaporanIsi>(
    () => ({
      angka: hitungAngka(kasusSemester(allCases)),
      ringkasan: hitungRingkasan(demo.answers, demo.rtl, demo.penilaian.status === "dikirim"),
    }),
    [allCases, demo.answers, demo.rtl, demo.penilaian.status]
  );
  // Sesudah disetujui, angka tidak lagi mengikuti register: laporan yang masuk kemudian masuk semester berikutnya.
  const isi = demo.laporan.isi ?? isiLive;
  const { kualifikasi, tenggat, respons, penyelesaian, rujukan, pemulihan, tanpaPemulihan, tanpaPemulihanBaru } = isi.angka;
  const { skor, perDimensi, otomatis, dikonfirmasi, jawaban, penilaianTerkirim, rtl, rtlPascakasus, rtlSurvei, buktiPilar } =
    isi.ringkasan;
  const skorOf = (dimensi: SafeindeksDimensiId) => perDimensi.find((item) => item.dimensi === dimensi)?.skor ?? 0;

  const totalLaporan = isi.angka.kasus;
  const periodeSampai = demo.laporan.disetujuiAt ?? DEMO_NOW_ISO;
  const isPimpinan = role === "pimpinan";
  const stepState = (id: LaporanStatus): StepperStep<LaporanStatus>["state"] => {
    const order: LaporanStatus[] = ["draf", "disetujui", "dikirim"];
    if (status === "dikirim") return "completed";
    return order.indexOf(id) < order.indexOf(status) ? "completed" : undefined;
  };

  return (
    <RoleGate route="/safeindeks/laporan-semesteran">
      <PageHeader
        title="Laporan Semesteran"
        description="Laporan berkala penyelenggaraan safeguarding ke Kankemenag, dibuat otomatis dalam bentuk agregat tanpa identitas dan tanpa nomor kasus."
        titleBadge={<FeatureTag ids={["IX-5"]} />}
        actions={
          <Button size="sm" variant="outline" onClick={() => window.print()}>
            <PrinterIcon size={16} />
            Cetak atau simpan PDF
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <Stepper
            label="Alur laporan semesteran"
            active={status}
            steps={STEPS.map((step) => ({ ...step, state: stepState(step.id) }))}
          />
          {status === "draf" ? (
            isPimpinan ? (
              <Alert
                tone="warning"
                icon={StampIcon}
                title="Menunggu persetujuan Anda"
                description="Periksa pratinjau di bawah. Saat disetujui, angkanya dikunci per hari itu; laporan yang masuk sesudahnya dihitung di laporan semester berikutnya."
                action={
                  <Button size="sm" onClick={() => setConfirm("setujui")}>
                    <StampIcon size={16} />
                    Setujui laporan
                  </Button>
                }
              />
            ) : (
              <Alert
                tone="muted"
                icon={LockIcon}
                title="Menunggu persetujuan pimpinan"
                description="Laporan semesteran disetujui pimpinan sebelum dikirim (keputusan 7 PRD). Akun ini bisa memeriksa isinya dan mengingatkan pimpinan."
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast.success("Pengingat dikirim ke pimpinan lewat notifikasi aplikasi.")}
                  >
                    <BellIcon size={16} />
                    Ingatkan pimpinan
                  </Button>
                }
              />
            )
          ) : status === "disetujui" ? (
            <Alert
              tone="info"
              icon={CheckCircleIcon}
              title={`Disetujui ${demo.laporan.disetujuiOleh ?? "pimpinan"} pada ${formatDateId(demo.laporan.disetujuiAt, true)}`}
              description={`Laporan siap dikirim ke ${DEMO_WILAYAH.kankemenag}.`}
              action={
                <Button size="sm" onClick={() => setConfirm("kirim")}>
                  <SendIcon size={16} />
                  Kirim ke Kankemenag
                </Button>
              }
            />
          ) : (
            <Alert
              tone="success"
              icon={CheckCircleIcon}
              title={`Terkirim ke ${DEMO_WILAYAH.kankemenag}`}
              description={`Dikirim ${demo.laporan.dikirimOleh ?? ""} pada ${formatDateId(demo.laporan.dikirimAt, true)}, sebelum jatuh tempo ${formatDateId(SEMESTER_LAPORAN.jatuhTempo)}. Kankemenag merekapnya bersama pesantren lain dan meneruskannya ke Kanwil dan Ditjen.`}
            />
          )}
        </CardContent>
      </Card>

      <StatGrid>
        <StatCard
          label="Jatuh Tempo"
          value={formatDateId(SEMESTER_LAPORAN.jatuhTempo)}
          valueSize="sm"
          icon={CalendarIcon}
          tone={status === "dikirim" ? "success" : "warning"}
          helper={status === "dikirim" ? "Sudah terkirim" : formatDueIn(SEMESTER_LAPORAN.jatuhTempo)}
        />
        <StatCard label="Laporan Masuk" value={totalLaporan} icon={InboxIcon} helper={`Sejak ${formatDateId(SEMESTER_LAPORAN.mulai)}`} />
        <StatCard
          label="Ditindaklanjuti ≤ 1 × 24 Jam"
          value={respons.dinilai ? formatPercent(Math.round(respons.persen)) : "—"}
          icon={ClockIcon}
          tone={respons.persen >= 95 ? "success" : "warning"}
          helper={`${respons.tepat} dari ${respons.dinilai} laporan · target ≥ 95%`}
        />
        <StatCard
          label="Langkah Tepat Waktu"
          value={tenggat.selesai ? formatPercent(Math.round(tenggat.persen * 10) / 10) : "—"}
          icon={CheckCircleIcon}
          tone={tenggat.terbukaLewat ? "warning" : "success"}
          helper={`${tenggat.tepat} dari ${tenggat.selesai} langkah Tabel 5.2`}
        />
      </StatGrid>

      <Alert
        tone="info"
        icon={TrendingUpIcon}
        title="Membaca jumlah laporan"
        description="Kenaikan jumlah laporan pada tahap awal umumnya tanda tumbuhnya keberanian dan kepercayaan santri, bukan bertambahnya kekerasan. Karena itu jumlah laporan tidak dijadikan target turun."
        action={<JuknisRef>Bab VIII A</JuknisRef>}
      />

      <Card>
        <CardHeading
          icon={FileChartIcon}
          title="Pratinjau Laporan"
          description="Siap cetak. Isinya agregat tanpa identitas dan tanpa nomor kasus (juknis Bab VIII C3)."
          actions={
            <Badge variant={status === "dikirim" ? "success" : status === "disetujui" ? "info" : "muted"}>
              {status === "dikirim" ? "Terkirim" : status === "disetujui" ? "Disetujui" : "Draf"}
            </Badge>
          }
        />
        <CardContent>
          <article className="print-area space-y-6 rounded-xl border border-border/60 bg-card p-5 text-sm sm:p-8">
            <header className="space-y-1 border-b border-border pb-4 text-center">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Laporan Berkala Penyelenggaraan Safeguarding
              </p>
              <h2 className="text-lg font-bold">Semester {SEMESTER_LAPORAN.nama}</h2>
              <p>
                {DEMO_PESANTREN.nama} · NSPP {DEMO_PESANTREN.nspp}
              </p>
              <p className="text-xs text-muted-foreground">
                {DEMO_PESANTREN.kabupaten}, {DEMO_PESANTREN.provinsi} · Kepada {DEMO_WILAYAH.kankemenag}
              </p>
              <p className="text-xs text-muted-foreground">
                Periode data {formatDateId(SEMESTER_LAPORAN.mulai)} sampai {formatDateId(periodeSampai)}
                {status === "draf" ? " (diperbarui otomatis sampai disetujui)" : ""}
              </p>
            </header>

            <DocSection no={1} title="Laporan Masuk per Kualifikasi">
              <DocTable
                head={["Kualifikasi (Tabel 6.1)", "Jumlah"]}
                rows={kualifikasi.map((item) => [item.label, formatNumber(item.jumlah)])}
                foot={["Jumlah laporan", formatNumber(totalLaporan)]}
              />
              <p className="text-xs text-muted-foreground">
                Angka di bawah 5 tetap ditulis karena laporan ini hanya untuk Kankemenag. Di dasbor wilayah, kategori dengan
                kurang dari 5 laporan per kab/kota ditulis &quot;&lt;5&quot; supaya pesantren dan korban tidak bisa dikenali.
                Laporan yang ditangani langsung bersama Kankemenag direkap Kankemenag dan tidak dihitung di sini.
              </p>
            </DocSection>

            <DocSection no={2} title="Responsivitas dan Ketepatan Tenggat">
              <DocTable
                head={["Ukuran (Tabel 8.1)", "Hasil"]}
                rows={[
                  [
                    "Laporan ditindaklanjuti dalam 1 × 24 jam",
                    `${respons.tepat} dari ${respons.dinilai} (${formatPercent(Math.round(respons.persen))})${
                      respons.menunggu ? `; ${respons.menunggu} laporan baru masih dalam batas waktu` : ""
                    }`,
                  ],
                  [
                    "Langkah Tabel 5.2 selesai tepat waktu",
                    `${tenggat.tepat} dari ${tenggat.selesai} (${formatPercent(Math.round(tenggat.persen * 10) / 10)})${
                      tenggat.terbukaLewat ? `; ${tenggat.terbukaLewat} langkah berjalan melewati batas` : ""
                    }`,
                  ],
                  [
                    "Kasus selesai ditangani",
                    `${penyelesaian.selesai} kasus${
                      penyelesaian.rataHari !== null ? `, rata-rata ${penyelesaian.rataHari} hari` : ""
                    }; ${penyelesaian.berjalan} masih berjalan`,
                  ],
                ]}
              />
            </DocSection>

            <DocSection no={3} title="Rujukan">
              <DocTable
                head={["Layanan (Tabel 6.2)", "Rujukan"]}
                rows={rujukan.perLayanan.map((item) => [item.label, formatNumber(item.jumlah)])}
                foot={["Jumlah rujukan", `${rujukan.total} untuk ${rujukan.kasus} kasus`]}
                empty="Belum ada rujukan semester ini."
              />
              {rujukan.pidana ? (
                <p className="text-xs text-muted-foreground">
                  Dugaan tindak pidana yang dirujuk ke kepolisian: {rujukan.pidanaKePolisi} dari {rujukan.pidana}.
                </p>
              ) : null}
            </DocSection>

            <DocSection no={4} title="Layanan Pemulihan Korban">
              <DocTable
                head={["Ranah (Tabel 7.1)", "Kasus"]}
                rows={pemulihan.perRanah.map((item) => [item.label, formatNumber(item.jumlah)])}
                foot={["Korban yang memperoleh layanan", `${pemulihan.denganLayanan} dari ${pemulihan.kasus} kasus`]}
                empty="Belum ada layanan pemulihan semester ini."
              />
              {tanpaPemulihan ? (
                <p className="text-xs text-muted-foreground">
                  {tanpaPemulihan} kasus belum memperoleh layanan pemulihan
                  {tanpaPemulihanBaru ? `, ${tanpaPemulihanBaru} di antaranya laporan baru yang masih di tahap pelindungan segera` : ""}.
                  Target PRD: seluruh kasus dengan korban.
                </p>
              ) : null}
            </DocSection>

            <DocSection no={5} title="Status Empat Pilar">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Pilar (Tabel 2.3)
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Status
                      </th>
                      <th scope="col" className="py-2 font-medium">
                        Bukti
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {PILAR.map((pilar) => {
                      const nilai = skorOf(PILAR_DIMENSI[pilar.id]);
                      const statusPilar = pilarStatus(nilai);
                      return (
                        <tr key={pilar.id} className="border-b border-border/60 align-top last:border-0">
                          <th scope="row" className="py-2 pr-3 font-medium">
                            {pilar.title}
                          </th>
                          <td className="py-2 pr-3">
                            <Badge variant={statusPilar.tone}>{statusPilar.label}</Badge>
                            <span className="mt-1 block text-xs text-muted-foreground">SAFEINDEKS {formatPercent(nilai)}</span>
                          </td>
                          <td className="py-2 text-xs">{buktiPilar[pilar.id]}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </DocSection>

            <DocSection no={6} title="Ringkasan SAFEINDEKS">
              <DocTable
                head={["Dimensi (Lampiran 1)", "Skor"]}
                rows={SAFEINDEKS_DIMENSI.map((dimensi) => [`${dimensi.romawi}. ${dimensi.title}`, formatPercent(skorOf(dimensi.id))])}
                foot={["Skor keseluruhan", formatPercent(skor)]}
              />
              <p className="text-xs text-muted-foreground">
                Penilaian mandiri 2026 {penilaianTerkirim ? "terkirim" : "masih draf"}; {otomatis} dari {jawaban} jawaban terisi otomatis dari SAFEGUARD dan SAFELAPOR, dan {dikonfirmasi} dari {jawaban} sudah dikonfirmasi tim. Survei anonim
                santri semester ini berjalan {formatDateId(SURVEI_SEMESTER.dibuka)} sampai {formatDateId(SURVEI_SEMESTER.ditutup)}:{" "}
                {SURVEI_SEMESTER.jawaban} dari {SURVEI_SEMESTER.sasaran} santri mukim; hasil sementara{" "}
                {SURVEI_SEMESTER.hasil.tahuCaraMelapor}% tahu cara melapor dan {SURVEI_SEMESTER.hasil.amanMalam}% merasa aman pada
                malam hari.
              </p>
            </DocSection>

            <DocSection no={7} title="Kemajuan Rencana Tindak Lanjut">
              <DocTable
                head={["Keadaan", "RTL"]}
                rows={[
                  ["Lengkap (kegiatan, penanggung jawab, tenggat)", `${rtl.lengkap} dari ${rtl.total}`],
                  ["Selesai", formatNumber(rtl.selesai)],
                  ["Berjalan", formatNumber(rtl.berjalan)],
                  ["Belum dimulai", formatNumber(rtl.belum)],
                ]}
              />
              <p className="text-xs text-muted-foreground">
                Sumber: {rtl.total - rtlPascakasus - rtlSurvei} dari penilaian mandiri, {rtlPascakasus} dari tinjauan pascakasus
                {rtlSurvei ? `, ${rtlSurvei} dari survei santri` : ""}. RTL dari tinjauan pascakasus ditulis tanpa nomor kasus.
              </p>
            </DocSection>

            <footer className="grid gap-4 border-t border-border pt-4 text-xs sm:grid-cols-2">
              <div className="space-y-0.5">
                <p className="text-muted-foreground">Disetujui pimpinan pesantren</p>
                <p className="font-medium">
                  {demo.laporan.disetujuiAt
                    ? `${demo.laporan.disetujuiOleh ?? ""}, ${formatDateId(demo.laporan.disetujuiAt)}`
                    : "Belum disetujui"}
                </p>
              </div>
              <div className="space-y-0.5 sm:text-right">
                <p className="text-muted-foreground">Dibuat otomatis oleh HIMAYAH</p>
                <p className="font-medium">Dari register kasus, SAFEGUARD, dan SAFEINDEKS</p>
              </div>
            </footer>
          </article>
        </CardContent>
      </Card>

      <Alert
        tone="muted"
        icon={InfoIcon}
        size="sm"
        description="Laporan ini berisi angka agregat saja. Identitas korban, pelapor, saksi, terlapor, dan nomor kasus tidak pernah masuk laporan semesteran; kasus berat dilaporkan terpisah lewat laporan kasus berat 7 hari kerja (juknis Bab VIII C4)."
      />

      <ConfirmDialog
        open={confirm === "setujui"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Setujui laporan semesteran?"
        description={`Angka laporan dikunci per ${formatDateId(DEMO_NOW_ISO)}. Laporan yang masuk sesudahnya dihitung di laporan semester berikutnya. Sesudah disetujui, laporan bisa dikirim ke ${DEMO_WILAYAH.kankemenag}.`}
        confirmLabel="Setujui"
        onConfirm={() => {
          setujuiLaporan(name, isiLive);
          setConfirm(null);
          toast.success("Laporan semesteran disetujui.", { description: "Operator atau Ketua Satgas bisa mengirimnya ke Kankemenag." });
        }}
      />
      <ConfirmDialog
        open={confirm === "kirim"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Kirim laporan semesteran?"
        description={`Laporan semester ${SEMESTER_LAPORAN.nama} dikirim ke ${DEMO_WILAYAH.kankemenag} dan tidak bisa diubah lagi. Isinya agregat tanpa identitas dan tanpa nomor kasus.`}
        confirmLabel="Kirim"
        onConfirm={() => {
          kirimLaporan(name);
          setConfirm(null);
          toast.success(`Laporan semesteran terkirim ke ${DEMO_WILAYAH.kankemenag}.`);
        }}
      />
    </RoleGate>
  );
}

function DocSection({ no, title, children }: { no: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-sm font-semibold">
        {no}. {title}
      </h3>
      {children}
    </section>
  );
}

/** Tabel dokumen cetak: dua kolom, angka rata kanan. */
function DocTable({
  head,
  rows,
  foot,
  empty,
}: {
  head: [string, string];
  rows: string[][];
  foot?: [string, string];
  empty?: string;
}) {
  if (rows.length === 0 && empty) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-border text-xs text-muted-foreground">
          <th scope="col" className="py-2 pr-3 font-medium">
            {head[0]}
          </th>
          <th scope="col" className="py-2 text-right font-medium">
            {head[1]}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className="border-b border-border/60 last:border-0">
            <th scope="row" className="py-1.5 pr-3 font-normal">
              {label}
            </th>
            <td className="py-1.5 text-right tabular-nums">{value}</td>
          </tr>
        ))}
      </tbody>
      {foot ? (
        <tfoot>
          <tr className="border-t border-border">
            <th scope="row" className="py-2 pr-3 font-semibold">
              {foot[0]}
            </th>
            <td className="py-2 text-right font-semibold tabular-nums">{foot[1]}</td>
          </tr>
        </tfoot>
      ) : null}
    </table>
  );
}
