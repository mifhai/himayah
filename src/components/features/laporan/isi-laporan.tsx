import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { formatDateId } from "@/lib/formatters";
import { BELUM_DISEBUT, PELAPOR_LABEL, SUMBER_LABEL, TERLAPOR_LABEL, YA_TIDAK_LABEL, type Kasus } from "@/lib/himayah/kasus";
import { teksBentuk } from "@/components/features/kasus/kasus-logic";

/** Tanda yang mempercepat tindakan: luka, ancaman, masih berlangsung, dan korban lain. */
export function TandaBahayaBadges({ kasus }: { kasus: Kasus }) {
  const { luka, ancaman, berlangsung, korbanLain } = kasus.tanda;
  return (
    <>
      {luka ? <Badge variant="danger">Korban luka</Badge> : null}
      {ancaman ? <Badge variant="danger">Ada ancaman</Badge> : null}
      {berlangsung === "ya" ? <Badge variant="severe">Masih berlangsung</Badge> : null}
      {korbanLain === "ya" ? <Badge variant="severe">Ada korban lain</Badge> : null}
    </>
  );
}

/** Kata-kata pelapor sendiri, tidak diringkas dan tidak ditafsirkan. */
export function CeritaPelapor({ kasus }: { kasus: Kasus }) {
  return (
    <blockquote className="whitespace-pre-line rounded-2xl bg-muted px-5 py-4 text-base leading-relaxed text-pretty">
      {kasus.uraian || "Pelapor tidak menulis cerita."}
    </blockquote>
  );
}

/** Rincian laporan untuk yang berhak membaca isinya. `nama`: nama korban dan pelapor ikut ditulis. */
export function IsiLaporan({ kasus, nama }: { kasus: Kasus; nama: boolean }) {
  const korban = [
    nama && kasus.korban.nama !== BELUM_DISEBUT ? kasus.korban.nama : null,
    kasus.korban.jenisKelamin === "P" ? "perempuan" : "laki-laki",
    kasus.korban.usia ? `${kasus.korban.usia} tahun` : null,
    nama ? kasus.korban.kelas : null,
  ].filter(Boolean);
  return (
    <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      <InfoRow label="Diterima" value={formatDateId(kasus.diterimaAt, true)} helper={[SUMBER_LABEL[kasus.sumber], kasus.nomorAsal].filter(Boolean).join(" · ")} />
      <InfoRow label="Bentuk" value={teksBentuk(kasus)} />
      <InfoRow label="Korban" value={korban.join(", ").replace(/^./, (huruf) => huruf.toUpperCase())} />
      <InfoRow label="Terlapor" value={TERLAPOR_LABEL[kasus.terlapor.kedudukan]} helper={nama && kasus.terlapor.inisial !== BELUM_DISEBUT ? `Inisial ${kasus.terlapor.inisial}` : undefined} />
      <InfoRow
        label="Pelapor"
        value={PELAPOR_LABEL[kasus.pelapor.kedudukan]}
        helper={kasus.pelapor.anonim ? "Tanpa nama; hubungi lewat pesan kode lacak" : nama ? [kasus.pelapor.nama, kasus.pelapor.kontak].filter(Boolean).join(" · ") : undefined}
      />
      <InfoRow label="Tempat dan Waktu" value={[kasus.tempat, kasus.waktu].filter(Boolean).join(" · ") || "Tidak disebut"} />
      <InfoRow label="Masih Berlangsung" value={YA_TIDAK_LABEL[kasus.tanda.berlangsung]} />
      <InfoRow label="Korban Lain" value={YA_TIDAK_LABEL[kasus.tanda.korbanLain]} />
    </div>
  );
}
