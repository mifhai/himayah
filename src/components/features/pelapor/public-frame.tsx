import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutIcon, PhoneIcon, WhatsappIcon } from "@/components/icons";
import { AppLogo } from "@/components/layout/app-logo";
import { HelpBar } from "@/components/layout/help-bar";
import { TepiKubah } from "@/components/layout/tepi-kubah";
import { Button } from "@/components/ui/button";
import { KONTAK } from "@/lib/himayah/kontak";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import styles from "./pelapor.module.css";

/**
 * `daring`: formulir di HP atau komputer pelapor sendiri. `tablet`: tablet bersama di tempat netral, tanpa
 * tautan keluar ke situs lain dan dibersihkan otomatis.
 */
export type PublicMode = "daring" | "tablet";

/** Langit di belakang isi, dari hujan (1) sampai cerah (5). */
export type Langit = 1 | 2 | 3 | 4 | 5;

const LANGIT: Record<Langit, string> = {
  1: "bg-(--lapor-1)",
  2: "bg-(--lapor-2)",
  3: "bg-(--lapor-3)",
  4: "bg-(--lapor-4)",
  5: "bg-(--lapor-5)",
};

/**
 * Pesan sesaat di halaman publik muncul di bawah tengah, bukan kanan atas bawaan aplikasi, supaya tidak pernah menutupi
 * tombol Keluar cepat.
 */
export const PUBLIC_TOAST = { position: "bottom-center" } as const;

/**
 * Kerangka halaman publik pelapor di luar dashboard, tanpa menu dan tanpa akun. Bilah atasnya selalu menempel: tombol
 * keluar harus terjangkau kapan saja, dan selama laporannya belum sampai ke petugas (`LAPORAN_DITERIMA_PETUGAS`)
 * peringatannya tidak boleh tergulir hilang. Peringatan itu dipasang di sini, bukan di satu layar, supaya tidak ada
 * halaman pelapor yang tampil tanpanya. Nomor pertolongan selalu ada di bawah layar.
 */
export function PublicFrame({
  mode,
  action,
  children,
}: {
  mode: PublicMode;
  /** Tombol di kanan bilah logo: Keluar cepat, atau Selesai dan bersihkan di tablet */
  action?: ReactNode;
  children: ReactNode;
}) {
  const tablet = mode === "tablet";
  const logo = <AppLogo tone="reversed" className="h-7 min-[23rem]:h-8" eager decorative={!tablet} />;
  return (
    <div className={cn("flex min-h-svh flex-col bg-(--lapor-1)", tablet && styles.tabletRoot)}>
      <header className="sticky top-0 z-30">
        {LAPORAN_DITERIMA_PETUGAS ? null : (
          <p role="note" className="bg-payung-koral px-4 py-1.5 text-center text-xs leading-snug font-semibold text-balance text-payung-koral-teks sm:text-sm">
            Halaman percobaan. Laporan di sini belum dibaca petugas.
          </p>
        )}
        <div className="bg-kubah">
          <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 py-2">
            {tablet ? (
              <span className="inline-flex">{logo}</span>
            ) : (
              <Link
                href="/"
                aria-label="HIMAYAH, ke halaman depan"
                className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-payung-emas"
              >
                {logo}
              </Link>
            )}
            {action ? <div className="shrink-0">{action}</div> : null}
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col">{children}</main>
      <HelpBar contacts={KONTAK} linked={!tablet} />
    </div>
  );
}

/** Isi halaman pelapor: langitnya selebar layar, tulisannya satu kolom yang mudah dibaca. */
export function PublicBody({ langit = 1, kepala, children }: { langit?: Langit; kepala?: ReactNode; children: ReactNode }) {
  return (
    <div className={cn("flex flex-1 flex-col text-foreground transition-colors duration-700 motion-reduce:transition-none", LANGIT[langit])}>
      {kepala ?? <TepiKubah />}
      <div className="mx-auto w-full max-w-2xl flex-1 px-5 pt-8 pb-12 sm:pt-12">{children}</div>
      <footer className="px-5 pb-32 text-center text-sm text-depan-tinta-lembut">
        Direktorat Jenderal Pesantren, Kementerian Agama Republik Indonesia
      </footer>
    </div>
  );
}

/**
 * Tombol keluar di bilah atas. Di `/lapor` dan `/lacak` isinya "Keluar cepat": isian dihapus dulu, lalu
 * halaman diganti beranda tanpa menambah riwayat. Di tablet: "Selesai dan bersihkan", kembali ke layar awal.
 */
export function ExitButton({ onExit, mode }: { onExit: () => void; mode: PublicMode }) {
  const label = mode === "tablet" ? "Selesai dan bersihkan" : "Keluar cepat";
  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      onClick={onExit}
      aria-label={`${label}, isian langsung dihapus`}
      className="px-4 focus-visible:ring-kubah-teks focus-visible:ring-offset-kubah sm:px-6"
    >
      <LogoutIcon size={18} />
      {label}
    </Button>
  );
}

/** Isi sementara selagi halaman berganti sesudah Keluar cepat: cerita sudah tidak tergambar. */
export function LeavingNotice() {
  return (
    <PublicBody>
      <p role="status" className="judul text-3xl">
        Isian sudah dihapus.
      </p>
    </PublicBody>
  );
}

/**
 * Nomor pertolongan nasional (juknis Tabel 5.1) berukuran besar. Di HP tiap nomor bisa langsung ditekan; di tablet hanya
 * ditulis, karena tablet tidak boleh membuka situs atau aplikasi lain. Selagi terlihat, bilah nomor di bawah layar
 * menyingkir (`data-numbers`).
 */
export function EmergencyContacts({
  mode,
  title,
  text,
  as: Heading = "h3",
}: {
  mode: PublicMode;
  title: string;
  text: string;
  /** `h2` bila letaknya langsung di bawah judul halaman */
  as?: "h2" | "h3";
}) {
  const tablet = mode === "tablet";
  return (
    <section aria-labelledby="kontak-darurat" className="rounded-3xl bg-kubah p-5 text-kubah-teks sm:p-7">
      <Heading id="kontak-darurat" className="judul text-2xl sm:text-3xl">
        {title}
      </Heading>
      <p className="mt-2 text-base leading-relaxed text-pretty text-kubah-lembut">{text}</p>
      <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2" data-numbers="">
        {KONTAK.map((contact) => {
          const Icon = contact.whatsapp ? WhatsappIcon : PhoneIcon;
          const kelas = "flex h-full min-h-20 items-center gap-4 rounded-2xl bg-kubah-naik px-4 py-3";
          const isi = (
            <>
              <Icon size={28} className="shrink-0 text-payung-emas" />
              <span className="min-w-0">
                <span
                  className={cn(
                    "judul block tabular-nums whitespace-nowrap",
                    !contact.whatsapp ? "text-3xl" : tablet ? "text-[length:min(1.5rem,5.4vw)]" : "text-xl min-[22rem]:text-2xl"
                  )}
                >
                  {contact.number}
                </span>
                <span className="mt-0.5 block text-sm leading-snug">
                  <span className="font-semibold">{contact.short}</span>
                  <span className="text-kubah-lembut"> {contact.when}</span>
                </span>
              </span>
            </>
          );
          return (
            <li key={contact.id} className={contact.whatsapp ? "sm:col-span-2" : undefined}>
              {tablet ? (
                <div className={kelas}>{isi}</div>
              ) : (
                <a
                  href={contact.href}
                  {...(contact.whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : null)}
                  className={cn(kelas, "transition-colors hover:bg-payung-hijau focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-payung-emas")}
                >
                  {isi}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
