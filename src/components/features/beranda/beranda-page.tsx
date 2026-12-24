"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AlertCircleIcon, ClockIcon, FolderIcon, PlusIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { PayungTahap } from "@/components/features/himayah/payung-tahap";
import { kunciTabKasus, tempatKasus, useHydrated } from "@/components/features/kasus/kasus-logic";
import { JalurBadge, KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { IconBox } from "@/components/ui/icon-box";
import { PayungWaktu } from "@/components/ui/payung-waktu";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser, type CurrentUser } from "@/lib/auth/current-user";
import { formatDayId, formatNumber, formatTimeId } from "@/lib/formatters";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { statusAkun } from "@/lib/himayah/demo/lembaga";
import { useBelumMenyatakan, useDirektori, useKasusTerlihat, type KasusTerlihat } from "@/lib/himayah/demo-store";
import { PERAN_KASUS_LABEL, statusKasus, teksTenggat } from "@/lib/himayah/kasus";
import { lembagaAktif } from "@/lib/himayah/lembaga";
import { isKoordinatorKemenag, isSatgas } from "@/lib/himayah/roles";
import { batasDekat, tahapDitulis, tugasSaya, type TugasSaya } from "@/lib/himayah/tugas";
import { writeSessionState } from "@/lib/session-state";
import { cn } from "@/lib/utils";
import { DaftarTugas, type BarisTugas } from "./daftar-tugas";
import { PanelJam } from "./panel-jam";
import { PetaTahap } from "./peta-tahap";

/** Halaman pertama sesudah masuk: yang harus dikerjakan sekarang, lalu kasusnya. Pemantau langsung melihat Angka. */
export function BerandaPage({ angka }: { angka: ReactNode }) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  if (!hydrated) return <KasusSkeleton />;
  if (user.role === "pemantau") return <>{angka}</>;
  return isSatgas(user) ? <BerandaSatgas user={user} /> : <BerandaAdmin user={user} />;
}

const KATA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];
const kata = (jumlah: number) => KATA[jumlah] ?? formatNumber(jumlah);
const kalimat = (teks: string) => `${teks.charAt(0).toUpperCase()}${teks.slice(1)}.`;

/** Judul Beranda menyebut keadaannya, supaya yang dibaca pertama langsung yang perlu dikerjakan. */
function judulSatgas(tugas: TugasSaya[], laporan: number): string {
  const lain = tugas.length - laporan;
  const lewat = tugas.filter((item) => item.tingkat === "lewat" && item.aksi.href !== "/laporan").length;
  if (!tugas.length) return "Tidak ada yang menunggu Anda.";
  if (laporan) {
    return [lewat ? `${kata(lewat)} tenggat lewat` : lain ? `${kata(lain)} hal menunggu Anda` : null, `${kata(laporan)} laporan belum punya petugas`]
      .flatMap((bagian) => (bagian ? [kalimat(bagian)] : []))
      .join(" ");
  }
  if (lewat) return lewat === lain ? kalimat(`${kata(lewat)} hal sudah lewat batas`) : `${kalimat(`${kata(lewat)} hal sudah lewat batas`)} ${kalimat(`${kata(lain - lewat)} lagi menunggu`)}`;
  return kalimat(`${kata(lain)} hal menunggu Anda`);
}

function KepalaBeranda({ judul, lembaga, fitur, aksi }: { judul: string; lembaga: string; fitur: ReactNode; aksi?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="max-w-3xl">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>
            {formatDayId(DEMO_NOW_ISO)}, {formatTimeId(DEMO_NOW_ISO)}
          </span>
          {fitur}
        </p>
        <h1 className="judul mt-3 text-[2.5rem] sm:text-6xl">{judul}</h1>
        <p className="mt-4 text-base text-muted-foreground">{lembaga}</p>
      </div>
      {aksi}
    </div>
  );
}

function jadiBaris(tugas: TugasSaya): BarisTugas {
  return {
    id: tugas.id,
    tanda: tugas.tenggat ? <PayungTahap tahap={tugas.tenggat} /> : <PayungWaktu nada={tugas.tingkat === "biasa" ? "tenang" : "segera"} />,
    judul: tugas.judul,
    detail: tugas.detail,
    lewat: tugas.tingkat === "lewat",
    aksi: (
      <Button asChild variant={tugas.tingkat === "biasa" ? "outline" : "default"}>
        <Link href={tugas.aksi.href} onClick={() => tugas.aksi.tab && writeSessionState(kunciTabKasus(tugas.kasusId), tugas.aksi.tab)}>
          {tugas.aksi.label}
          <span className="sr-only">: {tugas.judul}</span>
        </Link>
      </Button>
    ),
  };
}

