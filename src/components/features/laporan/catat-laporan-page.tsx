"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { CheckboxGroupField, ComboboxField, RadioField, SelectField, TextAreaField, TextField } from "@/components/form";
import { CheckCircleIcon, InfoIcon, SaveIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { LIMITS, WAKTU_SALAH, toWibIso, useHydrated, wibDate, wibTime } from "@/components/features/kasus/kasus-logic";
import { DateTimeFields, KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import { useCurrentUser } from "@/lib/auth/current-user";
import { PESANTREN } from "@/lib/himayah/demo/pesantren";
import { kirimLaporan } from "@/lib/himayah/demo-store";
import { BENTUK_KEKERASAN, type BentukKekerasanId } from "@/lib/himayah/juknis";
import {
  BELUM_DISEBUT,
  PELAPOR_LABEL,
  SUMBER_LABEL,
  TERLAPOR_LABEL,
  YA_TIDAK_LABEL,
  type Kasus,
  type PelaporKedudukan,
  type SumberId,
  type TerlaporKedudukan,
  type YaTidakTahu,
} from "@/lib/himayah/kasus";
import { isKoordinatorKemenag } from "@/lib/himayah/roles";

const LAIN = "lain";

const pilihan = <T extends string>(label: Record<T, string>) => (Object.keys(label) as T[]).map((value) => ({ value, label: label[value] }));

/** Formulir HIMAYAH masuk sendiri, jadi tidak ditawarkan di sini. */
const SUMBER_PILIHAN = pilihan(SUMBER_LABEL).filter((item) => item.value !== "formulir");
const YA_TIDAK_PILIHAN = pilihan(YA_TIDAK_LABEL);

type Keadaan = "luka" | "ancaman";

const AWAL = {
  sumber: "" as SumberId | "",
  nomorAsal: "",
  pesantrenId: "",
  pesantrenLain: "",
  kedudukan: "" as PelaporKedudukan | "",
  nama: "",
  kontak: "",
  korban: "",
  jenisKelamin: "" as "L" | "P" | "",
  usia: "",
  inisial: "",
  terlapor: "" as TerlaporKedudukan | "",
  bentuk: [] as BentukKekerasanId[],
  keadaan: [] as Keadaan[],
  berlangsung: "tidak_diketahui" as YaTidakTahu,
  korbanLain: "tidak_diketahui" as YaTidakTahu,
  uraian: "",
  ringkasan: "",
};

type Isian = typeof AWAL;
type Galat = Partial<Record<keyof Isian | "waktu", string>>;

function periksa(isian: Isian): Galat {
  const galat: Galat = {};
  if (!isian.sumber) galat.sumber = "Pilih asal laporannya.";
  if (!isian.pesantrenId) galat.pesantrenId = "Pilih pesantrennya, atau \"Tidak ada di daftar\".";
  if (isian.pesantrenId === LAIN && !isian.pesantrenLain.trim()) galat.pesantrenLain = "Tulis nama pesantren dan kab/kotanya.";
  if (!isian.kedudukan) galat.kedudukan = "Pilih kedudukan pelapor.";
  if (!isian.jenisKelamin) galat.jenisKelamin = "Pilih jenis kelamin korban.";
  if (isian.usia && !/^\d{1,2}$/.test(isian.usia)) galat.usia = "Tulis angka saja, mis. 13.";
  if (!isian.terlapor) galat.terlapor = "Pilih kedudukan terlapor, atau \"Belum diketahui\".";
  if (!isian.bentuk.length) galat.bentuk = "Pilih sedikitnya satu bentuk.";
  if (!isian.uraian.trim()) galat.uraian = "Tulis kata-kata pelapor.";
  if (!isian.ringkasan.trim()) galat.ringkasan = "Tulis ringkasan tanpa nama.";
  return galat;
}

export function CatatLaporanPage() {
  return (
    <RoleGate route="/laporan/catat">
      <CatatLaporan />
    </RoleGate>
  );
}

/**
 * Mencatat laporan yang datang lewat jalan lain (PRD bagian 5, fitur 3): Telepontren, SAPA 129, pesan ke satgas,
 * kunjungan, Satgas PPK pesantren, atau pindahan dari AMAN. Laporannya masuk Laporan Masuk Satgas Kemenag; lembaga
 * pencatat melihat perkembangannya.
 */
function CatatLaporan() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const kemenag = isKoordinatorKemenag(user);
  const [isian, setIsian] = useState<Isian>(AWAL);
  const [tanggal, setTanggal] = useState(wibDate());
  const [jam, setJam] = useState(wibTime());
  const [galat, setGalat] = useState<Galat>({});
  const [tercatat, setTercatat] = useState<Kasus | null>(null);
  const [fieldsRef, expectErrors] = useFieldErrorFocus<HTMLDivElement>(false);

  const isi = <K extends keyof Isian>(kunci: K) => (nilai: Isian[K]) => {
    setIsian((current) => ({ ...current, [kunci]: nilai }));
    setGalat((current) => (current[kunci] ? { ...current, [kunci]: undefined } : current));
  };

  const kembali = kemenag ? { label: "Laporan Masuk", href: "/laporan" } : { label: "Kasus", href: "/kasus" };
  const breadcrumbs = [kembali, { label: "Catat laporan" }];

  if (!hydrated) return <KasusSkeleton />;

  if (tercatat) {
    return (
      <>
        <PageHeader title="Laporan Tercatat" breadcrumbs={breadcrumbs} />
        <Card>
          <CardContent className="space-y-5 p-5 sm:p-6">
            <Alert
              tone="success"
              icon={CheckCircleIcon}
              title={`Laporan ${tercatat.id} sudah masuk ke Satgas Safesantri Kemenag`}
              description={kemenag ? "Tunjuk penanggung jawabnya sekarang di Laporan Masuk." : "Anda bisa melihat sampai tahap mana penanganannya di menu Kasus."}
            />
            <InfoRow
              boxed
              label="Kode Lacak untuk Pelapor"
              value={<span className="font-mono text-lg tracking-wide">{tercatat.kodeLacak}</span>}
              copyValue={tercatat.kodeLacak}
              helper="Sampaikan kepada pelapor. Dengan kode ini ia bisa mengecek status dan berkirim pesan tanpa menyebut nama."
            />
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link href={kembali.href}>Buka {kembali.label}</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsian(AWAL);
                  setTercatat(null);
                }}
              >
                Catat laporan lain
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  const simpan = () => {
    const next = periksa(isian);
    const at = toWibIso(tanggal, jam);
    if (!at) next.waktu = WAKTU_SALAH;
    setGalat(next);
    if (Object.keys(next).length || !at || !isian.sumber || !isian.kedudukan || !isian.jenisKelamin || !isian.terlapor) {
      expectErrors();
      toast.error("Ada isian yang belum lengkap.");
      return;
    }
    const nama = isian.nama.trim();
    const kasus = kirimLaporan({
      sumber: isian.sumber,
      nomorAsal: isian.nomorAsal.trim() || undefined,
      dicatat: { akunId: user.id, lembagaId: user.lembagaId },
      diterimaAt: at,
      pesantrenId: isian.pesantrenId === LAIN ? undefined : isian.pesantrenId,
      pesantrenLain: isian.pesantrenId === LAIN ? isian.pesantrenLain.trim() : undefined,
      pelapor: { kedudukan: isian.kedudukan, anonim: !nama, nama: nama || undefined, kontak: isian.kontak.trim() || undefined },
      korban: { nama: isian.korban.trim() || BELUM_DISEBUT, jenisKelamin: isian.jenisKelamin, usia: isian.usia ? Number(isian.usia) : undefined },
      terlapor: { inisial: isian.inisial.trim() || BELUM_DISEBUT, kedudukan: isian.terlapor },
      bentuk: isian.bentuk,
      tanda: { luka: isian.keadaan.includes("luka"), ancaman: isian.keadaan.includes("ancaman"), berlangsung: isian.berlangsung, korbanLain: isian.korbanLain },
      ringkasan: isian.ringkasan.trim(),
      uraian: isian.uraian.trim(),
    });
    setTercatat(kasus);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHeader
        title="Catat Laporan"
        description="Untuk laporan yang datang lewat jalan lain. Laporan dari formulir HIMAYAH masuk sendiri."
        breadcrumbs={breadcrumbs}
        titleBadge={<FeatureTag ids={[3]} />}
      />
      <div ref={fieldsRef} className="space-y-6">
        <Card>
          <CardHeading title="Asal Laporan" />
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <SelectField id="sumber" label="Datang lewat" value={isian.sumber} onChange={isi("sumber")} options={SUMBER_PILIHAN} required error={galat.sumber} />
            <TextField id="nomor-asal" label="Nomor di sana" value={isian.nomorAsal} onChange={isi("nomorAsal")} hint="Mis. nomor tiket Telepontren atau AMAN." maxLength={LIMITS.singkat} />
            <div className="sm:col-span-2">
              <DateTimeFields idPrefix="diterima" dateLabel="Tanggal diterima" date={tanggal} time={jam} onDate={setTanggal} onTime={setJam} error={galat.waktu} required hint="Tenggat dihitung dari saat ini." />
            </div>
            <ComboboxField
              id="pesantrenId"
              label="Pesantren"
              value={isian.pesantrenId}
              onChange={isi("pesantrenId")}
              options={[...PESANTREN.map((item) => ({ value: item.id, label: `${item.nama}, ${item.kabko}` })), { value: LAIN, label: "Tidak ada di daftar" }]}
              placeholder="Pilih pesantren"
              searchPlaceholder="Cari nama atau kab/kota…"
              required
              error={galat.pesantrenId}
              className={isian.pesantrenId === LAIN ? undefined : "sm:col-span-2"}
            />
            {isian.pesantrenId === LAIN ? (
              <TextField id="pesantrenLain" label="Nama pesantren dan kab/kota" value={isian.pesantrenLain} onChange={isi("pesantrenLain")} required error={galat.pesantrenLain} maxLength={LIMITS.singkat} />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeading title="Pelapor" description="Nama boleh kosong. Laporan tanpa nama tetap diterima dan ditangani." />
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <SelectField id="kedudukan" label="Kedudukan pelapor" value={isian.kedudukan} onChange={isi("kedudukan")} options={pilihan(PELAPOR_LABEL)} required error={galat.kedudukan} />
            <TextField id="nama" label="Nama" value={isian.nama} onChange={isi("nama")} maxLength={LIMITS.singkat} />
            <TextField id="kontak" label="Kontak" value={isian.kontak} onChange={isi("kontak")} maxLength={LIMITS.singkat} />
          </CardContent>
        </Card>

        <Card>
          <CardHeading title="Peristiwa" />
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField id="korban" label="Nama atau inisial korban" value={isian.korban} onChange={isi("korban")} maxLength={LIMITS.singkat} />
              <SelectField id="jenisKelamin" label="Jenis kelamin korban" value={isian.jenisKelamin} onChange={isi("jenisKelamin")} options={[{ value: "L", label: "Laki-laki" }, { value: "P", label: "Perempuan" }]} required error={galat.jenisKelamin} />
              <TextField id="usia" label="Usia korban" value={isian.usia} onChange={isi("usia")} inputMode="numeric" error={galat.usia} />
              <SelectField id="terlapor" label="Kedudukan terlapor" value={isian.terlapor} onChange={isi("terlapor")} options={pilihan(TERLAPOR_LABEL)} required error={galat.terlapor} className="sm:col-span-2" />
              <TextField id="inisial" label="Inisial terlapor" value={isian.inisial} onChange={isi("inisial")} maxLength={40} />
            </div>
            <CheckboxGroupField id="bentuk" label="Bentuk kekerasan" value={isian.bentuk} onChange={isi("bentuk")} options={BENTUK_KEKERASAN.map((item) => ({ value: item.id, label: item.title }))} required error={galat.bentuk} />
            <CheckboxGroupField
              id="keadaan"
              label="Keadaan korban"
              value={isian.keadaan}
              onChange={isi("keadaan")}
              options={[{ value: "luka", label: "Korban luka" }, { value: "ancaman", label: "Ada ancaman" }]}
              hint="Salah satunya membuat kasus disarankan jalur berat."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <RadioField id="berlangsung" label="Masih berlangsung?" value={isian.berlangsung} onChange={isi("berlangsung")} options={YA_TIDAK_PILIHAN} />
              <RadioField id="korbanLain" label="Ada korban lain?" value={isian.korbanLain} onChange={isi("korbanLain")} options={YA_TIDAK_PILIHAN} />
            </div>
            <TextAreaField id="uraian" label="Cerita pelapor" value={isian.uraian} onChange={isi("uraian")} required error={galat.uraian} rows={5} maxLength={LIMITS.uraian} hint="Tulis kata-kata pelapor sendiri, jangan ditafsirkan. Korban tidak akan diminta mengulangnya." />
            <TextAreaField id="ringkasan" label="Ringkasan tanpa nama" value={isian.ringkasan} onChange={isi("ringkasan")} required error={galat.ringkasan} rows={2} maxLength={LIMITS.alasan} hint="Satu kalimat tanpa nama, kelas, atau kamar. Ini yang dibaca satgas lain bila diundang." />
          </CardContent>
        </Card>

        {isian.terlapor === "pimpinan" || isian.terlapor === "keluarga_pimpinan" || isian.terlapor === "satgas_pesantren" ? (
          <Alert tone="severe" icon={InfoIcon} title="Jangan hubungi pesantrennya" description="Terlapornya memegang kendali di pesantren. Penanggung jawab yang menentukan kapan dan lewat siapa pesantren dihubungi." />
        ) : null}

        <div className="flex justify-end">
          <Button type="button" onClick={simpan}>
            <SaveIcon size={16} />
            Simpan laporan
          </Button>
        </div>
      </div>
    </>
  );
}
