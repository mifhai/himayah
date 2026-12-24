"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowRightIcon, SendIcon } from "@/components/icons";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import { withBasePath } from "@/lib/base-path";
import { kirimLaporan } from "@/lib/himayah/demo-store";
import type { Pesantren } from "@/lib/himayah/demo/pesantren";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import { BigButton, PublicLink, SCREEN_TITLE_ID, ScreenNav } from "./kid-ui";
import styles from "./pelapor.module.css";
import { PUBLIC_TOAST, PublicBody, type Langit, type PublicMode } from "./public-frame";
import { ReportDone } from "./report-done";
import {
  SCREENS,
  STEPS,
  buildReport,
  draftAwal,
  firstInvalidScreen,
  hasErrors,
  screenIndex,
  validateScreen,
  type DraftErrors,
  type ReportDraft,
  type ScreenId,
  type StepId,
} from "./report-model";
import {
  AmanScreen,
  BentukScreen,
  CeritaScreen,
  KamuScreen,
  KorbanScreen,
  MasihScreen,
  NamaScreen,
  PeriksaScreen,
  PesantrenScreen,
  SiapaScreen,
  WaktuScreen,
  screenCopy,
  type ScreenProps,
} from "./report-screens";

interface Sent {
  kodeLacak: string;
  bahaya: boolean;
}

/** Santri di bawah payung, gambar diam dari halaman depan. Hiasan: di ponsel kecil di samping judul, di layar lebar di kanan kolom. */
function SantriTeduh() {
  return (
    <Image
      src={withBasePath("/images/halaman-depan/payung-pembuka-v1.webp")}
      alt=""
      width={900}
      height={900}
      unoptimized
      loading="eager"
      className={cn(
        styles.teduh,
        "float-right -mt-6 -mr-5 ml-1 size-36 min-[23rem]:size-40 sm:-mt-10 sm:-mr-4 sm:size-56 xl:absolute xl:top-52 xl:left-[calc(50%+22rem)] xl:m-0 xl:size-[min(26rem,calc(50vw-23rem))]"
      )}
    />
  );
}

/** Langkah selesai bila layar terakhirnya sudah dilewati. */
function stepDone(step: StepId, reached: number): boolean {
  const last = SCREENS.reduce((found, screen, index) => (screen.step === step ? index : found), -1);
  return last < reached;
}

function ScreenBody({ screen, props, onEdit }: { screen: Exclude<ScreenId, "aman">; props: ScreenProps; onEdit: (screen: ScreenId) => void }) {
  switch (screen) {
    case "bentuk":
      return <BentukScreen {...props} />;
    case "cerita":
      return <CeritaScreen {...props} />;
    case "waktu":
      return <WaktuScreen {...props} />;
    case "masih":
      return <MasihScreen {...props} />;
    case "siapa":
      return <SiapaScreen {...props} />;
    case "kamu":
      return <KamuScreen {...props} />;
    case "pesantren":
      return <PesantrenScreen {...props} />;
    case "korban":
      return <KorbanScreen {...props} />;
    case "nama":
      return <NamaScreen {...props} />;
    case "periksa":
      return <PeriksaScreen draft={props.draft} onEdit={onEdit} />;
  }
}

/**
 * Formulir lapor ramah anak (PRD fitur 1), dipakai `/lapor` dan tablet bersama. Satu pertanyaan per layar bila
 * memungkinkan, selalu bisa kembali, anonim sebagai bawaan, dan tanpa unggah foto atau video (juknis Bab VIII D5).
 * Laporannya langsung masuk ke Satgas Kementerian Agama. Isian hanya ada di memori halaman: tidak ditaruh di alamat,
 * sessionStorage, atau localStorage; yang tersimpan hanya laporan yang dikirim lewat `kirimLaporan`.
 */
