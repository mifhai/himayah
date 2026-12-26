"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { CheckIcon, MinusIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/juknis-ref";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import { PayungPanel } from "@/components/ui/payung-panel";
import type { CurrentUser } from "@/lib/auth/current-user";
import { formatDateId, lowerFirst } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { pihakDiAtasPimpinan } from "@/lib/himayah/demo/pesantren";
import { ubahKasus } from "@/lib/himayah/demo-store";
import { PELINDUNGAN_SEGERA, type PelindunganSegeraId } from "@/lib/himayah/juknis";
import { statusKasus, tahapKasus, teksTenggat, terlaporBerkuasa, wajibBerat, type Akses, type Kasus } from "@/lib/himayah/kasus";
import { pelindunganSelesai } from "@/lib/himayah/tugas";
import { cn } from "@/lib/utils";
import { LIMITS, WAKTU_SALAH, tempatKasus, toWibIso, wibDate, wibTime } from "./kasus-logic";
import { DateTimeFields, Muted } from "./kasus-shared";

interface DialogState {
  id: PelindunganSegeraId;
  berlaku: boolean;
}

function keterangan(kasus: Kasus, id: PelindunganSegeraId): string | null {
  const anak = kasus.terlapor.kedudukan === "santri" || kasus.terlapor.kedudukan === "pengurus_santri";
  if (id === "nonaktif" && terlaporBerkuasa(kasus.terlapor.kedudukan)) return `Terlapornya memegang kendali di sana: minta kepada ${pihakDiAtasPimpinan(tempatKasus(kasus).pesantren)}, sesudah korban aman.`;
  if (id === "nonaktif" && anak) return "Terlapor anak: dipisahkan dari korban, bukan dihukum.";
  if (id === "medis" && wajibBerat(kasus)) return "Dugaan kekerasan seksual: periksakan sesegera mungkin.";
  if (id === "aph" && wajibBerat(kasus)) return "Wajib, paling lambat 3\u00a0×\u00a024\u00a0jam.";
  return null;
}

const kalimat = (teks: string) => `${teks.charAt(0).toUpperCase()}${teks.slice(1)}`;

