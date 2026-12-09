"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  ChecklistIcon,
  FolderIcon,
  HeartIcon,
  InfoIcon,
  PencilIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { BerandaTugas } from "@/components/features/beranda/beranda-tugas";
import { LangkahAwalCard } from "@/components/features/beranda/langkah-awal-card";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser } from "@/lib/auth/current-user";
import { computeStages, isSevere, nextDeadline, respondedWithin24h } from "@/lib/himayah/cases";
import { DEMO_PESANTREN, PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { personelById } from "@/lib/himayah/demo/people";
import { overallScore, PENILAIAN_2026, scoreByDimension } from "@/lib/himayah/demo/safeindeks";
import { KANAL_PESANTREN, pelatihanProgress } from "@/lib/himayah/demo/safeguard";
import { useSafeguardLive } from "@/components/features/beranda/use-safeguard-live";
import { useVisibleCases } from "@/lib/himayah/demo-store";
import { KONTAK_NASIONAL, LIMA_LANGKAH_AMAN, PILAR, SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import { formatDateId, formatPercent } from "@/lib/formatters";
import type { Role } from "@/lib/himayah/roles";

const CASE_ROLES_HOME: Role[] = ["pimpinan", "ketua_satgas", "anggota_satgas"];
const SAFEINDEKS_ROLES_HOME: Role[] = ["pimpinan", "operator", "ketua_satgas"];
const LANGKAH_ROLES_HOME: Role[] = ["pimpinan", "operator", "ketua_satgas"];

function RingkasanKasus({ role }: { role: Role }) {
  const cases = useVisibleCases();
  const open = cases.filter((record) => record.status !== "selesai");
  const attention = open.filter((record) => {
    if (record.status === "baru") return true;
    const next = nextDeadline(computeStages(record, PESANTREN_CALENDAR));
    return !!next && (next.overdue || next.dueSoon);
  });
  const responded = cases.map(respondedWithin24h).filter((value): value is boolean => value !== null);
  const onTime = responded.filter(Boolean).length;
  const severe = open.filter(isSevere).length;

  return (
    <section className="space-y-3" aria-labelledby="ringkasan-kasus">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="ringkasan-kasus" className="text-base font-semibold">
            {role === "anggota_satgas" ? "Kasus yang Ditugaskan kepada Anda" : "SAFELAPOR"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {role === "anggota_satgas"
              ? "Hanya kasus yang ditugaskan kepada Anda yang terlihat."
              : "Register kasus rahasia; angka ini tidak terlihat oleh operator."}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/safelapor">
            <FolderIcon size={16} />
            {role === "anggota_satgas" ? "Kasus saya" : "Register kasus"}
          </Link>
        </Button>
      </div>
      <StatGrid>
        <StatCard label="Kasus Berjalan" value={open.length} icon={FolderIcon} helper={`${cases.length - open.length} selesai`} />
        <StatCard label="Perlu Tindakan" value={attention.length} icon={InfoIcon} tone={attention.length ? "warning" : "success"} helper="Baru, atau tenggat lewat/kurang dari 6 jam" />
        <StatCard
          label="Ditindaklanjuti ≤ 1 × 24 Jam"
          value={responded.length ? formatPercent((onTime / responded.length) * 100) : "—"}
          icon={ShieldCheckIcon}
          tone="success"
          helper={`${onTime} dari ${responded.length} laporan · target ≥ 95%`}
        />
        <StatCard label="Kasus Berat Berjalan" value={severe} icon={HeartIcon} tone={severe ? "severe" : "muted"} helper="Etik berat, pidana, pembalasan" />
      </StatGrid>
    </section>
  );
}

function RingkasanSafeindeks() {
  const scores = scoreByDimension(PENILAIAN_2026.answers);
  const overall = overallScore(PENILAIAN_2026.answers);
  const confirmed = PENILAIAN_2026.answers.filter((answer) => answer.dikonfirmasi).length;
  return (
    <Card>
      <CardHeading
        icon={ChecklistIcon}
        title="SAFEINDEKS 2026"
        description={`Penilaian mandiri, draf · ${confirmed} dari 30 pernyataan dikonfirmasi tim`}
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/safeindeks">Lanjutkan</Link>
          </Button>
        }
      />
      <CardContent className="space-y-3">
        <p className="text-3xl font-semibold tabular-nums">
          {overall}
          <span className="text-base font-normal text-muted-foreground"> / 100</span>
        </p>
        <ul className="space-y-2.5">
          {scores.map((item) => {
            const dim = SAFEINDEKS_DIMENSI.find((dimensi) => dimensi.id === item.dimensi);
            return (
              <li key={item.dimensi} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span>
                    {dim?.romawi}. {dim?.title}
                  </span>
                  <span className="font-medium tabular-nums">{item.skor}</span>
                </div>
                <Progress
                  value={item.skor}
                  size="sm"
                  label={`${dim?.title}: ${item.skor}`}
                  tone={item.skor >= 75 ? "success" : item.skor >= 50 ? "warning" : "danger"}
                />
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function PilarCard() {
  const live = useSafeguardLive();
  const kodeEtik = live.kodeEtik;
  const pelatihan = pelatihanProgress();
  const kebijakanOk = live.kebijakan.status === "ditetapkan" && live.tataTertibOpen === 0;
  const status: Record<(typeof PILAR)[number]["id"], { tone: "success" | "warning" | "danger"; text: string }> = {
    kebijakan: {
      tone: kebijakanOk ? "success" : "warning",
      text: `Kebijakan ${live.kebijakan.status === "ditetapkan" ? "ditetapkan" : "masih draf"}; tata tertib ${live.tataTertibDisahkan} dari ${live.tataTertibTotal} revisi disahkan`,
    },
    sdm: { tone: "warning", text: `Kode etik ${kodeEtik.percent}%; pelatihan 12 bulan ${pelatihan.percent}%` },
    prosedur: { tone: "success", text: `Satgas ber-SK; ${KANAL_PESANTREN.internal.filter((kanal) => kanal.aktif).length} kanal internal aktif` },
    akuntabilitas: { tone: "warning", text: "Register berjalan; SAFEINDEKS dan laporan semesteran belum dikirim" },
  };
  return (
    <Card>
      <CardHeading
        icon={ShieldCheckIcon}
        title="Empat Pilar Safeguarding"
        description={<>Kelemahan satu pilar meruntuhkan seluruh sistem · <JuknisRef>Tabel 2.3</JuknisRef></>}
      />
      <CardContent>
        <ul className="grid gap-3 sm:grid-cols-2">
          {PILAR.map((pilar) => (
            <li key={pilar.id} className="rounded-xl border border-border/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{pilar.title}</p>
                <Badge variant={status[pilar.id].tone}>{status[pilar.id].tone === "success" ? "Kuat" : "Perlu diperkuat"}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{status[pilar.id].text}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

/** Beranda personel: kewajiban sendiri dan jalan cepat meneruskan laporan (LP-7). */
function PersonelHome({ personelId }: { personelId?: string }) {
  const person = personelId ? personelById(personelId) : undefined;
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <Card>
          <CardHeading
            icon={PencilIcon}
            title="Bila Santri Bercerita kepada Anda"
            description={<>Teruskan kepada Satgas paling lama 1 × 24 jam · <JuknisRef>Bab III F</JuknisRef></>}
            actions={
              <Button asChild size="sm">
                <Link href="/safelapor/catat">
                  Teruskan laporan
                  <ArrowRightIcon size={16} />
                </Link>
              </Button>
            }
          />
          <CardContent>
            <ol className="space-y-3">
              {LIMA_LANGKAH_AMAN.map((step, index) => (
                <li key={step.id} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{step.title}</p>
                    <p className="text-xs text-muted-foreground">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Alert tone="info" icon={InfoIcon} title="Anda tidak menilai benar atau salahnya laporan">
          Kewajiban penerima laporan hanya mencatat dengan kata-kata santri dan meneruskannya. Sesudah diteruskan, rincian
          penanganan bersifat rahasia dan tidak lagi terlihat oleh Anda (juknis Bab V A4).
        </Alert>
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeading icon={ShieldCheckIcon} title="Kewajiban Saya" />
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span>Pakta komitmen</span>
              {person?.kodeEtik.status === "ditandatangani" ? (
                <Badge variant="success">Ditandatangani {formatDateId(person.kodeEtik.tanggal)}</Badge>
              ) : (
                <Badge variant="warning">Belum ditandatangani</Badge>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Pelatihan terakhir</span>
              <span className="text-muted-foreground">{person?.pelatihanTerakhir ? formatDateId(person.pelatihanTerakhir) : "Belum ada"}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Orientasi juknis</span>
              <Badge variant="info">14 Desember 2026</Badge>
            </div>
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/safeguard/kode-etik">Lihat pakta saya</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeading icon={PhoneIcon} title="Kanal di Luar Pesantren" description="Untuk santri dan Anda sendiri" />
          <CardContent className="space-y-2 text-sm">
            {Object.values(KONTAK_NASIONAL).map((kontak) => (
              <div key={kontak.title} className="flex items-center justify-between gap-2">
                <span>
                  {kontak.title}
                  <span className="block text-xs text-muted-foreground">{kontak.detail}</span>
                </span>
                <span className="font-semibold tabular-nums">{kontak.kontak}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/** Beranda peran pesantren: tugas, langkah awal Bab IX, ringkasan kasus, SAFEINDEKS, dan empat pilar. */
export function BerandaPesantren() {
  const user = useCurrentUser();
  const cases = useVisibleCases();
  const role = user.role;

  return (
    <>
      <PageHeader
        title="Beranda"
        description={`${DEMO_PESANTREN.nama} · ${DEMO_PESANTREN.kabupaten}, ${DEMO_PESANTREN.provinsi}`}
      />
      <BerandaTugas role={role} cases={cases} />
      {role === "personel" ? (
        <PersonelHome personelId={user.personelId} />
      ) : (
        <>
          {CASE_ROLES_HOME.includes(role) ? <RingkasanKasus role={role} /> : null}
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="space-y-6">
              {LANGKAH_ROLES_HOME.includes(role) ? <LangkahAwalCard /> : null}
              {role !== "anggota_satgas" ? <PilarCard /> : null}
              {role === "anggota_satgas" ? (
                <Alert tone="info" icon={InfoIcon} title="Sebelum membuka kasus yang ditugaskan">
                  Anda akan diminta menyatakan tidak punya hubungan keluarga atau kepentingan dengan korban maupun terlapor.
                  Bila ada, Anda dikeluarkan dari kasus itu (juknis Bab V D3e).
                </Alert>
              ) : null}
            </div>
            <div className="space-y-6">{SAFEINDEKS_ROLES_HOME.includes(role) ? <RingkasanSafeindeks /> : null}</div>
          </div>
        </>
      )}
    </>
  );
}
