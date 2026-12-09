"use client";

import { useState } from "react";
import {
  CheckboxGroupField,
  DateField,
  Field,
  FileUpload,
  RadioField,
  SelectField,
  TextAreaField,
  TextField,
  type UploadedFileMeta,
} from "@/components/form";
import { InfoIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { FormDialog } from "@/components/ui/form-dialog";
import {
  BERKAS_KOSONG,
  BERKAS_WAJIB,
  HUBUNGAN_RUJUKAN_LABEL,
  JAWABAN_RUJUKAN_LABEL,
  PENGINGAT_SKCK_HARI,
  PENILAIAN_WAWANCARA_LABEL,
  PERTANYAAN_PERAN,
  PERTANYAAN_WAWANCARA,
  type BerkasCalon,
  type BerkasId,
  type CalonPersonel,
  type HubunganRujukan,
  type JawabanRujukan,
  type JedaRiwayat,
  type PenilaianWawancara,
  type Rujukan,
  type Wawancara,
} from "@/lib/himayah/demo/pembinaan";
import { PERSONEL, PERSONEL_KATEGORI_LABEL, type PersonelKategori } from "@/lib/himayah/demo/people";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { PAKTA_KOMITMEN } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { MASA_PERCOBAAN_BULAN, sudahBertugas } from "@/components/features/pembinaan/rekrutmen-model";
import {
  BATAS_ISIAN,
  formatBulanTahun,
  HARI_INI,
  hariIniLokal,
  tambahBulan,
} from "@/components/features/pembinaan/tanggal";

interface DialogProps<T> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (value: T) => void;
}

type Errors = Record<string, string | undefined>;

function hasErrors(errors: Errors): boolean {
  return Object.values(errors).some(Boolean);
}

/** Pertanyaan wawancara untuk calon ini: tiga dari juknis dan satu menurut jenis tugasnya. */
export function pertanyaanUntuk(kategori: PersonelKategori) {
  const peran = PERTANYAAN_PERAN[kategori];
  return peran ? [...PERTANYAAN_WAWANCARA, peran] : PERTANYAAN_WAWANCARA;
}

// ---------------------------------------------------------------------------------------------

