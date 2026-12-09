"use client";

import { useState } from "react";
import {
  CheckCircleIcon,
  ClockIcon,
  FileChartIcon,
  FileWarningIcon,
  FlagIcon,
  ShieldCheckIcon,
  WarningIcon,
  type IconComponent,
} from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { IconBox } from "@/components/ui/icon-box";
import { TextLink } from "@/components/ui/text-link";
import type { Peringatan } from "@/components/features/pantauan/model";

const IKON: Record<Peringatan["jenis"], IconComponent> = {
  eskalasi: ClockIcon,
  "kasus-berat": FileWarningIcon,
  satgas: ShieldCheckIcon,
  langkah: FlagIcon,
  semesteran: FileChartIcon,
};

const TAMPIL_AWAL = 6;

/** Peringatan dini (PR-6): hanya hitungan dan nama pesantren, tanpa isi kasus. */
export function PeringatanDiniCard({ items, className }: { items: Peringatan[]; className?: string }) {
  const [semua, setSemua] = useState(false);
  const shown = semua ? items : items.slice(0, TAMPIL_AWAL);

  return (
    <Card className={className}>
      <CardHeading
        icon={WarningIcon}
        title="Peringatan Dini"
        description="Tenggat kasus yang dieskalasi, laporan yang belum masuk, pesantren tanpa Satgas, dan langkah awal lewat 30 hari. Tanpa isi kasus."
        actions={<FeatureTag ids={["PR-6"]} />}
      />
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <EmptyState icon={CheckCircleIcon} title="Tidak ada peringatan" framed>
            Semua pesantren di wilayah ini memenuhi tenggat dan langkah awalnya.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
            {shown.map((item) => (
              <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                <IconBox icon={IKON[item.jenis]} tone={item.tone} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{item.judul}</p>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
                {item.href ? (
                  <TextLink href={item.href} className="shrink-0 text-xs">
                    Buka
                  </TextLink>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {items.length > TAMPIL_AWAL ? (
          <Button type="button" variant="ghost" size="sm" aria-expanded={semua} onClick={() => setSemua((value) => !value)}>
            {semua ? "Ringkas" : `Tampilkan semua ${items.length} peringatan`}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
