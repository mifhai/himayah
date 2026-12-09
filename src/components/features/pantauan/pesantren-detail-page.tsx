"use client";

import Link from "next/link";
import { ArrowLeftIcon, AwardIcon, ChartBarIcon, ChecklistIcon, FlagIcon, HistoryIcon, InboxIcon, MosqueIcon, ShieldCheckIcon } from "@/components/icons";
import { BarChart } from "@/components/charts/bar-chart";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { TextLink } from "@/components/ui/text-link";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useCurrentUser } from "@/lib/auth/current-user";
import { CASE_STATUS_LABEL, type CaseStatus } from "@/lib/himayah/cases";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { PASANGAN_SAHABAT, pilotById, type KualifikasiAtauBelum, type PilotPesantren } from "@/lib/himayah/demo/wilayah";
import { KUALIFIKASI, LANGKAH_AWAL, SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import { ROLE_LABEL, canOpen, type Role } from "@/lib/himayah/roles";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";
import type { ChartDataPoint } from "@/types/chart";
import {
  TAHAP_KALIMAT,
  bolehRinciPesantren,
  langkahInfo,
  ringkasLaporan,
  samarkanKelompok,
  skorKeseluruhan,
  teksLangkah,
  toneSkor,
  useWilayah,
} from "@/components/features/pantauan/model";
import { usePantauan } from "@/components/features/pantauan/pantauan-store";
import {
  CATATAN_SAMAR,
  LangkahAwalBar,
  LevelBadge,
  Samar,
  SelSamarText,
  TafsirLaporan,
} from "@/components/features/pantauan/shared";

const STATUS_LANGKAH = {
  selesai: { label: "Selesai", tone: "success" },
  berjalan: { label: "Berjalan", tone: "warning" },
  belum: { label: "Belum dimulai", tone: "muted" },
} as const;

const URUT_STATUS: CaseStatus[] = ["baru", "ditangani", "keputusan", "pemulihan", "selesai"];
const URUT_KUALIFIKASI: KualifikasiAtauBelum[] = ["etik-ringan", "etik-berat", "pidana", "perundungan", "pelaku-anak", "belum"];

export function PesantrenDetailPage({ id }: { id: string }) {
  return (
    <RoleGate route="/pantauan/pesantren">
      <PesantrenDetail id={id} />
    </RoleGate>
  );
}

function PesantrenDetail({ id }: { id: string }) {
  const { role } = useCurrentUser();
  const wilayah = useWilayah();
  const row = wilayah.rows.find((item) => item.id === id);
  useDocumentTitle(row?.nama, "Pesantren Pilot");

  if (!row) {
    return (
      <>
        <PageHeader title="Pesantren tidak ditemukan" breadcrumbs={[{ label: "Pesantren Pilot", href: "/pantauan/pesantren" }, { label: "Tidak ditemukan" }]} />
        <Card>
          <EmptyState
            icon={MosqueIcon}
            title="Pesantren ini tidak ada di daftar pilot wilayah Anda"
            className="p-10"
            action={
              <Button asChild>
                <Link href="/pantauan/pesantren">
                  <ArrowLeftIcon size={16} />
                  Kembali ke Pesantren Pilot
                </Link>
              </Button>
            }
          >
            Profil pesantren hanya dibuka untuk Kemenag yang wilayahnya mencakup pesantren itu (keputusan 14).
          </EmptyState>
        </Card>
      </>
    );
  }

  const info = langkahInfo(row);
  const skor = skorKeseluruhan(row);
  const rinci = bolehRinciPesantren(role);

  return (
    <>
      <PageHeader
        title={row.nama}
        description={`${row.namaLengkap} · Kec. ${row.kecamatan}, ${row.kabko}, ${row.provinsi}`}
        breadcrumbs={[{ label: "Pesantren Pilot", href: "/pantauan/pesantren" }, { label: row.nama }]}
        titleBadge={<FeatureTag ids={["PR-2", "FD-5"]} />}
      />

      <StatGrid>
        <StatCard label="Level Awal" value={`Level ${row.levelAwal}`} icon={AwardIcon} tone="muted" helper="Hasil impor baseline (PR-2)" />
        <StatCard label="Langkah Awal" value={`${info.selesai} dari 5`} icon={FlagIcon} tone={info.state === "lewat" ? "danger" : info.state === "berjalan" ? "info" : "success"} helper={teksLangkah(info)} />
        <StatCard
          label="SAFEINDEKS"
          value={row.safeindeks.status === "belum" ? "Belum" : rinci && skor !== undefined ? formatNumber(skor) : row.safeindeks.status === "dikirim" ? "Dikirim" : "Draf"}
          icon={ChecklistIcon}
          tone="info"
          helper={
            row.safeindeks.status === "belum"
              ? "Penilaian mandiri 2026 belum diisi"
              : `${row.safeindeks.status === "dikirim" ? "Dikirim" : "Draf, belum dikirim pesantren"}${rinci ? "" : "; skor per pesantren hanya untuk Kankemenag"}`
          }
        />
        <StatCard
          label="Satgas PPK"
          value={row.satgas ? "Aktif" : "Belum dibentuk"}
          valueSize="sm"
          icon={ShieldCheckIcon}
          tone={row.satgas ? "success" : "danger"}
          helper={row.satgas ? `${row.satgas.anggota} anggota, ${row.satgas.perempuan} perempuan · SK ${formatDateId(row.satgas.skTanggal)}` : "Langkah awal b belum selesai"}
        />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfilCard row={row} />
        <LangkahCard row={row} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SafeindeksCard row={row} rinci={rinci} />
        <LevelCard row={row} role={role} />
      </div>

      {rinci ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <RekapKasusCard row={row} />
          <JejakAksesCard row={row} />
        </div>
      ) : (
        <Alert
          tone="muted"
          icon={InboxIcon}
          title="Rekap kasus dan jejak akses per pesantren hanya untuk Kankemenag"
          description={`${ROLE_LABEL[role]} melihat angka kasus agregat ${wilayah.level === "nasional" ? "nasional dan per provinsi" : "provinsi dan per kab/kota"} di Dasbor (PRD bagian 8).`}
        />
      )}
    </>
  );
}

