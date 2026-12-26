"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckboxGroupField, RadioField, SelectField, TextAreaField } from "@/components/form";
import { InfoIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import type { CurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { ubahKasus } from "@/lib/himayah/demo-store";
import { LARANGAN_PENANGANAN } from "@/lib/himayah/juknis";
import { JALUR_KETERANGAN, JALUR_LABEL, batasHariKerja, langkahTangani, terlaporBerkuasa, wajibBerat, wajibRujuk, type Jalur, type Kasus, type UntukSiapa } from "@/lib/himayah/kasus";
import { LIMITS, tempatKasus } from "./kasus-logic";
import { ChoiceCards } from "./kasus-shared";

export type AlurDialog = "catatan" | "nilai" | "pemeriksaan" | "perpanjang" | "putusan" | "tutup";

interface DialogProps {
  kasus: Kasus;
  user: CurrentUser;
  onClose: () => void;
}

/** Catatan kronologi. Hanya bisa ditambah; yang untuk tim tidak boleh memuat nama. */
function CatatanDialog({ kasus, user, onClose, hanyaTim }: DialogProps & { hanyaTim: boolean }) {
  const [teks, setTeks] = useState("");
  const [untuk, setUntuk] = useState<UntukSiapa>(hanyaTim ? "tim" : "inti");
  const [error, setError] = useState<string>();
  const submit = () => {
    if (!teks.trim()) {
      setError("Tulis catatannya.");
      return;
    }
    ubahKasus(kasus.id, () => ({}), { akunId: user.id, teks: teks.trim(), untuk, catatan: "Menambah catatan" });
    toast.success("Catatan ditambahkan.");
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Tambah catatan" description="Catatan tidak bisa diubah atau dihapus sesudah disimpan." onSubmit={submit}>
      <TextAreaField
        id="catatan-teks"
        label="Catatan"
        value={teks}
        onChange={(value) => {
          setTeks(value);
          setError(undefined);
        }}
        required
        error={error}
        rows={4}
        maxLength={LIMITS.catatan}
        hint={untuk === "tim" ? "Dibaca semua satgas di kasus ini. Jangan tulis nama korban atau pelapor." : undefined}
      />
      {hanyaTim ? null : (
        <RadioField
          id="catatan-untuk"
          label="Dibaca oleh"
          layout="stack"
          value={untuk}
          onChange={setUntuk}
          options={[
            { value: "inti", label: "Penanggung jawab dan pendamping korban" },
            { value: "tim", label: "Semua satgas di kasus ini", description: "Termasuk ormas yang diundang" },
          ]}
        />
      )}
    </FormDialog>
  );
}

/** Tahap Nilai: jalur dipastikan. Dugaan pidana tidak bisa lewat tahap ini sebelum dirujuk ke UPTD PPA dan polisi. */
function NilaiDialog({ kasus, user, onClose }: DialogProps) {
  const [jalur, setJalur] = useState<Jalur | "">(kasus.jalur ?? "");
  const [catatan, setCatatan] = useState("");
  const rujuk = wajibRujuk(kasus);
  const uptd = kasus.rujukan.some((item) => item.layanan === "uptd");
  const polisi = kasus.rujukan.some((item) => item.layanan === "polisi") || !!kasus.pelindungan.aph?.at;
  const kurang = rujuk ? [uptd ? null : "UPTD PPA", polisi ? null : "polisi"].filter(Boolean) : [];

  const submit = () => {
    if (!jalur || kurang.length) return;
    ubahKasus(kasus.id, () => ({ jalur, nilai: { at: DEMO_NOW_ISO, catatan: catatan.trim() || undefined } }), {
      akunId: user.id,
      teks: `${JALUR_LABEL[jalur]} dipastikan. Pemeriksaan dimulai.`,
      untuk: "tim",
    });
    toast.success(`${JALUR_LABEL[jalur]} dipastikan.`, { description: `Pemeriksaan paling lambat ${formatDateId(batasHariKerja(DEMO_NOW_ISO))}.` });
    onClose();
  };

  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Pastikan jalur" description="Paling lambat 3&nbsp;×&nbsp;24&nbsp;jam sejak laporan diterima." submitLabel="Pastikan" onSubmit={submit} disabled={!jalur || kurang.length > 0}>
      {kurang.length ? (
        <Alert
          tone="danger"
          icon={WarningIcon}
          title={`Belum dirujuk ke ${kurang.join(" dan ")}`}
          description="Ini dugaan pidana. Catat rujukannya di tab Rujukan sebelum memastikan jalur."
        />
      ) : rujuk ? (
        <Alert tone="success" size="sm" icon={InfoIcon} description="Sudah dirujuk ke UPTD PPA dan polisi. Pemeriksaan di pesantren terbatas pada etik dan kepegawaian." />
      ) : null}
      <ChoiceCards
        id="nilai-jalur"
        label="Jalur"
        value={jalur}
        onChange={setJalur}
        required
        options={(["berat", "ringan"] as const).map((value) => ({
          value,
          title: JALUR_LABEL[value],
          description: JALUR_KETERANGAN[value],
          disabledReason: value === "ringan" && wajibBerat(kasus) ? "Kekerasan seksual selalu jalur berat." : undefined,
        }))}
      />
      <TextAreaField id="nilai-catatan" label="Catatan penilaian" value={catatan} onChange={setCatatan} rows={3} maxLength={LIMITS.catatan} hint="Risiko, kebutuhan korban, dan alasan jalur. Hanya dibaca penanggung jawab dan pendamping." />
    </FormDialog>
  );
}

function PemeriksaanDialog({ kasus, user, onClose }: DialogProps) {
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState<string>();
  const submit = () => {
    if (!catatan.trim()) {
      setError("Tulis hasil pemeriksaannya secara singkat.");
      return;
    }
    ubahKasus(kasus.id, (item) => ({ pemeriksaan: { ...item.pemeriksaan, selesaiAt: DEMO_NOW_ISO, catatan: catatan.trim() } }), {
      akunId: user.id,
      teks: "Pemeriksaan etik selesai. Menunggu keputusan.",
      untuk: "tim",
    });
    toast.success("Pemeriksaan selesai dicatat.", { description: `Keputusan paling lambat ${formatDateId(batasHariKerja(DEMO_NOW_ISO))}.` });
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Catat pemeriksaan selesai" onSubmit={submit}>
      <Alert tone="info" size="sm" icon={InfoIcon} description="Jangan mempertemukan korban dengan terlapor, dan jangan meminta korban mengulang ceritanya. Keterangan korban diambil dari pendampingnya." />
      <TextAreaField
        id="pemeriksaan-catatan"
        label="Hasil pemeriksaan"
        value={catatan}
        onChange={(value) => {
          setCatatan(value);
          setError(undefined);
        }}
        required
        error={error}
        rows={4}
        maxLength={LIMITS.catatan}
        hint="Siapa saja yang diminta keterangan dan apa kesimpulannya. Tanpa nama korban."
      />
    </FormDialog>
  );
}

/** Pemeriksaan dan keputusan masing-masing bisa diperpanjang sekali, sebelum batasnya lewat (juknis Tabel 5.2). */
function PerpanjangDialog({ kasus, user, onClose }: DialogProps) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState<string>();
  const { langkah, dueAt } = langkahTangani(kasus);
  const mulai = langkah === "Pemeriksaan" ? kasus.nilai?.at : kasus.pemeriksaan?.selesaiAt;
  const sampai = mulai ? batasHariKerja(mulai, 2) : undefined;
  const submit = () => {
    if (!alasan.trim()) {
      setError("Alasan wajib diisi.");
      return;
    }
    if (!sampai) return;
    ubahKasus(
      kasus.id,
      (item) =>
        langkah === "Pemeriksaan"
          ? { pemeriksaan: { ...item.pemeriksaan, diperpanjangSampai: sampai, alasanPanjang: alasan.trim() } }
          : { putusanDiperpanjang: { sampai, alasan: alasan.trim() } },
      { akunId: user.id, teks: `${langkah} diperpanjang sampai ${formatDateId(sampai)}: ${alasan.trim()}`, untuk: "tim" }
    );
    toast.success(`${langkah} diperpanjang sampai ${formatDateId(sampai)}.`);
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title={`Perpanjang ${langkah.toLowerCase()}?`} description="Hanya bisa sekali, 14 hari kerja lagi. Koordinator melihat alasannya." submitLabel="Perpanjang" onSubmit={submit}>
      <div className="grid grid-cols-2 gap-3">
        <InfoRow boxed label="Batas Sekarang" value={formatDateId(dueAt)} />
        <InfoRow boxed label="Batas Baru" value={formatDateId(sampai)} />
      </div>
      <TextAreaField
        id="perpanjang-alasan"
        label="Alasan"
        value={alasan}
        onChange={(value) => {
          setAlasan(value);
          setError(undefined);
        }}
        required
        error={error}
        rows={2}
        maxLength={LIMITS.alasan}
        hint="Dibaca semua satgas di kasus ini. Tanpa nama korban."
      />
    </FormDialog>
  );
}

