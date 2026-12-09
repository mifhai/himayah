"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { InboxIcon } from "@/components/icons";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { formatNumber, formatPercent } from "@/lib/formatters";
import { BULAN_PANTAUAN } from "@/lib/himayah/demo/wilayah";
import type { ChartDataPoint } from "@/types/chart";
import { TARGET_RESPONS, kasusWilayah, ringkasLaporan, type Wilayah } from "@/components/features/pantauan/model";
import { Samar, TafsirLaporan } from "@/components/features/pantauan/shared";

/**
 * Laporan masuk dan ketepatan 1 × 24 jam per bulan, dengan tafsir juknis di sampingnya. Jumlah laporan
 * masuk dibanding yang ditindaklanjuti dipantau Kankemenag supaya laporan yang tidak dicatat terlihat
 * (mitigasi risiko PRD bagian 11).
 */
export function LaporanBulananCard({ wilayah }: { wilayah: Wilayah }) {
  const kasus = kasusWilayah(wilayah.rows);
  const total = ringkasLaporan(kasus);
  const data: ChartDataPoint[] = BULAN_PANTAUAN.map((bulan, index) => ({
    name: index === 2 ? `${bulan.label} 1–9` : bulan.label,
    value: kasus.bulanan[index as 0 | 1 | 2].masuk,
  }));

  return (
    <Card>
      <CardHeading
        icon={InboxIcon}
        title="Laporan Masuk dan Ditindaklanjuti"
        description="Oktober–Desember 2026, dari register kasus pesantren pilot (hanya jumlah)"
      />
      <CardContent className="space-y-4">
        <BarChart title="" data={data} ariaLabel="Laporan masuk per bulan" />
        <dl className="grid grid-cols-3 gap-2 text-center">
          {BULAN_PANTAUAN.map((bulan, index) => {
            const item = kasus.bulanan[index as 0 | 1 | 2];
            const persen = item.diukur ? (item.tepat24 / item.diukur) * 100 : null;
            return (
              <div key={bulan.id} className="rounded-lg border border-border/60 px-2 py-2">
                <dt className="text-xs text-muted-foreground">≤ 1 × 24 jam, {bulan.singkat}</dt>
                <dd className="text-sm font-semibold tabular-nums">{persen === null ? "—" : formatPercent(persen)}</dd>
              </div>
            );
          })}
        </dl>
        <p className="text-sm">
          Masuk <span className="font-semibold tabular-nums">{formatNumber(total.masuk)}</span> · ditindaklanjuti{" "}
          <span className="font-semibold tabular-nums">{formatNumber(total.tepat24)}</span> dalam 1 × 24 jam · lewat 24 jam{" "}
          <Samar nilai={total.diukur - total.tepat24} className="font-semibold" /> · belum lewat 24 jam <Samar nilai={total.menunggu} className="font-semibold" />
          <span className="block text-xs text-muted-foreground">Target metrik utama ≥ {TARGET_RESPONS}% laporan ditindaklanjuti dalam 1 × 24 jam.</span>
        </p>
        <TafsirLaporan />
      </CardContent>
    </Card>
  );
}