/** Daftar periksa pelindungan segera 1 × 24 jam (PRD bagian 5, fitur 8; juknis Bab VI A), tanpa menunggu pembuktian. */
export function PanelPelindungan({ kasus, akses, user }: { kasus: Kasus; akses: Akses; user: CurrentUser }) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [tanggal, setTanggal] = useState(wibDate());
  const [jam, setJam] = useState(wibTime());
  const [catatan, setCatatan] = useState("");
  const [errors, setErrors] = useState<{ waktu?: string; catatan?: string }>({});
  const tahap = tahapKasus(kasus).find((item) => item.id === "lindungi")!;
  const selesai = pelindunganSelesai(kasus);
  // Pendamping korban tetap bisa bekerja selagi penanggung jawab yang keluar belum diganti.
  const ubah = akses.kerjakan && statusKasus(kasus) !== "selesai";
  const butir = PELINDUNGAN_SEGERA.find((item) => item.id === dialog?.id);

  const buka = (id: PelindunganSegeraId, berlaku: boolean) => {
    const sekarang = kasus.pelindungan[id];
    setDialog({ id, berlaku });
    setTanggal(wibDate(sekarang?.at));
    setJam(wibTime(sekarang?.at));
    setCatatan((berlaku ? sekarang?.catatan : sekarang?.tidakBerlaku) ?? "");
    setErrors({});
  };

  const simpan = () => {
    if (!dialog || !butir) return;
    const at = toWibIso(tanggal, jam);
    const next: typeof errors = {};
    if (dialog.berlaku && !at) next.waktu = WAKTU_SALAH;
    if (!dialog.berlaku && !catatan.trim()) next.catatan = "Alasan wajib diisi.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const nilai = dialog.berlaku ? { at: at ?? DEMO_NOW_ISO, catatan: catatan.trim() || undefined } : { tidakBerlaku: catatan.trim() };
    const sesudah = { ...kasus.pelindungan, [dialog.id]: nilai };
    const lengkap = PELINDUNGAN_SEGERA.every((item) => sesudah[item.id]?.at || sesudah[item.id]?.tidakBerlaku);
    ubahKasus(
      kasus.id,
      (item) => ({ pelindungan: { ...item.pelindungan, [dialog.id]: nilai }, lindungiSelesaiAt: lengkap ? (item.lindungiSelesaiAt ?? DEMO_NOW_ISO) : undefined }),
      { akunId: user.id, teks: `${butir.title}${dialog.berlaku ? "" : " (tidak berlaku)"}${catatan.trim() ? `: ${catatan.trim()}` : "."}`, untuk: "inti", catatan: "Mengisi pelindungan segera" }
    );
    const baruAman = dialog.id === "aman" && dialog.berlaku && !kasus.pelindungan.aman?.at;
    toast.success(lengkap && !kasus.lindungiSelesaiAt ? "Pelindungan segera lengkap." : "Pelindungan dicatat.", {
      description: baruAman && kasus.jalur === "berat" ? "Korban aman, jadi satgas lain sekarang bisa diundang." : undefined,
    });
    setDialog(null);
  };

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-x-7 gap-y-5 pt-5 sm:pt-6">
        <PayungPanel
          ukuran="xl"
          isi={PELINDUNGAN_SEGERA.map((item) => (kasus.pelindungan[item.id]?.at || kasus.pelindungan[item.id]?.tidakBerlaku ? 1 : 0))}
          nada={tahap.overdue ? "lewat" : selesai < PELINDUNGAN_SEGERA.length ? "segera" : "tenang"}
          className="max-sm:size-28"
        />
        <div className="min-w-0 flex-1 basis-60">
          <CardTitle className="text-2xl">
            {selesai} dari {PELINDUNGAN_SEGERA.length} pelindungan selesai
          </CardTitle>
          <p className="mt-2 max-w-md text-sm text-pretty text-muted-foreground">
            Keselamatan lebih dulu, tanpa menunggu bukti. Batasnya 1&nbsp;×&nbsp;24&nbsp;jam sejak laporan diterima. <JuknisRef>Bab VI A</JuknisRef>
          </p>
          <p className={cn("mt-3 text-base font-semibold", tahap.overdue && "text-danger")}>
            {kasus.lindungiSelesaiAt ? `Lengkap ${formatDateId(kasus.lindungiSelesaiAt, true)}` : kalimat(teksTenggat(tahap))}
          </p>
        </div>
      </CardContent>
      <CardContent>
        <ol className="divide-y divide-border border-t border-border">
          {PELINDUNGAN_SEGERA.map((item, index) => {
            const isi = kasus.pelindungan[item.id];
            const catatanKhusus = keterangan(kasus, item.id);
            const wajib = item.id === "aman" || (item.id === "aph" && wajibBerat(kasus));
            const beres = !!isi?.at || !!isi?.tidakBerlaku;
            return (
              <li key={item.id} className="flex flex-wrap gap-x-4 gap-y-3 py-4 sm:flex-nowrap">
                <span
                  aria-hidden
                  className={cn(
                    "judul flex size-8 shrink-0 items-center justify-center rounded-full text-base",
                    isi?.at && "bg-payung-hijau text-white",
                    isi?.tidakBerlaku && "bg-muted text-muted-foreground",
                    !beres && (tahap.overdue ? "bg-payung-koral text-payung-koral-teks" : "bg-payung-emas text-warning-solid-foreground")
                  )}
                >
                  {isi?.at ? <CheckIcon size={18} strokeWidth={3} /> : isi?.tidakBerlaku ? <MinusIcon size={18} strokeWidth={3} /> : index + 1}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-base leading-snug font-semibold">
                    {item.title}
                    <span className="sr-only">{isi?.at ? ", selesai" : isi?.tidakBerlaku ? ", tidak berlaku" : ", belum"}</span>
                  </p>
                  {isi?.at ? (
                    <Muted className="mt-1">{formatDateId(isi.at, true)}</Muted>
                  ) : isi?.tidakBerlaku ? (
                    <Muted className="mt-1">Tidak berlaku</Muted>
                  ) : (
                    <p className="mt-1 text-sm text-pretty text-muted-foreground">{item.detail}</p>
                  )}
                  {catatanKhusus && !isi?.at ? <p className="mt-1.5 text-sm font-medium text-pretty">{catatanKhusus}</p> : null}
                  {isi?.catatan || isi?.tidakBerlaku ? <p className="mt-1.5 text-sm text-pretty">{isi.catatan ?? isi.tidakBerlaku}</p> : null}
                </div>
                {ubah ? (
                  <div className="flex flex-wrap items-start gap-2 max-sm:w-full max-sm:justify-end sm:shrink-0">
                    {!isi?.at && !wajib ? (
                      <Button type="button" size="sm" variant="ghost" onClick={() => buka(item.id, false)}>
                        {isi?.tidakBerlaku ? "Ubah alasan" : "Tidak berlaku"}
                      </Button>
                    ) : null}
                    <Button type="button" size="sm" variant={isi?.at ? "outline" : "default"} onClick={() => buka(item.id, true)}>
                      {isi?.at ? "Ubah" : "Tandai selesai"}
                      <span className="sr-only">: {item.title}</span>
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </CardContent>

      {dialog && butir ? (
        <FormDialog open onOpenChange={(open) => !open && setDialog(null)} title={dialog.berlaku ? butir.title : `Tidak berlaku: ${lowerFirst(butir.title)}`} description={butir.detail} onSubmit={simpan}>
          {dialog.berlaku ? (
            <DateTimeFields idPrefix="lindungi" dateLabel="Tanggal dikerjakan" date={tanggal} time={jam} onDate={setTanggal} onTime={setJam} error={errors.waktu} required />
          ) : null}
          <TextAreaField
            id="lindungi-catatan"
            label={dialog.berlaku ? "Catatan" : "Alasan"}
            value={catatan}
            onChange={(value) => {
              setCatatan(value);
              setErrors((current) => ({ ...current, catatan: undefined }));
            }}
            required={!dialog.berlaku}
            error={errors.catatan}
            rows={3}
            maxLength={LIMITS.catatan}
          />
        </FormDialog>
      ) : null}
    </Card>
  );
}
