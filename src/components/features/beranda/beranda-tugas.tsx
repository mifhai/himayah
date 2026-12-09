"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AlertCircleIcon,
  ClockIcon,
  FileCheckIcon,
  FolderIcon,
  InboxIcon,
  SendIcon,
  UserCheckIcon,
  WarningIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ReminderList, type Reminder } from "@/components/ui/reminder-list";
import { formatDueIn } from "@/lib/himayah/clock";
import {
  computeStages,
  ESCALATION_LABEL,
  escalationOf,
  nextDeadline,
  obligationsOf,
  type CaseRecord,
} from "@/lib/himayah/cases";
import { useSafeguardLive } from "@/components/features/beranda/use-safeguard-live";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { PENILAIAN_2026 } from "@/lib/himayah/demo/safeindeks";
import { KANAL_PESANTREN } from "@/lib/himayah/demo/safeguard";
import { DEMO_NOW_ISO, MS } from "@/lib/himayah/clock";
import type { Role } from "@/lib/himayah/roles";

function openLink(href: string, label = "Buka") {
  return (
    <Button asChild size="xs" variant="outline">
      <Link href={href}>{label}</Link>
    </Button>
  );
}

/** Pengingat kasus: belum ditugaskan, tenggat lewat beserta eskalasinya, tenggat dekat, dan kewajiban lapor. */
function caseReminders(cases: CaseRecord[], role: Role): Reminder[] {
  const list: Reminder[] = [];
  for (const record of cases) {
    if (record.status === "selesai") continue;
    const href = `/safelapor/kasus/${record.id}`;
    if (record.ditugaskan.length === 0 && role === "ketua_satgas") {
      list.push({
        id: `${record.id}-tugas`,
        icon: InboxIcon,
        title: `Laporan baru ${record.id} belum ditugaskan`,
        detail: "Tugaskan anggota Satgas supaya pelindungan segera dimulai",
        action: openLink(href, "Tugaskan"),
      });
    }
    const stages = computeStages(record, PESANTREN_CALENDAR);
    const next = nextDeadline(stages);
    if (next && (next.overdue || next.dueSoon) && next.dueAt) {
      const escalation = escalationOf(next, record);
      list.push({
        id: `${record.id}-tenggat`,
        icon: next.overdue ? WarningIcon : ClockIcon,
        title: `${record.id}: ${next.def.title.toLowerCase()} ${formatDueIn(next.dueAt)}`,
        detail: escalation ? ESCALATION_LABEL[escalation] : `Tenggat ${next.def.tenggat}`,
        action: openLink(href),
      });
    }
    if (role === "ketua_satgas" || role === "pimpinan") {
      for (const obligation of obligationsOf(record, PESANTREN_CALENDAR)) {
        if (obligation.sentAt) continue;
        list.push({
          id: `${record.id}-${obligation.id}`,
          icon: SendIcon,
          title: `${record.id}: ${obligation.title.toLowerCase()} ${formatDueIn(obligation.dueAt)}`,
          detail: obligation.dasar,
          action: openLink(href),
        });
      }
    }
  }
  // Yang paling mendesak di atas: lewat tenggat dulu, lalu yang tanpa tenggat (belum ditugaskan), lalu sisanya.
  return list.sort((a, b) => rank(a) - rank(b));
}

function rank(reminder: Reminder): number {
  if (reminder.icon === WarningIcon) return 0;
  if (reminder.icon === InboxIcon) return 1;
  if (reminder.icon === ClockIcon) return 2;
  return 3;
}

/** Daftar tugas di Beranda menurut peran; baris pertama selalu yang paling dulu dikerjakan. */
export function BerandaTugas({ role, cases }: { role: Role; cases: CaseRecord[] }) {
  const live = useSafeguardLive();
  const reminders = useMemo(() => {
    const list: Reminder[] = [];
    if (role === "ketua_satgas" || role === "anggota_satgas" || role === "pimpinan") {
      list.push(...caseReminders(cases, role));
    }
    if (role === "ketua_satgas") {
      const daysSinceOpen = (iso: string) => Math.floor((Date.parse(DEMO_NOW_ISO) - Date.parse(`${iso}T09:00:00+07:00`)) / MS.DAY);
      for (const kotak of KANAL_PESANTREN.kotak) {
        const days = daysSinceOpen(kotak.dibukaTerakhir);
        if (days > 7) {
          list.push({
            id: `kotak-${kotak.id}`,
            icon: AlertCircleIcon,
            title: `Kotak pengaduan ${kotak.lokasi.toLowerCase()} belum dibuka ${days} hari`,
            detail: "Dibuka berkala oleh dua anggota Satgas",
            action: openLink("/safelapor/kanal"),
          });
        }
      }
    }
    if (role === "pimpinan") {
      const pending = live.tataTertibPending;
      if (pending > 0) {
        list.push({
          id: "tata-tertib",
          icon: FileCheckIcon,
          title: `${pending} revisi tata tertib menunggu pengesahan Anda`,
          detail: "Langkah awal Bab IX huruf a",
          action: openLink("/safeguard/tata-tertib"),
        });
      }
      if (live.kebijakan.status !== "ditetapkan") {
        const kurang = 10 - live.kebijakan.unsurTerisi;
        list.push({
          id: "kebijakan",
          icon: FileCheckIcon,
          title: "Kebijakan Pelindungan Santri belum ditetapkan",
          detail: kurang > 0 ? `${kurang} unsur belum terisi; tetapkan dengan SK pimpinan` : "Semua unsur terisi; tetapkan dengan SK pimpinan",
          action: openLink("/safeguard/kebijakan"),
        });
      }
    }
    if (role === "operator") {
      const kodeEtik = live.kodeEtik;
      if (kodeEtik.unsigned > 0) {
        list.push({
          id: "kode-etik",
          icon: FileCheckIcon,
          title: `${kodeEtik.unsigned} personel belum menandatangani kode etik`,
          detail: `Termasuk ${kodeEtik.thirdParty - kodeEtik.thirdPartySigned} pihak ketiga`,
          action: openLink("/safeguard/kode-etik"),
        });
      }
      for (const person of live.pendingPakta) {
        list.push({
          id: `rekrutmen-${person.id}`,
          icon: UserCheckIcon,
          title: `${person.nama} bertugas sebelum menandatangani pakta`,
          detail: "Rekrutmen aman langkah 6 harus selesai sebelum mulai bertugas",
          action: openLink("/safeguard/rekrutmen"),
        });
      }
      const expiring = live.personel.filter(
        (person) => person.skckBerlakuSampai && Date.parse(person.skckBerlakuSampai) - Date.parse(DEMO_NOW_ISO) < 30 * MS.DAY
      );
      for (const person of expiring) {
        list.push({
          id: `skck-${person.id}`,
          icon: ClockIcon,
          title: `SKCK ${person.nama} berakhir dalam 30 hari`,
          action: openLink("/safeguard/personel"),
        });
      }
      const unconfirmed = PENILAIAN_2026.answers.filter((answer) => !answer.dikonfirmasi).length;
      list.push({
        id: "safeindeks",
        icon: FolderIcon,
        title: `${unconfirmed} pernyataan SAFEINDEKS belum dikonfirmasi tim`,
        detail: "Jawaban otomatis tetap harus dikonfirmasi",
        action: openLink("/safeindeks"),
      });
    }
    return list;
  }, [role, cases, live]);

  if (reminders.length === 0) return null;
  return <ReminderList reminders={reminders} noun="tugas" collapsedCount={4} storageKey={`beranda/tugas/${role}`} />;
}
