"use client";

import { DocumentPaper, KopPesantren, Paragraphs } from "@/components/features/safeguard/safeguard-r1-ui";
import type { KebijakanState } from "@/components/features/safeguard/safeguard-r1-store";
import { formatDateId } from "@/lib/formatters";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { JUKNIS, UNSUR_KEBIJAKAN } from "@/lib/himayah/juknis";

/**
 * Dokumen Kebijakan Pelindungan Santri utuh dari isi tiap unsur (GD-1): pratinjau di layar dan isi yang dicetak.
 * Selama masih draf, unsur yang kosong ditandai supaya tidak tercetak seolah lengkap.
 */
export function KebijakanDocument({ kebijakan }: { kebijakan: KebijakanState }) {
  const ditetapkan = kebijakan.status === "ditetapkan";
  const kosong = UNSUR_KEBIJAKAN.filter((unsur) => !kebijakan.isi[unsur.id]?.trim()).length;
  const yayasan = kebijakan.penetap === "yayasan";

  return (
    <DocumentPaper>
      <KopPesantren />

      <div className="space-y-1 text-center">
        <p className="text-base font-bold uppercase tracking-wide">Kebijakan Pelindungan Santri</p>
        <p className="text-xs">
          {ditetapkan
            ? `Ditetapkan dengan Surat Keputusan Nomor ${kebijakan.skNomor ?? "-"} tanggal ${formatDateId(kebijakan.ditetapkanAt)}`
            : kosong === 0
              ? `${kebijakan.versi} · draf siap SK pimpinan`
              : `${kebijakan.versi} · ${kosong} unsur belum diisi`}
        </p>
      </div>

      {!ditetapkan ? (
        <p className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
          Draf ini belum berlaku sampai ditetapkan dengan surat keputusan pimpinan pesantren atau yayasan.
        </p>
      ) : null}

      <section className="space-y-1.5">
        <h3 className="font-semibold">Dasar</h3>
        <p>
          {JUKNIS.nomor} tentang {JUKNIS.judul}.
        </p>
      </section>

      {UNSUR_KEBIJAKAN.map((unsur, index) => {
        const isi = kebijakan.isi[unsur.id]?.trim();
        return (
          <section key={unsur.id} className="space-y-1.5 break-inside-avoid">
            <h3 className="font-semibold">
              {index + 1}. {unsur.title}
            </h3>
            {isi ? (
              <Paragraphs text={isi} />
            ) : (
              <p className="rounded-md border border-dashed border-warning-border bg-warning-soft px-3 py-2 text-xs text-warning-strong">
                Belum diisi. Unsur ini wajib dimuat sebelum kebijakan ditetapkan (juknis Bab IV A butir {index + 1}).
              </p>
            )}
          </section>
        );
      })}

      <section className="space-y-1.5 break-inside-avoid">
        <h3 className="font-semibold">Tim Penyusun</h3>
        <p>{kebijakan.timPenyusun.join(", ")}.</p>
      </section>

      <footer className="flex justify-end pt-4 break-inside-avoid">
        <div className="w-64 space-y-1 text-left">
          <p>Ditetapkan di {DEMO_PESANTREN.kecamatan}</p>
          <p>pada tanggal {ditetapkan ? formatDateId(kebijakan.ditetapkanAt) : "...................."}</p>
          <p className="pt-1">{yayasan ? `Ketua ${DEMO_PESANTREN.yayasan},` : `Pimpinan ${DEMO_PESANTREN.nama},`}</p>
          <div className="h-16" aria-hidden />
          <p className="font-semibold">({yayasan ? "...................................." : DEMO_USERS.pimpinan.name})</p>
        </div>
      </footer>
    </DocumentPaper>
  );
}
