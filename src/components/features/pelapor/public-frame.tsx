import Link from "next/link";
import type { ReactNode } from "react";
import { LandingLogo } from "@/components/features/landing/landing-logo";
import { LogoutIcon, PhoneIcon, WarningIcon, WhatsappIcon, type IconComponent } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { GridPanel } from "@/components/ui/grid-panel";
import { KONTAK_NASIONAL } from "@/lib/himayah/juknis";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import styles from "./pelapor.module.css";

/**
 * `daring`: formulir di HP atau komputer pelapor sendiri. `tablet`: tablet bersama di tempat netral (LP-3), tanpa
 * tautan keluar ke situs lain dan dibersihkan otomatis.
 */
export type PublicMode = "daring" | "tablet";

/**
 * Pesan sesaat di halaman publik muncul di bawah tengah, bukan kanan atas bawaan aplikasi, supaya tidak pernah menutupi
 * tombol Keluar cepat.
 */
export const PUBLIC_TOAST = { position: "bottom-center" } as const;

/** Logo HIMAYAH: berwarna di tema terang, tulisan krem di tema gelap. */
function BrandLogo({ decorative }: { decorative: boolean }) {
  return (
    <>
      <span className="contents dark:hidden">
        <LandingLogo tone="color" className={styles.brandLogo} eager decorative={decorative} />
      </span>
      <span className="hidden dark:contents">
        <LandingLogo tone="reversed" className={styles.brandLogo} eager decorative={decorative} />
      </span>
    </>
  );
}

/**
 * Kerangka halaman publik pelapor di luar dashboard: bilah logo yang menempel di atas dengan tombol keluar, kepala
 * halaman `GridPanel`, lalu isi. Tanpa menu samping dan tanpa akun. Di mode tablet logo tidak bertaut ke beranda.
 * Selama `LAPORAN_DITERIMA_PETUGAS` masih `false`, peringatan halaman percobaan tampil di atas isi.
 */
export function PublicFrame({
  mode,
  eyebrow,
  title,
  description,
  action,
  submission = "Laporan",
  children,
}: {
  mode: PublicMode;
  eyebrow?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Tombol di kanan bilah logo: Keluar cepat, atau Selesai dan bersihkan di tablet */
  action?: ReactNode;
  /** Sebutan untuk yang dikirim di halaman ini, dipakai di judul peringatan */
  submission?: string;
  children: ReactNode;
}) {
  const tablet = mode === "tablet";
  return (
    <div className={cn("flex min-h-svh flex-col", tablet && styles.tabletRoot)}>
      <header
        className={cn(
          styles.brandBar,
          "sticky top-0 z-30 border-b border-border/70 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85"
        )}
      >
        <div className="mx-auto flex min-h-16 w-full max-w-3xl items-center justify-between gap-3 px-4 py-2">
          {tablet ? (
            <span className="inline-flex">
              <BrandLogo decorative={false} />
            </span>
          ) : (
            <Link
              href="/"
              aria-label="HIMAYAH, ke beranda"
              className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <BrandLogo decorative />
            </Link>
          )}
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      </header>

      <GridPanel compact>
        <div className="relative mx-auto w-full max-w-3xl px-4 pb-16 pt-6 sm:pt-8">
          {eyebrow ? <p className="text-sm font-semibold text-foreground/80">{eyebrow}</p> : null}
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
          {description ? (
            <p className="mt-2 max-w-xl text-base leading-relaxed text-pretty text-foreground/80">{description}</p>
          ) : null}
        </div>
      </GridPanel>

      <main className="relative mx-auto -mt-10 w-full max-w-3xl flex-1 px-4 pb-10">
        {LAPORAN_DITERIMA_PETUGAS ? null : <TrialNotice mode={mode} submission={submission} />}
        {children}
      </main>

      <footer className="px-4 pb-8 pt-2 text-center text-sm text-muted-foreground">
        Direktorat Jenderal Pesantren, Kementerian Agama Republik Indonesia
      </footer>
    </div>
  );
}

/**
 * Tombol keluar di bilah atas. Di `/lapor`, `/lacak`, dan `/survei` isinya "Keluar cepat": isian dihapus dulu, lalu
 * halaman diganti beranda tanpa menambah riwayat. Di tablet: "Selesai dan bersihkan", kembali ke layar awal.
 */
export function ExitButton({ onExit, mode }: { onExit: () => void; mode: PublicMode }) {
  const label = mode === "tablet" ? "Selesai dan bersihkan" : "Keluar cepat";
  return (
    <Button
      type="button"
      variant="secondary"
      size="xl"
      onClick={onExit}
      aria-label={`${label}, isian langsung dihapus`}
    >
      <LogoutIcon size={18} />
      {label}
    </Button>
  );
}

