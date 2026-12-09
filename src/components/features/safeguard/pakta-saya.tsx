"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { KebijakanDocument } from "@/components/features/safeguard/kebijakan-document";
import { KodeEtikAspekList, PaktaDocument, type TandaTerimaPakta } from "@/components/features/safeguard/kode-etik-shared";
import { updatePersonel, useSafeguardR1, type PersonelRecord } from "@/components/features/safeguard/safeguard-r1-store";
import { DEMO_TODAY, PrintArea, printDocument } from "@/components/features/safeguard/safeguard-r1-ui";
import { CheckboxGroupField, TextField } from "@/components/form";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  FileCheckIcon,
  PencilIcon,
  PrinterIcon,
  UserIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoRow } from "@/components/ui/info-row";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { TextLink } from "@/components/ui/text-link";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import { PAKTA_OTP_CONTOH, nomorTandaTerima } from "@/lib/himayah/demo/safeguard-extra";
import { KODE_ETIK, LIMA_LANGKAH_AMAN, PAKTA_KOMITMEN } from "@/lib/himayah/juknis";

type StepId = "baca" | "centang" | "otp" | "selesai";

const STEPS: { id: StepId; label: string; shortLabel: string }[] = [
  { id: "baca", label: "Baca pakta", shortLabel: "Baca" },
  { id: "centang", label: "Centang tiap butir", shortLabel: "Centang" },
  { id: "otp", label: "Konfirmasi kode OTP", shortLabel: "OTP" },
  { id: "selesai", label: "Tanda terima", shortLabel: "Selesai" },
];

const PERNYATAAN_PENUTUP = "Pernyataan ini saya buat dengan sadar, tanpa paksaan dari pihak mana pun.";
const BUTIR_OPTIONS = [
  ...PAKTA_KOMITMEN.map((butir, index) => ({ value: String(index + 1), label: `${index + 1}. ${butir}` })),
  { value: "penutup", label: PERNYATAAN_PENUTUP },
];

function tandaTerimaOf(person: PersonelRecord): TandaTerimaPakta | null {
  if (person.kodeEtik.status !== "ditandatangani" || !person.kodeEtik.tanggal) return null;
  return {
    nomor: nomorTandaTerima(person.id, person.kodeEtik.tanggal),
    at: person.kodeEtik.tanggal,
    cara: person.kodeEtik.cara ?? "digital",
  };
}

