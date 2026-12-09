"use client";

import Link from "next/link";
import { ArrowRightIcon, FlagIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { SegmentedProgress } from "@/components/ui/progress";
import { DEMO_NOW_ISO, MS } from "@/lib/himayah/clock";
import { LANGKAH_AWAL } from "@/lib/himayah/juknis";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import type { LangkahStatus } from "@/lib/himayah/demo/safeguard";
import { UNSUR_KEBIJAKAN } from "@/lib/himayah/juknis";
import { useSafeguardLive } from "@/components/features/beranda/use-safeguard-live";

const STATUS_BADGE: Record<LangkahStatus, { label: string; tone: "success" | "warning" | "muted" }> = {
  selesai: { label: "Selesai", tone: "success" },
  berjalan: { label: "Berjalan", tone: "warning" },
  belum: { label: "Belum dimulai", tone: "muted" },
};

/** Hari ke berapa sejak akun pesantren aktif; langkah awal ditargetkan tuntas dalam 30 hari (metrik PRD). */
export function hariSejakAktif(): number {
  return Math.floor((Date.parse(DEMO_NOW_ISO) - Date.parse(DEMO_PESANTREN.akunAktif)) / MS.DAY) + 1;
}

/**
 * Lima langkah awal juknis Bab IX dengan bukti dari modul asalnya. Kebijakan tertulis (Bab IV A) ditulis
 * terpisah: PRD menghitungnya sebagai langkah awal, juknis tidak.
 */
export function LangkahAwalCard() {
  const live = useSafeguardLive();
  const status = live.langkah;
  const day = hariSejakAktif();
  const done = LANGKAH_AWAL.filter((step) => status[step.id].status === "selesai").length;
  const kebijakan = live.kebijakan;
  const kebijakanTerisi = kebijakan.unsurTerisi;

  return (
    <Card>
      <CardHeading
        icon={FlagIcon}
        title="Langkah Awal Bulan Pertama"
        description={
          <>
            Hari ke-{Math.min(day, 30)} dari 30 sejak akun aktif · {done} dari {LANGKAH_AWAL.length} langkah selesai ·{" "}
            <JuknisRef>Bab IX</JuknisRef>
          </>
        }
        actions={
          <Badge variant={day > 30 ? "danger" : day >= 25 ? "warning" : "info"}>
            {day > 30 ? `Lewat ${day - 30} hari` : `Sisa ${30 - day + 1} hari`}
          </Badge>
        }
      />
      <CardContent className="space-y-4">
        <SegmentedProgress
          label="Kemajuan langkah awal"
          pendingTone="warning"
          segments={LANGKAH_AWAL.map((step) => ({
            id: step.id,
            label: step.title,
            done: status[step.id].status === "selesai",
            detail: status[step.id].bukti,
          }))}
        />
        <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
          {LANGKAH_AWAL.map((step) => {
            const item = status[step.id];
            const badge = STATUS_BADGE[item.status];
            return (
              <li key={step.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase">
                  {step.huruf}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-xs text-muted-foreground">{item.bukti}</p>
                </div>
                <Badge variant={badge.tone}>{badge.label}</Badge>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 underline-offset-4 hover:underline"
                >
                  Buka
                  <ArrowRightIcon size={12} />
                </Link>
              </li>
            );
          })}
          <li className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-muted/30 px-4 py-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">+</span>
            <div className="min-w-0 flex-1 basis-56">
              <p className="text-sm font-medium">Kebijakan Pelindungan Santri</p>
              <p className="text-xs text-muted-foreground">
                {kebijakan.status === "ditetapkan"
                  ? `Ditetapkan dengan SK ${kebijakan.skNomor ?? ""}. `
                  : `${kebijakan.versi}: ${kebijakanTerisi} dari ${UNSUR_KEBIJAKAN.length} unsur terisi, belum ber-SK. `}
                Disusun bersamaan dengan langkah awal (<JuknisRef>Bab IV A</JuknisRef>).
              </p>
            </div>
            <Badge variant={kebijakan.status === "ditetapkan" ? "success" : "warning"}>
              {kebijakan.status === "ditetapkan" ? "Ditetapkan" : "Draf"}
            </Badge>
            <Link
              href="/safeguard/kebijakan"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 underline-offset-4 hover:underline"
            >
              Buka
              <ArrowRightIcon size={12} />
            </Link>
          </li>
        </ol>
      </CardContent>
    </Card>
  );
}
