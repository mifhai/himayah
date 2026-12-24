"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AlertCircleIcon, CheckCircleIcon, ClockIcon, FolderIcon, InboxIcon, PlusIcon, ShieldCheckIcon, UsersIcon, WarningIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { kunciTabKasus, tempatKasus, useHydrated } from "@/components/features/kasus/kasus-logic";
import { JalurBadge, KasusSkeleton, Muted } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ReminderList, type Reminder } from "@/components/ui/reminder-list";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser, type CurrentUser } from "@/lib/auth/current-user";
import { statusAkun } from "@/lib/himayah/demo/lembaga";
import { useBelumMenyatakan, useDirektori, useKasusTerlihat, type KasusTerlihat } from "@/lib/himayah/demo-store";
import { PERAN_KASUS_LABEL, statusKasus, tahapKasus, usulJalur } from "@/lib/himayah/kasus";
import { lembagaAktif } from "@/lib/himayah/lembaga";
import { isKoordinatorKemenag, isSatgas } from "@/lib/himayah/roles";
import { tahapDitulis, tugasSaya, type TugasSaya } from "@/lib/himayah/tugas";
import { writeSessionState } from "@/lib/session-state";

const IKON_TUGAS = { lewat: WarningIcon, segera: AlertCircleIcon, biasa: ClockIcon } as const;

function jadiPengingat(tugas: TugasSaya): Reminder {
  return {
    id: tugas.id,
    icon: IKON_TUGAS[tugas.tingkat],
    title: tugas.judul,
    detail: tugas.detail,
    action: (
      <Button asChild size="xs" variant="outline">
        <Link href={tugas.aksi.href} onClick={() => tugas.aksi.tab && writeSessionState(kunciTabKasus(tugas.kasusId), tugas.aksi.tab)}>
          {tugas.aksi.label}
        </Link>
      </Button>
    ),
  };
}

/** Halaman pertama sesudah masuk: yang harus dikerjakan sekarang, lalu kasusnya. Pemantau langsung melihat Angka. */
export function BerandaPage({ angka }: { angka: ReactNode }) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  if (!hydrated) return <KasusSkeleton />;
  if (user.role === "pemantau") return <>{angka}</>;
  return isSatgas(user) ? <BerandaSatgas user={user} /> : <BerandaAdmin user={user} />;
}

function BarisKasus({ item }: { item: KasusTerlihat }) {
  const { kasus, akses } = item;
  const tempat = tempatKasus(kasus);
  const tahap = tahapDitulis(kasus);
  return (
    <li>
      <Link href={`/kasus/${kasus.id}`} className="-mx-2 flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="min-w-0 space-y-0.5">
          <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
            {kasus.id} · {tempat.nama}
            <JalurBadge jalur={kasus.jalur} size="sm" />
          </span>
          <Muted>
            {PERAN_KASUS_LABEL[akses.peran]}
            {tahap ? ` · tahap ${tahap.judul}` : ""}
          </Muted>
        </span>
        {tahap ? <DeadlineBadge tahap={tahap} /> : null}
      </Link>
    </li>
  );
}

