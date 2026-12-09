"use client";

import { useState } from "react";
import { ComboboxField, DateField, NumberField, RadioField, SelectField, TextField } from "@/components/form";
import { InfoIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { FormDialog } from "@/components/ui/form-dialog";
import { TextLink } from "@/components/ui/text-link";
import {
  KELOMPOK_PENDEK,
  KELOMPOK_PERSONEL,
  type SesiRow,
} from "@/components/features/pembinaan/pelatihan-model";
import { BATAS_ISIAN, formatHariTanggal, HARI_INI, hariIniLokal } from "@/components/features/pembinaan/tanggal";
import { PERSONEL } from "@/lib/himayah/demo/people";
import { RENCANA_PELATIHAN, type KelompokPelatihanId } from "@/lib/himayah/juknis";

type Errors = Record<string, string | undefined>;

const KELOMPOK_OPTIONS = RENCANA_PELATIHAN.map((rencana) => ({ value: rencana.id, label: rencana.kelompok }));

const PENYELENGGARA_HINT: Partial<Record<KelompokPelatihanId, string>> = {
  satgas: "Pelatihan Satgas diselenggarakan mitra: pemerintah, NGO, atau lembaga terkait (juknis Bab V D1g).",
};

export function JadwalkanSesiDialog({
  open,
  onOpenChange,
  onSave,
  kelompokAwal,
  nomor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (sesi: SesiRow) => void;
  kelompokAwal?: KelompokPelatihanId;
  nomor: number;
}) {
  const [kelompok, setKelompok] = useState<KelompokPelatihanId | "">(kelompokAwal ?? "");
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [cara, setCara] = useState<"daring" | "luring" | "">("");
  const [penyelenggara, setPenyelenggara] = useState("");
  const [tempat, setTempat] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const rencana = RENCANA_PELATIHAN.find((item) => item.id === kelompok);

  const submit = () => {
    const next: Errors = {
      kelompok: kelompok ? undefined : "Pilih kelompok sasaran",
      judul: judul.trim() ? undefined : "Tulis judul sesi",
      tanggal: tanggal ? undefined : "Isi tanggal sesi",
      cara: cara ? undefined : "Pilih daring atau luring",
      penyelenggara: penyelenggara.trim() ? undefined : "Tulis penyelenggara atau mitranya",
    };
    setErrors(next);
    if (Object.values(next).some(Boolean) || !kelompok || !cara) return;
    onSave({
      id: `pl-baru-${nomor}`,
      tanggal,
      kelompok,
      judul: judul.trim(),
      cara,
      peserta: 0,
      terjadwal: true,
      penyelenggara: penyelenggara.trim(),
      tempat: tempat.trim() || undefined,
    });
  };

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Jadwalkan sesi" description="Sesi pelatihan safeguarding untuk satu kelompok sasaran." submitLabel="Jadwalkan" onSubmit={submit}>
      <SelectField
        id="sesi-kelompok"
        label="Kelompok sasaran"
        required
        value={kelompok}
        onChange={setKelompok}
        options={KELOMPOK_OPTIONS}
        error={errors.kelompok}
        hint={rencana ? `Materi pokok: ${rencana.materi} Frekuensi minimal: ${rencana.frekuensi.toLowerCase()}.` : undefined}
      />
      <TextField
        id="sesi-judul"
        label="Judul sesi"
        required
        value={judul}
        onChange={setJudul}
        placeholder="Mis. Penyegaran pendisiplinan positif"
        maxLength={BATAS_ISIAN.judul}
        error={errors.judul}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField id="sesi-tanggal" label="Tanggal" required value={tanggal} onChange={setTanggal} minDate={hariIniLokal()} error={errors.tanggal} />
        <RadioField
          id="sesi-cara"
          label="Cara"
          required
          value={cara}
          onChange={setCara}
          error={errors.cara}
          options={[
            { value: "luring", label: "Luring" },
            { value: "daring", label: "Daring" },
          ]}
        />
      </div>
      <TextField
        id="sesi-penyelenggara"
        label="Penyelenggara atau mitra"
        required
        value={penyelenggara}
        onChange={setPenyelenggara}
        placeholder="Mis. Internal pesantren, Kankemenag, UPTD PPA, atau puskesmas"
        maxLength={BATAS_ISIAN.judul}
        error={errors.penyelenggara}
        hint={kelompok ? PENYELENGGARA_HINT[kelompok] : undefined}
      />
      <TextField id="sesi-tempat" label="Tempat atau tautan" value={tempat} onChange={setTempat} maxLength={BATAS_ISIAN.tempat} />
      <Alert
        tone="info"
        size="sm"
        icon={InfoIcon}
        description="Pelatihan diselenggarakan sesuai kemampuan anggaran pesantren, daring maupun luring (juknis Bab IX e)."
      />
    </FormDialog>
  );
}

