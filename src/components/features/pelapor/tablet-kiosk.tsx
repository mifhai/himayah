"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ChevronDownIcon, CommentIcon, SearchIcon, type IconComponent } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Pesantren } from "@/lib/himayah/demo/pesantren";
import { LAPORAN_DITERIMA_PETUGAS, PENERIMA_LAPORAN, TABLET } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import { BigButton } from "./kid-ui";
import { LacakPanel } from "./lacak-panel";
import { EmergencyContacts, ExitButton, PUBLIC_TOAST, PublicBody, PublicFrame } from "./public-frame";
import { ReportForm } from "./report-form";
import { useIdleTimer } from "./use-idle-timer";

type View = "awal" | "lapor" | "lacak";

function StartChoice({
  icon: Icon,
  title,
  text,
  primary = false,
  onClick,
}: {
  icon: IconComponent;
  title: string;
  text: string;
  primary?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-56 flex-col items-start rounded-3xl p-6 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        primary ? "bg-primary text-primary-foreground hover:bg-primary-700" : "bg-card text-foreground hover:bg-primary-50"
      )}
    >
      <Icon size={40} className={primary ? undefined : "text-primary"} />
      <span className="judul mt-auto pt-8 text-3xl leading-tight">{title}</span>
      <span className={cn("mt-2 text-base leading-relaxed text-pretty", primary ? "text-primary-foreground" : "text-muted-foreground")}>{text}</span>
    </button>
  );
}

/** Petunjuk memasang tablet. Terlipat, karena layar ini milik santri. */
function StaffNote({ fullscreen, onToggleFullscreen }: { fullscreen: boolean; onToggleFullscreen: () => void }) {
  return (
    <details className="group mt-12 border-t-2 border-foreground/12 pt-2 text-sm leading-relaxed text-depan-tinta-lembut">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg font-semibold text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <ChevronDownIcon size={18} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        Untuk petugas: cara memasang tablet
      </summary>
      <p className="mt-1 text-pretty">
        Letakkan tablet di tempat netral yang mudah dijangkau santri tetapi layarnya tidak terlihat orang lain, misalnya
        ruang tunggu klinik atau perpustakaan, bukan kantor pengasuh. Jangan menunggui santri yang sedang mengisi.
        Laporannya langsung masuk ke {PENERIMA_LAPORAN}, dan pesantren tidak menerima salinannya. Layar dibersihkan
        sendiri sesudah {TABLET.diamDetik} detik tidak disentuh, dan kode lacak tampil {TABLET.kodeTampilDetik} detik.
        Matikan kamera dan kunci aplikasi lain lewat mode kios perangkat.
      </p>
      <Button type="button" variant="outline" className="mt-4" onClick={onToggleFullscreen}>
        {fullscreen ? "Keluar dari layar penuh" : "Pasang layar penuh"}
      </Button>
    </details>
  );
}

function TabletStart({
  pesantren,
  onLapor,
  onLacak,
  petunjuk,
}: {
  pesantren?: Pesantren;
  onLapor: () => void;
  onLacak: () => void;
  petunjuk: ReactNode;
}) {
  return (
    <PublicBody>
      {pesantren ? <p className="mb-2 text-sm font-semibold text-depan-tinta-lembut">{pesantren.nama}</p> : null}
      <h1 className="judul text-6xl leading-[0.98]">Halo! Kamu aman di&nbsp;sini.</h1>
      <p className="mt-4 text-lg leading-relaxed text-pretty text-depan-tinta-lembut">
        Tidak perlu izin siapa pun, dan tanpa nama juga boleh. Pilih yang ingin kamu lakukan.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <StartChoice
          primary
          icon={CommentIcon}
          title="Aku mau bercerita"
          text={LAPORAN_DITERIMA_PETUGAS ? "Laporkan yang terjadi padamu atau temanmu." : "Coba formulirnya. Ini masih percobaan."}
          onClick={onLapor}
        />
        <StartChoice icon={SearchIcon} title="Aku mau cek laporanku" text="Pakai kode lacak yang kamu dapat sesudah melapor." onClick={onLacak} />
      </div>
      <div className="mt-3">
        <EmergencyContacts
          as="h2"
          mode="tablet"
          title={LAPORAN_DITERIMA_PETUGAS ? "Butuh pertolongan sekarang?" : "Butuh pertolongan sungguhan?"}
          text="Ingat salah satu nomor ini. Kamu bisa menghubunginya dari telepon mana saja."
        />
      </div>
      {petunjuk}
    </PublicBody>
  );
}

