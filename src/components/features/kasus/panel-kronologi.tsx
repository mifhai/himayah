"use client";

import { HistoryIcon, LockIcon, UsersIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Timeline } from "@/components/ui/timeline";
import { formatDateId } from "@/lib/formatters";
import { useDirektori } from "@/lib/himayah/demo-store";
import type { Akses, Kasus } from "@/lib/himayah/kasus";

/**
 * Kronologi kasus, terbaru di atas. Satgas yang diundang hanya membaca catatan untuk tim; catatan inti bahkan tidak
 * disebut jumlahnya.
 */
export function PanelKronologi({ kasus, akses }: { kasus: Kasus; akses: Akses }) {
  const { akunById, lembagaById } = useDirektori();
  const catatan = kasus.kronologi.filter((item) => akses.isi || item.untuk === "tim").sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return (
    <Card>
      <CardHeading icon={HistoryIcon} title="Kronologi" description="Catatan hanya bisa ditambah, tidak bisa diubah atau dihapus." />
      <CardContent>
        {catatan.length ? (
          <Timeline
            items={catatan.map((item) => {
              const akun = akunById(item.oleh);
              return {
                id: item.id,
                icon: item.untuk === "inti" ? LockIcon : UsersIcon,
                tone: item.untuk === "inti" ? "muted" : "info",
                title: item.teks,
                meta: [akun?.nama ?? item.oleh, lembagaById(akun?.lembagaId)?.singkat, formatDateId(item.at, true)].filter(Boolean).join(" · "),
                action: akses.isi ? <Badge variant="muted" size="sm">{item.untuk === "inti" ? "Inti" : "Semua satgas"}</Badge> : undefined,
              };
            })}
          />
        ) : (
          <EmptyState icon={HistoryIcon}>Belum ada catatan.</EmptyState>
        )}
      </CardContent>
    </Card>
  );
}