export function PaktaDialog({ open, onOpenChange, onSave, calon }: DialogProps<NonNullable<CalonPersonel["pakta"]>> & { calon: CalonPersonel }) {
  const [cara, setCara] = useState<"digital" | "kertas" | "">("");
  const [tanggal, setTanggal] = useState(HARI_INI);
  const [lisan, setLisan] = useState<"ya"[]>([]);
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const next: Errors = {
      cara: cara ? undefined : "Pilih cara tanda tangan",
      tanggal: tanggal ? undefined : "Isi tanggal tanda tangan",
      lisan: lisan.length ? undefined : "Pakta ditandatangani sesudah isinya dijelaskan secara lisan",
    };
    setErrors(next);
    if (hasErrors(next) || !cara) return;
    onSave({ tanggal, cara });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat tanda tangan pakta"
      description={`${calon.nama} · langkah 6 rekrutmen aman`}
      submitLabel="Catat tanda tangan"
      onSubmit={submit}
    >
      {sudahBertugas(calon) ? (
        <Alert
          tone="danger"
          size="sm"
          icon={WarningIcon}
          title={`Sudah bertugas sejak ${formatDateId(calon.mulaiBertugas)}`}
          description="Pakta seharusnya ditandatangani sebelum mulai bertugas. Catatan ini tetap menyimpan tanggal yang sebenarnya."
        />
      ) : null}
      <RadioField
        id="pakta-cara"
        label="Cara tanda tangan"
        required
        layout="stack"
        value={cara}
        onChange={setCara}
        error={errors.cara}
        options={[
          { value: "digital", label: "Digital, lewat akun personel", description: "Personel membuka Pakta Saya lalu menandatanganinya sendiri." },
          { value: "kertas", label: "Di atas kertas", description: "Lembar bertanda tangan dipindai dan disimpan operator." },
        ]}
      />
      <DateField id="pakta-tanggal" label="Tanggal tanda tangan" required value={tanggal} onChange={setTanggal} maxDate={hariIniLokal()} error={errors.tanggal} />
      <CheckboxGroupField
        id="pakta-lisan"
        label="Penjelasan lisan"
        required
        value={lisan}
        onChange={setLisan}
        error={errors.lisan}
        options={[{ value: "ya", label: "Isi kode etik dan pakta sudah dijelaskan secara lisan kepada yang bersangkutan" }]}
      />
      <div className="space-y-1.5 rounded-lg border border-border/60 bg-muted/30 px-4 py-3">
        <p className="text-xs font-medium">Butir pakta komitmen (Lampiran 2)</p>
        <ol className="list-decimal space-y-1 pl-4 text-xs text-muted-foreground">
          {PAKTA_KOMITMEN.map((butir) => (
            <li key={butir}>{butir}</li>
          ))}
        </ol>
      </div>
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

export function BerkasDialog({
  open,
  onOpenChange,
  onSave,
  calon,
  berkasId,
}: DialogProps<BerkasCalon> & { calon: CalonPersonel; berkasId: BerkasId }) {
  const meta = BERKAS_WAJIB.find((item) => item.id === berkasId) ?? BERKAS_WAJIB[0]!;
  const isSkck = berkasId === "skck";
  const [file, setFile] = useState<UploadedFileMeta | null>(null);
  const [berlaku, setBerlaku] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const next: Errors = {
      file: file ? undefined : "Pilih berkas yang diunggah",
      berlaku: isSkck && !berlaku ? "Isi masa berlaku SKCK" : undefined,
    };
    setErrors(next);
    if (hasErrors(next) || !file) return;
    onSave({ status: "diterima", tanggal: HARI_INI, namaBerkas: file.fileName, berlakuSampai: isSkck ? berlaku : undefined });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Unggah berkas wajib"
      description={`${meta.title} · ${calon.nama}`}
      submitLabel="Simpan berkas"
      onSubmit={submit}
    >
      <Field id="berkas-file" label="Berkas" required error={errors.file} hint="PDF, JPG, atau PNG, paling besar 2 MB.">
        <FileUpload id="berkas-file" value={file} onChange={setFile} />
      </Field>
      {isSkck ? (
        <DateField
          id="berkas-skck-berlaku"
          label="Berlaku sampai"
          required
          value={berlaku}
          onChange={setBerlaku}
          minDate={hariIniLokal()}
          error={errors.berlaku}
          hint={`Pengingat pembaruan dikirim ${PENGINGAT_SKCK_HARI} hari sebelum masa berlakunya habis (langkah 10).`}
        />
      ) : null}
      {berkasId === "pernyataan" ? (
        <Alert
          tone="info"
          size="sm"
          icon={InfoIcon}
          description="Pernyataan ini juga menjadi butir 8 pakta komitmen. Pernyataan yang terbukti tidak benar adalah dasar pemberhentian."
        />
      ) : null}
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

type JawabanForm = Record<string, { ringkasan: string; penilaian: PenilaianWawancara | "" }>;

export function WawancaraDialog({ open, onOpenChange, onSave, calon }: DialogProps<Wawancara> & { calon: CalonPersonel }) {
  const pertanyaan = pertanyaanUntuk(calon.kategori);
  const [tanggal, setTanggal] = useState(calon.wawancara?.tanggal && calon.wawancara.tanggal <= HARI_INI ? calon.wawancara.tanggal : HARI_INI);
  const [pewawancara, setPewawancara] = useState(calon.wawancara?.pewawancara ?? "");
  const [jawaban, setJawaban] = useState<JawabanForm>(() =>
    Object.fromEntries(pertanyaan.map((item) => [item.id, { ringkasan: "", penilaian: "" }]))
  );
  const [errors, setErrors] = useState<Errors>({});

  const setItem = (id: string, patch: Partial<JawabanForm[string]>) =>
    setJawaban((current) => ({ ...current, [id]: { ...current[id]!, ...patch } }));

  const submit = () => {
    const next: Errors = {
      tanggal: tanggal ? undefined : "Isi tanggal wawancara",
      pewawancara: pewawancara.trim() ? undefined : "Tulis nama pewawancara",
    };
    for (const item of pertanyaan) {
      next[`${item.id}-nilai`] = jawaban[item.id]?.penilaian ? undefined : "Pilih penilaian";
      next[`${item.id}-ringkas`] = jawaban[item.id]?.ringkasan.trim() ? undefined : "Tulis ringkasan jawaban";
    }
    setErrors(next);
    if (hasErrors(next)) return;
    onSave({
      tanggal,
      jam: calon.wawancara?.jam,
      pewawancara: pewawancara.trim(),
      jawaban: pertanyaan.map((item) => ({
        pertanyaanId: item.id,
        ringkasan: jawaban[item.id]!.ringkasan.trim(),
        penilaian: jawaban[item.id]!.penilaian as PenilaianWawancara,
      })),
    });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat hasil wawancara"
      description={`${calon.nama} · langkah 3 rekrutmen aman`}
      submitLabel="Simpan hasil"
      onSubmit={submit}
      className="sm:max-w-2xl"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField id="wawancara-tanggal" label="Tanggal wawancara" required value={tanggal} onChange={setTanggal} maxDate={hariIniLokal()} error={errors.tanggal} />
        <TextField
          id="wawancara-pewawancara"
          label="Pewawancara"
          required
          value={pewawancara}
          onChange={setPewawancara}
          maxLength={BATAS_ISIAN.nama}
          error={errors.pewawancara}
        />
      </div>
      {pertanyaan.map((item, index) => (
        <div key={item.id} className="space-y-3 rounded-lg border border-border/60 px-4 py-3">
          <p className="text-sm font-medium">
            {index + 1}. {item.teks}
          </p>
          <RadioField
            id={`wawancara-${item.id}-nilai`}
            label="Penilaian"
            required
            value={jawaban[item.id]?.penilaian ?? ""}
            onChange={(value) => setItem(item.id, { penilaian: value })}
            error={errors[`${item.id}-nilai`]}
            options={(Object.keys(PENILAIAN_WAWANCARA_LABEL) as PenilaianWawancara[]).map((value) => ({
              value,
              label: PENILAIAN_WAWANCARA_LABEL[value],
            }))}
          />
          <TextAreaField
            id={`wawancara-${item.id}-ringkas`}
            label="Ringkasan jawaban"
            required
            rows={2}
            value={jawaban[item.id]?.ringkasan ?? ""}
            onChange={(value) => setItem(item.id, { ringkasan: value })}
            maxLength={BATAS_ISIAN.catatan}
            error={errors[`${item.id}-ringkas`]}
          />
        </div>
      ))}
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

export function RujukanDialog({
  open,
  onOpenChange,
  onSave,
  calon,
  rujukan,
}: DialogProps<Rujukan> & { calon: CalonPersonel; rujukan?: Rujukan }) {
  const [nama, setNama] = useState(rujukan?.nama ?? "");
  const [hubungan, setHubungan] = useState<HubunganRujukan | "">(rujukan?.hubungan ?? "");
  const [lembaga, setLembaga] = useState(rujukan?.lembaga ?? "");
  const [dihubungi, setDihubungi] = useState(rujukan?.dihubungi ?? HARI_INI);
  const [jawaban, setJawaban] = useState<JawabanRujukan | "">(rujukan?.jawaban ?? "");
  const [catatan, setCatatan] = useState(rujukan?.catatan ?? "");
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const next: Errors = {
      nama: nama.trim() ? undefined : "Tulis nama pemberi rujukan",
      hubungan: hubungan ? undefined : "Pilih hubungan dengan calon",
      lembaga: lembaga.trim() ? undefined : "Tulis lembaganya",
      dihubungi: dihubungi ? undefined : "Isi tanggal dihubungi",
      jawaban: jawaban ? undefined : "Pilih jawaban pemberi rujukan",
    };
    setErrors(next);
    if (hasErrors(next) || !hubungan || !jawaban) return;
    onSave({
      id: rujukan?.id ?? `rj-${calon.id}-${calon.rujukan.length + 1}`,
      nama: nama.trim(),
      hubungan,
      lembaga: lembaga.trim(),
      dihubungi,
      jawaban,
      catatan: catatan.trim() || undefined,
    });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={rujukan ? "Catat hasil pemeriksaan rujukan" : "Tambah pemberi rujukan"}
      description={`${calon.nama} · langkah 4 rekrutmen aman`}
      submitLabel="Simpan rujukan"
      onSubmit={submit}
    >
      <Alert
        tone="info"
        size="sm"
        icon={InfoIcon}
        description="Hubungi langsung lewat telepon atau tatap muka, dan tanyakan apakah calon pernah dikenai keberatan terkait perilakunya terhadap anak. Jangan hanya mengandalkan surat rekomendasi (juknis Bab IV C4)."
      />
      <TextField id="rujukan-nama" label="Nama pemberi rujukan" required value={nama} onChange={setNama} maxLength={BATAS_ISIAN.nama} error={errors.nama} />
      <SelectField
        id="rujukan-hubungan"
        label="Hubungan dengan calon"
        required
        value={hubungan}
        onChange={setHubungan}
        error={errors.hubungan}
        options={(Object.keys(HUBUNGAN_RUJUKAN_LABEL) as HubunganRujukan[]).map((value) => ({ value, label: HUBUNGAN_RUJUKAN_LABEL[value] }))}
      />
      <TextField id="rujukan-lembaga" label="Lembaga" required value={lembaga} onChange={setLembaga} maxLength={BATAS_ISIAN.judul} error={errors.lembaga} />
      <DateField id="rujukan-tanggal" label="Tanggal dihubungi" required value={dihubungi} onChange={setDihubungi} maxDate={hariIniLokal()} error={errors.dihubungi} />
      <RadioField
        id="rujukan-jawaban"
        label="Pernah ada keberatan terkait perilakunya terhadap anak?"
        required
        layout="stack"
        value={jawaban}
        onChange={setJawaban}
        error={errors.jawaban}
        options={(Object.keys(JAWABAN_RUJUKAN_LABEL) as JawabanRujukan[]).map((value) => ({ value, label: JAWABAN_RUJUKAN_LABEL[value] }))}
      />
      {jawaban === "ada" || jawaban === "tidak-menjawab" ? (
        <Alert
          tone="warning"
          size="sm"
          icon={WarningIcon}
          description="Bahas dengan pimpinan sebelum calon diterima. Catat inti keberatannya tanpa menyebut nama anak."
        />
      ) : null}
      <TextAreaField id="rujukan-catatan" label="Catatan" rows={3} value={catatan} onChange={setCatatan} maxLength={BATAS_ISIAN.catatan} />
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

export function JedaDialog({
  open,
  onOpenChange,
  onSave,
  calon,
}: DialogProps<{ jeda: JedaRiwayat[]; jedaDitelusuri: string }> & { calon: CalonPersonel }) {
  const [penjelasan, setPenjelasan] = useState<string[]>(() => calon.jeda.map((item) => item.penjelasan ?? ""));
  const [utuh, setUtuh] = useState<"ya"[]>([]);
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const next: Errors = {};
    if (calon.jeda.length === 0) {
      next.utuh = utuh.length ? undefined : "Tandai bila riwayat sudah diperiksa dan tidak ada jeda";
    } else {
      calon.jeda.forEach((_, index) => {
        next[`jeda-${index}`] = penjelasan[index]?.trim() ? undefined : "Tulis penjelasan calon atas jeda ini";
      });
    }
    setErrors(next);
    if (hasErrors(next)) return;
    onSave({
      jeda: calon.jeda.map((item, index) => ({ ...item, penjelasan: penjelasan[index]?.trim() || item.penjelasan })),
      jedaDitelusuri: HARI_INI,
    });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat penelusuran riwayat pekerjaan"
      description={`${calon.nama} · langkah 5 rekrutmen aman`}
      submitLabel="Simpan penelusuran"
      onSubmit={submit}
    >
      <p className="text-sm text-muted-foreground">
        Setiap jeda yang tidak dijelaskan dan setiap pengunduran diri mendadak dari lembaga pendidikan sebelumnya wajib ditanyakan dan
        dicatat (juknis Bab IV C5).
      </p>
      {calon.jeda.length === 0 ? (
        <CheckboxGroupField
          id="jeda-utuh"
          label="Hasil penelusuran"
          required
          value={utuh}
          onChange={setUtuh}
          error={errors.utuh}
          options={[{ value: "ya", label: "Riwayat pekerjaan sudah diperiksa dan tidak ada jeda yang perlu dijelaskan" }]}
        />
      ) : (
        calon.jeda.map((item, index) => (
          <TextAreaField
            key={`${item.dari}-${item.sampai}`}
            id={`jeda-${index}`}
            label={`Penjelasan jeda ${formatBulanTahun(item.dari)} sampai ${formatBulanTahun(item.sampai)}`}
            required
            rows={3}
            value={penjelasan[index] ?? ""}
            onChange={(value) => setPenjelasan((current) => current.map((text, i) => (i === index ? value : text)))}
            maxLength={BATAS_ISIAN.catatan}
            error={errors[`jeda-${index}`]}
            hint="Tulis jawaban calon dan bukti yang ditunjukkan, mis. surat keterangan atau sertifikat."
          />
        ))
      )}
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

export function KankemenagDialog({ open, onOpenChange, onSave, calon }: DialogProps<void> & { calon: CalonPersonel }) {
  const [setuju, setSetuju] = useState<"ya"[]>([]);
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const next: Errors = { setuju: setuju.length ? undefined : "Permintaan hanya boleh dikirim dengan persetujuan tertulis calon" };
    setErrors(next);
    if (hasErrors(next)) return;
    onSave();
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Minta cek referensi ke Kankemenag"
      description={`${calon.nama} · dikirim ke ${DEMO_WILAYAH.kankemenag}`}
      submitLabel="Kirim permintaan"
      onSubmit={submit}
    >
      <div className="space-y-2 text-sm text-muted-foreground">
        <p>
          Kankemenag hanya menjawab <span className="font-medium text-foreground">ada</span> atau{" "}
          <span className="font-medium text-foreground">tidak ada</span> catatan sanksi berat atas calon di pesantren lain. Rincian kasus,
          korban, dan pelapor tidak dibagikan.
        </p>
        <p>
          Gunanya mencegah pelaku yang diberhentikan bekerja lagi di lembaga pendidikan lain (juknis Bab VI D butir 6).
        </p>
      </div>
      <CheckboxGroupField
        id="kankemenag-setuju"
        label="Persetujuan calon"
        required
        value={setuju}
        onChange={setSetuju}
        error={errors.setuju}
        options={[{ value: "ya", label: "Calon sudah menyetujui pemeriksaan latar belakang secara tertulis di formulir lamaran" }]}
      />
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

/** Personel yang bisa menyupervisi masa percobaan: pengasuh, pendidik, dan tendik yang aktif. */
function pembimbingOptions(kecuali?: string) {
  return PERSONEL.filter(
    (person) =>
      ["pimpinan", "pendidik", "pengasuh", "tendik"].includes(person.kategori) &&
      // Hanya status yang memang terlihat (nonaktif). Status "sedang diperiksa" sengaja tidak dipakai:
      // nama yang hilang dari daftar ini bisa membocorkan adanya kasus, termasuk kasus terhadap pimpinan.
      !person.nonaktif &&
      person.rekrutmen.status !== "berjalan" &&
      person.id !== kecuali
  ).map((person) => ({ value: person.id, label: `${person.nama} · ${person.jabatan}` }));
}

export function MulaiBertugasDialog({
  open,
  onOpenChange,
  onSave,
  calon,
}: DialogProps<{ mulaiBertugas: string; pembimbingId: string }> & { calon: CalonPersonel }) {
  const [tanggal, setTanggal] = useState(HARI_INI);
  const [pembimbing, setPembimbing] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const next: Errors = {
      tanggal: tanggal ? undefined : "Isi tanggal mulai bertugas",
      pembimbing: pembimbing ? undefined : "Pilih pembimbing masa percobaan",
    };
    setErrors(next);
    if (hasErrors(next)) return;
    onSave({ mulaiBertugas: tanggal, pembimbingId: pembimbing });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Mulai bertugas"
      description={`${calon.nama} · ${calon.jabatan}`}
      submitLabel="Mulai masa percobaan"
      onSubmit={submit}
    >
      <DateField id="mulai-tanggal" label="Tanggal mulai bertugas" required value={tanggal} onChange={setTanggal} minDate={hariIniLokal()} error={errors.tanggal} />
      <SelectField id="mulai-pembimbing" label="Pembimbing masa percobaan" required value={pembimbing} onChange={setPembimbing} options={pembimbingOptions(calon.personelId)} error={errors.pembimbing} />
      <Alert
        tone="info"
        size="sm"
        icon={InfoIcon}
        description={`Masa percobaan ${MASA_PERCOBAAN_BULAN} bulan, sampai ${tanggal ? formatDateId(tambahBulan(tanggal, MASA_PERCOBAAN_BULAN)) : "…"}. Penilaiannya mencakup kepatuhan kode etik dan mutu interaksi dengan santri. Orientasi safeguarding wajib pada hari pertama (langkah 9).`}
      />
    </FormDialog>
  );
}

// ---------------------------------------------------------------------------------------------

const KATEGORI_OPTIONS = (Object.keys(PERSONEL_KATEGORI_LABEL) as PersonelKategori[])
  .filter((kategori) => kategori !== "pimpinan")
  .map((value) => ({ value, label: PERSONEL_KATEGORI_LABEL[value] }));

export function TambahCalonDialog({ open, onOpenChange, onSave, nomor }: DialogProps<CalonPersonel> & { nomor: number }) {
  const [nama, setNama] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [kategori, setKategori] = useState<PersonelKategori | "">("");
  const [unit, setUnit] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState<"L" | "P" | "">("");
  const [pengumuman, setPengumuman] = useState<"ya"[]>([]);
  const [rekomendasi, setRekomendasi] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const next: Errors = {
      nama: nama.trim() ? undefined : "Tulis nama calon",
      jabatan: jabatan.trim() ? undefined : "Tulis jabatan yang dilamar",
      kategori: kategori ? undefined : "Pilih jenis tugas",
      jenisKelamin: jenisKelamin ? undefined : "Pilih jenis kelamin",
    };
    setErrors(next);
    if (hasErrors(next) || !kategori || !jenisKelamin) return;
    onSave({
      id: `r-baru-${nomor}`,
      nama: nama.trim(),
      jenisKelamin,
      jabatan: jabatan.trim(),
      kategori,
      unit: unit.trim() || undefined,
      rekomendasi: rekomendasi.trim() || undefined,
      pengumuman: pengumuman.length ? { tanggal: HARI_INI, judul: `Lowongan ${jabatan.trim().toLowerCase()}` } : undefined,
      berkas: BERKAS_KOSONG,
      rujukan: [],
      riwayat: [],
      jeda: [],
      cekKankemenag: { status: "belum" },
    });
  };

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Tambah calon" description="Calon masuk ke alur sepuluh langkah rekrutmen aman." submitLabel="Tambah calon" onSubmit={submit}>
      <TextField id="calon-nama" label="Nama lengkap" required value={nama} onChange={setNama} maxLength={BATAS_ISIAN.nama} error={errors.nama} />
      <TextField
        id="calon-jabatan"
        label="Jabatan yang dilamar"
        required
        value={jabatan}
        onChange={setJabatan}
        placeholder="Mis. musyrif asrama putra"
        maxLength={BATAS_ISIAN.judul}
        error={errors.jabatan}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField id="calon-kategori" label="Jenis tugas" required value={kategori} onChange={setKategori} options={KATEGORI_OPTIONS} error={errors.kategori} />
        <TextField id="calon-unit" label="Unit" value={unit} onChange={setUnit} placeholder="Mis. Asrama Al-Fatih" maxLength={BATAS_ISIAN.judul} />
      </div>
      <RadioField
        id="calon-jk"
        label="Jenis kelamin"
        required
        value={jenisKelamin}
        onChange={setJenisKelamin}
        error={errors.jenisKelamin}
        options={[
          { value: "L", label: "Laki-laki" },
          { value: "P", label: "Perempuan" },
        ]}
      />
      <CheckboxGroupField
        id="calon-pengumuman"
        label="Langkah 1"
        value={pengumuman}
        onChange={setPengumuman}
        options={[{ value: "ya", label: "Lowongan sudah diumumkan dengan pernyataan kebijakan tanpa toleransi dan pemeriksaan latar belakang" }]}
      />
      <TextField
        id="calon-rekomendasi"
        label="Rekomendasi atau hubungan keluarga"
        value={rekomendasi}
        onChange={setRekomendasi}
        placeholder="Mis. direkomendasikan tokoh masyarakat"
        maxLength={BATAS_ISIAN.judul}
        hint="Dicatat supaya terlihat. Rekomendasi, kedekatan keluarga, atau status alumni tidak menggantikan langkah mana pun."
      />
    </FormDialog>
  );
}
