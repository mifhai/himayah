import { Badge } from "@/components/ui/badge";
import { formatDueIn } from "@/lib/himayah/clock";
import type { StageDeadline } from "@/lib/himayah/cases";

export type DeadlineTone = "success" | "muted" | "danger" | "warning" | "info";

/** Warna tenggat: lewat merah, kurang dari batas "segera" kuning, berjalan biru, selesai hijau. */
export function deadlineTone(stage: StageDeadline): DeadlineTone {
  if (stage.state === "selesai") return "success";
  if (stage.state === "dilewati") return "muted";
  if (stage.overdue) return "danger";
  if (stage.dueSoon) return "warning";
  if (stage.dueAt) return "info";
  return "muted";
}

export function deadlineText(stage: StageDeadline): string {
  if (stage.state === "selesai") return "Selesai";
  if (stage.state === "dilewati") return "Tidak diperlukan";
  if (stage.def.rule.kind === "berkelanjutan") return stage.state === "berjalan" ? "Berjalan" : "Belum dimulai";
  if (!stage.dueAt) return "Menunggu tahap sebelumnya";
  return formatDueIn(stage.dueAt);
}

/** Lencana sisa waktu atau keterlambatan satu langkah kasus. */
export function DeadlineBadge({ stage, className }: { stage: StageDeadline; className?: string }) {
  return (
    <Badge variant={deadlineTone(stage)} className={className}>
      {deadlineText(stage)}
    </Badge>
  );
}

/** Lencana sisa waktu dari satu tanggal batas, mis. untuk kewajiban lapor. */
export function DueBadge({ dueAt, doneAt, className }: { dueAt: string; doneAt?: string; className?: string }) {
  if (doneAt) {
    return (
      <Badge variant="success" className={className}>
        Terkirim
      </Badge>
    );
  }
  const text = formatDueIn(dueAt);
  const overdue = text.startsWith("lewat");
  return (
    <Badge variant={overdue ? "danger" : "warning"} className={className}>
      {text}
    </Badge>
  );
}
