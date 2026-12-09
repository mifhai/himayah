"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  CheckboxGroupField,
  ComboboxField,
  FormErrorText,
  NumberField,
  RadioField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/form";
import { CameraIcon, CheckCircleIcon, ClipboardIcon, InfoIcon, LockIcon, UserIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { InfoRow } from "@/components/ui/info-row";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useCurrentUser } from "@/lib/auth/current-user";
import {
  PELAPOR_LABEL,
  TERLAPOR_LABEL,
  type CaseRecord,
  type ChannelId,
  type PelaporKedudukan,
  type TerlaporKedudukan,
} from "@/lib/himayah/cases";
import { casesVisibleTo, submitReport, updateCase } from "@/lib/himayah/demo-store";
import { DEMO_USERS, PERSONEL, SATGAS, type SatgasMember } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { BENTUK_KEKERASAN, type BentukKekerasanId } from "@/lib/himayah/juknis";
import { formatDateId, formatNameList } from "@/lib/formatters";
import { LIMITS, memberName, toWibIso, useHydrated, wibDate, wibTime, type CasePatch } from "./case-logic";
import { CaseSkeleton, DateTimeFields } from "./case-shared";
import { updateSafelaporDemo, useSafelaporDemo } from "./safelapor-store";
import { TeruskanForm } from "./teruskan-form";

type Cara = "langsung" | "kotak" | "telepon" | "pesan" | "telepontren";

const CARA_OPTIONS: { value: Cara; label: string; description?: string }[] = [
  { value: "langsung", label: "Langsung ke petugas" },
  { value: "kotak", label: "Kotak pengaduan", description: "Dibuka dua anggota Satgas." },
  { value: "telepon", label: "Telepon ke nomor pengaduan Satgas" },
  { value: "pesan", label: "Pesan ke nomor pengaduan Satgas" },
  { value: "telepontren", label: "Diteruskan Telepontren Kementerian Agama" },
];

const CHANNEL_OF: Record<Cara, ChannelId> = {
  langsung: "langsung",
  kotak: "kotak",
  telepon: "telepon",
  pesan: "telepon",
  telepontren: "telepontren",
};

const TRI_OPTIONS: { value: CaseRecord["masihBerlangsung"]; label: string }[] = [
  { value: "ya", label: "Ya" },
  { value: "tidak", label: "Tidak" },
  { value: "tidak_diketahui", label: "Tidak diketahui" },
];

type Kebutuhan = "medis" | "keamanan" | "psikologis" | "lainnya";
const KEBUTUHAN_OPTIONS: { value: Kebutuhan; label: string }[] = [
  { value: "medis", label: "Medis" },
  { value: "keamanan", label: "Keamanan" },
  { value: "psikologis", label: "Psikologis" },
  { value: "lainnya", label: "Lainnya" },
];

const MEMBERS_KASUS = (SATGAS.anggota as SatgasMember[]).filter((member) => member.aksesKasus);
/** Kedudukan dewasa yang bisa dihubungkan ke daftar personel, untuk deteksi konflik kepentingan dan pola. */
const PERSONEL_KEDUDUKAN: TerlaporKedudukan[] = ["anggota_satgas", "pendidik", "pengasuh", "tendik", "pendukung", "pihak_ketiga"];

export function CatatPage() {
  return (
    <RoleGate route="/safelapor/catat">
      <CatatContent />
    </RoleGate>
  );
}

function CatatContent() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const personel = user.role === "personel";
  useDocumentTitle(personel ? "Teruskan Laporan" : "Catat Laporan", "Catat Laporan");
  if (!hydrated) return <CaseSkeleton />;
  return personel ? <TeruskanForm /> : <CatatSatgasForm />;
}

interface Receipt {
  id: string;
  kodeLacak: string;
  receivedAt: string;
}

