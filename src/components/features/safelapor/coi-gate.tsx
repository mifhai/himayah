"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { LockIcon, ShieldCheckIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
import { TERLAPOR_LABEL, type CaseRecord } from "@/lib/himayah/cases";
import { declareConflict, declareNoConflict } from "@/lib/himayah/demo-store";
import { LARANGAN_SATGAS } from "@/lib/himayah/juknis";
import { LIMITS } from "./case-logic";

const LARANGAN_E = LARANGAN_SATGAS.find((item) => item.id === "e")!;

/**
 * Deklarasi konflik kepentingan sebelum isi kasus tampil (LP-12; juknis Bab V D3e). Hanya inisial dan
 * kedudukan yang ditampilkan, cukup untuk menilai apakah kasus melibatkan diri, keluarga, atau pihak yang
 * berkepentingan. Anggota yang menyatakan konflik dikeluarkan dari kasus dan kembali ke daftarnya.
 */
export function CoiGate({ record, memberId }: { record: CaseRecord; memberId: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"tanya" | "konflik">("tanya");
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState<string>();

  const leave = () => router.push("/safelapor");

  const confirmConflict = () => {
    if (!alasan.trim()) {
      setError("Tulis alasan singkat, mis. hubungan keluarga dengan korban atau terlapor.");
      return;
    }
    declareConflict(record.id, memberId, alasan.trim());
    toast.success(`Anda dikeluarkan dari ${record.id}.`, {
      description: "Ketua Satgas diberi tahu untuk menugaskan anggota lain. Isi kasus tidak dibuka.",
    });
    leave();
  };

  return (
    <>
      <Card>
        <EmptyState icon={LockIcon} title="Isi kasus belum dibuka" className="p-10">
          Isi kasus tampil sesudah Anda menyatakan tidak punya konflik kepentingan dengan kasus ini.
        </EmptyState>
      </Card>
      <Dialog open onOpenChange={(open) => !open && leave()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nyatakan konflik kepentingan</DialogTitle>
            <DialogDescription>
              Anda ditugaskan pada {record.id}. Sebelum membuka isinya, nyatakan apakah kasus ini melibatkan Anda,
              keluarga Anda, atau pihak yang punya hubungan kepentingan dengan Anda.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <InfoRow boxed label="Korban" value={`${record.korban.inisial}${record.korban.kelas ? `, ${record.korban.kelas}` : ""}`} />
            <InfoRow boxed label="Terlapor" value={`${record.terlapor.inisial}, ${TERLAPOR_LABEL[record.terlapor.kedudukan].toLowerCase()}`} />
          </div>
          <div className="flex gap-2.5 rounded-lg border border-border bg-muted/40 p-3 text-xs">
            <ShieldCheckIcon size={16} className="shrink-0 text-primary-600" />
            <p>
              Anggota Satgas dilarang {LARANGAN_E.title.charAt(0).toLowerCase() + LARANGAN_E.title.slice(1)}. {LARANGAN_E.detail}{" "}
              <JuknisRef>Bab V D3e</JuknisRef>
            </p>
          </div>
          {mode === "konflik" ? (
            <TextAreaField
              id="coi-alasan"
              label="Alasan konflik kepentingan"
              value={alasan}
              onChange={(value) => {
                setAlasan(value);
                setError(undefined);
              }}
              required
              error={error}
              hint="Alasan hanya dibaca Ketua Satgas untuk menugaskan pengganti."
              maxLength={LIMITS.alasan}
            />
          ) : null}
          <DialogFooter>
            {mode === "tanya" ? (
              <>
                <Button type="button" variant="outline" onClick={() => setMode("konflik")}>
                  Saya punya konflik
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    declareNoConflict(record.id, memberId);
                    toast.success("Pernyataan tidak ada konflik kepentingan dicatat.");
                  }}
                >
                  Tidak ada konflik, buka kasus
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={() => setMode("tanya")}>
                  Kembali
                </Button>
                <Button type="button" variant="destructive" onClick={confirmConflict}>
                  Nyatakan dan keluar dari kasus
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