function KasusAnda({ daftar }: { daftar: KasusTerlihat[] }) {
  return (
    <section aria-label="Kasus Anda">
      <SectionHeader title="Kasus Anda" description="Kasus yang menunjuk atau mengundang Anda." />
      {daftar.length ? (
        <ul className="mt-5 grid grid-cols-1 gap-3 xl:grid-cols-2">
          {daftar.map(({ kasus, akses }) => {
            const tahap = tahapDitulis(kasus);
            return (
              <li key={kasus.id}>
                <Link
                  href={`/kasus/${kasus.id}`}
                  className="flex h-full items-start gap-4 rounded-2xl bg-card p-4 ring-2 ring-transparent transition-shadow ring-inset hover:ring-foreground/20 focus-visible:outline-none focus-visible:ring-ring sm:p-5"
                >
                  <PayungTahap tahap={tahap} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="judul text-xl tracking-[-0.025em]">{kasus.id}</span>
                      <JalurBadge jalur={kasus.jalur} />
                    </span>
                    <span className="mt-1 block text-sm font-medium">{tempatKasus(kasus).nama}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{PERAN_KASUS_LABEL[akses.peran]}</span>
                    {tahap ? (
                      <span className={cn("mt-2 block text-sm", tahap.overdue ? "font-medium text-danger" : "text-muted-foreground")}>
                        {tahap.judul}, {teksTenggat(tahap)}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <Card className="mt-5">
          <EmptyState icon={FolderIcon}>Belum ada kasus yang menunjuk atau mengundang Anda.</EmptyState>
        </Card>
      )}
    </section>
  );
}

function BerandaSatgas({ user }: { user: CurrentUser }) {
  const terlihat = useKasusTerlihat(user);
  const belumMenyatakan = useBelumMenyatakan(user.id);
  const tugas = tugasSaya(terlihat, user, belumMenyatakan);
  const kemenag = isKoordinatorKemenag(user);

  const terbuka = terlihat.filter(({ kasus }) => statusKasus(kasus) === "berjalan" || statusKasus(kasus) === "baru");
  const laporan = tugas.filter((item) => item.aksi.href === "/laporan").length;
  const dipegang = terbuka.filter(({ kasus, akses }) => statusKasus(kasus) === "berjalan" && akses.peran !== "koordinator-kemenag" && akses.peran !== "pencatat");

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 items-start gap-x-8 gap-y-8 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="space-y-8">
          <KepalaBeranda judul={judulSatgas(tugas, laporan)} lembaga={user.lembaga.nama} fitur={<FeatureTag ids={[6]} />} />
          {tugas.length ? (
            <DaftarTugas label={`${tugas.length} tugas`} tugas={tugas.map(jadiBaris)} />
          ) : (
            <div className="flex items-center gap-5 rounded-3xl bg-card p-5 sm:p-6">
              <PayungWaktu nada="selesai" ukuran="lg" />
              <p className="max-w-md text-base text-pretty text-muted-foreground">
                Tugas baru muncul di sini, dan Anda diberi tahu lewat WhatsApp tanpa rincian kasus.
              </p>
            </div>
          )}
          <Button asChild variant="outline">
            <Link href="/laporan/catat">
              <PlusIcon size={18} />
              Catat laporan
            </Link>
          </Button>
        </div>
        <PanelJam batas={batasDekat(terlihat, demoNow())} now={demoNow()} />
      </div>

      {kemenag ? <PetaTahap daftar={terbuka} /> : null}
      {dipegang.length || !kemenag ? <KasusAnda daftar={dipegang} /> : null}
    </div>
  );
}

/** Beranda admin Ditjen: lembaga dan akun yang perlu dibereskan. Kasus tidak disebut sama sekali. */
function BerandaAdmin({ user }: { user: CurrentUser }) {
  const { lembaga, akun, lembagaById } = useDirektori();
  const belumPerjanjian = lembaga.filter((item) => !lembagaAktif(item));
  const tanpaDuaLangkah = akun.filter((item) => statusAkun(item, lembagaById(item.lembagaId)) === "tanpa-dua-langkah");
  const aktif = akun.filter((item) => statusAkun(item, lembagaById(item.lembagaId)) === "aktif").length;
  const buka = (
    <Button asChild variant="outline">
      <Link href="/pengaturan/akun">Buka</Link>
    </Button>
  );
  const tugas: BarisTugas[] = [
    ...belumPerjanjian.map((item) => ({
      id: item.id,
      tanda: <IconBox icon={AlertCircleIcon} tone="warning" size="xl" />,
      judul: `Perjanjian dengan ${item.nama} belum ditandatangani`,
      detail: "Akunnya belum bisa dipakai.",
      aksi: buka,
    })),
    ...tanpaDuaLangkah.map((item) => ({
      id: item.id,
      tanda: <IconBox icon={ClockIcon} tone="warning" size="xl" />,
      judul: `${item.nama} belum memasang verifikasi dua langkah`,
      detail: lembagaById(item.lembagaId)?.nama,
      aksi: buka,
    })),
  ];
  const judul = [
    belumPerjanjian.length ? `${kata(belumPerjanjian.length)} perjanjian belum ditandatangani` : null,
    tanpaDuaLangkah.length ? `${kata(tanpaDuaLangkah.length)} akun belum aman` : null,
  ].flatMap((bagian) => (bagian ? [kalimat(bagian)] : []));

  return (
    <div className="space-y-8">
      <KepalaBeranda
        judul={judul.join(" ") || "Semua lembaga dan akun siap."}
        lembaga={`${user.roleLabel}, mengelola lembaga dan akun tanpa akses ke kasus`}
        fitur={<FeatureTag ids={[12]} />}
      />
      {tugas.length ? <DaftarTugas label={`${tugas.length} hal yang perlu dibereskan`} tugas={tugas} /> : null}
      <StatGrid columns={3}>
        <StatCard label="Lembaga" value={lembaga.length} helper={`${lembaga.length - belumPerjanjian.length} sudah bisa dipakai`} />
        <StatCard label="Akun aktif" value={aktif} helper={`Dari ${akun.length} akun terdaftar`} />
        <StatCard label="Menunggu perjanjian" value={belumPerjanjian.length} helper="Lembaga di luar Kemenag" />
      </StatGrid>
    </div>
  );
}
