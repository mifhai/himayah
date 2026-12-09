"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ChecklistIcon, ClockIcon, FileChartIcon, FlagIcon, InboxIcon, LockIcon, MosqueIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { DEMO_NOW_ISO, formatDueIn } from "@/lib/himayah/clock";
import { SEMESTER_BERJALAN } from "@/lib/himayah/demo/wilayah";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";
import { tertunggakDari, useLaporanBerat } from "@/components/features/pantauan/data-hooks";
import { IndikatorKeberhasilan } from "@/components/features/pantauan/indikator-keberhasilan";
import { KemajuanLangkahAwal } from "@/components/features/pantauan/kemajuan-langkah-awal";
import { LaporanBulananCard } from "@/components/features/pantauan/laporan-bulanan";
import {
  TARGET_RESPONS,
  hitungStatusSafeindeks,
  kasusWilayah,
  peringatanDini,
  rataSafeindeks,
  ringkasLangkah,
  ringkasLaporan,
  useWilayah,
} from "@/components/features/pantauan/model";
import { PeringatanDiniCard } from "@/components/features/pantauan/peringatan-dini";
import { PetaWilayahCard } from "@/components/features/pantauan/peta-wilayah";
import { RingkasanBulananCard } from "@/components/features/pantauan/ringkasan-bulanan";
import { SafeindeksDimensiCard } from "@/components/features/pantauan/safeindeks-dimensi";
import { CakupanNote, TAFSIR_SINGKAT } from "@/components/features/pantauan/shared";

/**
 * Dasbor peran wilayah: Kankemenag kab/kota, Kanwil provinsi, dan Ditjen Pesantren (PR-1, PR-6, PR-7,
 * PR-11). Cakupannya mengikuti peran akun; semua angka agregat, tanpa isi kasus (PRD bagian 8,
 * keputusan 14). Tidak ada dasbor publik.
 */
export function WilayahDashboard() {
  const wilayah = useWilayah();
  const laporanBerat = useLaporanBerat(wilayah);
  const peringatan = useMemo(() => peringatanDini(wilayah, tertunggakDari(laporanBerat)), [wilayah, laporanBerat]);

  if (!wilayah.level) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dasbor" />
        <Card>
          <EmptyState icon={LockIcon} title="Dasbor wilayah hanya untuk Kankemenag, Kanwil, dan Ditjen Pesantren" className="p-10">
            Peran pesantren memakai Beranda. Tidak ada dasbor publik (keputusan 14).
          </EmptyState>
        </Card>
      </div>
    );
  }

  const rows = wilayah.rows;
  const langkah = ringkasLangkah(rows);
  const safeindeks = hitungStatusSafeindeks(rows);
  const rataSkor = rataSafeindeks(rows);
  const kasus = kasusWilayah(rows);
  const laporan = ringkasLaporan(kasus);
  const terkirim = rows.filter((row) => row.semesteran.status === "terkirim").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dasbor"
        description={`${wilayah.instansi} · angka agregat per ${formatDateId(DEMO_NOW_ISO, true)}`}
        titleBadge={<FeatureTag ids={["PR-1", "PR-6", "PR-7", "PR-11"]} />}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/pantauan/pesantren">
              <MosqueIcon size={16} />
              Pesantren Pilot
            </Link>
          </Button>
        }
      />
      <CakupanNote wilayah={wilayah} />

      <StatGrid columns={3}>
        <StatCard
          label="Pesantren Pilot"
          value={rows.length}
          icon={MosqueIcon}
          helper={wilayah.bagian.length ? `Di ${formatNumber(wilayah.bagian.length)} ${wilayah.bagianLabel}; sama dengan pilot PRA` : "Sama dengan pesantren pilot PRA"}
        />
        <StatCard
          label="Langkah Awal Tuntas ≤ 30 Hari"
          value={`${formatNumber(langkah.tepat)} dari ${formatNumber(rows.length)}`}
          icon={FlagIcon}
          tone={langkah.lewat ? "warning" : "success"}
          helper={`${formatNumber(langkah.berjalan)} masih dalam 30 hari · ${formatNumber(langkah.lewat)} lewat${langkah.terlambat ? ` · ${formatNumber(langkah.terlambat)} tuntas terlambat` : ""}. Target 100%.`}
        />
        <StatCard
          label="Rata-rata SAFEINDEKS"
          value={rataSkor === null ? "—" : formatNumber(rataSkor)}
          icon={ChecklistIcon}
          tone="info"
          helper={`Dari ${formatNumber(safeindeks.dikirim)} dikirim dan ${formatNumber(safeindeks.draf)} draf; ${formatNumber(safeindeks.belum)} belum mengisi`}
        />
        <StatCard
          label="Laporan Ditindaklanjuti ≤ 1 × 24 Jam"
          value={laporan.persen === null ? "—" : formatPercent(laporan.persen)}
          icon={ClockIcon}
          tone={laporan.persen !== null && laporan.persen >= TARGET_RESPONS ? "success" : "warning"}
          helper={`Metrik utama: ${formatNumber(laporan.tepat24)} dari ${formatNumber(laporan.diukur)} laporan. Target ≥ ${TARGET_RESPONS}%.`}
        />
        <StatCard
          label="Laporan Masuk"
          value={laporan.masuk}
          icon={InboxIcon}
          tone="info"
          helper={`Okt ${formatNumber(kasus.bulanan[0].masuk)} · Nov ${formatNumber(kasus.bulanan[1].masuk)} · Des ${formatNumber(kasus.bulanan[2].masuk)}. ${TAFSIR_SINGKAT}`}
        />
        <StatCard
          label="Laporan Semesteran Tepat Waktu"
          value={`${formatNumber(terkirim)} dari ${formatNumber(rows.length)}`}
          icon={FileChartIcon}
          tone="muted"
          helper={`${SEMESTER_BERJALAN.nama}, jatuh tempo 15 Januari 2027 (${formatDueIn(SEMESTER_BERJALAN.jatuhTempo)}). Target ≥ 90%.`}
        />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-5">
        <PeringatanDiniCard items={peringatan} className="xl:col-span-3" />
        <RingkasanBulananCard wilayah={wilayah} peringatan={peringatan} className="xl:col-span-2" />
      </div>

      <KemajuanLangkahAwal wilayah={wilayah} />

      <div className="grid gap-6 lg:grid-cols-2">
        <SafeindeksDimensiCard wilayah={wilayah} />
        <LaporanBulananCard wilayah={wilayah} />
      </div>

      {wilayah.level === "provinsi" || wilayah.level === "nasional" ? <PetaWilayahCard wilayah={wilayah} /> : null}

      <IndikatorKeberhasilan wilayah={wilayah} />
    </div>
  );
}
