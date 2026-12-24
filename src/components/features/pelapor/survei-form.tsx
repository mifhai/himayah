"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  EyeOffIcon,
  FemaleStudentIcon,
  HeartIcon,
  MaleStudentIcon,
  SendIcon,
  ShieldCheckIcon,
  StarIcon,
  type IconComponent,
} from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconBox } from "@/components/ui/icon-box";
import { Progress } from "@/components/ui/progress";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import {
  ORANG_DEWASA_PILIHAN,
  PERNAH_PILIHAN,
  RASA_AMAN_SKALA,
  RASA_AMAN_TEMPAT,
  SURVEI_TOKEN,
  TEMPAT_MELAPOR_PILIHAN,
  USIA_PILIHAN,
  type OrangDewasaId,
  type PernahId,
  type PesantrenPublik,
  type RasaAmanId,
  type RasaAmanTempatId,
  type TempatMelaporId,
  type UsiaId,
} from "@/lib/himayah/demo/pelapor";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { formatDateId } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  BigButton,
  CheckCards,
  FieldError,
  KidInput,
  QuestionGroup,
  RadioCards,
  RadioChips,
  SCREEN_TITLE_ID,
  ScreenNav,
  ScreenQuestion,
  bigButtonClass,
  groupAria,
  screenAria,
} from "./kid-ui";
import { MoodFace } from "./mood-face";
import { PUBLIC_TOAST } from "./public-frame";

type Screen = "mulai" | "kamu" | "melapor" | "dewasa" | `aman-${RasaAmanTempatId}` | "pernah" | "selesai";

const QUESTIONS: Screen[] = ["kamu", "melapor", "dewasa", "aman-asrama", "aman-kamar-mandi", "aman-malam", "pernah"];

interface Jawaban {
  usia: UsiaId | "";
  jenisKelamin: "L" | "P" | "";
  tahuMelapor: "ya" | "tidak" | "";
  tempatMelapor: TempatMelaporId[];
  orangDewasa: OrangDewasaId | "";
  aman: Record<RasaAmanTempatId, RasaAmanId | "">;
  pernahMengalami: PernahId | "";
  pernahMelihat: PernahId | "";
}

const KOSONG: Jawaban = {
  usia: "",
  jenisKelamin: "",
  tahuMelapor: "",
  tempatMelapor: [],
  orangDewasa: "",
  aman: { asrama: "", "kamar-mandi": "", malam: "" },
  pernahMengalami: "",
  pernahMelihat: "",
};

type Errors = Partial<Record<string, string>>;

const PILIH_DULU = "Pilih salah satu dulu, ya.";

function validate(screen: Screen, jawaban: Jawaban): Errors {
  const errors: Errors = {};
  if (screen === "kamu") {
    if (!jawaban.usia) errors.usia = "Pilih kelompok umurmu dulu, ya.";
    if (!jawaban.jenisKelamin) errors.jenisKelamin = "Pilih putra atau putri dulu, ya.";
  }
  if (screen === "melapor" && !jawaban.tahuMelapor) errors.tahuMelapor = PILIH_DULU;
  if (screen === "dewasa" && !jawaban.orangDewasa) errors.orangDewasa = PILIH_DULU;
  if (screen.startsWith("aman-")) {
    const tempat = screen.slice(5) as RasaAmanTempatId;
    if (!jawaban.aman[tempat]) errors[`aman-${tempat}`] = PILIH_DULU;
  }
  if (screen === "pernah") {
    if (!jawaban.pernahMengalami) errors.pernahMengalami = PILIH_DULU;
    if (!jawaban.pernahMelihat) errors.pernahMelihat = PILIH_DULU;
  }
  return errors;
}

