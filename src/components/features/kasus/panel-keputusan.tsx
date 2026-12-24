"use client";

import type { ReactNode } from "react";
import { CheckCircleIcon, CircleIcon, ClockIcon, StampIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { formatDateId } from "@/lib/formatters";
import { formatDueIn } from "@/lib/himayah/clock";
import { JALUR_LABEL, langkahTangani, tahapKasus, type Akses, type Kasus } from "@/lib/himayah/kasus";
import type { AlurDialog } from "./dialog-alur";
import { Muted } from "./kasus-shared";

function Langkah({ judul, keterangan, selesai, berjalan, children }: { judul: string; keterangan: string; selesai: boolean; berjalan: boolean; children?: ReactNode }) {
  const Icon = selesai ? CheckCircleIcon : berjalan ? ClockIcon : CircleIcon;
  return (
    <li className="flex gap-3 py-4">
      <Icon size={20} className={selesai ? "mt-0.5 shrink-0 text-success" : berjalan ? "mt-0.5 shrink-0 text-info" : "mt-0.5 shrink-0 text-muted-foreground"} />
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p className="text-sm font-medium">
            {judul}
            <span className="sr-only">{selesai ? ", selesai" : berjalan ? ", sedang berjalan" : ", belum dimulai"}</span>
          </p>
          <Muted>{keterangan}</Muted>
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
      <Button type="button" size="xs" variant="outline" onClick={() => onDialog("perpanjang")}>
        Perpanjang sekali
      </Button>
    ) : null;

  return (
    <Card>
      <CardHeading icon={StampIcon} title="Keputusan dan Penutupan" description="Tindakan terhadap orang diputuskan pimpinan atau yayasan; terhadap lembaga oleh Kementerian Agama." />
      <CardContent>
        <ol className="divide-y divide-border/60">
          <Langkah
            judul="Penilaian"
            keterangan={kasus.nilai ? `${kasus.jalur ? JALUR_LABEL[kasus.jalur] : "Jalur"} dipastikan ${formatDateId(kasus.nilai.at, true)}` : "Paling lambat 3 × 24 jam sejak laporan diterima"}
            selesai={!!kasus.nilai}
            berjalan={!kasus.nilai}
          >
            {kasus.nilai?.catatan ? <p className="text-sm">{kasus.nilai.catatan}</p> : null}
            {!kasus.nilai && kelola ? (
              <Button type="button" size="xs" onClick={() => onDialog("nilai")}>
                Pastikan jalur
              </Button>
            ) : null}
          </Langkah>

          <Langkah
            judul="Pemeriksaan"
            keterangan={kasus.pemeriksaan?.selesaiAt ? `Selesai ${formatDateId(kasus.pemeriksaan.selesaiAt, true)}` : memeriksa ? batas : "Dimulai sesudah jalur dipastikan"}
            selesai={!!kasus.pemeriksaan?.selesaiAt}
            berjalan={memeriksa}
          >
            {kasus.pemeriksaan?.catatan ? <p className="text-sm">{kasus.pemeriksaan.catatan}</p> : null}
            {memeriksa && kelola ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="xs" onClick={() => onDialog("pemeriksaan")}>
                  Catat selesai
                </Button>
                {langkah === "Pemeriksaan" ? perpanjang : null}
              </div>
            ) : null}
          </Langkah>

          <Langkah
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
                <Button type="button" size="xs" onClick={() => onDialog("putusan")}>
                  Catat keputusan
                </Button>
                {langkah === "Keputusan" ? perpanjang : null}
              </div>
            ) : null}
          </Langkah>

          <Langkah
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
              <Button type="button" size="xs" onClick={() => onDialog("tutup")}>
                Tutup kasus
              </Button>
            ) : null}
          </Langkah>
        </ol>
      </CardContent>
    </Card>
  );
}
