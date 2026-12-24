import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { PayungTahap } from "@/components/features/himayah/payung-tahap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PayungWaktu } from "@/components/ui/payung-waktu";
import { Stepper, type StepState } from "@/components/ui/stepper";
import { formatDateId, formatShortDateId } from "@/lib/formatters";
import {
  PERAN_KASUS_LABEL,
  STATUS_LABEL,
  SUMBER_LABEL,
  statusKasus,
  tahapAktif,
  teksEskalasi,
  teksTenggat,
  type Akses,
  type Kasus,
  type TahapId,
  type TahapStatus,
} from "@/lib/himayah/kasus";
import type { TugasSaya } from "@/lib/himayah/tugas";
import { tempatKasus } from "./kasus-logic";
import { JalurBadge } from "./kasus-shared";

function stepState(tahap: TahapStatus): StepState {
  if (tahap.state === "selesai") return "completed";
  if (tahap.state === "menunggu") return "pending";
  return tahap.overdue ? "attention" : "in_progress";
}

/**
 * Kepala halaman satu kasus: nomornya, tenggat terdekatnya, dan yang berikutnya dikerjakan. Tepi bawahnya tepi payung
 * dengan lima tahap kasus; menekan satu tahap membuka tab tempatnya dikerjakan.
 */
export function KepalaKasus({
  kasus,
  akses,
  tahap,
  tenggat,
  penanggungJawab,
  tugas,
  onTugas,
  onTahap,
  aksi,
}: {
  kasus: Kasus;
  akses: Akses;
  tahap: TahapStatus[];
  /** Tahap terbuka dengan batas paling dekat atau paling lama lewat */
  tenggat: TahapStatus | undefined;
  /** Nama dan lembaga penanggung jawab */
  penanggungJawab: string;
  /** Yang paling mendesak dikerjakan akun ini di kasus ini */
  tugas?: TugasSaya;
  onTugas: () => void;
  onTahap?: (tahap: TahapId) => void;
  aksi?: ReactNode;
}) {
  const status = statusKasus(kasus);
  const tempat = tempatKasus(kasus);
  const eskalasi = teksEskalasi(tenggat);
  const rincian = [
    // Asal laporan bisa menunjuk pelapornya, mis. Satgas PPK pesantren, jadi hanya bagi yang membaca isinya.
    { label: "Diterima", isi: `${formatDateId(kasus.diterimaAt, true)}${akses.isi ? `, ${SUMBER_LABEL[kasus.sumber]}` : ""}` },
    { label: "Penanggung jawab", isi: penanggungJawab },
    { label: "Peran Anda", isi: PERAN_KASUS_LABEL[akses.peran] },
  ];

  return (
    <header>
      <div className="rounded-t-3xl bg-kubah px-5 pt-5 pb-7 text-kubah-teks sm:px-8 sm:pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/kasus"
            className="-ml-2 inline-flex min-h-10 items-center gap-2 rounded-full px-2 text-sm font-medium text-kubah-lembut transition-colors hover:text-kubah-teks focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas"
          >
            <ArrowLeftIcon size={18} />
            <span>
              <span className="max-sm:sr-only">Semua </span>
              <span className="max-sm:capitalize">kasus</span>
            </span>
          </Link>
          {aksi}
        </div>

        <div className="mt-4 grid items-center gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <h1 className="judul text-6xl sm:text-7xl">
              <span className="sr-only">Kasus </span>
              {kasus.id}
            </h1>
            <p className="mt-3 text-lg font-medium text-pretty">
              {tempat.nama}, {tempat.wilayah}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <JalurBadge jalur={kasus.jalur} />
              <Badge variant={STATUS_LABEL[status].tone}>{STATUS_LABEL[status].label}</Badge>
              <FeatureTag ids={[5, 6, 7, 8, 9]} />
            </div>
          </div>

          <div className="flex items-center gap-5 sm:gap-6">
            {tenggat ? <PayungTahap tahap={tenggat} ukuran="xl" className="max-sm:size-24" /> : <PayungWaktu nada={status === "selesai" ? "selesai" : "tenang"} ukuran="xl" className="max-sm:size-24" />}
            <div className="min-w-0 max-w-64">
              {tenggat ? (
                <>
                  <p className="text-sm text-kubah-lembut">{tenggat.langkah}</p>
                  <p className="judul mt-1 text-3xl">{teksTenggat(tenggat)}</p>
                  <p className="mt-1.5 text-sm text-kubah-lembut">{eskalasi ?? `Batas ${formatDateId(tenggat.dueAt, true)}`}</p>
                </>
              ) : (
                <>
                  <p className="judul text-3xl">{status === "selesai" ? "Selesai" : "Pemulihan"}</p>
                  <p className="mt-1.5 text-sm text-kubah-lembut">
                    {kasus.penutupan ? `Ditutup ${formatDateId(kasus.penutupan.at)}` : "Berjalan sampai korban pulih, tanpa batas waktu"}
                  </p>
                </>
              )}
              {tugas ? (
                <Button type="button" variant="secondary" onClick={onTugas} className="mt-4 focus-visible:ring-kubah-teks focus-visible:ring-offset-kubah">
                  {tugas.aksi.label}
                  <span className="sr-only">: {tugas.judul}</span>
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <dl className="mt-7 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
          {rincian.map((item) => (
            <div key={item.label}>
              <dt className="text-xs text-kubah-lembut">{item.label}</dt>
              <dd className="mt-0.5 font-medium text-pretty">{item.isi}</dd>
            </div>
          ))}
        </dl>
      </div>
      {/* Ditarik satu piksel ke atas supaya tepinya menyambung dengan bidang di atasnya. */}
      <Stepper
        label="Tahap kasus"
        variant="kubah"
        active={tahapAktif(tahap)?.id ?? "pulihkan"}
        onSelect={onTahap}
        className="-mt-px"
        steps={tahap.map((item) => ({
          id: item.id,
          label: item.judul,
          shortLabel: item.singkat,
          hint: item.state === "selesai" ? formatDateId(item.doneAt) : teksTenggat(item),
          shortHint: item.state === "selesai" ? formatShortDateId(item.doneAt) : undefined,
          state: stepState(item),
        }))}
      />
    </header>
  );
}
