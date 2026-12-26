"use client";

import Link from "next/link";
import { useState } from "react";
import { PlusIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { PayungTahap } from "@/components/features/himayah/payung-tahap";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { tempatKasus, useHydrated } from "@/components/features/kasus/kasus-logic";
import { JalurBadge, KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PayungWaktu } from "@/components/ui/payung-waktu";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { catatJejak, kasusSepesantren, useSemuaKasus } from "@/lib/himayah/demo-store";
import { SUMBER_LABEL, TERLAPOR_LABEL, statusKasus, tahapKasus, teksEskalasi, teksTenggat, usulJalur, type Kasus, type TahapStatus } from "@/lib/himayah/kasus";
import { cn } from "@/lib/utils";
import { TandaBahayaBadges } from "./isi-laporan";
import { TerimaDialog } from "./terima-dialog";

export function LaporanMasukPage() {
  return (
    <RoleGate route="/laporan">
      <LaporanMasuk />
    </RoleGate>
  );
}

/** Satu batas waktu laporan: payungnya, namanya, dan sisa waktunya. */
function Batas({ label, tahap, catatan }: { label: string; tahap: TahapStatus; catatan?: string | null }) {
  return (
    <li className="flex items-center gap-3">
      <PayungTahap tahap={tahap} />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("text-base leading-snug font-semibold", tahap.overdue && "text-danger")}>{teksTenggat(tahap)}</p>
        {catatan ? <p className="text-xs text-danger">{catatan}</p> : null}
      </div>
    </li>
  );
}

function KartuLaporan({ kasus, serupa, onBuka }: { kasus: Kasus; serupa: Kasus[]; onBuka: () => void }) {
  const tempat = tempatKasus(kasus);
  const tahap = tahapKasus(kasus);
  const terima = tahap.find((item) => item.id === "terima")!;
  const lindungi = tahap.find((item) => item.id === "lindungi")!;
  return (
    <article aria-labelledby={`laporan-${kasus.id}`} className="grid gap-x-10 gap-y-6 rounded-3xl bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 id={`laporan-${kasus.id}`} className="judul text-2xl">
            {kasus.id}
          </h2>
          <JalurBadge jalur={usulJalur(kasus).jalur} />
          <TandaBahayaBadges kasus={kasus} />
        </div>
        <p className="mt-3 max-w-2xl text-lg leading-snug font-medium text-pretty">{kasus.ringkasan}</p>
        <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Pesantren</dt>
            <dd className="font-medium">
              {tempat.nama}, {tempat.wilayah}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Terlapor</dt>
            <dd className="font-medium">{TERLAPOR_LABEL[kasus.terlapor.kedudukan]}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Diterima</dt>
            <dd className="font-medium">{formatDateId(kasus.diterimaAt, true)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Datang lewat</dt>
            <dd className="font-medium">{SUMBER_LABEL[kasus.sumber]}</dd>
          </div>
          {serupa.length ? (
            <div>
              <dt className="text-xs text-muted-foreground">Kasus lain dari pesantren ini</dt>
              <dd className="flex flex-wrap gap-1.5 pt-0.5">
                {serupa.map((item) => (
                  <Badge key={item.id} variant="info">
                    {item.pesantrenId === kasus.pesantrenId ? item.id : `${item.id}, ${tempatKasus(item).nama}`}
                  </Badge>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="flex flex-col gap-5 max-lg:border-t max-lg:border-border max-lg:pt-5">
        <ul aria-label="Batas waktu" className="grid gap-4 max-lg:sm:grid-cols-2">
          <Batas label="Tunjuk petugas" tahap={terima} catatan={teksEskalasi(terima)} />
          <Batas label="Korban harus aman" tahap={lindungi} />
        </ul>
        <Button type="button" size="lg" onClick={onBuka} className="mt-auto w-full sm:max-lg:w-auto sm:max-lg:self-start">
          Baca dan tugaskan
          <span className="sr-only"> {kasus.id}</span>
        </Button>
      </div>
    </article>
  );
}

/**
 * Laporan yang belum punya penanggung jawab (PRD bagian 5, fitur 4). Yang paling lama menunggu di atas. Tidak ada
 * tombol tolak: laporan hanya bisa ditugaskan atau digabung ke kasus yang sama.
 */
function LaporanMasuk() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const semua = useSemuaKasus();
  const [dibuka, setDibuka] = useState<string | null>(null);

  if (!hydrated) return <KasusSkeleton />;
  const baru = semua.filter((kasus) => statusKasus(kasus) === "baru").sort((a, b) => Date.parse(a.diterimaAt) - Date.parse(b.diterimaAt));
  const aktif = baru.find((kasus) => kasus.id === dibuka);

  // Dialognya menampilkan nama dan cerita pelapor, jadi pembukaannya dicatat seperti membuka kasus.
  const buka = (id: string) => {
    catatJejak({ akunId: user.id, kasusId: id, aksi: "buka" });
    setDibuka(id);
  };

  return (
    <>
      <PageHeader
        title="Laporan Masuk"
        description="Tunjuk penanggung jawab pada hari laporan diterima. Yang paling lama menunggu ada di atas."
        titleBadge={<FeatureTag ids={[4]} />}
        actions={
          <Button asChild variant="outline">
            <Link href="/laporan/catat">
              <PlusIcon size={18} />
              Catat laporan
            </Link>
          </Button>
        }
      />
      {baru.length ? (
        <ul className="space-y-4">
          {baru.map((kasus) => (
            <li key={kasus.id}>
              <KartuLaporan kasus={kasus} serupa={kasusSepesantren(semua, kasus)} onBuka={() => buka(kasus.id)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-card px-6 py-14 text-center">
          <PayungWaktu nada="selesai" ukuran="xl" />
          <div>
            <h2 className="judul text-3xl">Semua laporan sudah punya penanggung jawab.</h2>
            <p className="mx-auto mt-3 max-w-lg text-base text-pretty text-muted-foreground">
              Laporan baru dari formulir HIMAYAH muncul di sini sendiri. Yang datang lewat Telepontren, SAPA 129, atau satgas lain dicatat petugas.
            </p>
          </div>
        </div>
      )}
      {aktif ? <TerimaDialog key={aktif.id} kasus={aktif} user={user} onClose={() => setDibuka(null)} /> : null}
    </>
  );
}
