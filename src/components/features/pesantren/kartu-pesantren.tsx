import { WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { PayungPanel } from "@/components/ui/payung-panel";
import { formatNumber } from "@/lib/formatters";
import { AFILIASI_LABEL, PENILAIAN_LABEL, isSatpen, jenisLengkap, jumlahSantri, pihakDiAtasPimpinan, teksInduk, terpenuhi, type Pesantren } from "@/lib/himayah/demo/pesantren";
import { SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import { terlaporBerkuasa, type Kasus } from "@/lib/himayah/kasus";

/** Enam dimensi penilaian Ramah Anak sebagai enam panel payung; yang belum terpenuhi tampak berlubang. */
export function PayungRamahAnak({ pesantren, ...props }: { pesantren: Pesantren } & Omit<React.ComponentProps<typeof PayungPanel>, "isi">) {
  const dimensi = pesantren.penilaian.dimensi;
  return <PayungPanel isi={SAFEINDEKS_DIMENSI.map((item) => (dimensi ? dimensi[item.id] / 5 : 0))} {...props} />;
}

/** Hasil penilaian Ramah Anak dari SIMTREN dalam satu baris, mis. "19 dari 30". */
export function NilaiRamahAnak({ pesantren }: { pesantren: Pesantren }) {
  const nilai = terpenuhi(pesantren);
  const status = PENILAIAN_LABEL[pesantren.penilaian.status];
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      {nilai === null ? null : <span className="text-sm font-semibold tabular-nums">{nilai} dari 30</span>}
      <Badge variant={status.tone}>{status.label}</Badge>
    </span>
  );
}

/** Satgas PPK yang bisa dihubungi. Juknisnya baru mengatur pesantren, jadi di satpen yang berdiri sendiri tugasnya diambil Kankemenag. */
export function namaSatgasPpk(pesantren: Pesantren): string {
  return pesantren.satgasPpk?.nama ?? (isSatpen(pesantren) ? "Tidak ada, ditangani Kankemenag" : "Belum dibentuk");
}

/** Nama yayasannya. SIMTREN hanya mencatat penyelenggara pesantren, jadi satpen yang berdiri sendiri tidak punya. */
export function namaYayasan(pesantren: Pesantren): string {
  return pesantren.yayasan ?? "Tidak tercatat di SIMTREN";
}

/**
 * Kartu pesantren atau satpen di samping kasus: siapa yang dihubungi, dan siapa yang jangan dihubungi dulu. Dibaca
 * dari SIMTREN; lembaganya tidak tahu kartunya dibuka.
 */
export function KartuPesantrenRingkas({ pesantren, kasus }: { pesantren: Pesantren; kasus: Kasus }) {
  const ditahan = terlaporBerkuasa(kasus.terlapor.kedudukan);
  return (
    <Card>
      <CardHeading title={pesantren.nama} description={`${pesantren.kecamatan}, ${pesantren.kabko}`} />
      <CardContent className="space-y-4">
        {ditahan ? (
          <Alert
            tone="severe"
            size="sm"
            icon={WarningIcon}
            title={`Hubungi ${pihakDiAtasPimpinan(pesantren)}, bukan pimpinan`}
            description="Terlapornya memegang kendali di sana. Lakukan sesudah korban aman."
          />
        ) : null}
        {isSatpen(pesantren) ? <InfoRow label="Jenis" value={jenisLengkap(pesantren.jenis)} helper={teksInduk(pesantren)} /> : null}
        <InfoRow label="Yayasan" value={namaYayasan(pesantren)} helper={ditahan && pesantren.yayasan ? "SIMTREN tidak punya nomornya. Minta kepada Kankemenag." : undefined} />
        {ditahan ? null : (
          <>
            <InfoRow label="Pimpinan" value={pesantren.pimpinan} helper={pesantren.telepon} />
            <InfoRow label="Satgas PPK Pesantren" value={namaSatgasPpk(pesantren)} helper={pesantren.satgasPpk?.telepon} />
          </>
        )}
        <InfoRow label="Afiliasi" value={AFILIASI_LABEL[pesantren.afiliasi]} />
        <InfoRow label="Santri" value={`${formatNumber(jumlahSantri(pesantren))} (${formatNumber(pesantren.santri.putra)} putra, ${formatNumber(pesantren.santri.putri)} putri)`} />
        {isSatpen(pesantren) ? null : <InfoRow label="Penilaian Ramah Anak" value={<NilaiRamahAnak pesantren={pesantren} />} />}
      </CardContent>
    </Card>
  );
}