/** Isi sementara selagi halaman berganti sesudah Keluar cepat: cerita sudah tidak tergambar. */
export function LeavingNotice() {
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center text-base text-muted-foreground" role="status">
      Isian sudah dihapus.
    </div>
  );
}

// ---------- Kontak darurat ----------

const WA_TELEPONTREN = `https://wa.me/62${KONTAK_NASIONAL.telepontren.kontak.replace(/\D/g, "").replace(/^0/, "")}`;

const CONTACTS: { key: string; icon: IconComponent; title: string; kontak: string; detail: string; href: string }[] = [
  {
    key: "sapa",
    icon: PhoneIcon,
    title: KONTAK_NASIONAL.sapa.title,
    kontak: KONTAK_NASIONAL.sapa.kontak,
    detail: "Telepon gratis, buka 24 jam",
    href: `tel:${KONTAK_NASIONAL.sapa.kontak}`,
  },
  {
    key: "polisi",
    icon: PhoneIcon,
    title: KONTAK_NASIONAL.polisi.title,
    kontak: KONTAK_NASIONAL.polisi.kontak,
    detail: "Kalau ada bahaya sekarang",
    href: `tel:${KONTAK_NASIONAL.polisi.kontak}`,
  },
  {
    key: "telepontren",
    icon: WhatsappIcon,
    title: KONTAK_NASIONAL.telepontren.title,
    kontak: KONTAK_NASIONAL.telepontren.kontak,
    detail: "Kirim pesan WhatsApp ke Kemenag",
    href: WA_TELEPONTREN,
  },
];

/** Nama dan nomor dari `CONTACTS` di dalam kalimat: tautan di HP, tulisan saja di tablet, dan tidak terpotong baris. */
function InlineContact({ id, name, mode }: { id: keyof typeof KONTAK_NASIONAL; name: string; mode: PublicMode }) {
  const href = CONTACTS.find((contact) => contact.key === id)?.href;
  const text = `${name} ${KONTAK_NASIONAL[id].kontak}`;
  if (mode === "tablet" || !href) return <strong className="whitespace-nowrap font-semibold">{text}</strong>;
  return (
    <a
      href={href}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="whitespace-nowrap rounded-sm py-1 font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {text}
    </a>
  );
}

/** Peringatan di atas isi semua halaman pelapor, supaya tidak ada anak yang mengira pertolongan sedang datang. */
function TrialNotice({ mode, submission }: { mode: PublicMode; submission: string }) {
  return (
    // Latar `danger` tembus pandang di tema gelap, padahal peringatan ini menindih panel hijau. `bg-card` jadi alasnya.
    <div className="mb-4 rounded-lg bg-card">
      <Alert
        tone="danger"
        role="note"
        icon={WarningIcon}
        title={`Halaman percobaan. ${submission} di sini belum dibaca petugas.`}
        description={
          <>
            Kalau kamu sungguh butuh pertolongan, kirim WhatsApp ke{" "}
            <InlineContact id="telepontren" name="Telepontren" mode={mode} />, telepon{" "}
            <InlineContact id="sapa" name="SAPA" mode={mode} /> (gratis), atau{" "}
            <InlineContact id="polisi" name="polisi" mode={mode} />.
          </>
        }
      />
    </div>
  );
}

/**
 * Nomor darurat nasional (Tabel 5.1). Di HP tiap nomor bisa langsung ditekan; di tablet hanya ditulis, karena tablet
 * tidak boleh membuka situs atau aplikasi lain.
 */
export function EmergencyContacts({ mode, title = "Butuh pertolongan sekarang?" }: { mode: PublicMode; title?: string }) {
  const tablet = mode === "tablet";
  return (
    <section aria-labelledby="kontak-darurat" className="rounded-2xl border border-info-border bg-info-soft p-4 sm:p-5">
      <h3 id="kontak-darurat" className="text-lg font-semibold text-info-strong">
        {title}
      </h3>
      <p className="mt-1 text-base text-info-strong/90">
        {tablet ? "Ingat nomor ini. Kamu bisa menghubunginya dari telepon mana saja." : "Tekan nomornya untuk menghubungi."}
      </p>
      <ul className="mt-3 grid gap-2">
        {CONTACTS.map((contact) => {
          const Icon = contact.icon;
          const body = (
            <>
              <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-info">
                <Icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-base leading-snug text-foreground">
                  <span className="font-semibold">{contact.title}</span>
                  <span className="text-muted-foreground"> · {contact.detail}</span>
                </span>
                <span className="block whitespace-nowrap text-xl font-semibold tabular-nums text-foreground">
                  {contact.kontak}
                </span>
              </span>
            </>
          );
          return (
            <li key={contact.key}>
              {tablet ? (
                <div className="flex h-full items-start gap-3 rounded-xl bg-card/70 p-3">{body}</div>
              ) : (
                <a
                  href={contact.href}
                  {...(contact.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex h-full items-start gap-3 rounded-xl bg-card/70 p-3 transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {body}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
