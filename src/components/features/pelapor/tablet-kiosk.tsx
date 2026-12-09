"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CommentIcon, SearchIcon, type IconComponent } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TABLET, type PesantrenPublik } from "@/lib/himayah/demo/pelapor";
import { cn } from "@/lib/utils";
import { BigButton } from "./kid-ui";
import { LacakPanel } from "./lacak-panel";
import styles from "./pelapor.module.css";
import { EmergencyContacts, ExitButton, PUBLIC_TOAST, PublicFrame } from "./public-frame";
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
        "flex min-h-40 flex-col items-start gap-3 rounded-2xl border-2 p-5 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        primary
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
          : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted/40"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-12 items-center justify-center rounded-xl",
          primary ? "bg-primary-foreground/15" : "bg-primary/10 text-primary"
        )}
      >
        <Icon size={26} />
      </span>
      <span className="text-xl font-semibold leading-snug">{title}</span>
      <span className={cn("text-base leading-relaxed", primary ? "text-primary-foreground/90" : "text-muted-foreground")}>
        {text}
      </span>
    </button>
  );
}

function StaffNote({
  pesantren,
  fullscreen,
  onToggleFullscreen,
}: {
  pesantren: PesantrenPublik;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  return (
    <section
      aria-labelledby="catatan-petugas"
      className="rounded-2xl border border-dashed border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground"
    >
      <h2 id="catatan-petugas" className="font-semibold text-foreground">
        Untuk petugas
      </h2>
      <p className="mt-1">
        Letakkan tablet di tempat netral yang mudah dijangkau santri tetapi layarnya tidak terlihat orang lain, misalnya
        ruang tunggu klinik atau perpustakaan, bukan ruang Satgas atau kantor pengasuh. Tablet ini tercatat di{" "}
        {pesantren.tablet.toLowerCase()}. Jangan menunggui santri yang sedang mengisi. Layar dibersihkan sendiri sesudah{" "}
        {TABLET.diamDetik} detik tidak disentuh, dan kode lacak tampil {TABLET.kodeTampilDetik} detik. Isian tidak
        disimpan di tablet selain laporan yang dikirim. Matikan kamera dan kunci aplikasi lain lewat mode kios perangkat.
      </p>
      <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onToggleFullscreen}>
        {fullscreen ? "Keluar dari layar penuh" : "Pasang layar penuh"}
      </Button>
    </section>
  );
}

function TabletStart({
  onLapor,
  onLacak,
}: {
  onLapor: () => void;
  onLacak: () => void;
}) {
  return (
    <Card>
      <div className="p-5 sm:p-8">
        <h2 className="text-2xl font-semibold leading-tight tracking-tight text-balance text-foreground sm:text-3xl">
          Halo! Kamu aman di sini.
        </h2>
        <p className="mt-2 text-lg leading-relaxed text-foreground/80">
          Tidak perlu izin siapa pun, dan tanpa nama juga boleh. Pilih yang ingin kamu lakukan.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <StartChoice
            primary
            icon={CommentIcon}
            title="Aku mau bercerita"
            text="Laporkan yang terjadi padamu atau temanmu."
            onClick={onLapor}
          />
          <StartChoice
            icon={SearchIcon}
            title="Aku mau cek laporanku"
            text="Pakai kode lacak yang kamu dapat sesudah melapor."
            onClick={onLacak}
          />
        </div>
        <div className="mt-8">
          <EmergencyContacts mode="tablet" />
        </div>
      </div>
    </Card>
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
        <p aria-hidden className={cn(styles.countdown, "text-primary")}>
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
 * `/lapor/tablet`: tablet bersama di tempat netral untuk santri tanpa HP (LP-3). Formulirnya sama dengan `/lapor`,
 * huruf lebih besar, tanpa tautan keluar ke situs lain. Sesi dibersihkan sesudah 90 detik tidak disentuh, lewat tombol
 * "Selesai dan bersihkan", dan 60 detik sesudah kode lacak tampil. Isian hanya ada di memori: komponen dipasang ulang
 * (`session`) setiap kali dibersihkan, dan tidak ada yang ditulis ke alamat, riwayat, atau penyimpanan browser selain
 * laporan yang dikirim. Santri juga bisa kembali ke tablet ini untuk mengecek laporannya.
 *
 * Fitur PRD: LP-3, LP-2, LP-5 (tanpa `FeatureTag` di layar santri).
 */
export function TabletKiosk({ pesantren }: { pesantren: PesantrenPublik }) {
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
      <PublicFrame
        mode="tablet"
        eyebrow={pesantren.nama}
        title={view === "lacak" ? "Cek Laporan" : "Laporkan"}
        description={
          view === "lacak"
            ? "Masukkan kode lacakmu untuk melihat kabar laporan dan pesan dari petugas."
            : "Ceritakan apa yang terjadi. Tanpa nama juga boleh."
        }
        action={view === "awal" ? undefined : <ExitButton mode="tablet" onExit={clear} />}
      >
        {view === "awal" ? (
          <div className="space-y-6">
            <TabletStart onLapor={() => setView("lapor")} onLacak={() => setView("lacak")} />
            <StaffNote pesantren={pesantren} fullscreen={fullscreen} onToggleFullscreen={() => void toggleFullscreen()} />
          </div>
        ) : null}
        {/* Selama hitung mundur, isian dikaburkan supaya orang yang lewat tidak bisa membacanya. */}
        <div className={cn(idle.secondsLeft !== null && "blur-xl")}>
          {view === "lapor" ? (
            <ReportForm
              key={session}
              mode="tablet"
              pesantren={pesantren}
              onSubmitted={() => setSubmitted(true)}
              onFinish={clear}
            />
          ) : null}
          {view === "lacak" ? <LacakPanel key={session} mode="tablet" /> : null}
        </div>
      </PublicFrame>
      <IdleWarning secondsLeft={idle.secondsLeft} onStay={idle.stillHere} />
    </>
  );
}
