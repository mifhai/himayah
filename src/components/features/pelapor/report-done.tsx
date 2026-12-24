"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type Ref } from "react";
import { SearchIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { CopyButton } from "@/components/ui/copy-button";
import { Progress } from "@/components/ui/progress";
import { LAPORAN_DITERIMA_PETUGAS, PENERIMA_LAPORAN, TABLET } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import { BigButton, bigButtonClass } from "./kid-ui";
import { splitKode } from "./kode-lacak";
import styles from "./pelapor.module.css";
import { EmergencyContacts, type PublicMode } from "./public-frame";

/**
 * Layar sesudah laporan terkirim (PRD fitur 1 dan 2): kode lacak besar, cara mengingatnya, dan yang terjadi berikutnya.
 * Kode tidak pernah ditaruh di alamat halaman, karena alamat tercatat di riwayat browser. Di tablet kode tampil 60 detik
 * lalu layar kembali ke awal, tanpa tombol salin supaya kode tidak tertinggal di papan klip.
 *
 * Selama laporannya belum dibaca petugas (`LAPORAN_DITERIMA_PETUGAS`), layar ini tidak boleh mengatakan sudah terkirim.
 */
export function ReportDone({
  kodeLacak,
  bahaya,
  mode,
  headingRef,
  onFinish,
}: {
  kodeLacak: string;
  /** Pelapor menjawab masih terjadi, terluka, atau diancam */
  bahaya: boolean;
  mode: PublicMode;
  headingRef: Ref<HTMLHeadingElement>;
  onFinish: () => void;
}) {
  const tablet = mode === "tablet";
  const { word, digits } = splitKode(kodeLacak);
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
      <h2 id="layar-judul" ref={headingRef} tabIndex={-1} className="judul text-[2.625rem] leading-[0.98] outline-none sm:text-6xl">
        {LAPORAN_DITERIMA_PETUGAS ? "Laporanmu sudah terkirim." : "Contoh selesai. Laporannya belum dibaca petugas."}
      </h2>
      <p className="mt-4 text-lg leading-relaxed text-pretty text-depan-tinta-lembut">
        {LAPORAN_DITERIMA_PETUGAS
          ? "Terima kasih sudah berani bercerita. Kamu sudah melakukan hal yang benar."
          : "Halaman ini masih percobaan. Sesudah nomor di bawah ini adalah yang nanti dilihat pelapor."}
      </p>

      {LAPORAN_DITERIMA_PETUGAS ? null : (
        <div className="mt-8">
          <EmergencyContacts
            mode={mode}
            title="Butuh pertolongan sungguhan?"
            text={tablet ? "Ingat salah satu nomor ini, lalu hubungi dari telepon mana saja." : "Hubungi salah satu nomor ini sekarang."}
          />
        </div>
      )}

      <div className={cn(styles.karcis, "mt-12 px-5 py-7 text-center sm:px-8 sm:py-9")}>
        <p className="text-base font-semibold">Kode lacakmu</p>
        <p className={cn("judul mt-2", styles.kode)}>
          <span aria-hidden>{kodeLacak}</span>
          <span className="sr-only">
            {word}, {digits.split("").join(" ")}
          </span>
        </p>
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-base text-muted-foreground">
          Nama bunga dan empat angka.
          {tablet ? null : <CopyButton value={kodeLacak} label="kode lacak" />}
        </p>
      </div>

      <section aria-labelledby="cara-ingat" className="mt-12">
        <h3 id="cara-ingat" className="judul text-2xl sm:text-3xl">
          Cara mengingatnya
        </h3>
        <ul className="mt-4 divide-y-2 divide-foreground/12 border-y-2 border-foreground/12 text-base leading-relaxed text-pretty">
          <li className="py-3.5">
            Ingat nama bunganya, <strong className="font-semibold">{word}</strong>, lalu ucapkan angkanya satu per satu
            dalam hati: <strong className="whitespace-nowrap font-semibold">{digits.split("").join(" – ")}</strong>.
          </li>
          <li className="py-3.5">Ulangi tiga kali, lalu coba sebutkan tanpa melihat layar.</li>
          <li className="py-3.5">Kalau kamu menulisnya, simpan di tempat yang hanya kamu tahu. Jangan tunjukkan ke orang lain.</li>
          <li className="py-3.5">Lupa kodenya? Tidak apa-apa. Kamu boleh melapor lagi.</li>
        </ul>
      </section>

      <section aria-labelledby="sesudah-ini" className="mt-12">
        <h3 id="sesudah-ini" className="judul text-2xl sm:text-3xl">
          Apa yang terjadi sesudah ini?
        </h3>
        <ol className="mt-5 space-y-5">
          {[
            <>Laporanmu masuk ke {PENERIMA_LAPORAN}, dan hari itu juga ada satu petugas yang bertanggung jawab.</>,
            <>Paling lama 1 hari (1&nbsp;×&nbsp;24&nbsp;jam), petugas memastikan yang mengalami aman.</>,
            <>
              Petugas bisa mengirim pesan untukmu. Buka halaman <strong className="font-semibold">Cek Laporan</strong>, lalu masukkan kodemu untuk
              membaca kabar dan membalas.
              {tablet ? " Kamu bisa membukanya di tablet ini atau di HP mana saja." : null}
            </>,
          ].map((isi, index) => (
            <li key={index} className="flex gap-4 text-base leading-relaxed text-pretty">
              <span aria-hidden className="judul flex size-9 shrink-0 items-center justify-center rounded-full bg-kubah text-lg text-kubah-teks">
                {index + 1}
              </span>
              <span className="pt-1">{isi}</span>
            </li>
          ))}
        </ol>
      </section>

      {bahaya ? (
        <Alert
          tone="warning"
          icon={WarningIcon}
          className="mt-10 text-base"
          title="Kalau kamu dalam bahaya sekarang, jangan menunggu kabar."
          description={
            tablet
              ? "Minta tolong orang dewasa yang kamu percaya di dekatmu."
              : "Cari orang dewasa yang kamu percaya, atau telepon SAPA 129 (gratis) atau polisi 110."
          }
        />
      ) : null}

      {tablet ? (
        <div className="mt-12 rounded-3xl bg-card p-5 sm:p-7">
          <p className="text-base">
            Layar kembali ke awal dalam <strong className="font-semibold tabular-nums">{left} detik</strong>. Kode ini
            tidak disimpan di tablet.
          </p>
          <Progress className="mt-4" value={(left / TABLET.kodeTampilDetik) * 100} label="Sisa waktu kode lacak tampil" tone="success" />
          <BigButton className="mt-6" onClick={onFinish}>
            Aku sudah ingat kodenya
          </BigButton>
        </div>
      ) : (
        <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:justify-between">
          <BigButton variant="outline" onClick={onFinish}>
            Selesai
          </BigButton>
          <Link href="/lacak" className={bigButtonClass("primary")}>
            <SearchIcon size={22} />
            Cek laporan
          </Link>
        </div>
      )}
    </div>
  );
}
