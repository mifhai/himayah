"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CheckIcon, ClockIcon, SearchIcon, SendIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TextLink } from "@/components/ui/text-link";
import { formatDateId, formatNumber } from "@/lib/formatters";
import { KODE_LACAK_CONTOH } from "@/lib/himayah/demo/kasus";
import { kirimPesan, useKasusDariKode, useSemuaKasus } from "@/lib/himayah/demo-store";
import { LANGKAH_PUBLIK, langkahPublik, rapikanKodeLacak, type Kasus } from "@/lib/himayah/kasus";
import { LACAK_BATAS, LANGKAH_PENJELASAN, LAPORAN_DITERIMA_PETUGAS, PELAPOR_LIMITS } from "@/lib/himayah/pelapor";
import { textLength } from "@/lib/text-limits";
import { cn } from "@/lib/utils";
import { BigButton, KidTextArea } from "./kid-ui";
import { normalizeKode } from "./kode-lacak";
import styles from "./pelapor.module.css";
import { PUBLIC_TOAST, type PublicMode } from "./public-frame";

/**
 * Tanggal kabar terakhir untuk pelapor: perubahan langkah yang terlihat pelapor dan pesan petugas. Tahap penanganan
 * lain tidak dihitung, supaya tanggalnya tidak membuka rincian penanganan (juknis Bab V A8).
 */
function kabarTerakhir(laporan: Kasus, kasus: Kasus): string {
  const dates = [
    kasus.ditugaskanAt,
    kasus.lindungiSelesaiAt,
    kasus.penutupan?.at,
    ...laporan.pesan.filter((pesan) => pesan.dari === "petugas").map((pesan) => pesan.at),
  ].filter((value): value is string => Boolean(value));
  return dates.reduce((latest, at) => (Date.parse(at) > Date.parse(latest) ? at : latest), laporan.diterimaAt);
}

