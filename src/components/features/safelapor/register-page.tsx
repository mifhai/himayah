"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CheckCircleIcon,
  ClockIcon,
  InboxIcon,
  LockIcon,
  PlusIcon,
  SendIcon,
  ShieldCheckIcon,
  StampIcon,
  WarningIcon,
} from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { Progress } from "@/components/ui/progress";
import { ReminderList, type Reminder } from "@/components/ui/reminder-list";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { TextLink } from "@/components/ui/text-link";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useCurrentUser } from "@/lib/auth/current-user";
import {
  CASE_STATUS_LABEL,
  CASE_STATUS_TONE,
  CHANNEL_LABEL,
  ESCALATION_LABEL,
  TERLAPOR_LABEL,
  computeStages,
  currentStage,
  escalationOf,
  isSevere,
  obligationsOf,
  type CaseObligation,
  type CaseRecord,
  type CaseStatus,
  type ChannelId,
  type StageDeadline,
} from "@/lib/himayah/cases";
import { DEMO_NOW_ISO, MS, formatDueIn } from "@/lib/himayah/clock";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { useVisibleCases } from "@/lib/himayah/demo-store";
import { KUALIFIKASI, type KualifikasiId } from "@/lib/himayah/juknis";
import { needsAttention } from "@/lib/himayah/nav-badges";
import type { Role } from "@/lib/himayah/roles";
import { formatDateId, formatNameList, formatPercent, formatTimeId } from "@/lib/formatters";
import { AssignDialog } from "./assign-dialog";
import { kualifikasiOf, memberName, rememberCaseTab, responseState, useHydrated, type CaseTabId } from "./case-logic";
import { CaseSkeleton } from "./case-shared";

interface Row {
  record: CaseRecord;
  stages: StageDeadline[];
  current?: StageDeadline;
  overdue?: StageDeadline;
  obligations: CaseObligation[];
}

type CardFilter = "perlu" | "berjalan" | "berat" | "selesai";
type KualifikasiFilter = KualifikasiId | "belum";

const KUALIFIKASI_TONE: Record<KualifikasiId, "danger" | "severe" | "warning" | "info"> = {
  pidana: "danger",
  "etik-berat": "severe",
  "pelaku-anak": "severe",
  perundungan: "warning",
  "etik-ringan": "info",
};

const STATUS_OPTIONS = (Object.keys(CASE_STATUS_LABEL) as CaseStatus[]).map((value) => ({ value, label: CASE_STATUS_LABEL[value] }));
const KUALIFIKASI_OPTIONS: { value: KualifikasiFilter; label: string }[] = [
  ...KUALIFIKASI.map((item) => ({ value: item.id as KualifikasiFilter, label: item.title })),
  { value: "belum", label: "Belum diasesmen" },
];
/** Laporan langsung ke Kankemenag (LP-8) tidak masuk register pesantren, jadi kanalnya tidak ditawarkan. */
const CHANNEL_OPTIONS = (Object.keys(CHANNEL_LABEL) as ChannelId[])
  .filter((value) => value !== "kankemenag")
  .map((value) => ({ value, label: CHANNEL_LABEL[value] }));

/**
 * Pengingat di atas register, urut menurut yang paling dulu dikerjakan: laporan baru yang belum ditugaskan
 * (keselamatan lebih dahulu), tenggat lewat dengan tingkat eskalasinya, keputusan yang menunggu pimpinan,
 * lalu kewajiban lapor ke Kankemenag dan Kanwil yang jatuh tempo dalam sepekan.
 */
