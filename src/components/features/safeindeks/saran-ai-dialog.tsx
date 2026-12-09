"use client";

import { LockIcon, PencilIcon, CheckIcon } from "@/components/icons";
import { pernyataanById } from "@/components/features/safeindeks/safeindeks-store";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InfoRow } from "@/components/ui/info-row";
import { SARAN_AI, SARAN_AI_PER_DIMENSI, type RencanaTindakLanjut, type SaranAi } from "@/lib/himayah/demo/rtl";
import { formatDateId } from "@/lib/formatters";

const SARAN_SURVEI: Omit<SaranAi, "dibaca"> = {
  kegiatan:
    "Bahas hasil survei bersama forum santri tanpa menyebut asrama atau kelompok kecil; pilih satu atau dua perbaikan yang paling diminta, kerjakan, lalu umumkan hasilnya sebelum survei berikutnya.",
  sumberDaya: "Forum santri per asrama; rapat Satgas.",
  penanggungJawab: "Ketua Satgas PPK",
  tenggat: "2027-02-28",
};

const SARAN_PASCAKASUS: Omit<SaranAi, "dibaca"> = {
  kegiatan:
    "Tulis prosedur baru untuk celah yang ditemukan, latih personel yang bertugas di tempat itu, dan periksa penerapannya sebulan kemudian.",
  sumberDaya: "Rapat Satgas dan pengasuh; satu sesi pelatihan singkat.",
  penanggungJawab: "Ketua Satgas PPK",
  tenggat: "2027-01-31",
};

/**
 * Saran asisten untuk satu RTL. RTL awal punya saran khusus; RTL yang dibuat selama demo memakai saran umum
 * menurut dimensi pernyataannya, hasil survei, atau tinjauan pascakasus.
 */
function saranUntuk(rtl: RencanaTindakLanjut): SaranAi {
  const khusus = SARAN_AI[rtl.id];
  if (khusus) return khusus;
  if (rtl.sumber.jenis === "safeindeks") {
    const dimensi = pernyataanById(rtl.sumber.pernyataan[0] ?? "")?.dimensi ?? "pemantauan";
    return {
      ...SARAN_AI_PER_DIMENSI[dimensi],
      dibaca: [`Jawaban ${rtl.sumber.pernyataan.join(", ")} beserta buktinya`, "Juknis Lampiran 1 dan Lampiran 7"],
    };
  }
  if (rtl.sumber.jenis === "survei") {
    return { ...SARAN_SURVEI, dibaca: ["Hasil agregat survei santri, tanpa jawaban perorangan", "Juknis Tabel 8.1"] };
  }
  return {
    ...SARAN_PASCAKASUS,
    dibaca: ["Temuan celah sistem yang ditulis tim pada tinjauan pascakasus", "Juknis Bab VII C"],
  };
}

/** Bagian RTL yang masih kosong dan bisa diisi dari saran. Isian tim tidak pernah ditimpa. */
function isianKosong(rtl: RencanaTindakLanjut): string[] {
  const kosong: string[] = [];
  if (!rtl.kegiatan?.trim()) kosong.push("kegiatan");
  if (!rtl.sumberDaya?.trim()) kosong.push("kebutuhan sumber daya");
  if (!rtl.tenggat) kosong.push("tenggat");
  return kosong;
}

/** RTL sesudah saran dipakai: hanya bagian yang kosong yang diisi. */
export function terapkanSaran(rtl: RencanaTindakLanjut, saran: SaranAi): RencanaTindakLanjut {
  return {
    ...rtl,
    kegiatan: rtl.kegiatan?.trim() ? rtl.kegiatan : saran.kegiatan,
    sumberDaya: rtl.sumberDaya?.trim() ? rtl.sumberDaya : saran.sumberDaya,
    tenggat: rtl.tenggat ?? saran.tenggat,
    dariDrafAi: rtl.dariDrafAi || !rtl.kegiatan?.trim(),
  };
}

/**
 * Saran kegiatan dari asisten RTL (IX-6, Lampiran 7). Saran selalu berlabel draf dan ditinjau manusia:
 * "Pakai saran" hanya mengisi bagian yang masih kosong, dan penanggung jawab tetap dipilih tim.
 */
export function SaranAiDialog({
  rtl,
  open,
  onOpenChange,
  onPakai,
  onUbah,
}: {
  rtl: RencanaTindakLanjut | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPakai: (rtl: RencanaTindakLanjut, saran: SaranAi) => void;
  onUbah: (rtl: RencanaTindakLanjut, saran: SaranAi) => void;
}) {
  const saran = rtl ? saranUntuk(rtl) : null;
  const kosong = rtl ? isianKosong(rtl) : [];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Saran AI untuk {rtl?.id}</DialogTitle>
          <DialogDescription>Contoh kegiatan perbaikan untuk temuan ini. Tim memutuskan apakah saran dipakai.</DialogDescription>
        </DialogHeader>
        {rtl && saran ? (
          <div className="space-y-4">
            <Badge variant="warning">Draf AI, tinjau sebelum dipakai</Badge>
            <InfoRow label="Temuan" value={<span className="font-normal">{rtl.temuan}</span>} />
            <div className="space-y-3 rounded-lg border border-warning-border bg-warning-soft/40 p-4">
              <InfoRow label="Saran kegiatan" value={<span className="font-normal">{saran.kegiatan}</span>} />
              <InfoRow label="Kebutuhan sumber daya" value={<span className="font-normal">{saran.sumberDaya}</span>} />
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoRow
                  label="Penanggung jawab"
                  value={<span className="font-normal">{saran.penanggungJawab}</span>}
                  helper="Hanya jabatan; orangnya dipilih tim."
                />
                <InfoRow label="Tenggat usulan" value={formatDateId(saran.tenggat)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Yang dibaca asisten</p>
              <ul className="list-disc space-y-0.5 pl-5 text-sm">
                {saran.dibaca.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-muted-foreground">
              {kosong.length
                ? `Pakai saran mengisi yang masih kosong: ${kosong.join(", ")}. Isian tim tidak ditimpa, dan penanggung jawab tetap dipilih tim.`
                : "Kegiatan, kebutuhan sumber daya, dan tenggat sudah diisi tim. Yang kurang tinggal penanggung jawab, yang dipilih tim lewat Ubah dulu."}
            </p>
            <Alert
              tone="muted"
              icon={LockIcon}
              size="sm"
              description={
                rtl.sumber.jenis === "pascakasus"
                  ? `Asisten hanya membaca data kelembagaan. Untuk RTL dari tinjauan pascakasus ${rtl.sumber.nomorKasus}, yang dibaca hanya celah sistem yang ditulis tim; isi kasus, identitas, dan kronologi tidak pernah dikirim ke AI.`
                  : "Asisten hanya membaca data kelembagaan: jawaban dan bukti SAFEINDEKS, data SAFEGUARD, hasil survei agregat, dan juknis. Isi kasus, identitas, dan kronologi tidak pernah dikirim ke AI."
              }
            />
          </div>
        ) : null}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
          <Button type="button" variant="outline" onClick={() => rtl && saran && onUbah(rtl, saran)}>
            <PencilIcon size={16} />
            Ubah dulu
          </Button>
          {kosong.length ? (
            <Button type="button" onClick={() => rtl && saran && onPakai(rtl, saran)}>
              <CheckIcon size={16} />
              Pakai saran
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