function ProfilCard({ row }: { row: PilotPesantren }) {
  const { pasanganBaru } = usePantauan();
  const dh = row.id === DEMO_PESANTREN.id ? DEMO_PESANTREN : undefined;
  const pasangan = [...PASANGAN_SAHABAT, ...pasanganBaru].find((item) => item.didampingiId === row.id || item.pendampingId === row.id);
  const mitraId = pasangan ? (pasangan.didampingiId === row.id ? pasangan.pendampingId : pasangan.didampingiId) : undefined;
  const mitra = mitraId ? pilotById(mitraId) : undefined;
  return (
    <Card>
      <CardHeading icon={MosqueIcon} title="Profil Kelembagaan" description="Data kelembagaan; tanpa data santri perorangan" />
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <InfoRow label="NSPP" value={row.nspp} copyValue={row.nspp} />
        <InfoRow label="Wilayah" value={`Kec. ${row.kecamatan}, ${row.kabko}`} helper={row.provinsi} />
        {dh ? <InfoRow label="Yayasan" value={dh.yayasan} /> : null}
        {dh ? <InfoRow label="Alamat" value={dh.alamat} /> : null}
        <InfoRow
          label="Santri"
          value={`${formatNumber(row.santri.putra + row.santri.putri)} santri`}
          helper={`${formatNumber(row.santri.putra)} putra · ${formatNumber(row.santri.putri)} putri${dh ? ` · ${formatNumber(dh.santri.mukim)} mukim` : ""}`}
        />
        <InfoRow label="Personel" value={`${formatNumber(row.personel)} orang`} helper={`${formatNumber(row.kodeEtik)} menandatangani kode etik`} />
        {dh ? <InfoRow label="Jenjang" value={dh.jenjang.join(", ")} /> : null}
        {dh ? (
          <InfoRow
            label="Asrama"
            value={`${dh.asrama.putra + dh.asrama.putri} asrama`}
            helper={`${dh.pengasuhAsrama.putra + dh.pengasuhAsrama.putri} pengasuh asrama bertugas`}
          />
        ) : null}
        <InfoRow label="Nomor Pengaduan Satgas" value={dh ? dh.nomorPengaduan : row.satgas ? "Tercantum di papan informasi pesantren" : "Belum ada"} />
        <InfoRow label="Libur Pekanan" value={row.liburPekanan} helper="Dasar hitungan hari kerja tenggat kasus" />
        <InfoRow label="Akun HIMAYAH Aktif" value={formatDateId(row.akunAktif)} helper="Awal hitungan 30 hari langkah awal" />
        <InfoRow
          label="Pesantren Sahabat"
          value={
            pasangan && mitra ? (
              <>
                {mitra.id === pasangan.pendampingId ? "Didampingi " : "Mendampingi "}
                <TextLink href={`/pantauan/pesantren/${mitra.id}`}>{mitra.nama}</TextLink>
              </>
            ) : (
              "Belum berpasangan"
            )
          }
          helper={pasangan ? (pasangan.status === "berjalan" ? "Pendampingan berjalan" : "Pasangan masih diusulkan") : undefined}
        />
      </CardContent>
    </Card>
  );
}

