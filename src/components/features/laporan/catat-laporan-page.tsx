"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CheckboxGroupField, ComboboxField, RadioField, SelectField, TextAreaField, TextField } from "@/components/form";
import { WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { LIMITS, WAKTU_SALAH, toWibIso, useHydrated, wibDate, wibTime } from "@/components/features/kasus/kasus-logic";
import { DateTimeFields, JalurBadge, KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { PayungWaktu } from "@/components/ui/payung-waktu";
import { useFieldErrorFocus } from "@/components/ui/use-field-error-focus";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { demoNow, formatDueIn, MS } from "@/lib/himayah/clock";
import { PESANTREN, namaDanTempat } from "@/lib/himayah/demo/pesantren";
import { kirimLaporan } from "@/lib/himayah/demo-store";
import { BENTUK_KEKERASAN, type BentukKekerasanId } from "@/lib/himayah/juknis";
import {
  BELUM_DISEBUT,
  PELAPOR_LABEL,
  SUMBER_LABEL,
  TERLAPOR_LABEL,
  YA_TIDAK_LABEL,
  terlaporBerkuasa,
  usulJalur,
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
  if (!isian.pesantrenId) galat.pesantrenId = "Pilih lembaganya, atau \"Tidak ada di daftar\".";
  if (isian.pesantrenId === LAIN && !isian.pesantrenLain.trim()) galat.pesantrenLain = "Tulis nama lembaga dan kab/kotanya.";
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
        <PageHeader
          title="Laporan Tercatat"
          breadcrumbs={breadcrumbs}
          description={`${tercatat.id} sudah masuk ke Satgas Safesantri Kemenag. ${kemenag ? "Tunjuk penanggung jawabnya sekarang di Laporan Masuk." : "Anda bisa melihat sampai tahap mana penanganannya di menu Kasus."}`}
        />
        <section aria-labelledby="kode-lacak" className="max-w-2xl rounded-3xl bg-card p-6 sm:p-9">
          <h2 id="kode-lacak" className="text-base font-semibold">
            Kode lacak untuk pelapor
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-3">
            <span className="judul text-5xl sm:text-6xl">{tercatat.kodeLacak}</span>
            <CopyButton value={tercatat.kodeLacak} label="kode lacak" />
          </p>
          <p className="mt-4 max-w-lg text-base text-pretty text-muted-foreground">
            Sampaikan kepada pelapor. Dengan kode ini ia bisa mengecek status dan berkirim pesan tanpa menyebut nama.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <Button asChild size="lg">
              <Link href={kembali.href}>Buka {kembali.label}</Link>
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => {
                setIsian(AWAL);
                setTercatat(null);
              }}
            >
              Catat laporan lain
            </Button>
          </div>
        </section>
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

  const usul = usulJalur({
    bentuk: isian.bentuk,
    tanda: { luka: isian.keadaan.includes("luka"), ancaman: isian.keadaan.includes("ancaman"), berlangsung: isian.berlangsung, korbanLain: isian.korbanLain },
    terlapor: { inisial: "", kedudukan: isian.terlapor || "tidak_diketahui" },
  });
  const simpanTombol = (
    <Button type="button" size="lg" onClick={simpan} className="w-full">
      Simpan laporan
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Catat Laporan"
        description="Untuk laporan yang datang lewat jalan lain. Laporan dari formulir HIMAYAH masuk sendiri."
        breadcrumbs={breadcrumbs}
        titleBadge={<FeatureTag ids={[3]} />}
      />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div ref={fieldsRef} className="divide-y divide-border rounded-3xl bg-card px-5 sm:px-8">
          <Bagian judul="Asal laporan">
            <SelectField id="sumber" label="Datang lewat" value={isian.sumber} onChange={isi("sumber")} options={SUMBER_PILIHAN} required error={galat.sumber} />
            <TextField id="nomor-asal" label="Nomor di sana" value={isian.nomorAsal} onChange={isi("nomorAsal")} hint="Mis. nomor tiket Telepontren atau AMAN." maxLength={LIMITS.singkat} />
            <div className="sm:col-span-2">
              <DateTimeFields idPrefix="diterima" dateLabel="Tanggal diterima" date={tanggal} time={jam} onDate={setTanggal} onTime={setJam} error={galat.waktu} required hint="Tenggat dihitung dari tanggal dan jam ini." />
            </div>
            <ComboboxField
              id="pesantrenId"
              label="Pesantren atau satuan pendidikan"
              value={isian.pesantrenId}
              onChange={isi("pesantrenId")}
              options={[...PESANTREN.map((item) => ({ value: item.id, label: namaDanTempat(item) })), { value: LAIN, label: "Tidak ada di daftar" }]}
              placeholder="Pilih lembaga"
              searchPlaceholder="Cari nama, kecamatan, atau kab/kota…"
              hint="Termasuk MDT, TPQ, dan Ma'had Aly."
              required
              error={galat.pesantrenId}
              className={isian.pesantrenId === LAIN ? undefined : "sm:col-span-2"}
            />
            {isian.pesantrenId === LAIN ? (
              <TextField id="pesantrenLain" label="Nama lembaga dan kab/kota" value={isian.pesantrenLain} onChange={isi("pesantrenLain")} required error={galat.pesantrenLain} maxLength={LIMITS.singkat} />
            ) : null}
          </Bagian>

          <Bagian judul="Pelapor" keterangan="Nama boleh kosong. Laporan tanpa nama tetap diterima dan ditangani.">
            <RadioField id="kedudukan" label="Kedudukan pelapor" value={isian.kedudukan} onChange={isi("kedudukan")} options={pilihan(PELAPOR_LABEL)} layout="chips" required error={galat.kedudukan} className="sm:col-span-2" />
            <TextField id="nama" label="Nama" value={isian.nama} onChange={isi("nama")} maxLength={LIMITS.singkat} />
            <TextField id="kontak" label="Kontak" value={isian.kontak} onChange={isi("kontak")} maxLength={LIMITS.singkat} />
          </Bagian>

          <Bagian judul="Korban dan terlapor">
            <TextField id="korban" label="Nama atau inisial korban" value={isian.korban} onChange={isi("korban")} maxLength={LIMITS.singkat} />
            <TextField id="usia" label="Usia korban" value={isian.usia} onChange={isi("usia")} inputMode="numeric" error={galat.usia} />
            <RadioField id="jenisKelamin" label="Jenis kelamin korban" value={isian.jenisKelamin} onChange={isi("jenisKelamin")} options={[{ value: "P", label: "Perempuan" }, { value: "L", label: "Laki-laki" }]} layout="chips" required error={galat.jenisKelamin} className="sm:col-span-2" />
            <SelectField id="terlapor" label="Kedudukan terlapor" value={isian.terlapor} onChange={isi("terlapor")} options={pilihan(TERLAPOR_LABEL)} required error={galat.terlapor} />
            <TextField id="inisial" label="Inisial terlapor" value={isian.inisial} onChange={isi("inisial")} maxLength={40} />
          </Bagian>

          <Bagian judul="Peristiwa">
            <CheckboxGroupField id="bentuk" label="Bentuk kekerasan" value={isian.bentuk} onChange={isi("bentuk")} options={BENTUK_KEKERASAN.map((item) => ({ value: item.id, label: item.title }))} layout="chips" required error={galat.bentuk} className="sm:col-span-2" />
            <CheckboxGroupField
              id="keadaan"
              label="Keadaan korban"
              value={isian.keadaan}
              onChange={isi("keadaan")}
              options={[{ value: "luka", label: "Korban luka" }, { value: "ancaman", label: "Ada ancaman" }]}
              layout="chips"
              hint="Salah satunya membuat kasus disarankan jalur berat."
              className="sm:col-span-2"
            />
            <RadioField id="berlangsung" label="Masih berlangsung?" value={isian.berlangsung} onChange={isi("berlangsung")} options={YA_TIDAK_PILIHAN} layout="chips" />
            <RadioField id="korbanLain" label="Ada korban lain?" value={isian.korbanLain} onChange={isi("korbanLain")} options={YA_TIDAK_PILIHAN} layout="chips" />
            <TextAreaField id="uraian" label="Cerita pelapor" value={isian.uraian} onChange={isi("uraian")} required error={galat.uraian} rows={6} maxLength={LIMITS.uraian} hint="Tulis kata-kata pelapor sendiri, jangan ditafsirkan. Korban tidak akan diminta mengulangnya." className="sm:col-span-2" />
            <TextAreaField id="ringkasan" label="Ringkasan tanpa nama" value={isian.ringkasan} onChange={isi("ringkasan")} required error={galat.ringkasan} rows={2} maxLength={LIMITS.alasan} hint="Satu kalimat tanpa nama, kelas, atau kamar. Ini yang dibaca satgas lain bila diundang." className="sm:col-span-2" />
          </Bagian>
        </div>

        <aside aria-label="Sesudah disimpan" className="space-y-3 xl:sticky xl:top-10">
          <Akibat diterimaAt={toWibIso(tanggal, jam)} usul={isian.bentuk.length || usul.alasan.length ? usul : null} />
          {terlaporBerkuasa(isian.terlapor || "tidak_diketahui") ? (
            <Alert tone="severe" icon={WarningIcon} title="Jangan hubungi pesantrennya" description="Terlapornya memegang kendali di pesantren. Penanggung jawab yang menentukan kapan dan lewat siapa pesantren dihubungi." />
          ) : null}
          {simpanTombol}
        </aside>
      </div>
    </>
  );
}

function Bagian({ judul, keterangan, children }: { judul: string; keterangan?: string; children: ReactNode }) {
  return (
    <section aria-label={judul} className="py-7 sm:py-9">
      <h2 className="judul text-2xl sm:text-3xl">{judul}</h2>
      {keterangan ? <p className="mt-2 text-sm text-pretty text-muted-foreground">{keterangan}</p> : null}
      <div className="mt-6 grid gap-x-5 gap-y-6 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/** Yang ditimbulkan isian ini begitu disimpan: kapan korban harus aman, dan jalur mana yang disarankan. */
function Akibat({ diterimaAt, usul }: { diterimaAt: string | null; usul: ReturnType<typeof usulJalur> | null }) {
  const batas = diterimaAt ? new Date(Date.parse(diterimaAt) + MS.DAY).toISOString() : null;
  const sisa = batas ? (Date.parse(batas) - demoNow().getTime()) / MS.DAY : 1;
  return (
    <div className="rounded-3xl bg-kubah p-6 text-kubah-teks">
      <h2 className="judul text-xl">Sesudah disimpan</h2>
      <div className="mt-5 flex items-center gap-5">
        <PayungWaktu nada={batas === null ? "kosong" : sisa <= 0 ? "lewat" : sisa <= 0.25 ? "segera" : "tenang"} sisa={sisa} ukuran="lg" />
        <p className="min-w-0 text-sm text-kubah-lembut">
          Korban harus aman
          <span className="judul mt-1 block text-2xl text-kubah-teks">{batas ? formatDueIn(batas) : "belum diketahui"}</span>
          {batas ? <span className="mt-1 block">sebelum {formatDateId(batas, true)}</span> : null}
        </p>
      </div>
      <div className="mt-6 border-t border-kubah-teks/15 pt-5" aria-live="polite">
        {usul ? (
          <>
            <JalurBadge jalur={usul.jalur} />
            <p className="mt-2 text-sm text-pretty text-kubah-lembut">
              {usul.alasan.length ? `Disarankan karena ${usul.alasan.join(", ")}.` : "Disarankan karena tidak ada luka, ancaman, atau unsur seksual."}
            </p>
          </>
        ) : (
          <p className="text-sm text-pretty text-kubah-lembut">Jalurnya disarankan begitu bentuk kekerasannya dipilih.</p>
        )}
      </div>
    </div>
  );
}
