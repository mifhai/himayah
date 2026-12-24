"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SearchIcon, SendIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Stepper } from "@/components/ui/stepper";
import { formatDateId, formatNumber } from "@/lib/formatters";
import { KODE_LACAK_CONTOH } from "@/lib/himayah/demo/kasus";
import { kirimPesan, useKasusDariKode, useSemuaKasus } from "@/lib/himayah/demo-store";
import { LANGKAH_PUBLIK, langkahPublik, rapikanKodeLacak, type Kasus } from "@/lib/himayah/kasus";
import { LACAK_BATAS, LANGKAH_PENJELASAN, LAPORAN_DITERIMA_PETUGAS, PELAPOR_LIMITS } from "@/lib/himayah/pelapor";
import { textLength } from "@/lib/text-limits";
import { cn } from "@/lib/utils";
import { BigButton, FieldError, KidTextArea, PublicLink } from "./kid-ui";
import { normalizeKode } from "./kode-lacak";
import styles from "./pelapor.module.css";
import { PUBLIC_TOAST, PublicBody, type Langit, type PublicMode } from "./public-frame";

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
    <section aria-labelledby="pesan-judul" className="mt-14">
      <h3 id="pesan-judul" className="judul text-3xl">
        Pesan
      </h3>
      <p className="mt-2 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
        Pesan antara kamu dan petugas. Petugas bisa bertanya tanpa perlu tahu namamu.
      </p>
      {laporan.pesan.length === 0 ? (
        <p className="mt-5 rounded-3xl bg-card p-5 text-base text-pretty text-muted-foreground">
          Belum ada pesan. Kalau ada yang ingin kamu sampaikan ke petugas, tulis di bawah.
        </p>
      ) : (
        <ol className="mt-5 space-y-3">
          {laporan.pesan.map((pesan, index) => {
            const petugas = pesan.dari === "petugas";
            return (
              <li
                key={`${pesan.at}-${index}`}
                className={cn("w-fit max-w-[88%] rounded-3xl px-5 py-4", petugas ? "rounded-bl-md bg-card" : "ml-auto rounded-br-md bg-primary text-primary-foreground")}
              >
                <p className={cn("text-sm", petugas ? "text-muted-foreground" : "text-primary-foreground/90")}>
                  <span className="font-semibold">{petugas ? "Petugas" : "Kamu"}</span>, {formatDateId(pesan.at, true)}
                </p>
                <p className="mt-1 text-base leading-relaxed whitespace-pre-line">{pesan.teks}</p>
              </li>
            );
          })}
        </ol>
      )}
      <form
        className="mt-8"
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
          Kirim pesan
          <SendIcon size={22} />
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
    if (!active) return;
    resultRef.current?.focus({ preventScroll: true });
    // Halamannya sudah tergulir waktu mengetik kode; tanpa ini kabarnya tertutup kepala halaman.
    window.scrollTo({ top: 0 });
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
    const sekarang = langkahPublik(kasus);
    const urutan = LANGKAH_PUBLIK.findIndex((step) => step.id === sekarang);
    const langkah = LANGKAH_PUBLIK[urutan]!;
    const kabar = kabarTerakhir(laporan, kasus);
    return (
      <PublicBody
        langit={(urutan + 2) as Langit}
        kepala={
          <Stepper
            label="Tahap laporan"
            variant="kubah"
            active={sekarang}
            className="-mt-px"
            steps={LANGKAH_PUBLIK.map((step) => ({
              id: step.id,
              label: step.label,
              shortLabel: step.singkat,
              state: sekarang === "selesai" ? ("completed" as const) : undefined,
            }))}
          />
        }
      >
        <section aria-labelledby="hasil-judul">
          <h1 className="text-sm font-semibold text-depan-tinta-lembut">
            Kabar laporan <span className="whitespace-nowrap text-foreground">{laporan.kodeLacak}</span>, dikirim {formatDateId(laporan.diterimaAt)}
          </h1>
          <h2 id="hasil-judul" ref={resultRef} tabIndex={-1} className="judul mt-2 text-[2.625rem] leading-[0.98] outline-none sm:text-6xl">
            {langkah.label}.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-pretty text-depan-tinta-lembut">{LANGKAH_PENJELASAN[sekarang]}</p>
          <p className="mt-4 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
            {sekarang === "diterima" && kabar === laporan.diterimaAt ? (
              <>
                Diterima <strong className="font-semibold text-foreground">{formatDateId(laporan.diterimaAt, true)}</strong>. Belum ada kabar baru dari petugas.
              </>
            ) : (
              <>
                Kabar terakhir: <strong className="font-semibold text-foreground">{formatDateId(kabar, true)}</strong>.
              </>
            )}
            {sekarang === "ditangani" ? null : " Rincian penanganan dijaga kerahasiaannya untuk melindungi semua orang."}
          </p>

          <Messages laporan={laporan} mode={mode} />

          <div className="mt-14 border-t-2 border-foreground/12 pt-7">
            <BigButton variant="outline" onClick={close}>
              Tutup dan bersihkan
            </BigButton>
            <p className="mt-3 text-base text-pretty text-depan-tinta-lembut">
              {tablet
                ? "Tutup sesudah selesai supaya kabar laporanmu tidak dibaca pemakai berikutnya."
                : "Tutup sesudah selesai, apalagi kalau HP ini juga dipakai orang lain."}
            </p>
          </div>
        </section>
      </PublicBody>
    );
  }

  const locked = lockedUntil !== null;
  const describedBy = [error ? "kode-error" : null, "kode-hint"].filter(Boolean).join(" ");

  return (
    <PublicBody>
      <h1 className="judul text-[2.625rem] leading-[0.98] sm:text-6xl">Cek Laporan</h1>
      <p className="mt-4 text-lg leading-relaxed text-pretty text-depan-tinta-lembut">
        Masukkan kode lacakmu untuk melihat kabar laporan dan membaca pesan dari petugas.
      </p>

      <form
        autoComplete="off"
        noValidate
        className="mt-10"
        onSubmit={(event) => {
          event.preventDefault();
          check(input);
        }}
      >
        <div className={styles.codeField}>
          <label htmlFor="kode-lacak" className="judul block text-2xl">
            Kode lacak
          </label>
          <p id="kode-hint" className="mt-1.5 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
            Kode yang kamu dapat sesudah melapor: nama bunga dan empat angka, misalnya{" "}
            <span className="whitespace-nowrap">MELATI-1234</span>. Huruf kecil dan spasi tidak apa-apa.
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
            className="mt-4"
          />
          <FieldError id="kode" error={error} className="mt-3" />
        </div>

        {locked ? (
          <Alert
            role="alert"
            tone="warning"
            icon={WarningIcon}
            className="mt-4 text-base"
            title="Kode tidak ditemukan, dan sudah terlalu banyak percobaan."
            description={`Tunggu ${lockLeft} detik, lalu coba lagi.`}
          />
        ) : null}

        <BigButton type="submit" className="mt-6">
          Cek laporan
          <SearchIcon size={22} />
        </BigButton>
      </form>

      <aside aria-labelledby="contoh-kode" className="mt-12 border-t-2 border-foreground/12 pt-6">
        <p id="contoh-kode" className="text-base text-pretty text-depan-tinta-lembut">
          <strong className="font-semibold text-foreground">Mode prototipe.</strong> Tekan salah satu contoh kode untuk memeriksanya.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {KODE_LACAK_CONTOH.map((kode) => (
            <Button
              key={kode}
              type="button"
              variant="outline"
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
        <p className="mt-8 text-base text-depan-tinta-lembut">
          Belum melapor? <PublicLink href="/lapor">{LAPORAN_DITERIMA_PETUGAS ? "Laporkan" : "Lihat formulir percobaan"}</PublicLink>
        </p>
      )}
    </PublicBody>
  );
}