function LangkahCard({ row }: { row: PilotPesantren }) {
  const info = langkahInfo(row);
  return (
    <Card>
      <CardHeading
        icon={FlagIcon}
        title="Langkah Awal"
        description={
          <>
            {teksLangkah(info)} · <JuknisRef>Bab IX</JuknisRef>
          </>
        }
      />
      <CardContent className="space-y-4">
        <LangkahAwalBar row={row} />
        <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
          {LANGKAH_AWAL.map((step) => {
            const item = row.langkah[step.id];
            const meta = STATUS_LANGKAH[item.status];
            return (
              <li key={step.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase">{step.huruf}</span>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.bukti}
                    {item.selesaiAt ? ` · ${formatDateId(item.selesaiAt)}` : ""}
                  </p>
                </div>
                <Badge variant={meta.tone}>{meta.label}</Badge>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}

function SafeindeksCard({ row, rinci }: { row: PilotPesantren; rinci: boolean }) {
  const skor = row.safeindeks.skor;
  const data: ChartDataPoint[] = skor
    ? SAFEINDEKS_DIMENSI.map((dim) => ({ name: `${dim.romawi}. ${dim.title}`, value: skor[dim.id], tone: toneSkor(skor[dim.id]) }))
    : [];
  const syaratLevel3 = skor ? skor.kebijakan === 100 && skor.prosedur === 100 : false;
  return (
    <Card>
      <CardHeading
        icon={ChartBarIcon}
        title="SAFEINDEKS per Dimensi"
        description={
          row.safeindeks.status === "belum"
            ? "Penilaian mandiri 2026 belum diisi"
            : `Penilaian mandiri 2026 · ${row.safeindeks.status === "dikirim" ? `dikirim ${row.safeindeks.at ? formatDateId(row.safeindeks.at) : ""}` : "draf, belum dikirim"}`
        }
      />
      <CardContent className="space-y-3">
        {!rinci ? (
          <EmptyState icon={ChartBarIcon} framed>
            Skor per pesantren hanya untuk Kankemenag. Rata-rata wilayah ada di Dasbor (PRD bagian 8).
          </EmptyState>
        ) : !skor ? (
          <EmptyState icon={ChartBarIcon} framed>
            Pesantren ini belum mengisi penilaian mandiri. Penilaian wajib sekurang-kurangnya sekali setahun (Bab VIII B).
          </EmptyState>
        ) : (
          <>
            <BarChart title="" data={data} horizontal ariaLabel={`Skor SAFEINDEKS per dimensi ${row.nama}`} />
            <p className="text-xs text-muted-foreground">
              Skor keseluruhan {formatNumber(skorKeseluruhan(row) ?? 0)}. {row.safeindeks.status === "draf" ? "Masih draf: angka bisa berubah sebelum dikirim. " : ""}
              Syarat SAFEINDEKS untuk level 3 (keputusan 12): semua pernyataan Kebijakan serta Prosedur dan Kelembagaan bernilai Sudah,{" "}
              {syaratLevel3 ? "sudah terpenuhi." : "belum terpenuhi."}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function LevelCard({ row, role }: { row: PilotPesantren; role: Role }) {
  const { verifikasiLevel, beritaAcara } = usePantauan();
  const verifikasi = verifikasiLevel[row.id] ?? { status: "belum" as const };
  const ditetapkan = beritaAcara && verifikasi.status === "sesuai";
  return (
    <Card>
      <CardHeading icon={AwardIcon} title="Level PRA" description="Level 1–5 Pesantren Ramah Anak (KMA 91/2025)" />
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={row.levelAwal} />
          <span className="text-sm text-muted-foreground">level awal hasil impor baseline</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoRow
            label="Verifikasi Tim PRA Kankemenag"
            value={verifikasi.status === "sesuai" ? "Sesuai" : verifikasi.status === "koreksi" ? `Usul koreksi ke level ${verifikasi.usulan ?? "—"}` : "Belum diverifikasi"}
            helper={verifikasi.at ? `${verifikasi.oleh ?? ""}, ${formatDateId(verifikasi.at)}` : "Keputusan 10"}
          />
          <InfoRow
            label="Penetapan Ditjen"
            value={ditetapkan ? `Tercantum di ${beritaAcara.nomor}` : "Menunggu berita acara level awal"}
            helper="Lewat berita acara per siklus, bukan SK per pesantren (keputusan 13)"
          />
        </div>
        <Alert
          tone="info"
          size="sm"
          description="Rapor PRA siklus 2027 dibuka setelah Ditjen mengesahkan instrumen PRA versi 1 (keputusan 5). Sampai saat itu level awal menjadi titik mulai."
          action={
            canOpen(role, "/pantauan/verifikasi") ? (
              <TextLink href="/pantauan/verifikasi" className="text-xs">
                Buka Verifikasi
              </TextLink>
            ) : undefined
          }
        />
      </CardContent>
    </Card>
  );
}

function RekapKasusCard({ row }: { row: PilotPesantren }) {
  const laporan = ringkasLaporan(row.kasus);
  const status = samarkanKelompok(URUT_STATUS.map((key) => row.kasus.status[key]));
  const kualifikasi = samarkanKelompok(URUT_KUALIFIKASI.map((key) => row.kasus.kualifikasi[key]));
  const tidakTepat = laporan.diukur - laporan.tepat24;
  return (
    <Card>
      <CardHeading icon={InboxIcon} title="Rekap Kasus" description="Angka agregat dari register pesantren; isi kasus tidak dibuka" />
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-border/60 px-2 py-2">
            <p className="text-xs text-muted-foreground">Laporan Masuk</p>
            <p className="text-lg font-semibold tabular-nums">{formatNumber(laporan.masuk)}</p>
          </div>
          <div className="rounded-lg border border-border/60 px-2 py-2">
            <p className="text-xs text-muted-foreground">≤ 1 × 24 Jam</p>
            <p className="text-lg font-semibold tabular-nums">{laporan.persen === null ? "—" : formatPercent(laporan.persen)}</p>
          </div>
          <div className="rounded-lg border border-border/60 px-2 py-2">
            <p className="text-xs text-muted-foreground">Lewat 24 Jam</p>
            <p className="text-lg font-semibold">
              <Samar nilai={tidakTepat} />
            </p>
          </div>
        </div>
        <TafsirLaporan />
        <div className="grid gap-4 sm:grid-cols-2">
          <table className="w-full text-sm">
            <caption className="pb-1 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Per Status</caption>
            <tbody className="divide-y divide-border/60">
              {URUT_STATUS.map((key, index) => (
                <tr key={key}>
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {CASE_STATUS_LABEL[key]}
                  </th>
                  <td className="py-1.5 text-right">{status[index] ? <SelSamarText cell={status[index]} /> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="w-full text-sm">
            <caption className="pb-1 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Per Kualifikasi</caption>
            <tbody className="divide-y divide-border/60">
              {URUT_KUALIFIKASI.map((key, index) => (
                <tr key={key}>
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {key === "belum" ? "Belum dikualifikasi" : (KUALIFIKASI.find((item) => item.id === key)?.title ?? key)}
                  </th>
                  <td className="py-1.5 text-right">{kualifikasi[index] ? <SelSamarText cell={kualifikasi[index]} /> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {row.kasus.eskalasi.length ? (
          <Alert
            tone="danger"
            size="sm"
            title="Dieskalasi ke Kankemenag"
            description={row.kasus.eskalasi
              .map((item) => `${formatNumber(item.jumlah)} ${TAHAP_KALIMAT[item.tahap]} lewat lebih dari ${item.lewatJam > 72 ? "3 hari" : "1 hari"}`)
              .join("; ")}
          />
        ) : (
          <p className="text-xs text-muted-foreground">Tidak ada tenggat kasus yang dieskalasi ke Kankemenag.</p>
        )}
        <p className="text-xs text-muted-foreground">{CATATAN_SAMAR}</p>
      </CardContent>
    </Card>
  );
}

function JejakAksesCard({ row }: { row: PilotPesantren }) {
  const jejak = row.jejakAkses;
  const total = jejak.bukaKasus + jejak.bukaIdentitas + jejak.cetak + jejak.ubah + jejak.kirimLaporan;
  const tindakan = [
    { label: "Membuka kasus", nilai: jejak.bukaKasus },
    { label: "Membuka identitas, dengan alasan", nilai: jejak.bukaIdentitas },
    { label: "Mencetak dokumen", nilai: jejak.cetak },
    { label: "Mengubah kasus", nilai: jejak.ubah },
    { label: "Mengirim laporan", nilai: jejak.kirimLaporan },
  ];
  const peran = Object.entries(jejak.olehPeran) as [Role, number][];
  return (
    <Card>
      <CardHeading
        icon={HistoryIcon}
        title="Jejak Akses"
        description="Siapa membuka data kasus dan kapan, tanpa isi kasus (PRD bagian 8, aturan 1)"
        actions={
          row.dariRegister ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/pengaturan/jejak-akses">Buka Jejak Akses</Link>
            </Button>
          ) : null
        }
      />
      <CardContent className="space-y-4">
        <p className="text-sm">
          <span className="font-semibold tabular-nums">{formatNumber(total)}</span> pembukaan tercatat
          {jejak.terakhir ? `, terakhir ${formatDateId(jejak.terakhir, true)}` : ""}.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <table className="w-full text-sm">
            <caption className="pb-1 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Per Tindakan</caption>
            <tbody className="divide-y divide-border/60">
              {tindakan.map((item) => (
                <tr key={item.label}>
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {item.label}
                  </th>
                  <td className="py-1.5 text-right tabular-nums">{formatNumber(item.nilai)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="w-full text-sm">
            <caption className="pb-1 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Per Peran</caption>
            <tbody className="divide-y divide-border/60">
              {peran.length ? (
                peran.map(([key, nilai]) => (
                  <tr key={key}>
                    <th scope="row" className="py-1.5 text-left font-normal">
                      {ROLE_LABEL[key]}
                    </th>
                    <td className="py-1.5 text-right tabular-nums">{formatNumber(nilai)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-1.5 text-muted-foreground">Belum ada pembukaan data kasus.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Pembukaan identitas selalu disertai alasan. Membuka data di luar kewenangan adalah pelanggaran berat (<JuknisRef>Bab VIII D6</JuknisRef>).
        </p>
      </CardContent>
    </Card>
  );
}