/** Hitung mundur 10 detik terakhir sebelum layar dibersihkan. Sentuhan apa pun menghentikannya. */
function IdleWarning({ secondsLeft, onStay }: { secondsLeft: number | null; onStay: () => void }) {
  return (
    <Dialog
      open={secondsLeft !== null}
      onOpenChange={(open) => {
        if (!open) onStay();
      }}
    >
      <DialogContent hideClose className="text-center">
        <DialogHeader className="pr-0 text-center">
          <DialogTitle>Kamu masih di sini?</DialogTitle>
          <DialogDescription>
            Layar ini akan dibersihkan dalam {TABLET.peringatanDetik} detik supaya ceritamu tidak dibaca orang lain.
          </DialogDescription>
        </DialogHeader>
        <p aria-hidden className="judul text-8xl tabular-nums">
          {secondsLeft}
        </p>
        <BigButton className="sm:w-full" onClick={onStay}>
          Aku masih di sini
        </BigButton>
      </DialogContent>
    </Dialog>
  );
}

/**
 * `/lapor/tablet`: tablet bersama di tempat netral untuk santri tanpa HP (PRD fitur 1). Formulirnya sama dengan
 * `/lapor`, huruf lebih besar, tanpa tautan keluar ke situs lain. Sesi dibersihkan sesudah 90 detik tidak disentuh,
 * lewat tombol "Selesai dan bersihkan", dan 60 detik sesudah kode lacak tampil. Isian hanya ada di memori: komponen
 * dipasang ulang (`session`) setiap kali dibersihkan, dan tidak ada yang ditulis ke alamat, riwayat, atau penyimpanan
 * browser selain laporan yang dikirim. Santri juga bisa kembali ke tablet ini untuk mengecek laporannya.
 */
export function TabletKiosk({ pesantren }: { pesantren?: Pesantren }) {
  const [view, setView] = useState<View>("awal");
  const [session, setSession] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const clear = useCallback(() => {
    setView("awal");
    setSession((value) => value + 1);
    setSubmitted(false);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.getSelection()?.removeAllRanges();
    window.scrollTo({ top: 0 });
    toast("Layar sudah dibersihkan.", PUBLIC_TOAST);
  }, []);

  const idle = useIdleTimer({
    enabled: view !== "awal" && !submitted,
    idleSeconds: TABLET.diamDetik,
    warnSeconds: TABLET.peringatanDetik,
    onTimeout: clear,
  });

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      toast.error(
        "Perangkat ini tidak bisa memasang layar penuh dari halaman. Pakai mode kios atau sematkan layar di pengaturan perangkat.",
        PUBLIC_TOAST
      );
    }
  }

  return (
    <>
      <PublicFrame mode="tablet" action={view === "awal" ? undefined : <ExitButton mode="tablet" onExit={clear} />}>
        {view === "awal" ? (
          <TabletStart
            pesantren={pesantren}
            onLapor={() => setView("lapor")}
            onLacak={() => setView("lacak")}
            petunjuk={<StaffNote fullscreen={fullscreen} onToggleFullscreen={() => void toggleFullscreen()} />}
          />
        ) : null}
        {/* Selama hitung mundur, isian dikaburkan supaya orang yang lewat tidak bisa membacanya. */}
        {view === "awal" ? null : (
          <div className={cn("flex flex-1 flex-col", idle.secondsLeft !== null && "blur-xl")}>
            {view === "lapor" ? (
              <ReportForm
                key={session}
                mode="tablet"
                pesantren={pesantren}
                onSubmitted={() => setSubmitted(true)}
                onFinish={clear}
              />
            ) : (
              <LacakPanel key={session} mode="tablet" />
            )}
          </div>
        )}
      </PublicFrame>
      <IdleWarning secondsLeft={idle.secondsLeft} onStay={idle.stillHere} />
    </>
  );
}
