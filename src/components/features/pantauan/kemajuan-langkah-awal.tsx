"use client";

import Link from "next/link";
import { FlagIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/formatters";
import { LANGKAH_AWAL } from "@/lib/himayah/juknis";
import { langkahInfo, ringkasLangkah, type Wilayah } from "@/components/features/pantauan/model";
import { LangkahAwalBar, LangkahBadge, PesantrenLink } from "@/components/features/pantauan/shared";

const URUT_STATE = { lewat: 0, berjalan: 1, terlambat: 2, tepat: 3 } as const;

/**
 * Kemajuan lima langkah awal Bab IX (PR-1). Kankemenag melihat tiap pesantren; Kanwil dan Ditjen melihat
 * rekap per kab/kota atau provinsi, rinciannya di halaman Pesantren Pilot.
 */
export function KemajuanLangkahAwal({ wilayah }: { wilayah: Wilayah }) {
  const rows = wilayah.rows;
  const perPesantren = wilayah.level === "kabko";
  const urut = [...rows]
    .map((row) => ({ row, info: langkahInfo(row) }))
    .sort((a, b) => URUT_STATE[a.info.state] - URUT_STATE[b.info.state] || b.info.hariKe - a.info.hariKe);

  return (
    <Card>
      <CardHeading
        icon={FlagIcon}
        title="Kemajuan Langkah Awal"
        description={
          <>
            Lima langkah bulan pertama, dihitung 30 hari sejak akun pesantren aktif · <JuknisRef>Bab IX</JuknisRef>
          </>
        }
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/pantauan/pesantren">Lihat per pesantren</Link>
          </Button>
        }
      />
      <CardContent className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Per langkah</p>
          {LANGKAH_AWAL.map((step) => {
            const done = rows.filter((row) => row.langkah[step.id].status === "selesai").length;
            const percent = rows.length ? (done / rows.length) * 100 : 0;
            return (
              <div key={step.id} className="space-y-1">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="font-medium uppercase">{step.huruf}.</span> {step.title}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {formatNumber(done)} dari {formatNumber(rows.length)}
                  </span>
                </div>
                <Progress value={percent} label={`${step.title}: ${formatNumber(done)} dari ${formatNumber(rows.length)} pesantren`} tone={percent === 100 ? "success" : "warning"} size="sm" />
              </div>
            );
          })}
        </div>

        <div className="space-y-3 lg:col-span-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{perPesantren ? "Per pesantren" : `Per ${wilayah.bagianLabel}`}</p>
          {perPesantren ? (
            <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
              {urut.map(({ row, info }) => (
                <li key={row.id} className="space-y-2 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <PesantrenLink row={row} />
                    <span className="flex items-center gap-2">
                      <span className="text-xs tabular-nums text-muted-foreground">{info.selesai} dari 5</span>
                      <LangkahBadge row={row} />
                    </span>
                  </div>
                  <LangkahAwalBar row={row} />
                </li>
              ))}
            </ol>
          ) : (
            <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
              {wilayah.bagian.map((bagian) => {
                const ringkas = ringkasLangkah(bagian.rows);
                const selesaiLangkah = bagian.rows.reduce((total, row) => total + langkahInfo(row).selesai, 0);
                const percent = bagian.rows.length ? (selesaiLangkah / (bagian.rows.length * 5)) * 100 : 0;
                return (
                  <li key={bagian.id} className="space-y-2 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium">{bagian.nama}</span>
                      <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="tabular-nums">
                          {formatNumber(ringkas.tepat)} dari {formatNumber(bagian.rows.length)} tuntas ≤ 30 hari
                        </span>
                        {ringkas.lewat ? <Badge variant="danger">{formatNumber(ringkas.lewat)} lewat 30 hari</Badge> : null}
                        {ringkas.berjalan ? <Badge variant="info">{formatNumber(ringkas.berjalan)} berjalan</Badge> : null}
                      </span>
                    </div>
                    <Progress value={percent} label={`${bagian.nama}: ${formatNumber(Math.round(percent))}% langkah selesai`} tone={ringkas.lewat ? "warning" : "success"} size="sm" />
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
