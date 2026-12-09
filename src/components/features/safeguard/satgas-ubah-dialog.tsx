"use client";

import { useState } from "react";
import { toast } from "sonner";
import { updateSatgas, type PersonelRecord, type SatgasState } from "@/components/features/safeguard/safeguard-r1-store";
import { CheckList, CheckRow } from "@/components/features/safeguard/safeguard-r1-ui";
import {
  PESAN_TIDAK_MEMENUHI,
  UNSUR_WAJIB,
  adaAnggotaTidakMemenuhiSyarat,
  cekKomposisi,
} from "@/components/features/safeguard/satgas-komposisi";
import { ComboboxField, RadioField, SelectField, TextField } from "@/components/form";
import { PlusIcon, TrashIcon, WarningIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { SATGAS_UNSUR_LABEL, type PersonelKategori, type SatgasMember, type SatgasUnsur } from "@/lib/himayah/demo/people";
import { KANAL_PESANTREN } from "@/lib/himayah/demo/safeguard";
import { SAFEGUARD_TEXT_LIMITS } from "@/lib/himayah/demo/safeguard-extra";

type AddKind = "personel" | "santri" | "mitra";

const UNSUR_DARI_KATEGORI: Partial<Record<PersonelKategori, SatgasUnsur>> = {
  pimpinan: "pimpinan",
  pendidik: "pendidik",
  pengasuh: "pendidik",
  tendik: "tendik",
};

const JABATAN_LABEL = { ketua: "Ketua", sekretaris: "Sekretaris", anggota: "Anggota" } as const;

function sameComposition(a: SatgasMember[], b: SatgasMember[]) {
  if (a.length !== b.length) return false;
  return a.every((member) => b.some((other) => other.id === member.id && other.jabatan === member.jabatan));
}

/**
 * Form Ubah Susunan Satgas (GD-4). Pemeriksaan komposisi berjalan langsung saat anggota ditambah atau dilepas, kecuali
 * pemeriksaan latar yang baru dijalankan saat disimpan (lihat `satgas-komposisi.ts`).
 */
export function SatgasUbahDialog({
  open,
  onOpenChange,
  satgas,
  personel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  satgas: SatgasState;
  personel: PersonelRecord[];
}) {
  const user = useCurrentUser();
  const [draft, setDraft] = useState<SatgasMember[]>(satgas.anggota);
  const [kind, setKind] = useState<AddKind>("personel");
  const [personelId, setPersonelId] = useState("");
  const [nama, setNama] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState<"L" | "P" | "">("");
  const [kompetensi, setKompetensi] = useState("");
  const [addError, setAddError] = useState<string>();
  // Objek baru tiap kali simpan ditolak, supaya FormDialog menggulir ke pitanya lagi walau pesannya sama.
  const [formError, setFormError] = useState<{ text: string; n: number } | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(satgas.anggota);
      setKind("personel");
      setPersonelId("");
      setNama("");
      setJenisKelamin("");
      setKompetensi("");
      setAddError(undefined);
      setFormError(null);
    }
  }

  const candidates = personel.filter(
    (p) => UNSUR_DARI_KATEGORI[p.kategori] && !p.nonaktif && !draft.some((member) => member.personelId === p.id)
  );
  const checks = cekKomposisi(draft, personel, {
    mode: "draf",
    berubahSejakSk: !sameComposition(draft, satgas.anggota) || satgas.berubahSejakSk,
    publikasi: { lokasi: KANAL_PESANTREN.papanDipasang.length, sejak: KANAL_PESANTREN.papanDicetak },
    tembusan: satgas.tembusanKankemenag,
  });
  const ketua = draft.find((member) => member.jabatan === "ketua");
  const added = draft.filter((member) => !satgas.anggota.some((other) => other.id === member.id));
  const removed = satgas.anggota.filter((member) => !draft.some((other) => other.id === member.id));

  const nextId = () => {
    const numbers = [...satgas.anggota, ...draft].map((member) => Number(member.id.replace(/\D/g, "")) || 0);
    return `s-${String(Math.max(0, ...numbers) + 1).padStart(2, "0")}`;
  };

  const addMember = () => {
    setFormError(null);
    if (kind === "personel") {
      const person = candidates.find((p) => p.id === personelId);
      const unsur = person ? UNSUR_DARI_KATEGORI[person.kategori] : undefined;
      if (!person || !unsur) {
        setAddError("Pilih personel yang akan ditambahkan");
        return;
      }
      setDraft((current) => [
        ...current,
        { id: nextId(), personelId: person.id, nama: person.nama, jenisKelamin: person.jenisKelamin, unsur, jabatan: "anggota", aksesKasus: true },
      ]);
      setPersonelId("");
      setAddError(undefined);
      return;
    }
    if (!nama.trim() || !jenisKelamin) {
      setAddError("Isi nama dan jenis kelamin");
      return;
    }
    if (kind === "mitra" && !kompetensi.trim()) {
      setAddError("Isi kompetensi mitra, mis. psikologi atau hukum");
      return;
    }
    setDraft((current) => [
      ...current,
      {
        id: nextId(),
        nama: nama.trim(),
        jenisKelamin,
        unsur: kind,
        jabatan: "anggota",
        kompetensi: kind === "mitra" ? kompetensi.trim() : undefined,
        aksesKasus: kind === "mitra",
      },
    ]);
    setNama("");
    setJenisKelamin("");
    setKompetensi("");
    setAddError(undefined);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Ubah susunan Satgas PPK"
      description="Tambah atau lepas anggota. Pemeriksaan komposisi diperbarui langsung; susunan baru berlaku sesudah SK perubahan pimpinan."
      submitLabel="Simpan susunan"
      dirty={!sameComposition(draft, satgas.anggota)}
      className="sm:max-w-3xl"
      onSubmit={() => {
        if (sameComposition(draft, satgas.anggota)) {
          onOpenChange(false);
          toast.info("Tidak ada perubahan susunan.");
          return;
        }
        const hardFails = checks.filter((check) => (check.id === "unsur" || check.id === "perempuan") && check.state === "fail");
        if (!ketua || hardFails.length > 0) {
          const text = `Susunan belum memenuhi syarat: ${[...hardFails.map((check) => check.detail), ...(ketua ? [] : ["Ketua Satgas belum ditunjuk."])].join(" ")}`;
          setFormError((current) => ({ text, n: (current?.n ?? 0) + 1 }));
          return;
        }
        if (adaAnggotaTidakMemenuhiSyarat(draft, personel)) {
          const text = `${PESAN_TIDAK_MEMENUHI} (${DEMO_WILAYAH.kankemenag}). Nama dan alasannya tidak ditampilkan.`;
          setFormError((current) => ({ text, n: (current?.n ?? 0) + 1 }));
          return;
        }
        const ringkas = [
          added.length ? `ditambah ${added.map((member) => member.nama).join(", ")}` : null,
          removed.length ? `dilepas ${removed.map((member) => member.nama).join(", ")}` : null,
          !added.length && !removed.length ? "jabatan diubah" : null,
        ]
          .filter(Boolean)
          .join("; ");
        updateSatgas({ anggota: draft, berubahSejakSk: true }, { oleh: user.name, aksi: `Susunan diubah: ${ringkas}` });
        onOpenChange(false);
        toast.success("Susunan Satgas disimpan.", {
          description: "SK perubahan perlu ditetapkan pimpinan, lalu tembusannya dikirim ke Kankemenag.",
        });
      }}
    >
      <Alert
        tone="warning"
        size="sm"
        icon={WarningIcon}
        title="Perubahan selagi ada kasus berjalan diberitahukan ke Kankemenag"
        description={`Bila ada kasus yang sedang ditangani, ${DEMO_WILAYAH.kankemenag} diberi tahu otomatis tentang perubahan ini. Rekomendasi pemisahan tugas: susunan tidak boleh diubah untuk memengaruhi penanganan kasus, dan anggota baru baru membuka kasus sesudah SK perubahan.`}
      />

      {formError ? (
        // `data-form-notice`: FormDialog menggulir ke pita ini sesudah simpan ditolak.
        <Alert data-form-notice role="alert" tone="danger" size="sm" title="Susunan belum bisa disimpan" description={formError.text} />
      ) : null}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">Anggota ({draft.length})</p>
          <p className="text-xs text-muted-foreground">
            {added.length ? `+${added.length} ditambah` : null}
            {added.length && removed.length ? " · " : null}
            {removed.length ? `${removed.length} dilepas` : null}
          </p>
        </div>
        <ul className="divide-y divide-border/60 rounded-xl border border-border/60" aria-label="Anggota dalam susunan baru">
          {draft.map((member) => (
            <li key={member.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-sm font-medium">{member.nama}</p>
                <p className="text-xs text-muted-foreground">
                  {SATGAS_UNSUR_LABEL[member.unsur]} · {member.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"}
                  {member.kompetensi ? ` · ${member.kompetensi}` : ""}
                </p>
              </div>
              <Badge variant={member.jabatan === "ketua" ? "info" : "muted"}>{JABATAN_LABEL[member.jabatan]}</Badge>
              {added.some((other) => other.id === member.id) ? <Badge variant="success">Baru</Badge> : null}
              <Button
                type="button"
                size="xs"
                variant="ghost"
                aria-label={`Lepas ${member.nama}`}
                onClick={() => {
                  setDraft((current) => current.filter((other) => other.id !== member.id));
                  setFormError(null);
                }}
              >
                <TrashIcon size={14} />
                Lepas
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <SelectField
        id="ketua-satgas"
        label="Ketua Satgas"
        required
        value={ketua?.id ?? ""}
        onChange={(id) => {
          setDraft((current) =>
            current.map((member) =>
              member.id === id ? { ...member, jabatan: "ketua" } : member.jabatan === "ketua" ? { ...member, jabatan: "anggota" } : member
            )
          );
          setFormError(null);
        }}
        options={draft.filter((member) => member.unsur !== "santri").map((member) => ({ value: member.id, label: member.nama }))}
        hint="Perwakilan santri tidak menjadi ketua."
      />

      <fieldset className="space-y-3 rounded-xl border border-border/60 p-3">
        <legend className="px-1 text-sm font-medium">Tambah anggota</legend>
        <RadioField
          id="jenis-tambah"
          label="Dari"
          value={kind}
          onChange={(next) => {
            setKind(next);
            setAddError(undefined);
          }}
          options={[
            { value: "personel", label: "Personel pesantren" },
            { value: "santri", label: "Perwakilan santri" },
            { value: "mitra", label: "Mitra berkompetensi" },
          ]}
        />
        {kind === "personel" ? (
          <ComboboxField
            id="calon-personel"
            label="Personel"
            value={personelId}
            onChange={(value) => {
              setPersonelId(value);
              setAddError(undefined);
            }}
            options={candidates.map((p) => ({ value: p.id, label: `${p.nama} · ${p.jabatan}`, keywords: p.nama }))}
            placeholder="Pilih personel"
            searchPlaceholder="Cari nama…"
            emptyText="Tidak ada personel yang cocok."
            error={addError}
            hint="Dari unsur pimpinan, pendidik, pengasuh, dan tenaga kependidikan. Personel yang dinonaktifkan sementara tidak bisa dipilih."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              id="nama-anggota"
              label="Nama"
              value={nama}
              onChange={(value) => {
                setNama(value);
                setAddError(undefined);
              }}
              error={addError}
              maxLength={SAFEGUARD_TEXT_LIMITS["satgas.nama"]}
            />
            <RadioField
              id="jk-anggota"
              label="Jenis kelamin"
              value={jenisKelamin}
              onChange={setJenisKelamin}
              options={[
                { value: "P", label: "Perempuan" },
                { value: "L", label: "Laki-laki" },
              ]}
            />
            {kind === "mitra" ? (
              <TextField
                id="kompetensi-mitra"
                label="Kompetensi"
                value={kompetensi}
                onChange={setKompetensi}
                placeholder="Mis. Psikologi (UPTD PPA)"
                maxLength={SAFEGUARD_TEXT_LIMITS["satgas.kompetensi"]}
              />
            ) : (
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Perwakilan santri bekerja di bidang pencegahan dan tidak membuka kasus.
              </p>
            )}
          </div>
        )}
        <Button type="button" variant="outline" size="sm" onClick={addMember}>
          <PlusIcon size={16} />
          Tambahkan ke susunan
        </Button>
      </fieldset>

      <div className="space-y-2">
        <p className="text-sm font-medium">Pemeriksaan komposisi</p>
        <CheckList label="Pemeriksaan komposisi susunan baru">
          <CheckRow
            state={ketua ? "ok" : "fail"}
            title="Ketua Satgas ditunjuk"
            label={ketua ? "Ada" : "Belum ada"}
            detail={ketua ? ketua.nama : "Pilih ketua di atas."}
          />
          {checks.map((check) => (
            <CheckRow key={check.id} state={check.state} title={check.title} label={check.label} detail={check.detail} />
          ))}
        </CheckList>
        <p className="text-xs text-muted-foreground">
          Wajib: {UNSUR_WAJIB.map((unsur) => SATGAS_UNSUR_LABEL[unsur].toLowerCase()).join(", ")}; perempuan tidak kurang dari
          separuh; tidak ada anggota yang sedang diperiksa.
        </p>
      </div>
    </FormDialog>
  );
}
