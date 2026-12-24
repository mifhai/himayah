"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { SendIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import type { CurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { kirimPesan } from "@/lib/himayah/demo-store";
import { PELAPOR_LABEL, type Kasus } from "@/lib/himayah/kasus";
import { cn } from "@/lib/utils";
import { LIMITS } from "./kasus-logic";
import { Muted } from "./kasus-shared";

function Utas({ laporan, user, terbuka, judul }: { laporan: Kasus; user: CurrentUser; terbuka: boolean; judul: string }) {
  const [teks, setTeks] = useState("");
  const [error, setError] = useState<string>();
  const kirim = () => {
    if (!teks.trim()) {
      setError("Tulis pesannya dulu.");
      return;
    }
    kirimPesan(laporan.id, "petugas", teks.trim(), user.id);
    setTeks("");
    toast.success("Pesan terkirim.", { description: "Pelapor membacanya di halaman lacak dengan kodenya." });
  };
  return (
    <Card>
      <CardHeading title={judul} description="Pelapor membaca dan membalas di halaman lacak dengan kodenya, tanpa menyebut nama." />
      <CardContent className="space-y-4">
        {laporan.pesan.length ? (
          <ol className="space-y-3">
            {laporan.pesan.map((pesan, index) => (
              <li key={`${pesan.at}-${index}`} className={cn("w-fit max-w-[85%] rounded-3xl px-5 py-3.5 text-sm sm:max-w-xl", pesan.dari === "petugas" ? "ml-auto rounded-br-md bg-primary-50" : "rounded-bl-md bg-muted")}>
                <Muted>
                  {pesan.dari === "petugas" ? "Petugas" : "Pelapor"} · {formatDateId(pesan.at, true)}
                </Muted>
                <p className="mt-1 whitespace-pre-line">{pesan.teks}</p>
              </li>
            ))}
          </ol>
        ) : (
          <Muted>Belum ada pesan.</Muted>
        )}
        {terbuka ? (
          <div className="space-y-3 border-t border-border pt-5">
            <TextAreaField
              id={`pesan-${laporan.id}`}
              label="Balas pelapor"
              value={teks}
              onChange={(value) => {
                setTeks(value);
                setError(undefined);
              }}
              error={error}
              rows={3}
              maxLength={LIMITS.pesan}
              hint="Jangan tulis nama korban: HP pelapor bisa dibaca orang lain."
            />
            <Button type="button" onClick={kirim}>
              <SendIcon size={18} />
              Kirim
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

/**
 * Pesan dua arah dengan pelapor. Laporan yang digabung tetap punya percakapan sendiri, supaya pelapor yang satu tidak
 * membaca pesan pelapor lain.
 */
export function PanelPesan({ kasus, gabungan, user, terbuka }: { kasus: Kasus; gabungan: Kasus[]; user: CurrentUser; terbuka: boolean }) {
  return (
    <div className="space-y-4">
      {[kasus, ...gabungan].map((laporan) => (
        <Utas
          key={laporan.id}
          laporan={laporan}
          user={user}
          terbuka={terbuka}
          judul={laporan.id === kasus.id ? "Pesan dengan Pelapor" : `Pesan dengan Pelapor ${laporan.id} (${PELAPOR_LABEL[laporan.pelapor.kedudukan].toLowerCase()})`}
        />
      ))}
    </div>
  );
}