function BerandaSatgas({ user }: { user: CurrentUser }) {
  const terlihat = useKasusTerlihat(user);
  const belumMenyatakan = useBelumMenyatakan(user.id);
  const tugas = tugasSaya(terlihat, user, belumMenyatakan);
  const kemenag = isKoordinatorKemenag(user);

  const berjalan = terlihat.filter(({ kasus }) => statusKasus(kasus) === "berjalan");
  const baru = terlihat.filter(({ kasus }) => statusKasus(kasus) === "baru");
  const lewat = berjalan.filter(({ kasus }) => tahapKasus(kasus).some((item) => item.overdue));
  const berat = [...berjalan, ...baru].filter(({ kasus }) => (kasus.jalur ?? usulJalur(kasus).jalur) === "berat");
  const dipegang = berjalan.filter(({ akses }) => akses.peran !== "koordinator-kemenag" && akses.peran !== "pencatat");

  return (
    <>
      <PageHeader
        title="Beranda"
        description={user.lembaga.nama}
        titleBadge={<FeatureTag ids={[6]} />}
        actions={
          <Button asChild variant="outline">
            <Link href="/laporan/catat">
              <PlusIcon size={16} />
              Catat laporan
            </Link>
          </Button>
        }
      />

      {tugas.length ? (
        <ReminderList reminders={tugas.map(jadiPengingat)} noun="tugas" collapsedCount={5} storageKey={`beranda/tugas/${user.id}`} />
      ) : (
        <Card>
          <EmptyState icon={CheckCircleIcon} title="Tidak ada yang menunggu Anda" className="p-8">
            Tugas baru muncul di sini, dan Anda diberi tahu lewat WhatsApp tanpa rincian kasus.
          </EmptyState>
        </Card>
      )}

      {kemenag ? (
        <StatGrid>
          <StatCard label="Belum Ditugaskan" value={baru.length} icon={InboxIcon} tone={baru.length ? "severe" : "success"} helper="Laporan tanpa penanggung jawab" />
          <StatCard label="Lewat Tenggat" value={lewat.length} icon={WarningIcon} tone={lewat.length ? "danger" : "success"} helper="Kasus dengan tahap yang terlambat" />
          <StatCard label="Kasus Berjalan" value={berjalan.length} icon={FolderIcon} tone="info" helper="Sudah punya penanggung jawab" />
          <StatCard label="Jalur Berat" value={berat.length} icon={ShieldCheckIcon} tone="danger" helper="Termasuk laporan yang belum ditugaskan" />
        </StatGrid>
      ) : null}

      {dipegang.length || !kemenag ? (
        <Card>
          <CardHeading icon={FolderIcon} title="Kasus Anda" description="Kasus yang menunjuk atau mengundang Anda." />
          <CardContent>
            {dipegang.length ? (
              <ul className="divide-y divide-border/60">
                {dipegang.map((item) => (
                  <BarisKasus key={item.kasus.id} item={item} />
                ))}
              </ul>
            ) : (
              <EmptyState icon={FolderIcon}>Belum ada kasus yang menunjuk atau mengundang Anda.</EmptyState>
            )}
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}

/** Beranda admin Ditjen: lembaga dan akun yang perlu dibereskan. Kasus tidak disebut sama sekali. */
function BerandaAdmin({ user }: { user: CurrentUser }) {
  const { lembaga, akun, lembagaById } = useDirektori();
  const belumPerjanjian = lembaga.filter((item) => !lembagaAktif(item));
  const tanpaDuaLangkah = akun.filter((item) => statusAkun(item, lembagaById(item.lembagaId)) === "tanpa-dua-langkah");
  const aktif = akun.filter((item) => statusAkun(item, lembagaById(item.lembagaId)) === "aktif").length;
  const buka = (
    <Button asChild size="xs" variant="outline">
      <Link href="/pengaturan/akun">Buka</Link>
    </Button>
  );
  const pengingat: Reminder[] = [
    ...belumPerjanjian.map((item) => ({ id: item.id, icon: AlertCircleIcon, title: `Perjanjian dengan ${item.nama} belum ditandatangani`, detail: "Akunnya belum bisa dipakai", action: buka })),
    ...tanpaDuaLangkah.map((item) => ({ id: item.id, icon: ClockIcon, title: `${item.nama} belum memasang verifikasi dua langkah`, action: buka })),
  ];
  return (
    <>
      <PageHeader title="Beranda" description={`${user.roleLabel} · mengelola lembaga dan akun, tanpa akses ke kasus`} titleBadge={<FeatureTag ids={[12]} />} />
      <ReminderList reminders={pengingat} noun="hal" storageKey="beranda/tugas/admin" />
      <StatGrid columns={3}>
        <StatCard label="Lembaga" value={lembaga.length} icon={UsersIcon} tone="info" helper={`${lembaga.length - belumPerjanjian.length} sudah bisa dipakai`} />
        <StatCard label="Akun Aktif" value={aktif} icon={CheckCircleIcon} tone="success" helper={`Dari ${akun.length} akun terdaftar`} />
        <StatCard label="Menunggu Perjanjian" value={belumPerjanjian.length} icon={ClockIcon} tone={belumPerjanjian.length ? "warning" : "success"} helper="Lembaga di luar Kemenag" />
      </StatGrid>
    </>
  );
}