function buildReminders(
  rows: Row[],
  role: Role,
  openCase: (id: string, tab: CaseTabId) => void,
  assign: (record: CaseRecord) => void
): Reminder[] {
  const open = (id: string, tab: CaseTabId) => (
    <Button type="button" size="xs" variant="outline" onClick={() => openCase(id, tab)}>
      Buka
    </Button>
  );
  const list: Reminder[] = [];
  for (const { record, stages } of rows) {
    if (record.status !== "baru" || record.ditugaskan.length > 0) continue;
    const pelindungan = stages.find((stage) => stage.def.id === "pelindungan");
    list.push({
      id: `baru-${record.id}`,
      icon: InboxIcon,
      title: role === "ketua_satgas" ? `Laporan baru ${record.id} belum ditugaskan` : `Laporan baru ${record.id} menunggu penugasan Ketua Satgas`,
      detail: `Diterima ${formatDateId(record.receivedAt, true)} lewat ${CHANNEL_LABEL[record.channel].toLowerCase()}${pelindungan?.dueAt ? `; pelindungan segera ${formatDueIn(pelindungan.dueAt)}` : ""}`,
      action:
        role === "ketua_satgas" ? (
          <Button type="button" size="xs" onClick={() => assign(record)}>
            Tugaskan
          </Button>
        ) : (
          open(record.id, "ringkasan")
        ),
    });
  }
  const late = rows
    .filter((row) => row.overdue && row.record.status !== "selesai")
    .sort((a, b) => Date.parse(a.overdue!.dueAt!) - Date.parse(b.overdue!.dueAt!));
  for (const { record, overdue } of late) {
    const level = escalationOf(overdue, record);
    list.push({
      id: `lewat-${record.id}-${overdue!.def.id}`,
      icon: WarningIcon,
      title: `${overdue!.def.title} ${record.id} ${formatDueIn(overdue!.dueAt!)}`,
      detail: `${level ? ESCALATION_LABEL[level] : "Tenggat lewat"} · batas ${formatDateId(overdue!.dueAt!, true)}`,
      action: open(record.id, overdue!.def.id === "pemeriksaan" || overdue!.def.id === "keputusan" ? "pemeriksaan" : "ringkasan"),
    });
  }
  if (role === "pimpinan") {
    for (const { record, stages } of rows) {
      if (record.status !== "keputusan") continue;
      const keputusan = stages.find((stage) => stage.def.id === "keputusan");
      list.push({
        id: `putus-${record.id}`,
        icon: StampIcon,
        title: `Keputusan ${record.id} menunggu Anda`,
        detail: keputusan?.dueAt ? `Hasil pemeriksaan sudah masuk · batas ${formatDateId(keputusan.dueAt)}, ${formatDueIn(keputusan.dueAt)}` : "Hasil pemeriksaan sudah masuk",
        action: open(record.id, "pemeriksaan"),
      });
    }
  }
  if (role !== "anggota_satgas") {
    const soon = Date.parse(DEMO_NOW_ISO) + 7 * MS.DAY;
    const due = rows
      .flatMap(({ record, obligations }) => obligations.map((obligation) => ({ record, obligation })))
      .filter(({ obligation }) => !obligation.sentAt && Date.parse(obligation.dueAt) <= soon)
      .sort((a, b) => Date.parse(a.obligation.dueAt) - Date.parse(b.obligation.dueAt));
    for (const { record, obligation } of due) {
      list.push({
        id: `lapor-${record.id}-${obligation.id}`,
        icon: SendIcon,
        title: `${obligation.title} ${record.id} jatuh tempo ${formatDateId(obligation.dueAt)}`,
        detail: `${formatDueIn(obligation.dueAt)} · ${obligation.dasar}`,
        action: open(record.id, "pelaporan"),
      });
    }
  }
  return list;
}

export function RegisterPage() {
  return (
    <RoleGate route="/safelapor">
      <RegisterContent />
    </RoleGate>
  );
}