/** Tampilan Pakta Saya untuk personel dan anggota Satgas (GD-3): pakta milik sendiri, bukan daftar orang lain. */
export function PaktaSaya() {
  const user = useCurrentUser();
  const { personel } = useSafeguardR1();
  // Menu peran ini bernama "Pakta Saya"; judul tab mengikutinya, bukan judul rute untuk pengelola.
  useDocumentTitle("Pakta Saya", "Kode Etik dan Pakta Komitmen");
  const me = personel.find((person) => person.id === user.personelId);
  const [flow, setFlow] = useState<{ simulated: boolean } | null>(null);
  const [showText, setShowText] = useState(false);

  if (!me) {
    return (
      <>
        <PageHeader title="Pakta Saya" titleBadge={<FeatureTag ids={["GD-3"]} />} />
        <Card>
          <EmptyState icon={UserIcon} title="Akun ini belum terhubung dengan data personel" className="p-10">
            Minta operator pesantren menghubungkan akun Anda dengan daftar personel supaya pakta bisa ditandatangani.
          </EmptyState>
        </Card>
      </>
    );
  }

  const tandaTerima = tandaTerimaOf(me);
  const inFlow = flow !== null || !tandaTerima;

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="Pakta Saya"
          titleBadge={<FeatureTag ids={["GD-3"]} />}
          description={
            <>
              Pakta Komitmen Pelindungan Santri yang Anda tandatangani, ringkasan kode etik, dan kewajiban melapor dalam 1 × 24
              jam. <JuknisRef>Lampiran 2</JuknisRef> · <JuknisRef>Tabel 4.1</JuknisRef>
            </>
          }
          actions={
            tandaTerima && !flow ? (
              <Button variant="outline" onClick={() => setFlow({ simulated: true })}>
                <PencilIcon size={16} />
                Lihat alur tanda tangan
              </Button>
            ) : null
          }
        />

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="min-w-0 space-y-6 xl:col-span-2">
            {inFlow ? (
              <SigningFlow
                key={flow?.simulated ? "simulasi" : "asli"}
                person={me}
                simulated={flow?.simulated ?? false}
                onSigned={() => setFlow({ simulated: false })}
                onExit={() => setFlow(null)}
              />
            ) : tandaTerima ? (
              <Card>
                <CardHeading
                  icon={FileCheckIcon}
                  title="Tanda Terima Pakta"
                  description="Pakta Komitmen Pelindungan Santri atas nama Anda."
                  actions={<Badge variant="success">Sudah ditandatangani</Badge>}
                />
                <CardContent className="space-y-4">
                  <ReceiptRows person={me} tandaTerima={tandaTerima} />
                  <Alert
                    tone="muted"
                    size="sm"
                    description="Pakta berlaku selama Anda bertugas. Pesantren dapat meminta tanda tangan ulang bila kebijakan diperbarui atau sesudah kasus berat (juknis Bab VII C7)."
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => printDocument()}>
                      <PrinterIcon size={16} />
                      Cetak salinan pakta
                    </Button>
                    <Button variant="outline" onClick={() => setShowText((value) => !value)} aria-expanded={showText}>
                      <BookOpenIcon size={16} />
                      {showText ? "Tutup isi pakta" : "Baca isi pakta"}
                    </Button>
                  </div>
                  {showText ? (
                    <ol className="list-decimal space-y-1.5 rounded-xl border border-border/60 bg-muted/30 py-3 pl-8 pr-4 text-sm">
                      {PAKTA_KOMITMEN.map((butir) => (
                        <li key={butir}>{butir}</li>
                      ))}
                    </ol>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}

            <Card id="ringkasan-kode-etik">
              <CardHeading
                icon={BookOpenIcon}
                title="Ringkasan Kode Etik"
                description={
                  <>
                    Yang wajib dan yang dilarang dalam berinteraksi dengan santri. <JuknisRef>Tabel 4.1</JuknisRef>
                  </>
                }
              />
              <CardContent>
                <KodeEtikAspekList compact />
              </CardContent>
            </Card>
          </div>

          <div className="min-w-0 space-y-6">
            <KewajibanMelaporCard />
          </div>
        </div>
      </div>

      <PrintArea>
        <PaktaDocument person={me} tandaTerima={tandaTerima} />
      </PrintArea>
    </>
  );
}

function ReceiptRows({ person, tandaTerima }: { person: PersonelRecord; tandaTerima: TandaTerimaPakta }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <InfoRow boxed label="Nomor Tanda Terima" value={tandaTerima.nomor} copyValue={tandaTerima.nomor} />
      <InfoRow
        boxed
        label="Ditandatangani"
        value={formatDateId(tandaTerima.at, tandaTerima.at.length > 10)}
        helper={tandaTerima.cara === "digital" ? "Digital, dikonfirmasi kode OTP" : "Kertas, pindaian tersimpan"}
      />
      <InfoRow boxed label="Nama" value={person.nama} helper={person.unit ? `${person.jabatan} · ${person.unit}` : person.jabatan} />
      <InfoRow boxed label="Mengetahui" value={DEMO_USERS.pimpinan.name} helper="Pimpinan pesantren" />
    </div>
  );
}