function normalizeToken(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

const JAMINAN: { icon: IconComponent; text: string }[] = [
  { icon: EyeOffIcon, text: "Tanpa nama, kelas, atau kamar." },
  { icon: ShieldCheckIcon, text: "Tidak ada yang tahu jawabanmu, termasuk ustadz dan pengurus." },
  { icon: ClockIcon, text: "Sekitar 3 menit. Kamu boleh berhenti kapan saja." },
  { icon: StarIcon, text: "Tidak ada jawaban yang benar atau salah. Jawab sesuai yang kamu rasakan." },
];

/** Skala wajah empat tingkat, ditambah "tidak berlaku" bagi santri yang tidak tinggal di asrama. */
function FaceScale({
  name,
  value,
  onChange,
  tidakBerlaku,
  error,
}: {
  name: string;
  value: RasaAmanId | "";
  onChange: (value: RasaAmanId) => void;
  tidakBerlaku?: string;
  error?: string;
}) {
  const id = useId();
  const option = (checked: boolean) =>
    cn(
      "cursor-pointer rounded-2xl border-2 transition-colors",
      "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
      checked ? "border-primary bg-primary-50" : "border-border bg-card hover:border-primary/50"
    );
  const aria = screenAria(name, error);
  return (
    <div
      role="radiogroup"
      aria-labelledby={aria.labelledBy}
      aria-describedby={aria.describedBy}
      aria-invalid={aria.invalid}
    >
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {RASA_AMAN_SKALA.map((item) => {
          const checked = value === item.id;
          return (
            <label
              key={item.id}
              className={cn(option(checked), "flex min-h-32 flex-col items-center justify-start gap-2 px-1.5 pb-3 pt-4 text-center")}
            >
              <input
                type="radio"
                name={name}
                value={item.id}
                checked={checked}
                onChange={() => onChange(item.id)}
                aria-labelledby={`${id}-${item.id}`}
                className="sr-only"
              />
              <MoodFace level={Number(item.id) as 1 | 2 | 3 | 4} size={48} />
              <span id={`${id}-${item.id}`} className="text-sm font-medium leading-snug text-foreground sm:text-base">
                {item.label}
              </span>
              {checked ? <CheckIcon size={16} strokeWidth={3} className="text-primary" /> : null}
            </label>
          );
        })}
      </div>
      {tidakBerlaku ? (
        <label
          className={cn(
            option(value === "tidak-berlaku"),
            "mt-3 flex min-h-12 items-center justify-center gap-2 px-4 py-2 text-base font-medium text-foreground"
          )}
        >
          <input
            type="radio"
            name={name}
            value="tidak-berlaku"
            checked={value === "tidak-berlaku"}
            onChange={() => onChange("tidak-berlaku")}
            className="sr-only"
          />
          {value === "tidak-berlaku" ? <CheckIcon size={16} strokeWidth={3} className="text-primary" /> : null}
          {tidakBerlaku}
        </label>
      ) : null}
    </div>
  );
}

function CaraMelapor({ pesantren }: { pesantren: PesantrenPublik }) {
  const petugas = pesantren.petugas.map((nama) => nama.split(",")[0]).join(" atau ");
  return (
    <section aria-labelledby="cara-melapor" className="rounded-2xl border border-info-border bg-info-soft p-4 sm:p-5">
      <h3 id="cara-melapor" className="text-lg font-semibold text-info-strong">
        Cara melapor di pesantrenmu
      </h3>
      <ul className="mt-3 list-disc space-y-1.5 pl-6 text-base leading-relaxed text-foreground marker:text-info">
        <li>Bercerita ke petugas Satgas PPK: {petugas}.</li>
        <li>Menaruh surat di kotak pengaduan: {pesantren.kotak.join(" dan ").toLowerCase()}.</li>
        <li>Telepon atau WhatsApp nomor pengaduan pesantren: {pesantren.nomorPengaduan}.</li>
        <li>
          Mengisi formulir <strong className="font-semibold">Laporkan</strong> di HP, atau di tablet di{" "}
          {pesantren.tablet.toLowerCase()}.
        </li>
        <li>Dari mana saja: SAPA 129 (telepon gratis) atau Telepontren 0822-2666-1854 (WhatsApp).</li>
      </ul>
    </section>
  );
}

/**
 * Survei Rasa Aman Santri (IX-4), mengukur indikator Pengetahuan dan Rasa aman santri di Tabel 8.1. Anonim: tanpa nama,
 * kelas, atau kamar; hanya kelompok usia dan putra/putri. Dibuka dengan token pesantren yang tercetak di kertas atau QR.
 * Jawaban di prototipe hanya disimpan di memori halaman. Tanpa `FeatureTag` di layar santri.
 */
export function SurveiForm({ initialToken, pesantren }: { initialToken: string; pesantren: PesantrenPublik }) {
  const [token, setToken] = useState(initialToken);
  const [tokenError, setTokenError] = useState<string | undefined>();
  const [screen, setScreen] = useState<Screen>("mulai");
  const [jawaban, setJawaban] = useState<Jawaban>(KOSONG);
  const [errors, setErrors] = useState<Errors>({});
  const [fieldsRef, expectErrors] = useFieldErrorFocus<HTMLDivElement>(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [screen]);

  function go(target: Screen) {
    moved.current = true;
    setErrors({});
    setScreen(target);
  }

  function set<K extends keyof Jawaban>(key: K, value: Jawaban[K]) {
    setJawaban((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  }

  function setAman(tempat: RasaAmanTempatId, value: RasaAmanId) {
    setJawaban((current) => ({ ...current, aman: { ...current.aman, [tempat]: value } }));
    setErrors((current) => ({ ...current, [`aman-${tempat}`]: undefined }));
  }

  function start() {
    if (normalizeToken(token) !== SURVEI_TOKEN.kode) {
      setTokenError(
        "Kode survei tidak dikenali. Periksa lagi kode di kertas survei, atau tanyakan ke petugas yang membagikannya."
      );
      expectErrors();
      return;
    }
    setTokenError(undefined);
    go("kamu");
  }

  const questionIndex = QUESTIONS.indexOf(screen);

  function next() {
    const found = validate(screen, jawaban);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      expectErrors();
      return;
    }
    const target = QUESTIONS[questionIndex + 1];
    if (target) {
      go(target);
      return;
    }
    go("selesai");
    if (LAPORAN_DITERIMA_PETUGAS) toast.success("Jawabanmu sudah terkirim.", PUBLIC_TOAST);
  }

  function back() {
    go(QUESTIONS[questionIndex - 1] ?? "mulai");
  }

  function finish() {
    setJawaban(KOSONG);
    go("mulai");
  }

  const pernah = jawaban.pernahMengalami === "ya" || jawaban.pernahMelihat === "ya";

  if (screen === "mulai") {
    return (
      <Card>
        <div ref={fieldsRef} className="p-5 sm:p-8">
          <h2
            id={SCREEN_TITLE_ID}
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-semibold leading-tight tracking-tight text-foreground outline-none sm:text-3xl"
          >
            Survei Rasa Aman Santri
          </h2>
          <p className="mt-2 text-lg leading-relaxed text-foreground/80">
            Semester {SURVEI_TOKEN.semester}, dibuka {formatDateId(SURVEI_TOKEN.dibuka)} sampai{" "}
            {formatDateId(SURVEI_TOKEN.ditutup)}. Jawabanmu membantu pesantren menjadi tempat yang lebih aman.
          </p>
          <ul className="mt-6 grid gap-3">
            {JAMINAN.map((item) => (
              <li key={item.text} className="flex items-center gap-3.5 rounded-2xl bg-muted/60 p-4">
                <IconBox icon={item.icon} size="lg" />
                <p className="text-base leading-relaxed text-foreground">{item.text}</p>
              </li>
            ))}
          </ul>
          <form
            className="mt-8"
            autoComplete="off"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              start();
            }}
          >
            <KidInput
              id="token-survei"
              label="Kode survei"
              hint="Ada di kertas survei. Kalau kamu membuka halaman ini lewat kode QR, kodenya sudah terisi."
              value={token}
              onChange={(value) => {
                setToken(value.toUpperCase());
                if (tokenError) setTokenError(undefined);
              }}
              maxLength={24}
              error={tokenError}
            />
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="muted">Mode prototipe</Badge>
              Kode survei contoh sudah terisi, seperti sesudah QR di kertas survei dipindai.
            </p>
            <BigButton type="submit" className="mt-8">
              Mulai survei
              <ArrowRightIcon size={20} />
            </BigButton>
          </form>
        </div>
      </Card>
    );
  }

  if (screen === "selesai") {
    return (
      <Card>
        <div className="p-5 sm:p-8">
          <div className="text-center">
            <span aria-hidden className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-50 text-primary">
              <CheckCircleIcon size={36} />
            </span>
            <h2
              id={SCREEN_TITLE_ID}
              ref={headingRef}
              tabIndex={-1}
              className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-foreground outline-none sm:text-3xl"
            >
              Terima kasih!
            </h2>
            <p className="mt-2 text-lg leading-relaxed text-foreground/80">
              {LAPORAN_DITERIMA_PETUGAS
                ? "Jawabanmu sudah terkirim."
                : "Ini halaman percobaan, jadi jawabanmu tidak dikirim ke siapa pun."}
            </p>
          </div>
          {LAPORAN_DITERIMA_PETUGAS ? (
            <ul className="mt-8 grid gap-3">
              <li className="flex items-center gap-3.5 rounded-2xl bg-muted/60 p-4">
                <IconBox icon={EyeOffIcon} size="lg" />
                <p className="text-base leading-relaxed text-foreground">
                  Jawabanmu dibaca bersama jawaban santri lain, tanpa nama. Tidak ada yang tahu ini jawabanmu.
                </p>
              </li>
              <li className="flex items-center gap-3.5 rounded-2xl bg-muted/60 p-4">
                <IconBox icon={ShieldCheckIcon} size="lg" />
                <p className="text-base leading-relaxed text-foreground">
                  Hasilnya dipakai pesantren untuk membuat tempat yang kurang aman menjadi lebih aman.
                </p>
              </li>
            </ul>
          ) : null}

          {pernah ? (
            <section aria-labelledby="mau-bercerita" className="mt-8 rounded-2xl border-2 border-primary/40 bg-primary-50 p-5">
              <h3 id="mau-bercerita" className="flex items-center gap-2 text-lg font-semibold text-foreground">
                <HeartIcon size={22} className="text-primary" />
                Mau bercerita?
              </h3>
              <p className="mt-2 text-base leading-relaxed text-foreground">
                Kalau kamu mau, kamu bisa melapor. Tidak harus sekarang, dan tanpa nama juga boleh. Laporan terpisah dari
                survei ini.
              </p>
              <Link href={`/lapor?p=${pesantren.kode}`} className={bigButtonClass("primary", "mt-4")}>
                Buka halaman Laporkan
                <ArrowRightIcon size={20} />
              </Link>
            </section>
          ) : null}

          {jawaban.tahuMelapor === "tidak" ? (
            <div className="mt-8">
              <CaraMelapor pesantren={pesantren} />
            </div>
          ) : null}

          <p className="mt-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="muted">Mode prototipe</Badge>
            Jawaban hanya disimpan di halaman ini. Rekap survei pesantren ada di SAFEINDEKS, menu Survei Santri.
          </p>

          <div className="mt-8">
            <BigButton variant="outline" onClick={finish}>
              Selesai
            </BigButton>
            <p className="mt-2 text-base text-muted-foreground">
              Kalau HP atau tablet ini dipakai bergantian, tekan Selesai supaya teman berikutnya mulai dari awal.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const tempat = screen.startsWith("aman-") ? RASA_AMAN_TEMPAT.find((item) => `aman-${item.id}` === screen) : undefined;
  const title =
    screen === "kamu"
      ? "Tentang kamu"
      : screen === "melapor"
        ? "Kalau ada kekerasan, apakah kamu tahu cara melapor?"
        : screen === "dewasa"
          ? "Ada berapa orang dewasa yang kamu percaya untuk bercerita?"
          : screen === "pernah"
            ? "Pengalamanmu semester ini"
            : (tempat?.pertanyaan ?? "");
  const lead =
    screen === "kamu"
      ? "Hanya dua hal ini yang ditanyakan tentang dirimu."
      : screen === "dewasa"
        ? "Misalnya ustadz, ustadzah, musyrif, orang tua, atau petugas. Tidak perlu menulis nama."
        : screen === "pernah"
          ? "Kekerasan misalnya dipukul, dibentak, dihina, dirundung, dipalak, atau disentuh yang membuat tidak nyaman."
          : tempat
            ? "Pilih wajah yang paling cocok dengan perasaanmu."
            : undefined;

  return (
    <Card>
      <div className="p-5 sm:p-8">
        <div className="mb-8">
          <p className="text-base font-medium text-muted-foreground">
            Pertanyaan {questionIndex + 1} dari {QUESTIONS.length}
          </p>
          <Progress
            className="mt-2"
            value={((questionIndex + 1) / QUESTIONS.length) * 100}
            label={`Pertanyaan ${questionIndex + 1} dari ${QUESTIONS.length}`}
          />
        </div>
        <form autoComplete="off" noValidate onSubmit={(event) => event.preventDefault()} aria-labelledby={SCREEN_TITLE_ID}>
          <div ref={fieldsRef}>
            <h2
              id={SCREEN_TITLE_ID}
              ref={headingRef}
              tabIndex={-1}
              className="text-2xl font-semibold leading-tight tracking-tight text-balance text-foreground outline-none sm:text-3xl"
            >
              {title}
            </h2>
            {lead ? <p className="mt-2 text-lg leading-relaxed text-foreground/80">{lead}</p> : null}

            <div className="mt-6 space-y-8">
              {screen === "kamu" ? (
                <>
                  <QuestionGroup id="usia" label="Berapa umurmu?" error={errors.usia}>
                    <RadioChips
                      name="usia"
                      items={USIA_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
                      value={jawaban.usia}
                      onChange={(value) => set("usia", value)}
                      {...groupAria("usia", { error: errors.usia })}
                    />
                  </QuestionGroup>
                  <QuestionGroup id="jenisKelamin" label="Kamu santri putra atau putri?" error={errors.jenisKelamin}>
                    <RadioCards
                      name="jenisKelamin"
                      layout="tiles"
                      items={[
                        { value: "L", label: "Putra", icon: MaleStudentIcon },
                        { value: "P", label: "Putri", icon: FemaleStudentIcon },
                      ]}
                      value={jawaban.jenisKelamin}
                      onChange={(value) => set("jenisKelamin", value)}
                      {...groupAria("jenisKelamin", { error: errors.jenisKelamin })}
                    />
                  </QuestionGroup>
                </>
              ) : null}

              {screen === "melapor" ? (
                <>
                  <ScreenQuestion id="tahuMelapor" error={errors.tahuMelapor}>
                    <RadioCards
                      name="tahuMelapor"
                      layout="grid"
                      items={[
                        { value: "ya", label: "Ya, aku tahu" },
                        { value: "tidak", label: "Belum tahu" },
                      ]}
                      value={jawaban.tahuMelapor}
                      onChange={(value) => set("tahuMelapor", value)}
                      {...screenAria("tahuMelapor", errors.tahuMelapor)}
                    />
                  </ScreenQuestion>
                  {jawaban.tahuMelapor === "ya" ? (
                    <QuestionGroup id="tempatMelapor" label="Ke mana saja kamu bisa melapor?" optional hint="Pilih semua yang kamu tahu.">
                      <CheckCards
                        name="tempatMelapor"
                        layout="grid"
                        items={TEMPAT_MELAPOR_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
                        value={jawaban.tempatMelapor}
                        onChange={(value) => set("tempatMelapor", value)}
                        {...groupAria("tempatMelapor", { hint: true })}
                      />
                    </QuestionGroup>
                  ) : null}
                  {jawaban.tahuMelapor === "tidak" ? (
                    <p className="rounded-2xl bg-muted/60 p-4 text-base leading-relaxed text-foreground">
                      Tidak apa-apa. Sesudah survei, kami tunjukkan caranya.
                    </p>
                  ) : null}
                </>
              ) : null}

              {screen === "dewasa" ? (
                <ScreenQuestion id="orangDewasa" error={errors.orangDewasa}>
                  <RadioCards
                    name="orangDewasa"
                    layout="tiles"
                    items={ORANG_DEWASA_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
                    value={jawaban.orangDewasa}
                    onChange={(value) => set("orangDewasa", value)}
                    {...screenAria("orangDewasa", errors.orangDewasa)}
                  />
                </ScreenQuestion>
              ) : null}

              {tempat ? (
                <div data-field className="scroll-mt-24">
                  <FaceScale
                    key={tempat.id}
                    name={`aman-${tempat.id}`}
                    value={jawaban.aman[tempat.id]}
                    onChange={(value) => setAman(tempat.id, value)}
                    tidakBerlaku={tempat.tidakBerlaku}
                    error={errors[`aman-${tempat.id}`]}
                  />
                  <FieldError id={`aman-${tempat.id}`} error={errors[`aman-${tempat.id}`]} />
                </div>
              ) : null}

              {screen === "pernah" ? (
                <>
                  <QuestionGroup
                    id="pernahMengalami"
                    label="Semester ini, apakah kamu pernah mengalami kekerasan di pesantren?"
                    error={errors.pernahMengalami}
                  >
                    <RadioCards
                      name="pernahMengalami"
                      items={PERNAH_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
                      value={jawaban.pernahMengalami}
                      onChange={(value) => set("pernahMengalami", value)}
                      {...groupAria("pernahMengalami", { error: errors.pernahMengalami })}
                    />
                  </QuestionGroup>
                  <QuestionGroup
                    id="pernahMelihat"
                    label="Semester ini, apakah kamu pernah melihat kekerasan terjadi pada santri lain?"
                    error={errors.pernahMelihat}
                  >
                    <RadioCards
                      name="pernahMelihat"
                      items={PERNAH_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
                      value={jawaban.pernahMelihat}
                      onChange={(value) => set("pernahMelihat", value)}
                      {...groupAria("pernahMelihat", { error: errors.pernahMelihat })}
                    />
                  </QuestionGroup>
                  {pernah ? (
                    <Alert
                      tone="info"
                      icon={HeartIcon}
                      title="Terima kasih sudah jujur."
                      description="Kalau kamu mau bercerita, kamu bisa melapor sesudah mengirim survei ini. Tidak harus sekarang, dan tanpa nama juga boleh."
                    />
                  ) : null}
                </>
              ) : null}
            </div>

            <ScreenNav
              onBack={back}
              onNext={next}
              nextLabel={screen === "pernah" ? "Kirim jawaban" : "Lanjut"}
              nextIcon={screen === "pernah" ? SendIcon : ArrowRightIcon}
            />
          </div>
        </form>
      </div>
    </Card>
  );
}
