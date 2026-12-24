"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/icons";
import { CeritaPelapor, IsiLaporan, TandaBahayaBadges } from "@/components/features/laporan/isi-laporan";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import type { CurrentUser } from "@/lib/auth/current-user";
import { lowerFirst } from "@/lib/formatters";
import { catatJejak, ubahKasus } from "@/lib/himayah/demo-store";
import { PELAPOR_LABEL, TERLAPOR_LABEL, statusKasus, teksAkses, type Akses, type Kasus } from "@/lib/himayah/kasus";
import { LIMITS, teksBentuk } from "./kasus-logic";

/**
 * Ringkasan kasus sesuai hak lihatnya. Satgas yang diundang hanya membaca ringkasan tanpa nama; nama korban dan
 * pelapor tersamar sampai ditampilkan, dan setiap penampilan tercatat.
 */
export function PanelRingkasan({
  kasus,
  gabungan,
  akses,
  user,
  namaTampil,
  onNama,
}: {
  kasus: Kasus;
  /** Laporan lain tentang peristiwa yang sama, yang digabungkan ke kasus ini */
  gabungan: Kasus[];
  akses: Akses;
  user: CurrentUser;
  namaTampil: boolean;
  onNama: (tampil: boolean) => void;
}) {
  const [mengubah, setMengubah] = useState(false);
  const [kehendak, setKehendak] = useState(kasus.kehendakKorban ?? "");
  const [error, setError] = useState<string>();
  const terbuka = statusKasus(kasus) !== "selesai";

  const tampilkan = () => {
    catatJejak({ akunId: user.id, kasusId: kasus.id, aksi: "nama" });
    onNama(true);
  };

  const simpanKehendak = () => {
    if (!kehendak.trim()) {
      setError("Tulis kehendak korban dengan kata-katanya sendiri.");
      return;
    }
    ubahKasus(kasus.id, () => ({ kehendakKorban: kehendak.trim() }), { akunId: user.id, teks: `Kehendak korban: ${kehendak.trim()}`, untuk: "inti" });
    toast.success("Kehendak korban dicatat.");
    setMengubah(false);
  };

  return (
    <div className="space-y-4">
      <Alert tone="muted" size="sm" icon={LockIcon} description={teksAkses(akses)} />

      <Card>
        <CardHeading
          title="Ringkasan"
          actions={
            akses.korban ? (
              <Button type="button" variant="outline" size="sm" onClick={namaTampil ? () => onNama(false) : tampilkan}>
                {namaTampil ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                {namaTampil ? "Sembunyikan nama" : "Tampilkan nama"}
              </Button>
            ) : null
          }
        />
        <CardContent className="space-y-5">
          <p className="max-w-2xl text-lg leading-snug font-medium text-pretty">{kasus.ringkasan}</p>
          <div className="flex flex-wrap gap-1.5">
            <TandaBahayaBadges kasus={kasus} />
          </div>
          {akses.isi ? (
            <IsiLaporan kasus={akses.pelapor ? kasus : { ...kasus, pelapor: { ...kasus.pelapor, nama: "Nama tidak ditampilkan", kontak: undefined } }} nama={namaTampil} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow label="Bentuk" value={teksBentuk(kasus)} />
              <InfoRow label="Terlapor" value={TERLAPOR_LABEL[kasus.terlapor.kedudukan]} />
              {namaTampil && akses.korban ? <InfoRow label="Korban" value={[kasus.korban.nama, kasus.korban.kelas].filter(Boolean).join(", ")} /> : null}
            </div>
          )}
        </CardContent>
      </Card>

      {akses.isi ? (
        <>
          <Card>
            <CardHeading title="Cerita Pelapor" description="Dicatat sekali. Jangan meminta korban mengulangnya kepada siapa pun." />
            <CardContent className="space-y-4">
              <CeritaPelapor kasus={kasus} />
              {gabungan.map((laporan) => (
                <div key={laporan.id} className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Laporan {laporan.id} dari {lowerFirst(PELAPOR_LABEL[laporan.pelapor.kedudukan])}, digabungkan ke kasus ini
                  </p>
                  <CeritaPelapor kasus={laporan} />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeading
              title="Kehendak Korban"
              description="Dipertimbangkan di setiap keputusan yang menyangkut dirinya."
              actions={
                akses.kerjakan && terbuka ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setKehendak(kasus.kehendakKorban ?? "");
                      setError(undefined);
                      setMengubah(true);
                    }}
                  >
                    {kasus.kehendakKorban ? "Ubah" : "Catat"}
                  </Button>
                ) : null
              }
            />
            <CardContent>
              <p className="text-base text-pretty">{kasus.kehendakKorban ?? <span className="text-muted-foreground">Belum dicatat.</span>}</p>
            </CardContent>
          </Card>
        </>
      ) : null}

      <FormDialog open={mengubah} onOpenChange={setMengubah} title="Kehendak korban" onSubmit={simpanKehendak}>
        <TextAreaField
          id="kehendak"
          label="Kehendak korban"
          value={kehendak}
          onChange={(value) => {
            setKehendak(value);
            setError(undefined);
          }}
          required
          error={error}
          rows={3}
          maxLength={LIMITS.catatan}
          hint="Dengan kata-katanya sendiri, mis. ingin tetap mondok tetapi tidak seasrama dengan terlapor."
        />
      </FormDialog>
    </div>
  );
}
