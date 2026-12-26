"use client";

import Link from "next/link";
import { AwardIcon, CheckCircleIcon, MosqueIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { PayungTahap } from "@/components/features/himayah/payung-tahap";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { useHydrated } from "@/components/features/kasus/kasus-logic";
import { JalurBadge, KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
import { PayungPanel } from "@/components/ui/payung-panel";
import { PayungWaktu } from "@/components/ui/payung-waktu";
import { TextLink } from "@/components/ui/text-link";
import { formatDateId, formatNumber, lowerFirst } from "@/lib/formatters";
import { AFILIASI_LABEL, SIMTREN_DIBACA, indukOf, isSatpen, jenisLengkap, jumlahSantri, nomorLabel, pesantrenById, satpenOf, teksInduk } from "@/lib/himayah/demo/pesantren";
import { useSemuaKasus } from "@/lib/himayah/demo-store";
import { SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import { STATUS_LABEL, statusKasus, teksTenggat, usulJalur } from "@/lib/himayah/kasus";
import { tahapDitulis } from "@/lib/himayah/tugas";
import { cn } from "@/lib/utils";
import { NilaiRamahAnak, PayungRamahAnak, namaSatgasPpk, namaYayasan } from "./kartu-pesantren";

export function PesantrenDetailPage({ id }: { id: string }) {
  return (
    <RoleGate route="/pesantren">
      <PesantrenDetail id={id} />
    </RoleGate>
  );
}

/**
 * Kartu pesantren atau satpen (PRD bagian 5, fitur 10): profil dan penilaian Ramah Anak dari SIMTREN, ditambah
 * kasusnya. Di sini pula calon penerima label Ramah Anak dicocokkan dengan kasus berat (PRD bagian 7, aturan 8), karena
 * SIMTREN tidak tahu ada kasus. Kasus di satpen ikut tampil di pesantren induknya.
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

  const satpen = isSatpen(pesantren);
  const induk = indukOf(pesantren);
  const bawahan = satpenOf(id);
  const kasus = semua.filter((item) => (item.pesantrenId === id || bawahan.some((anak) => anak.id === item.pesantrenId)) && statusKasus(item) !== "digabung");
  const berat = kasus.filter((item) => statusKasus(item) !== "selesai" && (item.jalur ?? usulJalur(item).jalur) === "berat");
  const beratDiSatpen = berat.length > 0 && berat.every((item) => item.pesantrenId !== id);

  return (
    <>
      <PageHeader title={pesantren.nama} breadcrumbs={[{ label: "Pesantren", href: "/pesantren" }, { label: pesantren.nama }]} titleBadge={<FeatureTag ids={[10]} />} />

      {satpen ? null : (
        <Alert
          tone={berat.length ? "severe" : "success"}
          icon={berat.length ? WarningIcon : CheckCircleIcon}
          title={berat.length ? "Tunda label Ramah Anak" : "Tidak ada kasus berat yang berjalan"}
          description={
            berat.length
              ? `${beratDiSatpen ? "Satuan pendidikan di bawah pesantren ini" : "Pesantren ini"} sedang punya kasus berat. Di SIMTREN cukup biarkan "Belum ditetapkan", tanpa menulis alasannya.`
              : "Label Ramah Anak bisa ditetapkan bila penilaiannya memenuhi syarat."
          }
        />
      )}
      {induk && berat.length ? (
        <Alert
          tone="severe"
          icon={WarningIcon}
          title={`Tunda label Ramah Anak ${induk.nama}`}
          description="Kasus berat di sini ikut menunda label pesantren induknya."
        />
      ) : null}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeading
            title="Penilaian Ramah Anak"
            description={satpen ? undefined : "Diisi operator lembaga di SIMTREN, diperiksa Kankemenag. Satu panel untuk satu dimensi; lubangnya yang belum terpenuhi."}
          />
          <CardContent>
            {pesantren.penilaian.dimensi ? (
              <>
                <PayungRamahAnak pesantren={pesantren} jenjang={5} ukuran="penuh" className="mx-auto max-w-72" />
                <div className="mt-4 flex justify-center">
                  <NilaiRamahAnak pesantren={pesantren} />
                </div>
                <ol className="mt-6 divide-y divide-border border-t border-border">
                  {SAFEINDEKS_DIMENSI.map((dimensi, index) => {
                    const nilai = pesantren.penilaian.dimensi![dimensi.id];
                    return (
                      <li key={dimensi.id} className="flex items-center gap-4 py-3">
                        <PayungPanel isi={SAFEINDEKS_DIMENSI.map((_, urutan) => (urutan === index ? nilai / 5 : 0))} ukuran="sm" />
                        <span className="min-w-0 flex-1 text-sm font-medium">{dimensi.title}</span>
                        <span className={cn("text-sm tabular-nums", nilai < 4 ? "font-semibold" : "text-muted-foreground")}>{nilai} dari 5</span>
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <EmptyState icon={AwardIcon}>
                {satpen ? "Penilaiannya baru untuk pesantren, karena juknisnya belum mengatur satuan pendidikan lain." : "Operator lembaga belum mengisi penilaiannya di SIMTREN."}
              </EmptyState>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeading title="Kasus" description="Hanya terlihat di HIMAYAH." />
            <CardContent>
              {kasus.length ? (
                <ul className="divide-y divide-border border-t border-border">
                  {kasus.map((item) => {
                    const status = statusKasus(item);
                    const tahap = status === "selesai" ? undefined : tahapDitulis(item);
                    return (
                      <li key={item.id} className="last:-mb-3">
                        <Link
                          href={status === "baru" ? "/laporan" : `/kasus/${item.id}`}
                          className="-mx-3 flex items-center gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {tahap ? <PayungTahap tahap={tahap} ukuran="sm" /> : <PayungWaktu nada="selesai" ukuran="sm" />}
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-base font-semibold">{item.id}</span>
                              <JalurBadge jalur={item.jalur} />
                              <Badge variant={STATUS_LABEL[status].tone}>{STATUS_LABEL[status].label}</Badge>
                            </span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {item.pesantrenId === id ? "" : `${pesantrenById(item.pesantrenId ?? "")?.nama}. `}
                              Diterima {formatDateId(item.diterimaAt)}
                              {tahap ? `, ${lowerFirst(tahap.judul)} ${teksTenggat(tahap)}` : ""}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Belum pernah ada kasus yang tercatat.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeading title="Profil" description={`Dari SIMTREN, ${formatDateId(SIMTREN_DIBACA, true)}. Hanya dibaca.`} />
            <CardContent className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <InfoRow label="Jenis" value={jenisLengkap(pesantren.jenis)} helper={satpen && !induk ? teksInduk(pesantren) : undefined} />
              {induk ? <InfoRow label="Pesantren Induk" value={<TextLink href={`/pesantren/${induk.id}`}>{induk.nama}</TextLink>} /> : null}
              {bawahan.length ? (
                <InfoRow
                  label="Satuan Pendidikan di Bawahnya"
                  value={
                    <ul>
                      {bawahan.map((anak) => (
                        <li key={anak.id}>
                          <TextLink href={`/pesantren/${anak.id}`}>{anak.nama}</TextLink>
                        </li>
                      ))}
                    </ul>
                  }
                />
              ) : null}
              <InfoRow label={nomorLabel(pesantren)} value={pesantren.nspp} copyValue={pesantren.nspp} />
              <InfoRow label="Wilayah" value={`${pesantren.kecamatan}, ${pesantren.kabko}`} helper={pesantren.provinsi} />
              <InfoRow label="Santri" value={formatNumber(jumlahSantri(pesantren))} helper={`${formatNumber(pesantren.santri.putra)} putra, ${formatNumber(pesantren.santri.putri)} putri`} />
              <InfoRow label="Afiliasi" value={AFILIASI_LABEL[pesantren.afiliasi]} />
              <InfoRow label="Pimpinan" value={pesantren.pimpinan} helper={pesantren.telepon} />
              <InfoRow label="Yayasan" value={namaYayasan(pesantren)} />
              <InfoRow label="Satgas PPK Pesantren" value={namaSatgasPpk(pesantren)} helper={pesantren.satgasPpk?.telepon} />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
