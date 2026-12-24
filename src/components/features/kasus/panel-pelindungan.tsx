"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { CheckCircleIcon, CircleIcon, ShieldCheckIcon, WarningIcon } from "@/components/icons";
import { DeadlineBadge } from "@/components/features/himayah/deadline-badge";
import { JuknisRef } from "@/components/features/himayah/juknis-ref";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import { Progress } from "@/components/ui/progress";
import type { CurrentUser } from "@/lib/auth/current-user";
import { formatDateId, lowerFirst } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { ubahKasus } from "@/lib/himayah/demo-store";
import { PELINDUNGAN_SEGERA, type PelindunganSegeraId } from "@/lib/himayah/juknis";
import { statusKasus, tahapKasus, terlaporBerkuasa, wajibBerat, type Akses, type Kasus } from "@/lib/himayah/kasus";
import { pelindunganSelesai } from "@/lib/himayah/tugas";
import { LIMITS, WAKTU_SALAH, toWibIso, wibDate, wibTime } from "./kasus-logic";
import { DateTimeFields, Muted } from "./kasus-shared";

interface DialogState {
  id: PelindunganSegeraId;
  berlaku: boolean;
}

function keterangan(kasus: Kasus, id: PelindunganSegeraId): string | null {
  const anak = kasus.terlapor.kedudukan === "santri" || kasus.terlapor.kedudukan === "pengurus_santri";
  if (id === "nonaktif" && terlaporBerkuasa(kasus.terlapor.kedudukan)) return "Terlapornya memegang kendali di pesantren: minta kepada yayasan, sesudah korban aman.";
  if (id === "nonaktif" && anak) return "Terlapor anak: dipisahkan dari korban, bukan dihukum.";
  if (id === "medis" && wajibBerat(kasus)) return "Dugaan kekerasan seksual: periksakan sesegera mungkin.";
  if (id === "aph" && wajibBerat(kasus)) return "Wajib, paling lambat 3 × 24 jam.";
  return null;
}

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
      <CardHeading
        icon={ShieldCheckIcon}
        title="Pelindungan Segera"
        description="Keselamatan lebih dulu, tanpa menunggu bukti. Batasnya 1 × 24 jam sejak laporan diterima."
        actions={<DeadlineBadge tahap={tahap} />}
      />
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Progress value={(selesai / PELINDUNGAN_SEGERA.length) * 100} label="Butir pelindungan yang selesai" tone={tahap.overdue ? "danger" : "success"} />
          <Muted>
            {selesai} dari {PELINDUNGAN_SEGERA.length} selesai
            {kasus.lindungiSelesaiAt ? `, lengkap ${formatDateId(kasus.lindungiSelesaiAt, true)}` : ""}. <JuknisRef>Bab VI A</JuknisRef>
          </Muted>
        </div>
        <ol className="divide-y divide-border/60">
          {PELINDUNGAN_SEGERA.map((item) => {
            const isi = kasus.pelindungan[item.id];
            const catatanKhusus = keterangan(kasus, item.id);
            const wajib = item.id === "aman" || (item.id === "aph" && wajibBerat(kasus));
            return (
              <li key={item.id} className="flex gap-3 py-3">
                {isi?.at ? (
                  <CheckCircleIcon size={20} className="mt-0.5 shrink-0 text-success" />
                ) : isi?.tidakBerlaku ? (
                  <CircleIcon size={20} className="mt-0.5 shrink-0 text-muted-foreground" />
                ) : (
                  <WarningIcon size={20} className={tahap.overdue ? "mt-0.5 shrink-0 text-danger" : "mt-0.5 shrink-0 text-warning"} />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{item.title}</p>
                    {isi?.at ? (
                      <Badge variant="success" size="sm">{formatDateId(isi.at, true)}</Badge>
                    ) : isi?.tidakBerlaku ? (
                      <Badge variant="muted" size="sm">Tidak berlaku</Badge>
                    ) : (
                      <Badge variant={tahap.overdue ? "danger" : "warning"} size="sm">Belum</Badge>
                    )}
                  </div>
                  {isi?.at || isi?.tidakBerlaku ? null : <Muted>{item.detail}</Muted>}
                  {catatanKhusus && !isi?.at ? <p className="text-xs font-medium text-foreground/80">{catatanKhusus}</p> : null}
                  {isi?.catatan || isi?.tidakBerlaku ? <Muted>{isi.catatan ?? isi.tidakBerlaku}</Muted> : null}
                  {ubah ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button type="button" size="xs" variant={isi?.at ? "outline" : "default"} onClick={() => buka(item.id, true)}>
                        {isi?.at ? "Ubah" : "Tandai selesai"}
                      </Button>
                      {!isi?.at && !wajib ? (
                        <Button type="button" size="xs" variant="outline" onClick={() => buka(item.id, false)}>
                          {isi?.tidakBerlaku ? "Ubah alasan" : "Tidak berlaku"}
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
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
