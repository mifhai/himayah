import { useMemo } from "react";
import { computeStages, nextDeadline, type CaseRecord } from "@/lib/himayah/cases";
import { NOTIFICATIONS } from "@/lib/himayah/demo/notifications";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { LAPORAN_LANGSUNG_CONTOH } from "@/lib/himayah/demo/wilayah";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { casesVisibleTo, useAllCases } from "@/lib/himayah/demo-store";
import type { Role } from "@/lib/himayah/roles";
import type { NavBadgeKey } from "@/lib/constants/navigation";

/** Kasus yang perlu ditindak sekarang: baru, atau tenggat berikutnya lewat atau kurang dari 6 jam. */
export function needsAttention(record: CaseRecord): boolean {
  if (record.status === "selesai") return false;
  if (record.status === "baru") return true;
  const next = nextDeadline(computeStages(record, PESANTREN_CALENDAR));
  return !!next && (next.overdue || next.dueSoon);
}

/** Angka lencana menu samping untuk satu peran. */
export function useNavBadges(role: Role): Partial<Record<NavBadgeKey, number>> {
  const cases = useAllCases();
  return useMemo(() => {
    const visible = casesVisibleTo(cases, DEMO_USERS[role]);
    return {
      kasus: visible.filter(needsAttention).length,
      "laporan-langsung":
        role === "kankemenag"
          ? [...cases, ...LAPORAN_LANGSUNG_CONTOH].filter((record) => record.diteruskanKankemenag && record.status !== "selesai").length
          : 0,
      notifikasi: NOTIFICATIONS[role].filter((item) => item.unread).length,
    };
  }, [cases, role]);
}
