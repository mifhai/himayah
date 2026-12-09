"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type Ref } from "react";
import { CheckCircleIcon, SearchIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { CopyButton } from "@/components/ui/copy-button";
import { Progress } from "@/components/ui/progress";
import type { CaseRecord } from "@/lib/himayah/cases";
import { TABLET, type PesantrenPublik } from "@/lib/himayah/demo/pelapor";
import { BigButton, bigButtonClass } from "./kid-ui";
import { splitKode } from "./kode-lacak";
import styles from "./pelapor.module.css";
import type { PublicMode } from "./public-frame";
import type { Routing } from "./report-model";

function penerimaOf(routing: Routing, pesantren: PesantrenPublik): string {
  if (routing.langsung) return pesantren.kantorKemenag;
  if (routing.otomatis) return `Satgas PPK ${pesantren.namaPendek} dan ${pesantren.kantorKemenag}`;
  return `Satgas PPK ${pesantren.namaPendek}`;
}

/**
 * Layar sesudah laporan terkirim (LP-5): kode lacak besar, cara mengingatnya, dan yang terjadi berikutnya. Kode tidak
 * pernah ditaruh di alamat halaman, karena alamat tercatat di riwayat browser. Di tablet kode tampil 60 detik lalu
 * layar kembali ke awal, tanpa tombol salin supaya kode tidak tertinggal di papan klip.
 */
export function ReportDone({
  record,
  routing,
  bahaya,
  mode,
  pesantren,
  headingRef,
  onFinish,
}: {
  record: CaseRecord;
  routing: Routing;
  /** Pelapor menjawab masih terjadi */
  bahaya: boolean;
  mode: PublicMode;
  pesantren: PesantrenPublik;
  headingRef: Ref<HTMLHeadingElement>;
  onFinish: () => void;
}) {
  const tablet = mode === "tablet";
  const { word, digits } = splitKode(record.kodeLacak);
  const [left, setLeft] = useState<number>(TABLET.kodeTampilDetik);
  const finishRef = useRef(onFinish);

  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!tablet) return;
    const start = Date.now();
    const timer = window.setInterval(() => {
      const remaining = TABLET.kodeTampilDetik - Math.floor((Date.now() - start) / 1000);
      if (remaining <= 0) {
        window.clearInterval(timer);
        finishRef.current();
        return;
      }
      setLeft(remaining);
    }, 250);
    return () => window.clearInterval(timer);
  }, [tablet]);

  return (
    <div>
      <div className="text-center">
        <span aria-hidden className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-50 text-primary">
          <CheckCircleIcon size={36} />
        </span>
        <h2
          id="layar-judul"
          ref={headingRef}
          tabIndex={-1}
          className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-balance text-foreground outline-none"
        >
          Laporanmu sudah terkirim
        </h2>
        <p className="mt-2 text-lg leading-relaxed text-foreground/80">
          Terima kasih sudah berani bercerita. Kamu sudah melakukan hal yang benar.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border-2 border-dashed border-primary/50 bg-primary-50 p-5 text-center sm:p-6">
        <p className="text-base font-medium text-foreground">Kode lacakmu</p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <p className={`${styles.kode} text-foreground`}>
            <span aria-hidden>{record.kodeLacak}</span>
            <span className="sr-only">
              {word}, {digits.split("").join(" ")}
            </span>
          </p>
          {tablet ? null : <CopyButton value={record.kodeLacak} label="kode lacak" />}
        </div>
        <p className="mt-2 text-base text-muted-foreground">Nama bunga dan empat angka.</p>
      </div>

      <section aria-labelledby="cara-ingat" className="mt-8">
        <h3 id="cara-ingat" className="text-lg font-semibold text-foreground">
          Cara mengingatnya
        </h3>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-relaxed text-foreground marker:text-primary">
          <li>
            Ingat nama bunganya, <strong className="font-semibold">{word}</strong>, lalu ucapkan angkanya satu per satu
            dalam hati: <strong className="whitespace-nowrap font-semibold">{digits.split("").join(" – ")}</strong>.
          </li>
          <li>Ulangi tiga kali, lalu coba sebutkan tanpa melihat layar.</li>
          <li>Kalau kamu menulisnya, simpan di tempat yang hanya kamu tahu. Jangan tunjukkan ke orang lain.</li>
          <li>Lupa kodenya? Tidak apa-apa. Kamu boleh melapor lagi atau datang langsung ke petugas.</li>
        </ul>
      </section>

      <section aria-labelledby="sesudah-ini" className="mt-8">
        <h3 id="sesudah-ini" className="text-lg font-semibold text-foreground">
          Apa yang terjadi sesudah ini?
        </h3>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-base leading-relaxed text-foreground marker:font-semibold marker:text-primary">
          <li>Laporanmu sudah masuk ke {penerimaOf(routing, pesantren)}.</li>
          <li>
            Petugas menindaklanjutinya paling lama 1 hari (1 × 24 jam), dimulai dengan memastikan yang mengalami aman.
          </li>
          <li>
            Petugas bisa mengirim pesan untukmu. Buka halaman <strong className="font-semibold">Cek Laporan</strong>,
            lalu masukkan kodemu untuk membaca kabar dan membalas.
            {tablet ? " Kamu bisa membukanya di tablet ini atau di HP mana saja." : null}
          </li>
        </ol>
      </section>

      {bahaya ? (
        <Alert
          tone="warning"
          icon={WarningIcon}
          className="mt-6"
          title="Kalau kamu dalam bahaya sekarang, jangan menunggu kabar."
          description={
            tablet
              ? "Minta tolong orang dewasa yang kamu percaya di dekatmu."
              : "Cari orang dewasa yang kamu percaya, atau telepon SAPA 129 (gratis) atau polisi 110."
          }
        />
      ) : null}

      {tablet ? (
        <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-4 sm:p-5">
          <p className="text-base text-foreground">
            Layar kembali ke awal dalam <strong className="font-semibold tabular-nums">{left} detik</strong>. Kode ini
            tidak disimpan di tablet.
          </p>
          <Progress
            className="mt-3"
            value={(left / TABLET.kodeTampilDetik) * 100}
            label="Sisa waktu kode lacak tampil"
            tone="info"
          />
          <BigButton className="mt-4" onClick={onFinish}>
            Aku sudah ingat kodenya
          </BigButton>
        </div>
      ) : (
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-between">
          <BigButton variant="outline" onClick={onFinish}>
            Selesai
          </BigButton>
          <Link href="/lacak" className={bigButtonClass("primary")}>
            <SearchIcon size={20} />
            Cek laporan
          </Link>
        </div>
      )}
    </div>
  );
}