function RegisterContent() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const router = useRouter();
  const cases = useVisibleCases();
  const anggota = user.role === "anggota_satgas";
  const title = anggota ? "Kasus Saya" : "Register Kasus";
  useDocumentTitle(title, "Register Kasus");

  const [card, setCard] = useState<CardFilter | null>(null);
  const [status, setStatus] = useState<FilterValue<CaseStatus>>(FILTER_ALL);
  const [kualifikasi, setKualifikasi] = useState<FilterValue<KualifikasiFilter>>(FILTER_ALL);
  const [kanal, setKanal] = useState<FilterValue<ChannelId>>(FILTER_ALL);
  const [assigning, setAssigning] = useState<CaseRecord | null>(null);

  const rows = useMemo<Row[]>(
    () =>
      cases.map((record) => {
        const stages = computeStages(record, PESANTREN_CALENDAR);
        const overdue = stages
          .filter((stage) => stage.overdue)
          .sort((a, b) => Date.parse(a.dueAt!) - Date.parse(b.dueAt!))[0];
        return {
          record,
          stages,
          current: record.status === "selesai" ? undefined : currentStage(stages),
          overdue,
          obligations: obligationsOf(record, PESANTREN_CALENDAR),
        };
      }),
    [cases]
  );

  const counts = useMemo(() => {
    const responses = cases.map(responseState);
    return {
      perlu: cases.filter(needsAttention).length,
      berjalan: cases.filter((record) => record.status !== "selesai").length,
      berat: cases.filter(isSevere).length,
      selesai: cases.filter((record) => record.status === "selesai").length,
      ya: responses.filter((value) => value === "ya").length,
      tidak: responses.filter((value) => value === "tidak").length,
      menunggu: responses.filter((value) => value === "menunggu").length,
    };
  }, [cases]);

  const filtered = useMemo(
    () =>
      rows.filter(({ record }) => {
        if (card === "perlu") return needsAttention(record);
        if (card === "berjalan") return record.status !== "selesai";
        if (card === "berat") return isSevere(record);
        if (card === "selesai") return record.status === "selesai";
        if (status !== FILTER_ALL && record.status !== status) return false;
        if (kualifikasi !== FILTER_ALL && (record.kualifikasi ?? "belum") !== kualifikasi) return false;
        if (kanal !== FILTER_ALL && record.channel !== kanal) return false;
        return true;
      }),
    [rows, card, status, kualifikasi, kanal]
  );

  const filtersActive = card !== null || status !== FILTER_ALL || kualifikasi !== FILTER_ALL || kanal !== FILTER_ALL;
  const resetFilters = () => {
    setCard(null);
    setStatus(FILTER_ALL);
    setKualifikasi(FILTER_ALL);
    setKanal(FILTER_ALL);
  };
  const pickCard = (next: CardFilter) => {
    setStatus(FILTER_ALL);
    setKualifikasi(FILTER_ALL);
    setKanal(FILTER_ALL);
    setCard((current) => (current === next ? null : next));
  };

  const openCase = (id: string, tab?: CaseTabId) => {
    if (tab) rememberCaseTab(id, tab);
    router.push(`/safelapor/kasus/${id}`);
  };

  const reminders = buildReminders(rows, user.role, openCase, setAssigning);

  const patterns = useMemo(() => {
    const groups = new Map<string, CaseRecord[]>();
    for (const record of cases) {
      const key = record.terlapor.personelId;
      if (!key) continue;
      groups.set(key, [...(groups.get(key) ?? []), record]);
    }
    return [...groups.values()].filter((group) => group.length > 1).map((group) => [...group].sort((a, b) => a.id.localeCompare(b.id)));
  }, [cases]);

  const columns = useMemo<ColumnDef<Row, unknown>[]>(
    () => [
      {
        id: "id",
        accessorFn: (row) => row.record.id,
        header: "Nomor Kasus",
        meta: { headerWrap: true },
        cell: ({ row }) => {
          const record = row.original.record;
          return (
            <div className="space-y-1">
              <span className="font-semibold tabular-nums">{record.id}</span>
              <div className="flex flex-wrap gap-1">
                {record.diteruskanKankemenag ? <Badge variant="info" size="sm">Bersama Kankemenag</Badge> : null}
                {record.imported ? <Badge variant="muted" size="sm">Register kertas</Badge> : null}
              </div>
            </div>
          );
        },
      },
      {
        id: "receivedAt",
        accessorFn: (row) => row.record.receivedAt,
        header: "Diterima",
        cell: ({ row }) => (
          <div className="xl:min-w-32">
            <p className="whitespace-nowrap tabular-nums">{formatDateId(row.original.record.receivedAt)}</p>
            <p className="text-xs text-muted-foreground">
              {formatTimeId(row.original.record.receivedAt)} · {CHANNEL_LABEL[row.original.record.channel]}
            </p>
          </div>
        ),
      },
      {
        id: "ringkasan",
        accessorFn: (row) => row.record.ringkasan,
        header: "Ringkasan",
        enableSorting: false,
        cell: ({ row }) => <p className="line-clamp-2 max-w-64 text-sm xl:min-w-32">{row.original.record.ringkasan}</p>,
      },
      {
        id: "kualifikasi",
        accessorFn: (row) => kualifikasiOf(row.record.kualifikasi)?.title ?? "Belum diasesmen",
        header: "Kualifikasi",
        cell: ({ row }) => {
          const record = row.original.record;
          return record.kualifikasi ? (
            <Badge variant={KUALIFIKASI_TONE[record.kualifikasi]} className="whitespace-normal">
              {kualifikasiOf(record.kualifikasi)?.title}
            </Badge>
          ) : (
            <Badge variant="muted" className="whitespace-normal">Belum diasesmen</Badge>
          );
        },
      },
      {
        id: "langkah",
        accessorFn: (row) => row.current?.def.title ?? "Selesai",
        header: "Langkah Berjalan",
        meta: { headerWrap: true },
        cell: ({ row }) => {
          const { record, current, overdue } = row.original;
          if (!current) {
            return (
              <div>
                <p className="text-sm">Kasus selesai</p>
                <p className="text-xs text-muted-foreground">{record.closedAt ? formatDateId(record.closedAt) : ""}</p>
              </div>
            );
          }
          const level = escalationOf(overdue, record);
          return (
            <div className="space-y-1 xl:min-w-28">
              <p className="text-sm">{current.def.title}</p>
              <DeadlineBadge stage={current} />
              {level ? <p className="text-xs font-medium text-danger">{ESCALATION_LABEL[level]}</p> : null}
            </div>
          );
        },
      },
      {
        id: "status",
        accessorFn: (row) => CASE_STATUS_LABEL[row.record.status],
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={CASE_STATUS_TONE[row.original.record.status]} className="whitespace-normal">
            {CASE_STATUS_LABEL[row.original.record.status]}
          </Badge>
        ),
      },
      {
        id: "petugas",
        accessorFn: (row) => row.record.ditugaskan.map(memberName).join(", "),
        header: "Petugas",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.record.ditugaskan.length ? (
            <p className="text-sm xl:min-w-24">{formatNameList(row.original.record.ditugaskan.map((id) => memberName(id).split(",")[0]!), 3)}</p>
          ) : (
            <Badge variant="warning" className="whitespace-normal">
              Belum ditugaskan
            </Badge>
          ),
      },
    ],
    []
  );

  if (!hydrated) return <CaseSkeleton />;

  const decided = counts.ya + counts.tidak;
  const rate = decided ? (counts.ya / decided) * 100 : null;

  return (
    <>
      <PageHeader
        title={title}
        description={
          anggota
            ? "Kasus yang ditugaskan kepada Anda, dengan langkah dan tenggat berikutnya."
            : "Register rahasia: nomor, tanggal, ringkasan tersamar, kualifikasi, tindakan, dan status setiap laporan."
        }
        titleBadge={<FeatureTag ids={["LP-9", "LP-10", "LP-13"]} />}
        actions={
          user.role !== "pimpinan" ? (
            <Button asChild>
              <Link href="/safelapor/catat">
                <PlusIcon size={16} />
                Catat laporan
              </Link>
            </Button>
          ) : null
        }
      />
      <p className="-mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
        <LockIcon size={14} className="mt-px shrink-0" />
        <span>
          Register terkunci: seluruh register hanya dibuka Ketua Satgas dan pimpinan; anggota Satgas hanya melihat kasus
          yang ditugaskan kepadanya. Identitas korban tidak tampil di daftar ini. <JuknisRef>Bab VIII C1–C2</JuknisRef>
        </span>
      </p>

      <ReminderList reminders={reminders} noun="tugas" storageKey="himayah/safelapor/register-pengingat" />

      <StatGrid>
        <StatCard
          label="Perlu Tindakan"
          value={counts.perlu}
          icon={WarningIcon}
          tone="severe"
          helper="Laporan baru, atau tenggat lewat atau kurang dari 6 jam"
          onClick={counts.perlu ? () => pickCard("perlu") : undefined}
          active={card === "perlu"}
        />
        <StatCard
          label="Sedang Berjalan"
          value={counts.berjalan}
          icon={ClockIcon}
          tone="info"
          helper="Belum dinyatakan selesai"
          onClick={counts.berjalan ? () => pickCard("berjalan") : undefined}
          active={card === "berjalan"}
        />
        <StatCard
          label="Kasus Berat"
          value={counts.berat}
          icon={ShieldCheckIcon}
          tone="danger"
          helper="Etik berat, dugaan pidana, pelaku anak, atau pembalasan"
          onClick={counts.berat ? () => pickCard("berat") : undefined}
          active={card === "berat"}
        />
        <StatCard
          label="Selesai"
          value={counts.selesai}
          icon={CheckCircleIcon}
          tone="done"
          helper="Termasuk yang dipindahkan dari register kertas"
          onClick={counts.selesai ? () => pickCard("selesai") : undefined}
          active={card === "selesai"}
        />
      </StatGrid>

      <Card>
        <CardContent className="grid gap-4 p-4 sm:p-5 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:items-center">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Ditindaklanjuti ≤ 1 × 24 Jam</p>
            <p className="text-2xl font-semibold tabular-nums">{rate === null ? "—" : formatPercent(rate)}</p>
            <Progress value={rate ?? 0} tone={rate !== null && rate < 95 ? "warning" : "success"} label="Laporan ditindaklanjuti dalam 1 × 24 jam" />
            <p className="text-xs text-muted-foreground">Target ≥ 95% (PRD bagian 9)</p>
          </div>
          <div className="space-y-1.5 text-sm">
            <p>
              <span className="font-medium">{counts.ya} dari {decided} laporan</span> mendapat tindakan pelindungan segera
              paling lama 24 jam sesudah diterima
              {counts.tidak ? <>, {counts.tidak} terlambat</> : null}
              {counts.menunggu ? <>; {counts.menunggu} laporan masih dalam batas 24 jam</> : null}.
            </p>
            <p className="text-xs text-muted-foreground">
              Metrik utama HIMAYAH (Tabel 8.1, Responsivitas). Dihitung dari saat tindakan pelindungan pertama dicatat.
              Jumlah laporan tidak dijadikan target turun: kenaikan laporan di tahap awal adalah tanda tumbuhnya
              kepercayaan santri. <JuknisRef>Bab VIII A</JuknisRef>
            </p>
          </div>
        </CardContent>
      </Card>

      {patterns.map((group) => (
        <Alert
          key={group[0]!.id}
          tone="warning"
          icon={WarningIcon}
          title={`Pola: terlapor yang sama di ${group.length} kasus`}
          description={
            <>
              {group.map((record, index) => (
                <span key={record.id}>
                  {index > 0 ? (index === group.length - 1 ? " dan " : ", ") : null}
                  <TextLink href={`/safelapor/kasus/${record.id}`}>{record.id}</TextLink>
                </span>
              ))}{" "}
              melibatkan terlapor yang sama ({TERLAPOR_LABEL[group[0]!.terlapor.kedudukan].toLowerCase()}{" "}
              {group[0]!.terlapor.inisial}). Tinjau bersama: kemungkinan korban lain, pembalasan terhadap pelapor, dan
              kecukupan tindakan sementara. Peringatan ini usulan tinjauan PRD.
            </>
          }
        />
      ))}

      <DataTable
        label={title}
        columns={columns}
        data={filtered}
        stateKey="safelapor/register"
        defaultSorting={[{ id: "receivedAt", desc: true }]}
        searchPlaceholder="Cari nomor kasus atau ringkasan…"
        onRowClick={(row) => openCase(row.record.id)}
        emptyText={anggota ? "Belum ada kasus yang ditugaskan kepada Anda." : "Belum ada laporan di register."}
        onResetFilters={filtersActive ? resetFilters : undefined}
        filters={
          <>
            <FilterSelect
              value={status}
              onChange={(value) => {
                setCard(null);
                setStatus(value);
              }}
              options={STATUS_OPTIONS}
              allLabel="Semua status"
              label="Saring status"
            />
            <FilterSelect
              value={kualifikasi}
              onChange={(value) => {
                setCard(null);
                setKualifikasi(value);
              }}
              options={KUALIFIKASI_OPTIONS}
              allLabel="Semua kualifikasi"
              label="Saring kualifikasi"
              className="lg:w-[220px]"
            />
            <FilterSelect
              value={kanal}
              onChange={(value) => {
                setCard(null);
                setKanal(value);
              }}
              options={CHANNEL_OPTIONS}
              allLabel="Semua kanal"
              label="Saring kanal"
            />
          </>
        }
      />

      <AssignDialog record={assigning} open={assigning !== null} onOpenChange={(open) => !open && setAssigning(null)} />
    </>
  );
}
