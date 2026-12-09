"use client";

import { toast } from "sonner";
import { CheckIcon, FileTextIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import { formatDateId, formatNumber, formatNameList, formatPercent } from "@/lib/formatters";
import {
  TARGET_RESPONS,
  hitungStatusSafeindeks,
  kasusWilayah,
  rataDimensi,
  rataSafeindeks,
  ringkasLangkah,
  ringkasLaporan,
  type Peringatan,
  type Wilayah,
} from "@/components/features/pantauan/model";
import { updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";

/**
 * Draf ringkasan bulanan untuk pimpinan Kemenag (PR-11). Di prototipe draf disusun dari templat atas
 * angka agregat dasbor; di produk draf dibuat model AI dari angka yang sama, tanpa isi kasus, dan tidak
 * boleh diteruskan sebelum ditinjau manusia.
 */
function susunRingkasan(wilayah: Wilayah, peringatan: Peringatan[]): string[] {
  const rows = wilayah.rows;
  const langkah = ringkasLangkah(rows);
  const laporan = ringkasLaporan(kasusWilayah(rows));
  const bulanan = kasusWilayah(rows).bulanan;
  const status = hitungStatusSafeindeks(rows);
  const rata = rataSafeindeks(rows);
  const dimensi = rataDimensi(rows).filter((item) => item.skor !== null) as { dimensi: string; skor: number }[];
  const urut = [...dimensi].sort((a, b) => a.skor - b.skor);
  const judulDimensi = (id: string) => SAFEINDEKS_DIMENSI.find((item) => item.id === id)?.title ?? id;
  const terendah = urut[0];
  const tertinggi = urut[urut.length - 1];

  const paragraf: string[] = [];
  paragraf.push(
    `Per ${formatDateId(DEMO_NOW_ISO)}, ${formatNumber(rows.length)} pesantren pilot di ${wilayah.level === "nasional" ? "seluruh wilayah pilot" : wilayah.nama} aktif di HIMAYAH. ` +
      `${formatNumber(langkah.tepat)} pesantren menuntaskan lima langkah awal dalam 30 hari${langkah.terlambat ? `, ${formatNumber(langkah.terlambat)} tuntas sesudah 30 hari` : ""}, ` +
      `${formatNumber(langkah.berjalan)} masih dalam masa 30 hari, dan ${formatNumber(langkah.lewat)} lewat 30 hari tanpa menuntaskannya.`
  );
  if (laporan.persen !== null) {
    paragraf.push(
      `Laporan ditindaklanjuti dalam 1 × 24 jam: ${formatPercent(laporan.persen)} (${formatNumber(laporan.tepat24)} dari ${formatNumber(laporan.diukur)} laporan), ` +
        `${laporan.persen >= TARGET_RESPONS ? "memenuhi" : "di bawah"} target ${TARGET_RESPONS}%. Laporan masuk ${formatNumber(bulanan[0].masuk)} pada Oktober, ` +
        `${formatNumber(bulanan[1].masuk)} pada November, dan ${formatNumber(bulanan[2].masuk)} sampai ${formatDateId(DEMO_NOW_ISO)}. ` +
        "Sesuai juknis Bab VIII A, kenaikan laporan pada tahap awal dibaca sebagai tumbuhnya kepercayaan santri, bukan bertambahnya kekerasan."
    );
  }
  if (rata !== null && terendah && tertinggi) {
    paragraf.push(
      `Rata-rata SAFEINDEKS ${formatNumber(rata)} dari ${formatNumber(status.dikirim + status.draf)} penilaian (${formatNumber(status.draf)} masih draf, ` +
        `${formatNumber(status.belum)} pesantren belum mengisi). Dimensi terendah ${judulDimensi(terendah.dimensi)} (${formatNumber(terendah.skor)}), ` +
        `tertinggi ${judulDimensi(tertinggi.dimensi)} (${formatNumber(tertinggi.skor)}).`
    );
  }

  const perlu: string[] = [];
  const eskalasi = peringatan.filter((item) => item.jenis === "eskalasi");
  const satgas = peringatan.filter((item) => item.jenis === "satgas");
  const berat = peringatan.filter((item) => item.jenis === "kasus-berat");
  if (eskalasi.length) perlu.push(`${formatNumber(eskalasi.length)} ${wilayah.level === "kabko" ? "pesantren" : wilayah.bagianLabel ?? "wilayah"} dengan tenggat kasus yang dieskalasi`);
  if (berat.length) perlu.push(`${formatNumber(berat.length)} laporan kasus berat yang belum masuk`);
  if (satgas.length) {
    const nama = satgas.map((item) => item.judul.split(":")[0] ?? "");
    perlu.push(`${formatNumber(satgas.length)} pesantren belum membentuk Satgas${wilayah.level === "kabko" ? ` (${formatNameList(nama, 3)})` : ""}`);
  }
  const belumSemesteran = rows.filter((row) => row.semesteran.status !== "terkirim").length;
  if (belumSemesteran) perlu.push(`${formatNumber(belumSemesteran)} laporan semesteran belum masuk (jatuh tempo 15 Januari 2027)`);
  if (perlu.length) paragraf.push(`Perlu tindak lanjut: ${formatNameList(perlu, perlu.length)}.`);
  return paragraf;
}

export function RingkasanBulananCard({ wilayah, peringatan, className }: { wilayah: Wilayah; peringatan: Peringatan[]; className?: string }) {
  const { role, name } = useCurrentUser();
  const { ringkasanDitinjau } = usePantauan();
  const ditinjau = ringkasanDitinjau[role];
  const paragraf = susunRingkasan(wilayah, peringatan);

  const tandai = (value: boolean) => {
    updatePantauan((current) => ({
      ...current,
      ringkasanDitinjau: { ...current.ringkasanDitinjau, [role]: value ? { oleh: name, at: DEMO_NOW_ISO } : undefined },
    }));
    toast.success(value ? "Ringkasan bulanan ditandai sudah ditinjau." : "Tanda tinjau dibatalkan. Ringkasan kembali menjadi draf.");
  };

  return (
    <Card className={className}>
      <CardHeading
        icon={FileTextIcon}
        title="Ringkasan Bulanan"
        description={`Desember 2026 untuk pimpinan ${wilayah.instansi}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {ditinjau ? <Badge variant="success">Sudah ditinjau</Badge> : <Badge variant="warning">Draf AI, wajib ditinjau</Badge>}
            <FeatureTag ids={["PR-11"]} />
          </div>
        }
      />
      <CardContent className="space-y-4">
        <div className="space-y-2 rounded-xl border border-border/60 bg-muted/20 p-4 text-sm leading-relaxed">
          {paragraf.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Disusun otomatis hanya dari angka agregat di dasbor ini, tanpa isi kasus, nama santri, atau ringkasan kasus. Periksa setiap angka sebelum
          diteruskan.
        </p>
        {ditinjau ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
            <span>
              Ditinjau {ditinjau.oleh}, {formatDateId(ditinjau.at, true)}
            </span>
            <span className="inline-flex items-center gap-1">
              Salin teks
              <CopyButton value={paragraf.join("\n\n")} label="ringkasan bulanan" />
            </span>
            <TextLink onClick={() => tandai(false)}>Batalkan tanda tinjau</TextLink>
          </div>
        ) : (
          <Button type="button" size="sm" onClick={() => tandai(true)}>
            <CheckIcon size={16} />
            Tandai sudah ditinjau
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