export function CatatKehadiranDialog({
  open,
  onOpenChange,
  onSave,
  sesi,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (hasil: { hadir?: string[]; peserta: number }) => void;
  sesi: SesiRow;
}) {
  const perOrang = KELOMPOK_PERSONEL.includes(sesi.kelompok);
  const [hadir, setHadir] = useState<string[]>([]);
  const [lain, setLain] = useState<number | null>(null);
  const [jumlah, setJumlah] = useState<number | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const options = PERSONEL.map((person) => ({
    value: person.id,
    label: `${person.nama} · ${person.jabatan}${person.nonaktif ? " (nonaktif sementara)" : ""}`,
  }));
  const sasaran = PERSONEL.filter((person) => !person.nonaktif && (sesi.kelompok === "personel" || person.kelompokPelatihan.includes(sesi.kelompok)));

  const submit = () => {
    const next: Errors = perOrang
      ? { hadir: hadir.length ? undefined : "Pilih personel yang hadir" }
      : { jumlah: jumlah && jumlah > 0 ? undefined : "Isi jumlah peserta yang hadir" };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    onSave(perOrang ? { hadir, peserta: hadir.length + (lain ?? 0) } : { peserta: jumlah ?? 0 });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat kehadiran"
      description={`${sesi.judul} · ${formatHariTanggal(sesi.tanggal)}`}
      submitLabel="Simpan daftar hadir"
      onSubmit={submit}
    >
      {perOrang ? (
        <>
          <ComboboxField
            id="hadir-personel"
            label="Personel yang hadir"
            required
            multiple
            value={hadir}
            onChange={setHadir}
            options={options}
            placeholder="Pilih personel"
            searchPlaceholder="Cari nama personel…"
            emptyText="Personel tidak ditemukan."
            error={errors.hadir}
            hint={`${hadir.length} dipilih. Sasaran kelompok ${KELOMPOK_PENDEK[sesi.kelompok].toLowerCase()}: ${sasaran.length} personel aktif.`}
          />
          <TextLink onClick={() => setHadir(sasaran.map((person) => person.id))}>Pilih semua sasaran kelompok ini</TextLink>
          <NumberField
            id="hadir-lain"
            label="Peserta lain di luar daftar personel"
            value={lain}
            onChange={setLain}
            min={0}
            hint="Mis. mitra atau perwakilan santri di Satgas. Dihitung sebagai jumlah, tanpa nama."
          />
        </>
      ) : (
        <NumberField
          id="hadir-jumlah"
          label="Jumlah peserta yang hadir"
          required
          value={jumlah}
          onChange={setJumlah}
          min={1}
          error={errors.jumlah}
          hint={`Peserta ${KELOMPOK_PENDEK[sesi.kelompok].toLowerCase()} dicatat sebagai jumlah, tanpa nama.`}
        />
      )}
      <Alert
        tone="info"
        size="sm"
        icon={InfoIcon}
        description={`Daftar hadir menjadi bukti pilar sumber daya manusia (juknis Tabel 2.3) dan indikator Tabel 8.1. Sesi ${sesi.tanggal === HARI_INI ? "hari ini" : "ini"} tercatat terlaksana sesudah disimpan.`}
      />
    </FormDialog>
  );
}
