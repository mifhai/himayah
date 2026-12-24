"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { PayungWaktu } from "@/components/ui/payung-waktu";
import { keluarDariKasus, nyatakanBebas } from "@/lib/himayah/demo-store";
import { PERAN_KASUS_LABEL, teksTerlapor, type Akses, type Kasus } from "@/lib/himayah/kasus";
import { LIMITS, tempatKasus } from "./kasus-logic";

/**
 * Pernyataan hubungan sebelum isi kasus tampil (PRD bagian 7, aturan 5). Berlaku untuk petugas dari lembaga mana pun,
 * dan hanya menampilkan yang perlu untuk menjawabnya. Yang punya hubungan keluar dari kasus tanpa membaca isinya.
 */
export function HubunganGate({ kasus, akses, akunId }: { kasus: Kasus; akses: Akses; akunId: string }) {
  const router = useRouter();
  const [keluar, setKeluar] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState<string>();
  const tempat = tempatKasus(kasus);

  const nyatakan = () => {
    if (!alasan.trim()) {
      setError("Tulis hubungannya secara singkat, mis. alumni atau kerabat pengasuh.");
      return;
    }
    keluarDariKasus(kasus.id, akunId, alasan.trim());
    toast.success(`Anda keluar dari ${kasus.id}.`, { description: "Penggantinya segera ditunjuk. Isi kasus tidak dibuka." });
    router.push("/kasus");
  };

  return (
    <Card>
      <CardContent className="px-5 py-10 sm:px-10 sm:py-14">
        <div className="mx-auto max-w-xl text-center">
          <PayungWaktu nada="kosong" ukuran="lg" className="mx-auto" />
          <h2 className="judul mt-6 text-3xl sm:text-4xl">Apakah Anda punya hubungan dengan kasus ini?</h2>
          <p className="mt-4 text-base text-pretty text-muted-foreground">
            Anda ditunjuk sebagai {PERAN_KASUS_LABEL[akses.peran].toLowerCase()}. Isinya terbuka sesudah Anda menyatakan tidak punya hubungan keluarga, pekerjaan, atau alumni dengan terlapor maupun pesantrennya.
          </p>
        </div>
        <div className="mx-auto mt-8 grid max-w-xl gap-3 sm:grid-cols-2">
          <InfoRow boxed label="Pesantren" value={tempat.nama} helper={tempat.wilayah} />
          <InfoRow boxed label="Terlapor" value={teksTerlapor(kasus.terlapor)} />
        </div>
        <div className="mx-auto mt-8 max-w-xl space-y-5">
          {keluar ? (
            <>
              <TextAreaField
                id="alasan-hubungan"
                label="Hubungan Anda"
                value={alasan}
                onChange={(value) => {
                  setAlasan(value);
                  setError(undefined);
                }}
                required
                error={error}
                rows={2}
                maxLength={LIMITS.alasan}
                hint="Hanya dibaca penanggung jawab dan koordinator, untuk menunjuk pengganti."
              />
              <div className="flex flex-wrap justify-center gap-2 max-sm:flex-col">
                <Button type="button" variant="outline" onClick={() => setKeluar(false)}>
                  Kembali
                </Button>
                <Button type="button" variant="destructive" onClick={nyatakan}>
                  Keluar dari kasus
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap justify-center gap-2 max-sm:flex-col">
              <Button type="button" size="lg" variant="outline" onClick={() => setKeluar(true)}>
                Ya, saya punya hubungan
              </Button>
              <Button type="button" size="lg" onClick={() => nyatakanBebas(kasus.id, akunId)}>
                Tidak ada, buka kasus
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
