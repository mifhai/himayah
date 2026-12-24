"use client";

import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { formatDateId } from "@/lib/formatters";
import { formatDueIn } from "@/lib/himayah/clock";
import { JALUR_LABEL, langkahTangani, tahapKasus, type Akses, type Kasus } from "@/lib/himayah/kasus";
import { cn } from "@/lib/utils";
import type { AlurDialog } from "./dialog-alur";

function Langkah({ nomor, judul, keterangan, selesai, berjalan, children }: { nomor: number; judul: string; keterangan: string; selesai: boolean; berjalan: boolean; children?: ReactNode }) {
  return (
    <li className="flex gap-4 py-5">
      <span
        aria-hidden
        className={cn(
          "judul flex size-8 shrink-0 items-center justify-center rounded-full text-base",
          selesai ? "bg-payung-hijau text-white" : berjalan ? "bg-payung-emas text-warning-solid-foreground" : "bg-muted text-muted-foreground"
        )}
      >
        {selesai ? <CheckIcon size={18} strokeWidth={3} /> : nomor}
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="text-base leading-snug font-semibold">
            {judul}
            <span className="sr-only">{selesai ? ", selesai" : berjalan ? ", sedang berjalan" : ", belum dimulai"}</span>
          </p>
          <p className="mt-1 text-sm text-pretty text-muted-foreground">{keterangan}</p>
        </div>
        {children}
      </div>
    </li>
  );
}

/** Penilaian, pemeriksaan, keputusan, dan penutupan (PRD bagian 5, fitur 9). Hanya penanggung jawab yang mengisinya. */
export function PanelKeputusan({ kasus, akses, onDialog }: { kasus: Kasus; akses: Akses; onDialog: (dialog: AlurDialog) => void }) {
  const kelola = akses.kelola && !kasus.penutupan;
  const { langkah, dueAt, diperpanjang } = langkahTangani(kasus);
  const memeriksa = !!kasus.nilai && !kasus.pemeriksaan?.selesaiAt;
  const memutuskan = !!kasus.pemeriksaan?.selesaiAt && !kasus.putusan;
  const lewat = tahapKasus(kasus).find((item) => item.id === "tangani")?.overdue ?? false;
  const batas = dueAt
    ? `Batas ${formatDateId(dueAt)}, ${formatDueIn(dueAt)}${diperpanjang ? ". Sudah diperpanjang sekali" : lewat ? ". Tidak bisa diperpanjang karena batasnya sudah lewat" : ""}`
    : "";

  const perpanjang =
    kelola && !diperpanjang && !lewat ? (
      <Button type="button" size="sm" variant="outline" onClick={() => onDialog("perpanjang")}>
        Perpanjang sekali
      </Button>
    ) : null;

  return (
    <Card>
      <CardHeading title="Keputusan dan Penutupan" description="Tindakan terhadap orang diputuskan pimpinan atau yayasan; terhadap lembaga oleh Kementerian Agama." />
      <CardContent className="[&_li:last-child]:pb-0">
        <ol className="divide-y divide-border border-t border-border">
          <Langkah
            nomor={1}
            judul="Penilaian"
            keterangan={kasus.nilai ? `${kasus.jalur ? JALUR_LABEL[kasus.jalur] : "Jalur"} dipastikan ${formatDateId(kasus.nilai.at, true)}` : "Paling lambat 3\u00a0×\u00a024\u00a0jam sejak laporan diterima"}
            selesai={!!kasus.nilai}
            berjalan={!kasus.nilai}
          >
            {kasus.nilai?.catatan ? <p className="text-sm">{kasus.nilai.catatan}</p> : null}
            {!kasus.nilai && kelola ? (
              <Button type="button" size="sm" onClick={() => onDialog("nilai")}>
                Pastikan jalur
              </Button>
            ) : null}
          </Langkah>

          <Langkah
            nomor={2}
            judul="Pemeriksaan"
            keterangan={kasus.pemeriksaan?.selesaiAt ? `Selesai ${formatDateId(kasus.pemeriksaan.selesaiAt, true)}` : memeriksa ? batas : "Dimulai sesudah jalur dipastikan"}
            selesai={!!kasus.pemeriksaan?.selesaiAt}
            berjalan={memeriksa}
          >
            {kasus.pemeriksaan?.catatan ? <p className="text-sm">{kasus.pemeriksaan.catatan}</p> : null}
            {memeriksa && kelola ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => onDialog("pemeriksaan")}>
                  Catat selesai
                </Button>
                {langkah === "Pemeriksaan" ? perpanjang : null}
              </div>
            ) : null}
          </Langkah>

          <Langkah
            nomor={3}
            judul="Keputusan"
            keterangan={kasus.putusan ? `Dicatat ${formatDateId(kasus.putusan.at, true)}` : memutuskan ? batas : "Dimulai sesudah pemeriksaan selesai"}
            selesai={!!kasus.putusan}
            berjalan={memutuskan}
          >
            {kasus.putusan ? (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoRow label="Terhadap Terlapor" value={kasus.putusan.terlapor} />
                  <InfoRow label="Terhadap Lembaga" value={kasus.putusan.lembaga} />
                </div>
                {kasus.putusan.catatan ? <p className="text-sm">{kasus.putusan.catatan}</p> : null}
              </div>
            ) : null}
            {memutuskan && kelola ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => onDialog("putusan")}>
                  Catat keputusan
                </Button>
                {langkah === "Keputusan" ? perpanjang : null}
              </div>
            ) : null}
          </Langkah>

          <Langkah
            nomor={4}
            judul="Pemulihan dan penutupan"
            keterangan={kasus.penutupan ? `Ditutup ${formatDateId(kasus.penutupan.at, true)}` : kasus.putusan ? "Tutup sesudah korban pulih atau didampingi layanan, dan pesantren berbenah" : "Dimulai sesudah keputusan dicatat"}
            selesai={!!kasus.penutupan}
            berjalan={!!kasus.putusan && !kasus.penutupan}
          >
            {kasus.penutupan ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoRow label="Keadaan Korban" value={kasus.penutupan.pemulihan} />
                <InfoRow label="Perbaikan Pesantren" value={kasus.penutupan.pembinaan} />
              </div>
            ) : null}
            {kasus.putusan && kelola ? (
              <Button type="button" size="sm" onClick={() => onDialog("tutup")}>
                Tutup kasus
              </Button>
            ) : null}
          </Langkah>
        </ol>
      </CardContent>
    </Card>
  );
}
