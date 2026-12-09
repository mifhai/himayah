"use client";

import { useState } from "react";
import { ComboboxField, DateField, RadioField, TextAreaField } from "@/components/form";
import { Alert } from "@/components/ui/alert";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoIcon } from "@/components/icons";
import { PERSONEL } from "@/lib/himayah/demo/people";
import {
  RTL_BATAS_TEKS,
  RTL_STATUS_LABEL,
  type RencanaTindakLanjut,
  type RtlStatus,
} from "@/lib/himayah/demo/rtl";

export interface RtlDraft {
  temuan: string;
  kegiatan: string;
  penanggungJawabId: string;
  sumberDaya: string;
  tenggat: string;
  status: RtlStatus;
}

export function rtlToDraft(rtl: Partial<RencanaTindakLanjut>): RtlDraft {
  return {
    temuan: rtl.temuan ?? "",
    kegiatan: rtl.kegiatan ?? "",
    penanggungJawabId: rtl.penanggungJawabId ?? "",
    sumberDaya: rtl.sumberDaya ?? "",
    tenggat: rtl.tenggat ?? "",
    status: rtl.status ?? "belum",
  };
}

/** Bagian RTL dari isian form; isian kosong menjadi tidak diisi. */
export function draftToRtl(draft: RtlDraft): Pick<
  RencanaTindakLanjut,
  "temuan" | "kegiatan" | "penanggungJawabId" | "sumberDaya" | "tenggat" | "status"
> {
  return {
    temuan: draft.temuan.trim(),
    kegiatan: draft.kegiatan.trim() || undefined,
    penanggungJawabId: draft.penanggungJawabId || undefined,
    sumberDaya: draft.sumberDaya.trim() || undefined,
    tenggat: draft.tenggat || undefined,
    status: draft.status,
  };
}

const STATUS_OPTIONS = (Object.keys(RTL_STATUS_LABEL) as RtlStatus[]).map((value) => ({
  value,
  label: RTL_STATUS_LABEL[value],
}));

/** Personel yang nonaktif sementara tidak bisa menjadi penanggung jawab. */
const PJ_OPTIONS = PERSONEL.filter((person) => !person.nonaktif).map((person) => ({
  value: person.id,
  label: `${person.nama} · ${person.jabatan}`,
  keywords: `${person.nama} ${person.jabatan}`,
}));

type DraftErrors = Partial<Record<keyof RtlDraft, string>>;

/**
 * Form RTL dengan kolom Lampiran 7: temuan atau celah, kegiatan perbaikan, penanggung jawab, kebutuhan sumber
 * daya, dan tenggat, ditambah status. Dipakai untuk mengubah RTL dan membuat RTL dari hasil survei.
 */
export function RtlFormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel = "Simpan",
  initial,
  sumber,
  note,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  submitLabel?: string;
  initial: RtlDraft;
  /** Asal RTL, tampil di atas form dan tidak bisa diubah */
  sumber: string;
  /** Keterangan tambahan di atas form, mis. bahwa isinya berasal dari draf AI */
  note?: React.ReactNode;
  onSave: (draft: RtlDraft) => void;
}) {
  const [draft, setDraft] = useState<RtlDraft>(initial);
  const [errors, setErrors] = useState<DraftErrors>({});
  // Dialog yang dibuka lagi mulai dari isi RTL yang sedang dibuka.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(initial);
      setErrors({});
    }
  }

  const update = <K extends keyof RtlDraft>(key: K, value: RtlDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  function submit() {
    const found: DraftErrors = {};
    if (!draft.temuan.trim()) found.temuan = "Temuan atau celah wajib diisi.";
    if (draft.status === "selesai") {
      if (!draft.kegiatan.trim()) found.kegiatan = "RTL yang selesai harus punya kegiatan perbaikan.";
      if (!draft.penanggungJawabId) found.penanggungJawabId = "RTL yang selesai harus punya penanggung jawab.";
      if (!draft.tenggat) found.tenggat = "RTL yang selesai harus punya tenggat.";
    }
    if (draft.temuan.trim().length > RTL_BATAS_TEKS.temuan) found.temuan = `Temuan paling panjang ${RTL_BATAS_TEKS.temuan} karakter`;
    if (draft.kegiatan.trim().length > RTL_BATAS_TEKS.kegiatan) found.kegiatan = `Kegiatan paling panjang ${RTL_BATAS_TEKS.kegiatan} karakter`;
    if (draft.sumberDaya.trim().length > RTL_BATAS_TEKS.sumberDaya) {
      found.sumberDaya = `Kebutuhan sumber daya paling panjang ${RTL_BATAS_TEKS.sumberDaya} karakter`;
    }
    setErrors(found);
    if (Object.keys(found).length) return;
    onSave(draft);
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      submitLabel={submitLabel}
      onSubmit={submit}
      noValidate
      className="sm:max-w-2xl"
    >
      <p className="text-xs text-muted-foreground">
        Sumber: <span className="font-medium text-foreground">{sumber}</span>
      </p>
      {note ? <Alert tone="warning" icon={InfoIcon} size="sm" description={note} /> : null}
      <TextAreaField
        id="rtl-temuan"
        label="Temuan atau celah"
        value={draft.temuan}
        onChange={(value) => update("temuan", value)}
        maxLength={RTL_BATAS_TEKS.temuan}
        error={errors.temuan}
        required
        rows={3}
      />
      <TextAreaField
        id="rtl-kegiatan"
        label="Kegiatan perbaikan"
        value={draft.kegiatan}
        onChange={(value) => update("kegiatan", value)}
        maxLength={RTL_BATAS_TEKS.kegiatan}
        error={errors.kegiatan}
        rows={4}
      />
      <ComboboxField
        id="rtl-pj"
        label="Penanggung jawab"
        value={draft.penanggungJawabId}
        onChange={(value) => update("penanggungJawabId", value)}
        onClear={() => update("penanggungJawabId", "")}
        options={PJ_OPTIONS}
        placeholder="Pilih personel…"
        searchPlaceholder="Cari nama atau jabatan…"
        emptyText="Personel tidak ditemukan."
        error={errors.penanggungJawabId}
        hint="Satu orang yang memastikan kegiatan berjalan. Personel yang nonaktif sementara tidak bisa dipilih."
      />
      <TextAreaField
        id="rtl-sumber-daya"
        label="Kebutuhan sumber daya"
        value={draft.sumberDaya}
        onChange={(value) => update("sumberDaya", value)}
        maxLength={RTL_BATAS_TEKS.sumberDaya}
        error={errors.sumberDaya}
        hint="Orang, waktu, biaya, atau sarana yang diperlukan."
        rows={2}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          id="rtl-tenggat"
          label="Tenggat"
          value={draft.tenggat}
          onChange={(value) => update("tenggat", value)}
          error={errors.tenggat}
          minYear={2026}
          maxYear={2028}
        />
        <RadioField
          id="rtl-status"
          label="Status"
          value={draft.status}
          onChange={(value) => update("status", value)}
          options={STATUS_OPTIONS}
          layout="stack"
        />
      </div>
    </FormDialog>
  );
}
