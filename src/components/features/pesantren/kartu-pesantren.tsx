import { MosqueIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { formatNumber } from "@/lib/formatters";
import { AFILIASI_LABEL, PENILAIAN_LABEL, jumlahSantri, terpenuhi, type Pesantren } from "@/lib/himayah/demo/pesantren";
import { terlaporBerkuasa, type Kasus } from "@/lib/himayah/kasus";

/** Hasil penilaian Ramah Anak dari SIMTREN dalam satu baris, mis. "19 dari 30". */
export function NilaiRamahAnak({ pesantren }: { pesantren: Pesantren }) {
  const nilai = terpenuhi(pesantren);
  const status = PENILAIAN_LABEL[pesantren.penilaian.status];
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {nilai === null ? null : <span className="text-sm font-medium tabular-nums">{nilai} dari 30</span>}
      <Badge variant={status.tone} size="sm">{status.label}</Badge>
    </span>
  );
}

/**
 * Kartu pesantren di samping kasus: siapa yang dihubungi, dan siapa yang jangan dihubungi dulu. Dibaca dari SIMTREN;
 * pesantrennya tidak tahu kartunya dibuka.
 */
export function KartuPesantrenRingkas({ pesantren, kasus }: { pesantren: Pesantren; kasus: Kasus }) {
  const ditahan = terlaporBerkuasa(kasus.terlapor.kedudukan);
  return (
    <Card>
      <CardHeading icon={MosqueIcon} title={pesantren.nama} description={`${pesantren.kecamatan}, ${pesantren.kabko}`} />
      <CardContent className="space-y-3">
        {ditahan ? (
          <Alert tone="severe" size="sm" icon={WarningIcon} title="Hubungi yayasan, bukan pimpinan" description="Terlapornya memegang kendali di pesantren. Lakukan sesudah korban aman." />
        ) : null}
        <InfoRow label="Yayasan" value={pesantren.yayasan} helper={pesantren.telepon} />
        {ditahan ? null : (
          <>
            <InfoRow label="Pimpinan" value={pesantren.pimpinan} helper={pesantren.telepon} />
            <InfoRow label="Satgas PPK Pesantren" value={pesantren.satgasPpk?.nama ?? "Belum dibentuk"} helper={pesantren.satgasPpk?.telepon} />
          </>
        )}
        <InfoRow label="Afiliasi" value={AFILIASI_LABEL[pesantren.afiliasi]} />
        <InfoRow label="Santri" value={`${formatNumber(jumlahSantri(pesantren))} (${formatNumber(pesantren.santri.putra)} putra, ${formatNumber(pesantren.santri.putri)} putri)`} />
        <InfoRow label="Penilaian Ramah Anak" value={<NilaiRamahAnak pesantren={pesantren} />} />
      </CardContent>
    </Card>
  );
}
