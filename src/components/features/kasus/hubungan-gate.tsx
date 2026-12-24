"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { LockIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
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
      <CardContent className="p-6 sm:p-10">
        <EmptyState icon={LockIcon} title="Apakah Anda punya hubungan dengan kasus ini?" className="py-0">
          Anda ditunjuk sebagai {PERAN_KASUS_LABEL[akses.peran].toLowerCase()}. Isinya terbuka sesudah Anda menyatakan tidak punya hubungan keluarga, pekerjaan, atau alumni dengan terlapor maupun pesantrennya.
        </EmptyState>
        <div className="mx-auto mt-6 grid max-w-lg gap-3 sm:grid-cols-2">
          <InfoRow boxed label="Pesantren" value={tempat.nama} helper={tempat.wilayah} />
          <InfoRow boxed label="Terlapor" value={teksTerlapor(kasus.terlapor)} />
        </div>
        <div className="mx-auto mt-6 max-w-lg space-y-4">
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
              <div className="flex flex-wrap justify-center gap-2">
                <Button type="button" variant="outline" onClick={() => setKeluar(false)}>
                  Kembali
                </Button>
                <Button type="button" variant="destructive" onClick={nyatakan}>
                  Keluar dari kasus
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap justify-center gap-2">
              <Button type="button" variant="outline" onClick={() => setKeluar(true)}>
                Ya, saya punya hubungan
              </Button>
              <Button type="button" onClick={() => nyatakanBebas(kasus.id, akunId)}>
                Tidak ada, buka kasus
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