function StatusSteps({ kasus }: { kasus: Kasus }) {
  const current = langkahPublik(kasus);
  const currentIndex = LANGKAH_PUBLIK.findIndex((step) => step.id === current);
  const finished = current === "selesai";
  return (
    <ol aria-label="Tahap laporan" className="mt-6">
      {LANGKAH_PUBLIK.map((step, index) => {
        const state = finished || index < currentIndex ? "done" : index === currentIndex ? "now" : "next";
        const last = index === LANGKAH_PUBLIK.length - 1;
        const explain = state === "now" || (finished && last);
        return (
          <li key={step.id} aria-current={state === "now" ? "step" : undefined} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                aria-hidden
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full border-2",
                  state === "done" && "border-primary bg-primary text-primary-foreground",
                  state === "now" && "border-info bg-info-soft text-info",
                  state === "next" && "border-border bg-card text-muted-foreground"
                )}
              >
                {state === "done" ? (
                  <CheckIcon size={18} strokeWidth={3} />
                ) : state === "now" ? (
                  <ClockIcon size={20} />
                ) : (
                  <span className="text-sm font-semibold">{index + 1}</span>
                )}
              </span>
              {last ? null : (
                <span aria-hidden className={cn("my-1 w-0.5 flex-1 rounded-full", state === "done" ? "bg-primary" : "bg-border")} />
              )}
            </div>
            <div className={cn("min-w-0 pt-1.5", !last && "pb-6")}>
              <p
                className={cn(
                  "text-lg font-semibold leading-snug",
                  state === "next" ? "text-muted-foreground" : "text-foreground"
                )}
              >
                {step.label}
                {state === "now" ? (
                  <Badge variant="info" className="ml-2 align-middle">
                    Sekarang
                  </Badge>
                ) : null}
                <span className="sr-only">{state === "done" ? ", sudah" : state === "now" ? "" : ", belum"}</span>
              </p>
              {explain ? (
                <p className="mt-1 text-base leading-relaxed text-foreground/80">{LANGKAH_PENJELASAN[step.id]}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Messages({ laporan, mode }: { laporan: Kasus; mode: PublicMode }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | undefined>();

  function send() {
    const value = text.trim();
    if (!value) {
      setError("Tulis pesanmu dulu, ya.");
      return;
    }
    if (textLength(value) > PELAPOR_LIMITS.pesan) {
      setError(`Tulisanmu terlalu panjang. Paling banyak ${formatNumber(PELAPOR_LIMITS.pesan)} huruf.`);
      return;
    }
    kirimPesan(laporan.id, "pelapor", value);
    setText("");
    setError(undefined);
    // Di ponsel peringatan di atas halaman sudah tergulir, jadi toast ini satu-satunya keterangan yang terlihat.
    if (LAPORAN_DITERIMA_PETUGAS) toast.success("Pesanmu sudah terkirim ke petugas.", PUBLIC_TOAST);
    else toast.warning("Ini halaman percobaan. Pesanmu belum dibaca petugas.", PUBLIC_TOAST);
  }

  return (
    <section aria-labelledby="pesan-judul" className="mt-10">
      <h3 id="pesan-judul" className="text-xl font-semibold text-foreground">
        Pesan
      </h3>
      <p className="mt-1 text-base leading-relaxed text-muted-foreground">
        Pesan antara kamu dan petugas. Petugas bisa bertanya tanpa perlu tahu namamu.
      </p>
      {laporan.pesan.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-border p-4 text-base text-muted-foreground">
          Belum ada pesan. Kalau ada yang ingin kamu sampaikan ke petugas, tulis di bawah.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          {laporan.pesan.map((pesan, index) => (
            <li
              key={`${pesan.at}-${index}`}
              className={cn(
                "rounded-2xl p-4",
                pesan.dari === "petugas" ? "mr-6 bg-muted/70 sm:mr-12" : "ml-6 bg-primary-50 sm:ml-12"
              )}
            >
              <p className="text-sm font-medium text-muted-foreground">
                {pesan.dari === "petugas" ? "Petugas" : "Kamu"} · {formatDateId(pesan.at, true)}
              </p>
              <p className="mt-1 whitespace-pre-line text-base leading-relaxed text-foreground">{pesan.teks}</p>
            </li>
          ))}
        </ol>
      )}
      <form
        className="mt-6"
        autoComplete="off"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <KidTextArea
          id="balasan"
          compact
          label="Tulis pesan untuk petugas"
          hint="Petugas membalas di halaman ini. Buka lagi dengan kode yang sama."
          value={text}
          onChange={(value) => {
            setText(value);
            if (error) setError(undefined);
          }}
          maxLength={PELAPOR_LIMITS.pesan}
          error={error}
          rows={4}
          shared={mode === "tablet"}
        />
        <BigButton type="submit" className="mt-4">
          <SendIcon size={20} />
          Kirim pesan
        </BigButton>
      </form>
    </section>
  );
}

/**
 * Cek laporan dengan kode lacak (PRD fitur 2): langkah status umum, tanggal kabar terakhir, dan pesan dua arah, tanpa
 * rincian penanganan atau nama. Laporan yang digabung ke kasus lain menampilkan langkah kasus itu, tetapi pesannya tetap
 * miliknya sendiri. Kode yang salah dijawab umum tanpa petunjuk, dan sesudah lima kali salah ada jeda (simulasi
 * pembatasan percobaan yang nanti dijalankan server). Dipakai `/lacak` dan tablet bersama.
 */
export function LacakPanel({ mode }: { mode: PublicMode }) {
  const semua = useSemuaKasus();
  const [input, setInput] = useState("");
  const [active, setActive] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [wrong, setWrong] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [lockLeft, setLockLeft] = useState(0);
  const laporan = useKasusDariKode(active);
  const kasus = (laporan?.digabungKe && semua.find((item) => item.id === laporan.digabungKe)) || laporan;
  const resultRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const tablet = mode === "tablet";

  useEffect(() => {
    if (lockedUntil === null) return;
    const timer = window.setInterval(() => {
      const left = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (left > 0) {
        setLockLeft(left);
        return;
      }
      setLockedUntil(null);
      setLockLeft(0);
      setWrong(0);
      setError(undefined);
    }, 250);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  useEffect(() => {
    if (active) resultRef.current?.focus({ preventScroll: true });
  }, [active]);

  function check(raw: string) {
    if (lockedUntil !== null) {
      toast.warning(`Tunggu ${lockLeft} detik lagi, ya.`, PUBLIC_TOAST);
      return;
    }
    const kode = normalizeKode(raw);
    if (!kode) {
      setError("Tulis kode lacakmu dulu.");
      inputRef.current?.focus();
      return;
    }
    if (semua.some((item) => rapikanKodeLacak(item.kodeLacak) === rapikanKodeLacak(kode))) {
      setActive(kode);
      setInput("");
      setWrong(0);
      setError(undefined);
      return;
    }
    const count = wrong + 1;
    setWrong(count);
    if (count >= LACAK_BATAS.percobaan) {
      setLockedUntil(Date.now() + LACAK_BATAS.jedaDetik * 1000);
      setLockLeft(LACAK_BATAS.jedaDetik);
      setError(undefined);
      return;
    }
    const sisa = LACAK_BATAS.percobaan - count;
    setError(
      count >= 3
        ? `Kode tidak ditemukan. Periksa lagi kodenya. Kamu bisa mencoba ${sisa} kali lagi sebelum jeda.`
        : "Kode tidak ditemukan. Periksa lagi kodenya."
    );
    inputRef.current?.focus();
  }

  function close() {
    setActive("");
    setInput("");
    setError(undefined);
    window.scrollTo({ top: 0 });
    window.requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }

  if (laporan && kasus) {
    return (
      <Card>
        <section aria-labelledby="hasil-judul" className="p-5 sm:p-8">
          <h2
            id="hasil-judul"
            ref={resultRef}
            tabIndex={-1}
            className="text-2xl font-semibold leading-tight tracking-tight text-foreground outline-none sm:text-3xl"
          >
            Kabar laporanmu
          </h2>
          <p className="mt-2 text-base leading-relaxed text-muted-foreground">
            Kode <strong className="font-semibold tracking-wide text-foreground">{laporan.kodeLacak}</strong> · dikirim{" "}
            {formatDateId(laporan.diterimaAt)}
          </p>

          <StatusSteps kasus={kasus} />

          <p className="mt-2 rounded-2xl bg-muted/60 p-4 text-base leading-relaxed text-foreground">
            {langkahPublik(kasus) === "diterima" && kabarTerakhir(laporan, kasus) === laporan.diterimaAt ? (
              <>
                Diterima <strong className="font-semibold">{formatDateId(laporan.diterimaAt, true)}</strong>. Belum ada
                kabar baru dari petugas.
              </>
            ) : (
              <>
                Kabar terakhir: <strong className="font-semibold">{formatDateId(kabarTerakhir(laporan, kasus), true)}</strong>.
              </>
            )}{" "}
            Rincian penanganan dijaga kerahasiaannya untuk melindungi semua orang.
          </p>

          <Messages laporan={laporan} mode={mode} />

          <div className="mt-10 border-t border-border pt-6">
            <BigButton variant="outline" onClick={close}>
              Tutup dan bersihkan
            </BigButton>
            <p className="mt-2 text-base text-muted-foreground">
              {tablet
                ? "Tutup sesudah selesai supaya kabar laporanmu tidak dibaca pemakai berikutnya."
                : "Tutup sesudah selesai, apalagi kalau HP ini juga dipakai orang lain."}
            </p>
          </div>
        </section>
      </Card>
    );
  }

  const locked = lockedUntil !== null;
  const describedBy = [error ? "kode-error" : null, "kode-hint"].filter(Boolean).join(" ");

  return (
    <Card>
      <div className="p-5 sm:p-8">
        <form
          autoComplete="off"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            check(input);
          }}
        >
          <div className={styles.codeField}>
            <label htmlFor="kode-lacak" className="block text-xl font-semibold text-foreground">
              Kode lacak
            </label>
            <p id="kode-hint" className="mt-1 text-base leading-relaxed text-muted-foreground">
              Kode yang kamu dapat sesudah melapor: nama bunga dan empat angka, misalnya MELATI-1234. Huruf kecil dan spasi
              tidak apa-apa.
            </p>
            <Input
              ref={inputRef}
              id="kode-lacak"
              value={input}
              onChange={(event) => {
                setInput(event.target.value.toUpperCase());
                if (error && !locked) setError(undefined);
              }}
              maxLength={24}
              placeholder="Tulis kodemu"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              aria-describedby={describedBy}
              aria-invalid={error ? true : undefined}
              className="mt-3"
            />
            {error ? (
              <p id="kode-error" role="alert" className="mt-2 text-base font-medium text-destructive">
                {error}
              </p>
            ) : null}
          </div>

          {locked ? (
            <Alert
              role="alert"
              tone="warning"
              icon={WarningIcon}
              className="mt-4"
              title="Kode tidak ditemukan, dan sudah terlalu banyak percobaan."
              description={`Tunggu ${lockLeft} detik, lalu coba lagi.`}
            />
          ) : null}

          <BigButton type="submit" className="mt-6">
            <SearchIcon size={20} />
            Cek laporan
          </BigButton>
        </form>

        <aside aria-labelledby="contoh-kode" className="mt-8 rounded-2xl border border-dashed border-border bg-muted/40 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="muted" id="contoh-kode">
              Mode prototipe
            </Badge>
            <p className="text-sm text-muted-foreground">Contoh kode untuk demo. Tekan untuk memeriksanya.</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {KODE_LACAK_CONTOH.map((kode) => (
              <Button
                key={kode}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setInput(kode);
                  check(kode);
                }}
              >
                {kode}
              </Button>
            ))}
          </div>
        </aside>

        {tablet ? null : (
          <p className="mt-6 text-center text-base text-muted-foreground">
            Belum melapor? <TextLink href="/lapor">Laporkan</TextLink>
          </p>
        )}
      </div>
    </Card>
  );
}