const TINDAKAN_TERLAPOR = [
  "Teguran tertulis dan pembinaan",
  "Penonaktifan sementara",
  "Pemberhentian tetap",
  "Pembinaan santri bersama orang tua",
  "Menunggu proses hukum",
  "Tidak terbukti, nama baik dipulihkan",
];

const GANTI_PIMPINAN = "Penggantian pimpinan diminta kepada yayasan";

const TINDAKAN_LEMBAGA = [
  "Tidak ada",
  "Teguran tertulis",
  "Pembinaan wajib",
  "Penghentian bantuan",
  "Penghentian sementara kegiatan",
  "Pembekuan izin operasional",
  GANTI_PIMPINAN,
];

const teksPilihan = (daftar: string[]) => daftar.map((item) => ({ value: item, label: item }));

/** Keputusan: terhadap orang oleh pimpinan atau yayasan, terhadap lembaga oleh Kemenag (PRD bagian 4). */
function PutusanDialog({ kasus, user, onClose }: DialogProps) {
  const [terlapor, setTerlapor] = useState("");
  const [lembaga, setLembaga] = useState("");
  const [catatan, setCatatan] = useState("");
  const [dibaca, setDibaca] = useState<"ya"[]>([]);
  const [errors, setErrors] = useState<{ terlapor?: string; lembaga?: string; dibaca?: string }>({});
  const { pesantren } = tempatKasus(kasus);
  const tanpaYayasan = !!pesantren && !pesantren.yayasan;
  const submit = () => {
    const next: typeof errors = {};
    if (!terlapor) next.terlapor = "Pilih tindakan terhadap terlapor.";
    if (!lembaga) next.lembaga = "Pilih tindakan terhadap lembaga.";
    if (!dibaca.length) next.dibaca = "Centang sesudah membaca larangannya.";
    setErrors(next);
    if (Object.keys(next).length) return;
    ubahKasus(kasus.id, () => ({ putusan: { at: DEMO_NOW_ISO, terlapor, lembaga, catatan: catatan.trim() || undefined } }), {
      akunId: user.id,
      teks: `Keputusan dicatat. Terlapor: ${terlapor.toLowerCase()}. Lembaga: ${lembaga.toLowerCase()}.`,
      untuk: "tim",
    });
    toast.success("Keputusan dicatat.", { description: "Lanjutkan pemulihan korban dan pembinaan pesantren sebelum kasus ditutup." });
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Catat keputusan" onSubmit={submit} className="sm:max-w-xl">
      <SelectField
        id="putusan-terlapor"
        label="Tindakan terhadap terlapor"
        value={terlapor}
        onChange={(value) => {
          setTerlapor(value);
          setErrors((current) => ({ ...current, terlapor: undefined }));
        }}
        options={teksPilihan(TINDAKAN_TERLAPOR)}
        required
        error={errors.terlapor}
        hint={
          tanpaYayasan && terlaporBerkuasa(kasus.terlapor.kedudukan)
            ? "Tidak ada yayasan di atasnya, jadi Kankemenag yang memintanya berhenti mengajar."
            : "Diputuskan pimpinan atau yayasan, lalu dicatat di sini."
        }
      />
      <SelectField
        id="putusan-lembaga"
        label="Tindakan terhadap lembaga"
        value={lembaga}
        onChange={(value) => {
          setLembaga(value);
          setErrors((current) => ({ ...current, lembaga: undefined }));
        }}
        options={teksPilihan(tanpaYayasan ? TINDAKAN_LEMBAGA.filter((item) => item !== GANTI_PIMPINAN) : TINDAKAN_LEMBAGA)}
        required
        error={errors.lembaga}
        hint="Diputuskan Kementerian Agama."
      />
      <TextAreaField id="putusan-catatan" label="Catatan" value={catatan} onChange={setCatatan} rows={2} maxLength={LIMITS.catatan} hint="Hanya dibaca penanggung jawab dan pendamping korban." />
      <div className="space-y-2 rounded-lg border border-severe-border bg-severe-soft p-3 text-xs text-severe-strong">
        <p className="font-medium">Yang dilarang dalam penanganan (juknis Bab VI D)</p>
        <ul className="list-disc space-y-1 pl-4">
          {LARANGAN_PENANGANAN.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <CheckboxGroupField
        id="putusan-dibaca"
        label="Pernyataan"
        value={dibaca}
        onChange={(value) => {
          setDibaca(value);
          setErrors((current) => ({ ...current, dibaca: undefined }));
        }}
        options={[{ value: "ya", label: "Keputusan ini tidak melanggar satu pun larangan di atas" }]}
        required
        error={errors.dibaca}
      />
    </FormDialog>
  );
}

type SyaratTutup = "pemulihan" | "pembinaan" | "pelapor";

function TutupDialog({ kasus, user, onClose }: DialogProps) {
  const [syarat, setSyarat] = useState<SyaratTutup[]>([]);
  const [pemulihan, setPemulihan] = useState("");
  const [pembinaan, setPembinaan] = useState("");
  const [errors, setErrors] = useState<{ syarat?: string; pemulihan?: string; pembinaan?: string }>({});
  const tugasTerbuka = kasus.tim.flatMap((item) => item.tugas).filter((item) => !item.selesaiAt).length;
  const rujukanTerbuka = kasus.rujukan.filter((item) => item.status !== "selesai").length;
  const belumSelesai = [tugasTerbuka ? `${tugasTerbuka} tugas satgas lain` : null, rujukanTerbuka ? `${rujukanTerbuka} rujukan` : null].filter(Boolean).join(" dan ");
  const submit = () => {
    const next: typeof errors = {};
    if (syarat.length < 3) next.syarat = "Kasus baru bisa ditutup sesudah ketiganya terpenuhi.";
    if (!pemulihan.trim()) next.pemulihan = "Tulis keadaan korban sekarang.";
    if (!pembinaan.trim()) next.pembinaan = "Tulis yang diperbaiki pesantren.";
    setErrors(next);
    if (Object.keys(next).length) return;
    ubahKasus(kasus.id, () => ({ penutupan: { at: DEMO_NOW_ISO, pemulihan: pemulihan.trim(), pembinaan: pembinaan.trim() } }), {
      akunId: user.id,
      teks: `Kasus ditutup. Perbaikan di pesantren: ${pembinaan.trim()}`,
      untuk: "tim",
    });
    toast.success(`${kasus.id} ditutup.`, { description: "Pelapor melihat statusnya di halaman lacak." });
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title={`Tutup ${kasus.id}?`} description="Hanya penanggung jawab yang bisa menutup kasus. Catatannya tetap tersimpan." submitLabel="Tutup kasus" onSubmit={submit}>
      {belumSelesai ? (
        <Alert tone="warning" size="sm" icon={WarningIcon} title={`Masih ada ${belumSelesai} yang belum selesai`} description="Kasus tetap bisa ditutup bila layanannya berjalan sendiri. Sesudah ditutup, tugas satgas lain tidak bisa diisi lagi." />
      ) : null}
      <CheckboxGroupField
        id="tutup-syarat"
        label="Syarat"
        value={syarat}
        onChange={(value) => {
          setSyarat(value);
          setErrors((current) => ({ ...current, syarat: undefined }));
        }}
        options={[
          { value: "pemulihan", label: "Pemulihan korban selesai, atau berjalan bersama layanan yang memegangnya" },
          { value: "pembinaan", label: "Pesantren sudah memperbaiki penyebabnya" },
          { value: "pelapor", label: "Pelapor sudah diberi tahu hasilnya" },
        ]}
        required
        error={errors.syarat}
      />
      <TextAreaField
        id="tutup-pemulihan"
        label="Keadaan korban"
        value={pemulihan}
        onChange={(value) => {
          setPemulihan(value);
          setErrors((current) => ({ ...current, pemulihan: undefined }));
        }}
        required
        error={errors.pemulihan}
        rows={2}
        maxLength={LIMITS.catatan}
        hint="Tanpa nama korban."
      />
      <TextAreaField
        id="tutup-pembinaan"
        label="Yang diperbaiki pesantren"
        value={pembinaan}
        onChange={(value) => {
          setPembinaan(value);
          setErrors((current) => ({ ...current, pembinaan: undefined }));
        }}
        required
        error={errors.pembinaan}
        rows={2}
        maxLength={LIMITS.catatan}
      />
    </FormDialog>
  );
}

export function DialogAlur({ dialog, hanyaTim, ...props }: DialogProps & { dialog: AlurDialog | null; hanyaTim: boolean }) {
  switch (dialog) {
    case "catatan":
      return <CatatanDialog {...props} hanyaTim={hanyaTim} />;
    case "nilai":
      return <NilaiDialog {...props} />;
    case "pemeriksaan":
      return <PemeriksaanDialog {...props} />;
    case "perpanjang":
      return <PerpanjangDialog {...props} />;
    case "putusan":
      return <PutusanDialog {...props} />;
    case "tutup":
      return <TutupDialog {...props} />;
    default:
      return null;
  }
}
