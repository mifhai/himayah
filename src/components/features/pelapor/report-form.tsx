"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowRightIcon, SendIcon } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { TextLink } from "@/components/ui/text-link";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import type { CaseRecord } from "@/lib/himayah/cases";
import { declareConflict, submitReport, updateCase } from "@/lib/himayah/demo-store";
import type { PesantrenPublik } from "@/lib/himayah/demo/pelapor";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { SCREEN_TITLE_ID, ScreenNav } from "./kid-ui";
import { PUBLIC_TOAST, type PublicMode } from "./public-frame";
import { ReportDone } from "./report-done";
import {
  EMPTY_DRAFT,
  SCREENS,
  STEPS,
  buildReport,
  firstInvalidScreen,
  hasErrors,
  screenIndex,
  validateScreen,
  type DraftErrors,
  type ReportDraft,
  type Routing,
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
  SiapaScreen,
  TujuanScreen,
  WaktuScreen,
  screenCopy,
  type ScreenProps,
} from "./report-screens";

interface Sent {
  record: CaseRecord;
  routing: Routing;
  bahaya: boolean;
}

/** Langkah selesai bila layar terakhirnya sudah dilewati. */
function stepDone(step: StepId, reached: number): boolean {
  const last = SCREENS.reduce((found, screen, index) => (screen.step === step ? index : found), -1);
  return last < reached;
}

function ScreenBody({ screen, props, onEdit }: { screen: ScreenId; props: ScreenProps; onEdit: (screen: ScreenId) => void }) {
  switch (screen) {
    case "aman":
      return <AmanScreen mode={props.mode} pesantren={props.pesantren} />;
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
    case "tujuan":
      return <TujuanScreen {...props} />;
    case "kamu":
      return <KamuScreen {...props} />;
    case "korban":
      return <KorbanScreen {...props} />;
    case "nama":
      return <NamaScreen {...props} />;
    case "periksa":
      return <PeriksaScreen draft={props.draft} pesantren={props.pesantren} onEdit={onEdit} />;
  }
}

/**
 * Formulir pengaduan ramah anak (LP-2), dipakai `/lapor` dan `/lapor/tablet` (LP-3). Satu pertanyaan per layar bila
 * memungkinkan, selalu bisa kembali, anonim sebagai bawaan, dan tanpa unggah foto atau video (Bab VIII D5). Isian hanya
 * ada di memori halaman: tidak ditaruh di alamat, sessionStorage, atau localStorage; yang tersimpan hanya laporan yang
 * dikirim lewat `submitReport`.
 *
 * Fitur PRD: LP-2, LP-3, LP-5, LP-8 (tanpa `FeatureTag` di layar supaya tidak membingungkan anak).
 */
export function ReportForm({
  mode,
  pesantren,
  onSubmitted,
  onFinish,
}: {
  mode: PublicMode;
  pesantren: PesantrenPublik;
  /** Sesudah laporan terkirim, mis. tablet menghentikan pembersih layar diam */
  onSubmitted?: () => void;
  /** Tombol Selesai di layar kode lacak, atau hitung mundur tablet habis */
  onFinish: () => void;
}) {
  const [draft, setDraft] = useState<ReportDraft>(EMPTY_DRAFT);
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
    const built = buildReport(draft, mode);
    const record = submitReport(built.input);
    // Terlapor anggota Satgas: Kankemenag ikut menerima tanpa mengubah kanal laporan (PRD bagian 8).
    if (built.routing.otomatis === "satgas" && !built.routing.langsung) {
      updateCase(record.id, { diteruskanKankemenag: true });
    }
    // `submitReport` mengeluarkan anggota lewat id personel; mitra tanpa id personel dikeluarkan di sini (LP-12).
    if (built.member && !built.member.personelId) {
      declareConflict(record.id, built.member.id, "Terlapor, dikeluarkan otomatis");
    }
    moved.current = true;
    setSent({ record, routing: built.routing, bahaya: draft.masihTerjadi === "ya" });
    setDraft(EMPTY_DRAFT);
    onSubmitted?.();
    if (LAPORAN_DITERIMA_PETUGAS) toast.success("Laporanmu sudah terkirim.", PUBLIC_TOAST);
  }

  const props: ScreenProps = { draft, update, errors, mode, pesantren };
  const copy = screenCopy(screen, draft);
  const steps: StepperStep<StepId>[] = STEPS.map((step) => ({
    id: step.id,
    label: step.label,
    shortLabel: step.shortLabel,
    state: step.id === current.step ? undefined : stepDone(step.id, reached) ? "completed" : "pending",
  }));
  const nextLabel =
    screen === "aman"
      ? "Mulai bercerita"
      : screen === "periksa"
        ? "Kirim laporan"
        : fromReview
          ? "Kembali ke ringkasan"
          : "Lanjut";

  return (
    <Card>
      <div className="p-5 sm:p-8">
        {sent ? (
          <ReportDone
            record={sent.record}
            routing={sent.routing}
            bahaya={sent.bahaya}
            mode={mode}
            pesantren={pesantren}
            headingRef={headingRef}
            onFinish={onFinish}
          />
        ) : (
          <>
            <Stepper label="Langkah laporan" steps={steps} active={current.step} onSelect={selectStep} className="mb-8" />
            <form
              autoComplete="off"
              noValidate
              onSubmit={(event) => event.preventDefault()}
              aria-labelledby={SCREEN_TITLE_ID}
            >
              <div ref={fieldsRef}>
                <h2
                  id={SCREEN_TITLE_ID}
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl font-semibold leading-tight tracking-tight text-balance text-foreground outline-none sm:text-3xl"
                >
                  {copy.title}
                </h2>
                {copy.lead ? <p className="mt-2 text-lg leading-relaxed text-foreground/80">{copy.lead}</p> : null}
                <div className="mt-6 space-y-8">
                  <ScreenBody screen={screen} props={props} onEdit={edit} />
                </div>
                <ScreenNav
                  onBack={screen === "aman" ? undefined : back}
                  onNext={screen === "periksa" ? submit : next}
                  nextLabel={nextLabel}
                  nextIcon={screen === "periksa" ? SendIcon : ArrowRightIcon}
                />
              </div>
            </form>
            {mode === "daring" && screen === "aman" ? (
              <p className="mt-6 text-center text-base text-muted-foreground">
                Sudah pernah melapor? <TextLink href="/lacak">Cek laporanmu</TextLink>
              </p>
            ) : null}
          </>
        )}
      </div>
    </Card>
  );
}