/**
 * Formulir penerimaan laporan awal (LP-4; juknis Lampiran 3) untuk laporan langsung, telepon, pesan,
 * kotak pengaduan, dan Telepontren. Penerima hanya mencatat dan meneruskan: tidak ada tombol tolak laporan
 * (Bab V A4), dan tidak ada unggah foto atau video korban (Bab VIII D5).
 */
function CatatSatgasForm() {
  const router = useRouter();
  const user = useCurrentUser();
  const { kotak } = useSafelaporDemo();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [formRef, expectErrors] = useFieldErrorFocus<HTMLDivElement>(false);

  const [cara, setCara] = useState<Cara>("langsung");
  const [date, setDate] = useState(wibDate());
  const [time, setTime] = useState(wibTime());
  const [penerima, setPenerima] = useState(`${user.name}, ${user.role === "ketua_satgas" ? "Ketua Satgas PPK" : "anggota Satgas PPK"}`);
  const [kotakId, setKotakId] = useState("");
  const [pembuka, setPembuka] = useState<string[]>([]);
  const [anonim, setAnonim] = useState<"ya"[]>([]);
  const [pelaporNama, setPelaporNama] = useState("");
  const [pelaporKontak, setPelaporKontak] = useState("");
  const [pelaporKedudukan, setPelaporKedudukan] = useState<PelaporKedudukan | "">("");
  const [korbanInisial, setKorbanInisial] = useState("");
  const [korbanUsia, setKorbanUsia] = useState<number | null>(null);
  const [korbanJk, setKorbanJk] = useState<"L" | "P" | "">("");
  const [kelas, setKelas] = useState("");
  const [asrama, setAsrama] = useState("");
  const [uraian, setUraian] = useState("");
  const [bentuk, setBentuk] = useState<BentukKekerasanId[]>([]);
  const [waktuKejadian, setWaktuKejadian] = useState("");
  const [tempat, setTempat] = useState("");
  const [terlaporInisial, setTerlaporInisial] = useState("");
  const [terlaporKedudukan, setTerlaporKedudukan] = useState<TerlaporKedudukan | "">("");
  const [terlaporPersonel, setTerlaporPersonel] = useState("");
  const [masihBerlangsung, setMasihBerlangsung] = useState<CaseRecord["masihBerlangsung"]>("tidak_diketahui");
  const [korbanLain, setKorbanLain] = useState<CaseRecord["korbanLain"]>("tidak_diketahui");
  const [kondisiFisik, setKondisiFisik] = useState("");
  const [kondisiEmosional, setKondisiEmosional] = useState("");
  const [kebutuhan, setKebutuhan] = useState<Kebutuhan[]>([]);
  const [kebutuhanLain, setKebutuhanLain] = useState("");
  const [tindakanSegera, setTindakanSegera] = useState("");
  const [barangBukti, setBarangBukti] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const isAnonim = anonim.length > 0;
  const personelOptions =
    terlaporKedudukan === "anggota_satgas"
      ? MEMBERS_KASUS.filter((member) => member.personelId).map((member) => ({ value: member.personelId!, label: member.nama }))
      : PERSONEL.filter((person) => person.kategori !== "pimpinan").map((person) => ({ value: person.id, label: `${person.nama} · ${person.jabatan}` }));
  const clear = (key: string) => setErrors((current) => ({ ...current, [key]: undefined }));

  const submit = () => {
    expectErrors();
    const receivedAt = toWibIso(date, time);
    const next: Record<string, string> = {};
    if (!receivedAt) next.waktu = "Isi tanggal dan jam laporan diterima, mis. 09.00.";
    if (!penerima.trim()) next.penerima = "Tulis nama dan jabatan penerima laporan.";
    if (cara === "kotak" && !kotakId) next.kotak = "Pilih kotak pengaduan yang dibuka.";
    if (cara === "kotak" && pembuka.length !== 2) next.pembuka = "Kotak dibuka dua anggota Satgas; pilih tepat dua.";
    if (!pelaporKedudukan) next.pelaporKedudukan = "Pilih kedudukan pelapor.";
    if (!korbanInisial.trim()) next.korbanInisial = "Tulis inisial korban, bukan nama lengkap.";
    if (!korbanJk) next.korbanJk = "Pilih jenis kelamin korban.";
    if (!uraian.trim()) next.uraian = "Tulis uraian dengan kata-kata pelapor sendiri.";
    if (!terlaporKedudukan) next.terlaporKedudukan = "Pilih kedudukan terduga pelaku, atau Belum diketahui.";
    setErrors(next);
    if (Object.keys(next).length || !receivedAt || !pelaporKedudukan || !korbanJk || !terlaporKedudukan) return;

    const kotakTerpilih = kotak.find((item) => item.id === kotakId);
    const pembukaNames = formatNameList(pembuka.map(memberName));
    const receivedBy =
      cara === "kotak"
        ? `Kotak pengaduan ${kotakTerpilih?.lokasi.toLowerCase() ?? ""}, dibuka ${pembukaNames}`
        : cara === "telepontren"
          ? `Telepontren Kementerian Agama, dicatat ${penerima.trim()}`
          : cara === "telepon"
            ? `${penerima.trim()} lewat telepon pengaduan Satgas`
            : cara === "pesan"
              ? `${penerima.trim()} lewat pesan pengaduan Satgas`
              : penerima.trim();
    const personelId = terlaporKedudukan === "pimpinan" ? "p-01" : PERSONEL_KEDUDUKAN.includes(terlaporKedudukan) && terlaporPersonel ? terlaporPersonel : undefined;
    const kebutuhanMendesak = [
      ...kebutuhan.filter((item) => item !== "lainnya"),
      ...(kebutuhan.includes("lainnya") && kebutuhanLain.trim() ? [kebutuhanLain.trim()] : []),
    ];

    const record = submitReport({
      channel: CHANNEL_OF[cara],
      receivedBy,
      receivedAt,
      anonim: isAnonim,
      pelapor: isAnonim
        ? { kedudukan: pelaporKedudukan }
        : { kedudukan: pelaporKedudukan, nama: pelaporNama.trim() || undefined, kontak: pelaporKontak.trim() || undefined },
      korban: {
        inisial: korbanInisial.trim(),
        usia: korbanUsia ?? undefined,
        jenisKelamin: korbanJk,
        kelas: kelas.trim() || undefined,
        asrama: asrama.trim() || undefined,
      },
      terlapor: { inisial: terlaporInisial.trim() || "Belum diketahui", kedudukan: terlaporKedudukan, personelId },
      bentuk,
      uraian: uraian.trim(),
      tempat: tempat.trim() || undefined,
      waktuKejadian: waktuKejadian.trim() || undefined,
      masihBerlangsung,
      korbanLain,
      kebutuhanMendesak: kebutuhanMendesak.length ? kebutuhanMendesak : undefined,
    });

    const autoRingkasan = `Dugaan ${
      bentuk.length ? formatNameList(bentuk.map((id) => BENTUK_KEKERASAN.find((item) => item.id === id)!.title.toLowerCase())) : "kekerasan"
    } oleh ${TERLAPOR_LABEL[terlaporKedudukan].toLowerCase()}.`;
    const patch: CasePatch = {
      ringkasan: ringkasan.trim() || autoRingkasan,
      intake: {
        kondisiFisik: kondisiFisik.trim() || undefined,
        kondisiEmosional: kondisiEmosional.trim() || undefined,
        tindakanSegera: tindakanSegera.trim() || undefined,
        barangBukti: barangBukti.trim() || undefined,
        kotak: cara === "kotak" && kotakTerpilih ? { kotakId, lokasi: kotakTerpilih.lokasi, dibukaOleh: pembuka.map(memberName) } : undefined,
      },
    };
    updateCase(record.id, patch);
    if (cara === "kotak") {
      updateSafelaporDemo((current) => ({
        ...current,
        kotakLog: [
          { id: `kl-${Date.now()}`, kotakId, at: receivedAt, olehAnggota: pembuka, isi: 1, catatan: "Isi kotak dicatat lewat Catat Laporan." },
          ...current.kotakLog,
        ],
      }));
    }

    toast.success(`Laporan dicatat sebagai ${record.id}.`, {
      description: `Berikan kode lacak ${record.kodeLacak} kepada pelapor untuk melihat status laporannya.`,
      duration: 15000,
    });
    const visible = casesVisibleTo([record], DEMO_USERS[user.role]).length > 0;
    if (visible) router.push(`/safelapor/kasus/${record.id}`);
    else setReceipt({ id: record.id, kodeLacak: record.kodeLacak, receivedAt: record.receivedAt });
  };

  if (receipt) {
    return (
      <>
        <PageHeader title="Catat Laporan" titleBadge={<FeatureTag ids={["LP-4", "LP-5"]} />} />
        <Card>
          <CardHeading icon={CheckCircleIcon} title={`Laporan dicatat sebagai ${receipt.id}`} description={`Diterima ${formatDateId(receipt.receivedAt, true)}. Ketua Satgas sudah diberi tahu.`} />
          <CardContent className="space-y-4">
            <InfoRow boxed label="Kode Lacak untuk Pelapor" value={<span className="font-mono text-base tracking-wide">{receipt.kodeLacak}</span>} copyValue={receipt.kodeLacak} />
            <p className="text-sm text-muted-foreground">
              Sebagai penerima laporan, Anda hanya melihat laporan yang Anda catat. Kasus ini terbuka bagi Anda lagi bila Ketua
              Satgas menugaskan Anda (PRD bagian 8).
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => setReceipt(null)}>
                Catat laporan lain
              </Button>
              <Button asChild variant="outline">
                <Link href="/safelapor">Kembali ke daftar kasus</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Catat Laporan"
        description="Formulir penerimaan laporan awal untuk laporan langsung, telepon, pesan, kotak pengaduan, dan Telepontren."
        titleBadge={<FeatureTag ids={["LP-4", "LP-5"]} />}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div ref={formRef} className="space-y-4">
          <Card>
            <CardHeading icon={ClipboardIcon} title="Penerimaan" description="Nomor kasus dibuat otomatis saat laporan disimpan. Formulir ini rahasia." />
            <CardContent className="space-y-4">
              <DateTimeFields idPrefix="catat-diterima" dateLabel="Tanggal laporan diterima" date={date} time={time} onDate={setDate} onTime={setTime} error={errors.waktu} required />
              <TextField id="catat-penerima" label="Nama dan jabatan penerima laporan" value={penerima} onChange={(value) => { setPenerima(value); clear("penerima"); }} required error={errors.penerima} maxLength={LIMITS.singkat} />
              <RadioField id="catat-cara" label="Cara laporan disampaikan" value={cara} onChange={setCara} options={CARA_OPTIONS} layout="stack" required />
              {cara === "kotak" ? (
                <div className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
                  <SelectField
                    id="catat-kotak"
                    label="Lokasi kotak"
                    value={kotakId}
                    onChange={(value) => { setKotakId(value); clear("kotak"); }}
                    options={kotak.map((item) => ({ value: item.id, label: item.lokasi }))}
                    required
                    error={errors.kotak}
                  />
                  <CheckboxGroupField
                    id="catat-pembuka"
                    label="Dua anggota Satgas yang membuka"
                    value={pembuka}
                    onChange={(value) => { setPembuka(value); clear("pembuka"); }}
                    options={MEMBERS_KASUS.map((member) => ({ value: member.id, label: member.nama }))}
                    required
                    error={errors.pembuka}
                  />
                </div>
              ) : null}
              {cara === "telepontren" ? (
                <Alert tone="info" size="sm" icon={InfoIcon} description="Laporan dari Telepontren dicatat di sini dan berlaku tenggat yang sama sejak diterima pesantren (keputusan 3 PRD)." />
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={UserIcon} title="Pelapor" description="Identitas pelapor boleh tidak diisi; laporan anonim tetap masuk register (Bab V A5)." />
            <CardContent className="space-y-4">
              <CheckboxGroupField id="catat-anonim" label="Identitas pelapor" value={anonim} onChange={setAnonim} options={[{ value: "ya", label: "Pelapor tidak menyebut identitas (anonim)" }]} />
              {!isAnonim ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField id="catat-pelapor-nama" label="Nama pelapor" value={pelaporNama} onChange={setPelaporNama} maxLength={LIMITS.singkat} hint="Boleh dikosongkan." />
                  <TextField id="catat-pelapor-kontak" label="Kontak pelapor" value={pelaporKontak} onChange={setPelaporKontak} maxLength={LIMITS.singkat} hint="Boleh dikosongkan; pelapor tetap bisa memakai kode lacak." />
                </div>
              ) : null}
              <RadioField
                id="catat-pelapor-kedudukan"
                label="Kedudukan pelapor"
                value={pelaporKedudukan}
                onChange={(value) => { setPelaporKedudukan(value); clear("pelaporKedudukan"); }}
                options={(Object.keys(PELAPOR_LABEL) as PelaporKedudukan[]).map((value) => ({ value, label: PELAPOR_LABEL[value] }))}
                required
                error={errors.pelaporKedudukan}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={UserIcon} title="Korban" description="Tulis inisial, bukan nama lengkap (Bab VIII D4)." />
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <TextField id="catat-korban-inisial" label="Inisial korban" value={korbanInisial} onChange={(value) => { setKorbanInisial(value); clear("korbanInisial"); }} required error={errors.korbanInisial} maxLength={20} />
              <NumberField id="catat-korban-usia" label="Usia" value={korbanUsia} onChange={setKorbanUsia} min={5} max={25} suffix="tahun" />
              <RadioField
                id="catat-korban-jk"
                label="Jenis kelamin"
                value={korbanJk}
                onChange={(value) => { setKorbanJk(value); clear("korbanJk"); }}
                options={[
                  { value: "L", label: "Laki-laki" },
                  { value: "P", label: "Perempuan" },
                ]}
                required
                error={errors.korbanJk}
                hint="Untuk menugaskan petugas sejenis kelamin."
              />
              <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
                <TextField id="catat-kelas" label="Kelas" value={kelas} onChange={setKelas} maxLength={LIMITS.singkat} />
                <TextField id="catat-asrama" label="Asrama" value={asrama} onChange={setAsrama} maxLength={LIMITS.singkat} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={ClipboardIcon} title="Peristiwa" description="Uraian dicatat sekali; korban tidak diminta mengulang cerita kepada pihak lain." />
            <CardContent className="space-y-4">
              <TextAreaField
                id="catat-uraian"
                label="Uraian peristiwa dengan kata-kata pelapor sendiri"
                value={uraian}
                onChange={(value) => { setUraian(value); clear("uraian"); }}
                required
                error={errors.uraian}
                rows={7}
                hint="Jangan ditafsirkan atau diringkas. Tulis apa adanya, termasuk kata-kata yang dipakai pelapor."
                maxLength={LIMITS.uraian}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField id="catat-waktu-kejadian" label="Perkiraan waktu peristiwa" value={waktuKejadian} onChange={setWaktuKejadian} maxLength={LIMITS.singkat} hint="Mis. hampir setiap malam sejak awal semester." />
                <TextField id="catat-tempat" label="Tempat peristiwa" value={tempat} onChange={setTempat} maxLength={LIMITS.singkat} />
              </div>
              <CheckboxGroupField
                id="catat-bentuk"
                label="Dugaan bentuk kekerasan"
                value={bentuk}
                onChange={setBentuk}
                options={BENTUK_KEKERASAN.map((item) => ({ value: item.id, label: item.title }))}
                hint="Boleh dikosongkan; dipastikan Satgas saat asesmen."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <RadioField id="catat-berlangsung" label="Masih berlangsung atau berulang" value={masihBerlangsung} onChange={setMasihBerlangsung} options={TRI_OPTIONS} required />
                <RadioField id="catat-korban-lain" label="Dugaan korban lain" value={korbanLain} onChange={setKorbanLain} options={TRI_OPTIONS} required />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={WarningIcon} title="Terduga Pelaku" description="Inisial dan kedudukan. Kedudukan menentukan jalur kasus." />
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField id="catat-terlapor-inisial" label="Inisial terduga pelaku" value={terlaporInisial} onChange={setTerlaporInisial} maxLength={20} hint="Kosongkan bila belum diketahui." />
                <SelectField
                  id="catat-terlapor-kedudukan"
                  label="Kedudukan"
                  value={terlaporKedudukan}
                  onChange={(value) => {
                    setTerlaporKedudukan(value);
                    setTerlaporPersonel("");
                    clear("terlaporKedudukan");
                  }}
                  options={(Object.keys(TERLAPOR_LABEL) as TerlaporKedudukan[]).map((value) => ({ value, label: TERLAPOR_LABEL[value] }))}
                  required
                  error={errors.terlaporKedudukan}
                />
              </div>
              {terlaporKedudukan && PERSONEL_KEDUDUKAN.includes(terlaporKedudukan) ? (
                <ComboboxField
                  id="catat-terlapor-personel"
                  label={terlaporKedudukan === "anggota_satgas" ? "Anggota Satgas yang dilaporkan" : "Hubungkan dengan data personel"}
                  value={terlaporPersonel}
                  onChange={setTerlaporPersonel}
                  onClear={() => setTerlaporPersonel("")}
                  options={personelOptions}
                  searchPlaceholder="Cari nama…"
                  emptyText="Nama tidak ditemukan."
                  hint="Tidak tampil di register. Dipakai untuk mengeluarkan anggota Satgas yang berkonflik dan mengenali terlapor yang sama di kasus lain."
                />
              ) : null}
              {terlaporKedudukan === "pimpinan" ? (
                <Alert tone="severe" size="sm" icon={LockIcon} title="Terlapor pimpinan pesantren">
                  <p className="opacity-90">
                    Kasus otomatis tersembunyi dari pimpinan dan diteruskan ke Ketua Satgas serta Kankemenag. Anggota Satgas yang
                    berkeluarga dengan pimpinan dikeluarkan otomatis (PRD bagian 8).
                  </p>
                </Alert>
              ) : null}
              {terlaporKedudukan === "anggota_satgas" ? (
                <Alert tone="warning" size="sm" icon={WarningIcon} description="Anggota Satgas yang dilaporkan otomatis dikeluarkan dari kasus dan tidak melihat isinya (LP-12)." />
              ) : null}
              {terlaporKedudukan === "ketua_satgas" ? (
                <Alert tone="warning" size="sm" icon={WarningIcon} description="Terlapor Ketua Satgas: kasus dipegang pimpinan dan Kankemenag diberi tahu (PRD bagian 8)." />
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={InfoIcon} title="Kondisi dan Tindakan Segera" description="Kondisi korban saat laporan diterima, kebutuhan mendesak, dan yang sudah dilakukan." />
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField id="catat-kondisi-fisik" label="Kondisi fisik" value={kondisiFisik} onChange={setKondisiFisik} maxLength={LIMITS.singkat} />
                <TextField id="catat-kondisi-emosional" label="Kondisi emosional" value={kondisiEmosional} onChange={setKondisiEmosional} maxLength={LIMITS.singkat} />
              </div>
              <CheckboxGroupField id="catat-kebutuhan" label="Kebutuhan mendesak korban" value={kebutuhan} onChange={setKebutuhan} options={KEBUTUHAN_OPTIONS} />
              {kebutuhan.includes("lainnya") ? (
                <TextField id="catat-kebutuhan-lain" label="Kebutuhan lainnya" value={kebutuhanLain} onChange={setKebutuhanLain} maxLength={LIMITS.singkat} />
              ) : null}
              <TextAreaField id="catat-tindakan" label="Tindakan segera yang sudah dilakukan" value={tindakanSegera} onChange={setTindakanSegera} maxLength={LIMITS.catatan} />
              <TextAreaField
                id="catat-bukti"
                label="Barang bukti yang diamankan"
                value={barangBukti}
                onChange={setBarangBukti}
                maxLength={LIMITS.catatan}
                hint="Catat dengan kata-kata, mis. tangkapan layar pesan disimpan Satgas; pakaian korban tidak dicuci."
              />
              <Alert tone="muted" size="sm" icon={CameraIcon} title="Tidak ada unggah foto atau video korban">
                <p>
                  Foto, rekaman suara, dan video korban tidak boleh diambil kecuali untuk proses hukum atas permintaan pihak
                  berwenang, jadi formulir ini tidak menerima unggahan. <JuknisRef>Bab VIII D5</JuknisRef>
                </p>
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeading icon={LockIcon} title="Ringkasan untuk Register" description="Tampil di register kasus. Tanpa nama, inisial, kelas, atau asrama (Bab VIII C1)." />
            <CardContent>
              <TextAreaField
                id="catat-ringkasan"
                label="Ringkasan tersamar"
                value={ringkasan}
                onChange={setRingkasan}
                maxLength={LIMITS.alasan}
                hint="Boleh dikosongkan; HIMAYAH menyusunnya dari bentuk kekerasan dan kedudukan terlapor."
              />
            </CardContent>
          </Card>

          {Object.values(errors).some(Boolean) ? <FormErrorText>Periksa isian yang ditandai.</FormErrorText> : null}
          <div className="flex flex-wrap justify-end gap-2">
            <Button asChild variant="outline">
              <Link href="/safelapor">Batal</Link>
            </Button>
            <Button type="button" onClick={submit}>
              Simpan dan teruskan ke Ketua Satgas
            </Button>
          </div>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20">
          <Card>
            <CardHeading icon={InfoIcon} title="Sebelum Mencatat" />
            <CardContent className="space-y-3 text-sm">
              <p>
                <span className="font-medium">Tidak ada tombol tolak laporan.</span> Penerima laporan tidak menilai benar atau
                salahnya laporan; kewajibannya hanya mencatat dan meneruskan. <JuknisRef>Bab V A4</JuknisRef>
              </p>
              <p>
                <span className="font-medium">Laporan langsung masuk register</span> dan diteruskan ke Ketua Satgas; pelindungan
                segera dihitung 1 × 24 jam sejak tanggal diterima.
              </p>
              <p>
                <span className="font-medium">Kode lacak</span> tampil sesudah disimpan. Berikan hanya kepada pelapor supaya ia bisa
                melihat status dan membalas pesan Satgas. <JuknisRef>Bab V A8</JuknisRef>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeading icon={LockIcon} title="Kerahasiaan" />
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>Formulir ini rahasia. Identitas korban, pelapor, dan saksi hanya terlihat oleh yang menangani.</p>
              <p>Jangan menyalin isi laporan ke kanal pesan umum atau kelompok pesan internal (Bab VI D8).</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between gap-3 p-4 text-sm">
              <span>
                <span className="block text-xs text-muted-foreground">Nomor pengaduan Satgas</span>
                <span className="font-medium tabular-nums">{DEMO_PESANTREN.nomorPengaduan}</span>
              </span>
              <CopyButton value={DEMO_PESANTREN.nomorPengaduan} label="nomor pengaduan" />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
