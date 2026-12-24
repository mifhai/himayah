"use client";

import Link from "next/link";
import { AwardIcon, CheckCircleIcon, FolderIcon, MosqueIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { useHydrated } from "@/components/features/kasus/kasus-logic";
import { JalurBadge, KasusSkeleton, Muted } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
import { Progress } from "@/components/ui/progress";
import { formatDateId, formatNumber } from "@/lib/formatters";
import { AFILIASI_LABEL, SIMTREN_DIBACA, jumlahSantri, pesantrenById } from "@/lib/himayah/demo/pesantren";
import { useSemuaKasus } from "@/lib/himayah/demo-store";
import { SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import { STATUS_LABEL, statusKasus, usulJalur } from "@/lib/himayah/kasus";
import { tahapDitulis } from "@/lib/himayah/tugas";
import { NilaiRamahAnak } from "./kartu-pesantren";

export function PesantrenDetailPage({ id }: { id: string }) {
  return (
    <RoleGate route="/pesantren">
      <PesantrenDetail id={id} />
    </RoleGate>
  );
}

/**
 * Kartu pesantren (PRD bagian 5, fitur 10): profil dan penilaian Ramah Anak dari SIMTREN, ditambah kasusnya. Di sini
 * pula calon penerima label Ramah Anak dicocokkan dengan kasus berat (PRD bagian 7, aturan 8), karena SIMTREN tidak
 * tahu ada kasus.
 */
function PesantrenDetail({ id }: { id: string }) {
  const hydrated = useHydrated();
  const semua = useSemuaKasus();
  if (!hydrated) return <KasusSkeleton />;

  const pesantren = pesantrenById(id);
  if (!pesantren) {
    return (
      <>
        <PageHeader title="Pesantren" breadcrumbs={[{ label: "Pesantren", href: "/pesantren" }]} />
        <Card>
          <EmptyState icon={MosqueIcon} title="Pesantren tidak ditemukan" className="p-10" />
        </Card>
      </>
    );
  }

  const kasus = semua.filter((item) => item.pesantrenId === id && statusKasus(item) !== "digabung");
  const berat = kasus.filter((item) => statusKasus(item) !== "selesai" && (item.jalur ?? usulJalur(item).jalur) === "berat");

  return (
    <>
      <PageHeader title={pesantren.nama} breadcrumbs={[{ label: "Pesantren", href: "/pesantren" }, { label: pesantren.nama }]} titleBadge={<FeatureTag ids={[10]} />} />

      <Alert
        tone={berat.length ? "severe" : "success"}
        icon={berat.length ? WarningIcon : CheckCircleIcon}
        title={berat.length ? "Tunda label Ramah Anak" : "Tidak ada kasus berat yang berjalan"}
        description={
          berat.length
            ? "Pesantren ini sedang punya kasus berat. Di SIMTREN cukup biarkan \"Belum ditetapkan\", tanpa menulis alasannya."
            : "Label Ramah Anak bisa ditetapkan bila penilaiannya memenuhi syarat."
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeading icon={MosqueIcon} title="Profil" description={`Dari SIMTREN, ${formatDateId(SIMTREN_DIBACA, true)}. Hanya dibaca.`} />
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <InfoRow label="NSPP" value={pesantren.nspp} copyValue={pesantren.nspp} />
            <InfoRow label="Wilayah" value={`${pesantren.kecamatan}, ${pesantren.kabko}`} helper={pesantren.provinsi} />
            <InfoRow label="Santri" value={formatNumber(jumlahSantri(pesantren))} helper={`${formatNumber(pesantren.santri.putra)} putra, ${formatNumber(pesantren.santri.putri)} putri`} />
            <InfoRow label="Afiliasi" value={AFILIASI_LABEL[pesantren.afiliasi]} />
            <InfoRow label="Pimpinan" value={pesantren.pimpinan} helper={pesantren.telepon} />
            <InfoRow label="Yayasan" value={pesantren.yayasan} />
            <InfoRow label="Satgas PPK Pesantren" value={pesantren.satgasPpk?.nama ?? "Belum dibentuk"} helper={pesantren.satgasPpk?.telepon} />
          </CardContent>
        </Card>

        <Card>
          <CardHeading icon={AwardIcon} title="Penilaian Ramah Anak" description="Diisi operator lembaga di SIMTREN, diperiksa Kankemenag." actions={<NilaiRamahAnak pesantren={pesantren} />} />
          <CardContent>
            {pesantren.penilaian.dimensi ? (
              <ul className="space-y-3">
                {SAFEINDEKS_DIMENSI.map((dimensi) => {
                  const nilai = pesantren.penilaian.dimensi![dimensi.id];
                  return (
                    <li key={dimensi.id} className="space-y-1">
                      <div className="flex justify-between gap-3 text-sm">
                        <span>{dimensi.title}</span>
                        <span className="tabular-nums text-muted-foreground">{nilai} dari 5</span>
                      </div>
                      <Progress value={(nilai / 5) * 100} label={`${dimensi.title}: ${nilai} dari 5 terpenuhi`} tone={nilai >= 4 ? "success" : "warning"} />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState icon={AwardIcon}>Operator lembaga belum mengisi penilaiannya di SIMTREN.</EmptyState>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeading icon={FolderIcon} title="Kasus" description="Hanya terlihat di HIMAYAH." />
        <CardContent>
          {kasus.length ? (
            <ul className="divide-y divide-border/60">
              {kasus.map((item) => {
                const status = statusKasus(item);
                const tahap = tahapDitulis(item);
                return (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0 space-y-0.5">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        <Link href={status === "baru" ? "/laporan" : `/kasus/${item.id}`} className="underline-offset-2 hover:text-primary hover:underline">
                          {item.id}
                        </Link>
                        <JalurBadge jalur={item.jalur} size="sm" />
                        <Badge variant={STATUS_LABEL[status].tone} size="sm">{STATUS_LABEL[status].label}</Badge>
                      </p>
                      <Muted>Diterima {formatDateId(item.diterimaAt)}</Muted>
                    </div>
                    {status !== "selesai" && tahap ? <DeadlineBadge tahap={tahap} /> : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState icon={FolderIcon}>Belum pernah ada kasus yang tercatat.</EmptyState>
          )}
        </CardContent>
      </Card>
    </>
  );
}