function KewajibanMelaporCard() {
  const user = useCurrentUser();
  const melapor = KODE_ETIK.find((item) => item.id === "melapor");
  return (
    <Card>
      <CardHeading
        icon={ClockIcon}
        title="Kewajiban Melapor 1 × 24 Jam"
        description={
          <>
            Butir 5 pakta dan Tabel 4.1. <JuknisRef>Bab III F</JuknisRef>
          </>
        }
      />
      <CardContent className="space-y-4 text-sm">
        {melapor ? (
          <div className="space-y-2">
            <p>{melapor.wajib}</p>
            <p className="text-muted-foreground">
              <span className="font-medium text-foreground">Dilarang:</span> {melapor.dilarang}
            </p>
          </div>
        ) : null}
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Bila santri bercerita</p>
          <ol className="space-y-1.5">
            {LIMA_LANGKAH_AMAN.map((langkah, index) => (
              <li key={langkah.id} className="flex gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums">
                  {index + 1}
                </span>
                <span>
                  <span className="font-medium">{langkah.title}.</span>{" "}
                  <span className="text-muted-foreground">{langkah.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <Button asChild className="w-full">
          <Link href="/safelapor/catat">
            {user.role === "personel" ? "Teruskan laporan" : "Catat laporan"}
            <ArrowRightIcon size={16} />
          </Link>
        </Button>
        <p className="text-xs text-muted-foreground">
          Laporan yang Anda teruskan langsung masuk register dan diberi penghitung waktu. Anda hanya melihat laporan yang
          Anda catat sendiri.
        </p>
      </CardContent>
    </Card>
  );
}

function SigningFlow({
  person,
  simulated,
  onSigned,
  onExit,
}: {
  person: PersonelRecord;
  simulated: boolean;
  /** Tanda tangan sungguhan tersimpan; alur tetap tampil sampai tanda terimanya ditutup */
  onSigned: () => void;
  onExit: () => void;
}) {
  const { kebijakan } = useSafeguardR1();
  const [step, setStep] = useState<StepId>("baca");
  const [checked, setChecked] = useState<string[]>([]);
  const [checkError, setCheckError] = useState<string>();
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string>();
  const [signedAt, setSignedAt] = useState<string | null>(null);
  const [kebijakanOpen, setKebijakanOpen] = useState(false);
  const [kodeEtikOpen, setKodeEtikOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  /** Pindah langkah; bila awal kartu sudah tergulir lewat, kartu digulir kembali supaya langkah baru terbaca dari atas. */
  const goTo = (next: StepId) => {
    setStep(next);
    requestAnimationFrame(() => {
      const card = cardRef.current;
      if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  };

  const stepIndex = STEPS.findIndex((item) => item.id === step);
  const steps: StepperStep<StepId>[] = STEPS.map((item, index) => ({
    ...item,
    state: index < stepIndex || step === "selesai" ? "completed" : undefined,
  }));
  const receipt: TandaTerimaPakta | null = signedAt
    ? { nomor: nomorTandaTerima(person.id, DEMO_TODAY), at: signedAt, cara: "digital" }
    : null;

  return (
    <Card ref={cardRef} className="scroll-mt-24">
      <CardHeading
        icon={FileCheckIcon}
        title="Tanda Tangan Pakta Komitmen"
        description="Empat langkah. Tidak perlu mencetak atau mengunggah apa pun."
        actions={simulated ? <Badge variant="info">Simulasi</Badge> : <Badge variant="warning">Belum ditandatangani</Badge>}
      />
      <CardContent className="space-y-5">
        {simulated ? (
          <Alert
            tone="info"
            size="sm"
            title="Simulasi alur bagi personel yang belum menandatangani"
            description="Tanda tangan Anda yang sebenarnya tidak berubah."
            action={
              <Button size="sm" variant="outline" onClick={onExit}>
                Keluar dari simulasi
              </Button>
            }
          />
        ) : null}
        <Stepper steps={steps} active={step} label="Langkah tanda tangan pakta" />

        {step === "baca" ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoRow boxed label="Nama Lengkap" value={person.nama} />
              <InfoRow boxed label="Nomor Identitas" value="Tercatat di data personel" helper="Tidak ditampilkan di layar" />
              <InfoRow boxed label="Jabatan/Tugas" value={person.jabatan} />
              <InfoRow boxed label="Unit/Asrama" value={person.unit ?? "-"} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="text-muted-foreground">Butir 1 meminta Anda membaca:</span>
              <TextLink onClick={() => setKebijakanOpen(true)}>Kebijakan Pelindungan Santri</TextLink>
              <TextLink onClick={() => setKodeEtikOpen(true)}>Kode Etik Perilaku</TextLink>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Dengan menandatangani, Anda menyatakan dan berkomitmen:</p>
              <ol className="list-decimal space-y-1.5 rounded-xl border border-border/60 bg-muted/30 py-3 pl-8 pr-4 text-sm">
                {PAKTA_KOMITMEN.map((butir) => (
                  <li key={butir}>{butir}</li>
                ))}
              </ol>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => goTo("centang")}>
                Lanjut
                <ArrowRightIcon size={16} />
              </Button>
            </div>
          </div>
        ) : null}

        {step === "centang" ? (
          <div className="space-y-4">
            <CheckboxGroupField
              id="butir-pakta"
              label="Centang setiap butir yang Anda setujui"
              required
              value={checked}
              onChange={(next) => {
                setChecked(next);
                if (checkError && next.length === BUTIR_OPTIONS.length) setCheckError(undefined);
              }}
              error={checkError}
              options={BUTIR_OPTIONS}
            />
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {checked.length} dari {BUTIR_OPTIONS.length} dicentang
            </p>
            <div className="flex flex-wrap justify-between gap-2">
              <Button variant="outline" onClick={() => goTo("baca")}>
                <ArrowLeftIcon size={16} />
                Kembali
              </Button>
              <Button
                onClick={() => {
                  const missing = BUTIR_OPTIONS.length - checked.length;
                  if (missing > 0) {
                    setCheckError(`Centang semua butir untuk melanjutkan. Masih ${missing} yang belum dicentang.`);
                    return;
                  }
                  goTo("otp");
                }}
              >
                Lanjut
                <ArrowRightIcon size={16} />
              </Button>
            </div>
          </div>
        ) : null}

        {step === "otp" ? (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (otp.trim() !== PAKTA_OTP_CONTOH) {
                setOtpError("Kode tidak cocok. Periksa pesan terakhir atau kirim ulang kode.");
                return;
              }
              setSignedAt(DEMO_NOW_ISO);
              goTo("selesai");
              if (!simulated) {
                updatePersonel([person.id], () => ({
                  kodeEtik: { status: "ditandatangani", tanggal: DEMO_TODAY, cara: "digital" },
                }));
                onSigned();
              }
              toast.success(simulated ? "Simulasi: pakta ditandatangani." : "Pakta ditandatangani.");
            }}
          >
            <Alert
              tone="info"
              size="sm"
              title="Kode OTP dikirim ke nomor WhatsApp yang tercatat di data personel"
              description={`Mode prototipe: pakai kode contoh ${PAKTA_OTP_CONTOH}.`}
            />
            <TextField
              id="kode-otp"
              label="Kode OTP"
              required
              value={otp}
              onChange={(next) => {
                setOtp(next.replace(/\D/g, "").slice(0, 6));
                if (otpError) setOtpError(undefined);
              }}
              error={otpError}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6 angka"
              className="max-w-xs"
            />
            <TextLink className="text-xs" onClick={() => toast.info(`Kode baru dikirim. Mode prototipe: kodenya tetap ${PAKTA_OTP_CONTOH}.`)}>
              Kirim ulang kode
            </TextLink>
            <div className="flex flex-wrap justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => goTo("centang")}>
                <ArrowLeftIcon size={16} />
                Kembali
              </Button>
              <Button type="submit">
                <FileCheckIcon size={16} />
                Tanda tangani
              </Button>
            </div>
          </form>
        ) : null}

        {step === "selesai" && receipt ? (
          <div className="space-y-4">
            <Alert
              tone="success"
              icon={CheckCircleIcon}
              title={simulated ? "Simulasi selesai: pakta ditandatangani" : "Pakta ditandatangani"}
              description="Tanda terima tersimpan di menu Pakta Saya dan bisa dicetak kapan saja. Tidak ada salinan yang dikirim lewat pesan."
            />
            <ReceiptRows person={person} tandaTerima={receipt} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={onExit}>{simulated ? "Selesai simulasi" : "Selesai"}</Button>
            </div>
          </div>
        ) : null}
      </CardContent>

      <Dialog open={kebijakanOpen} onOpenChange={setKebijakanOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0">
          <DialogHeader className="shrink-0 border-b border-border/60 px-6 py-4 pr-14">
            <DialogTitle>Kebijakan Pelindungan Santri</DialogTitle>
            <DialogDescription>
              {kebijakan.status === "ditetapkan"
                ? `Berlaku sejak ${formatDateId(kebijakan.ditetapkanAt)}.`
                : `${kebijakan.versi}, belum ditetapkan. Isinya masih bisa berubah sebelum SK pimpinan.`}
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto bg-muted/30 px-4 py-5 sm:px-6">
            <KebijakanDocument kebijakan={kebijakan} />
          </div>
          <DialogFooter className="shrink-0 border-t border-border/60 px-6 py-4">
            <Button type="button" variant="outline" onClick={() => setKebijakanOpen(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DetailDrawer open={kodeEtikOpen} onOpenChange={setKodeEtikOpen} title="Kode Etik Perilaku">
        <KodeEtikAspekList compact />
      </DetailDrawer>
    </Card>
  );
}
