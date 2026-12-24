import { Badge } from "@/components/ui/badge";
import { teksTenggat, type TahapStatus } from "@/lib/himayah/kasus";

export type DeadlineTone = "success" | "muted" | "danger" | "warning" | "info";

/** Warna tenggat: lewat merah, hampir habis kuning, berjalan biru, selesai hijau. */
export function deadlineTone(tahap: TahapStatus): DeadlineTone {
  if (tahap.state === "selesai") return "success";
  if (tahap.state === "menunggu") return "muted";
  if (tahap.overdue) return "danger";
  return tahap.dueSoon ? "warning" : "info";
}

/** Lencana sisa waktu atau keterlambatan satu tahap kasus. */
export function DeadlineBadge({ tahap, className }: { tahap: TahapStatus; className?: string }) {
  return (
    <Badge variant={deadlineTone(tahap)} className={className}>
      {teksTenggat(tahap)}
    </Badge>
  );
}
