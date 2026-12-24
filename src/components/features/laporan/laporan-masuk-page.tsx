"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircleIcon, PlusIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { tempatKasus, useHydrated } from "@/components/features/kasus/kasus-logic";
import { JalurBadge, KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId, lowerFirst } from "@/lib/formatters";
import { catatJejak, kasusSepesantren, useSemuaKasus } from "@/lib/himayah/demo-store";
import { SUMBER_LABEL, TERLAPOR_LABEL, statusKasus, tahapKasus, teksEskalasi, usulJalur, type Kasus } from "@/lib/himayah/kasus";
import { TandaBahayaBadges } from "./isi-laporan";
import { TerimaDialog } from "./terima-dialog";

export function LaporanMasukPage() {
  return (
    <RoleGate route="/laporan">
      <LaporanMasuk />
    </RoleGate>
  );
}

function KartuLaporan({ kasus, serupa, onBuka }: { kasus: Kasus; serupa: Kasus[]; onBuka: () => void }) {
  const tempat = tempatKasus(kasus);
  const tahap = tahapKasus(kasus);
  const terima = tahap.find((item) => item.id === "terima")!;
  const lindungi = tahap.find((item) => item.id === "lindungi")!;
  const eskalasi = teksEskalasi(terima);
  return (
    <Card>
      <CardContent className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <JalurBadge jalur={usulJalur(kasus).jalur} />
            <TandaBahayaBadges kasus={kasus} />
            {serupa.length ? <Badge variant="info">Ada kasus lain dari pesantren ini</Badge> : null}
          </div>
          <h2 className="text-base font-semibold">
            {kasus.id} · {tempat.nama}
          </h2>
          <p className="text-sm">{kasus.ringkasan}</p>
          <p className="text-xs text-muted-foreground">
            {[tempat.wilayah, SUMBER_LABEL[kasus.sumber], `diterima ${formatDateId(kasus.diterimaAt, true)}`, `terlapor ${lowerFirst(TERLAPOR_LABEL[kasus.terlapor.kedudukan])}`].join(" · ")}
          </p>
        </div>
        <div className="flex flex-col gap-3 border-t border-border pt-4 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-xs text-muted-foreground">Tunjuk petugas</dt>
              <dd>
                <DeadlineBadge tahap={terima} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-xs text-muted-foreground">Korban harus aman</dt>
              <dd>
                <DeadlineBadge tahap={lindungi} />
              </dd>
            </div>
          </dl>
          {eskalasi ? <p className="text-xs font-medium text-danger">{eskalasi}</p> : null}
          <Button type="button" onClick={onBuka} className="mt-auto w-full">
            Baca dan tugaskan
          </Button>
        </div>
      </CardContent>
    </Card>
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
              <PlusIcon size={16} />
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
        <Card>
          <EmptyState icon={CheckCircleIcon} title="Semua laporan sudah punya penanggung jawab" className="p-10">
            Laporan baru dari formulir HIMAYAH muncul di sini sendiri. Yang datang lewat Telepontren, SAPA 129, atau satgas lain dicatat petugas.
          </EmptyState>
        </Card>
      )}
      {aktif ? <TerimaDialog key={aktif.id} kasus={aktif} user={user} onClose={() => setDibuka(null)} /> : null}
    </>
  );
}