export function ReportForm({
  mode,
  pesantren,
  onSubmitted,
  onFinish,
}: {
  mode: PublicMode;
  /** Pesantren dari kode QR, bila pelapor datang lewat papan informasi */
  pesantren?: Pesantren;
  /** Sesudah laporan terkirim, mis. tablet menghentikan pembersih layar diam */
  onSubmitted?: () => void;
  /** Tombol Selesai di layar kode lacak, atau hitung mundur tablet habis */
  onFinish: () => void;
}) {
  const [draft, setDraft] = useState<ReportDraft>(() => draftAwal(pesantren));
  const [screen, setScreen] = useState<ScreenId>("aman");
  const [reached, setReached] = useState(0);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [fromReview, setFromReview] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const [fieldsRef, expectErrors] = useFieldErrorFocus<HTMLDivElement>(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Fokus pindah ke judul layar baru, supaya pembaca layar dan papan ketik mulai dari pertanyaan berikutnya.
  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [screen, sent]);

  const index = screenIndex(screen);
  const current: (typeof SCREENS)[number] = SCREENS[index] ?? { id: "aman", step: "aman" };

  function go(target: ScreenId) {
    moved.current = true;
    setErrors({});
    setScreen(target);
    setReached((value) => Math.max(value, screenIndex(target)));
  }

  const update: ScreenProps["update"] = (key, value) => {
    setDraft((currentDraft) => ({ ...currentDraft, [key]: value }));
    setErrors((currentErrors) => (currentErrors[key] ? { ...currentErrors, [key]: undefined } : currentErrors));
  };

  function next() {
    const found = validateScreen(screen, draft);
    if (hasErrors(found)) {
      setErrors(found);
      expectErrors();
      return;
    }
    if (fromReview) {
      setFromReview(false);
      go("periksa");
      return;
    }
    const target = SCREENS[index + 1];
    if (target) go(target.id);
  }

  function back() {
    if (fromReview) {
      setFromReview(false);
      go("periksa");
      return;
    }
    const target = SCREENS[index - 1];
    if (target) go(target.id);
  }

  function edit(target: ScreenId) {
    setFromReview(true);
    go(target);
  }

  function selectStep(step: StepId) {
    const target = SCREENS.find((item) => item.step === step);
    if (!target) return;
    if (screenIndex(target.id) > reached) {
      toast.info("Jawab dulu pertanyaan di langkah ini, ya.", PUBLIC_TOAST);
      return;
    }
    setFromReview(false);
    go(target.id);
  }

  function submit() {
    const invalid = firstInvalidScreen(draft);
    if (invalid) {
      go(invalid);
      setErrors(validateScreen(invalid, draft));
      expectErrors();
      toast.error("Ada pertanyaan yang belum dijawab. Jawab dulu, lalu kirim lagi.", PUBLIC_TOAST);
      return;
    }
    const kasus = kirimLaporan(buildReport(draft));
    moved.current = true;
    setSent({ kodeLacak: kasus.kodeLacak, bahaya: draft.masihTerjadi === "ya" || draft.bahaya.length > 0 });
    setDraft(draftAwal(pesantren));
    onSubmitted?.();
    if (LAPORAN_DITERIMA_PETUGAS) toast.success("Laporanmu sudah terkirim.", PUBLIC_TOAST);
  }

  const props: ScreenProps = { draft, update, errors, mode };
  const copy = screenCopy(screen, draft);
  const stepIndex = STEPS.findIndex((step) => step.id === current.step);
  const steps: StepperStep<StepId>[] = STEPS.map((step) => ({
    id: step.id,
    label: step.label,
    shortLabel: step.shortLabel,
    state: step.id === current.step ? undefined : stepDone(step.id, reached) ? "completed" : "pending",
  }));

  if (sent) {
    return (
      <PublicBody langit={5} kepala={<Stepper label="Langkah laporan" variant="kubah" steps={STEPS.map((step) => ({ ...step, state: "completed" }))} active="kirim" className="-mt-px" />}>
        <ReportDone kodeLacak={sent.kodeLacak} bahaya={sent.bahaya} mode={mode} headingRef={headingRef} onFinish={onFinish} />
      </PublicBody>
    );
  }

  return (
    <PublicBody
      langit={(stepIndex + 1) as Langit}
      kepala={<Stepper label="Langkah laporan" variant="kubah" steps={steps} active={current.step} onSelect={selectStep} className="-mt-px" />}
    >
      <form autoComplete="off" noValidate onSubmit={(event) => event.preventDefault()} aria-labelledby={SCREEN_TITLE_ID}>
        <div ref={fieldsRef}>
          {screen === "aman" ? <SantriTeduh /> : null}
          <h1 className="text-sm font-semibold text-depan-tinta-lembut">{pesantren ? `Laporkan, ${pesantren.nama}` : "Laporkan"}</h1>
          <h2 id={SCREEN_TITLE_ID} ref={headingRef} tabIndex={-1} className="judul mt-2 text-[2.625rem] leading-[0.98] outline-none sm:text-6xl">
            {copy.title}
          </h2>
          {copy.lead ? <p className="mt-4 text-lg leading-relaxed text-pretty text-depan-tinta-lembut">{copy.lead}</p> : null}
          <div className="mt-8 space-y-10">
            {screen === "aman" ? (
              <AmanScreen
                mode={mode}
                mulai={
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                    <BigButton variant={LAPORAN_DITERIMA_PETUGAS ? "primary" : "outline"} onClick={next}>
                      {LAPORAN_DITERIMA_PETUGAS ? "Mulai bercerita" : "Coba formulirnya"}
                      <ArrowRightIcon size={22} />
                    </BigButton>
                    {mode === "daring" ? (
                      <p className="text-base text-depan-tinta-lembut">
                        Sudah pernah melapor? <PublicLink href="/lacak">Cek laporanmu</PublicLink>
                      </p>
                    ) : null}
                  </div>
                }
              />
            ) : (
              <ScreenBody screen={screen} props={props} onEdit={edit} />
            )}
          </div>
          {screen === "aman" ? null : (
            <ScreenNav
              onBack={back}
              onNext={screen === "periksa" ? submit : next}
              nextLabel={screen === "periksa" ? "Kirim laporan" : fromReview ? "Kembali ke ringkasan" : "Lanjut"}
              nextIcon={screen === "periksa" ? SendIcon : ArrowRightIcon}
            />
          )}
        </div>
      </form>
    </PublicBody>
  );
}
