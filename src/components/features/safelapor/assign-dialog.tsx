"use client";

import { useId, useMemo, useState } from "react";
import { toast } from "sonner";
import { FormErrorText } from "@/components/form";
import { InfoIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { FormDialog } from "@/components/ui/form-dialog";
import { useCurrentUser } from "@/lib/auth/current-user";
import type { CaseRecord } from "@/lib/himayah/cases";
import { useAllCases } from "@/lib/himayah/demo-store";
import { SATGAS, SATGAS_UNSUR_LABEL, type SatgasMember } from "@/lib/himayah/demo/people";
import { formatNameList } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { commitCase, memberName, withKronologi } from "./case-logic";

const MEMBERS: SatgasMember[] = SATGAS.anggota;

const SANTRI_REASON =
  "Perwakilan santri bekerja di pencegahan (sosialisasi, pemetaan titik rawan) dan tidak membuka kasus, karena santri masih anak dan bisa sebaya korban atau terlapor.";

/** Alasan anggota tidak bisa ditugaskan pada kasus ini, atau null bila bisa. */
function blockedReason(member: SatgasMember, record: CaseRecord): string | null {
  if (!member.aksesKasus) return SANTRI_REASON;
  const excluded = record.dikeluarkan.find((item) => item.memberId === member.id);
  if (excluded) return `Dikeluarkan dari kasus ini: ${excluded.alasan.toLowerCase()}.`;
  if (record.terlapor.personelId && member.personelId === record.terlapor.personelId) return "Terlapor pada kasus ini.";
  if (record.terlapor.personelId && member.keluargaDari === record.terlapor.personelId) return "Keluarga terlapor: konflik kepentingan (juknis Bab V D3e).";
  return null;
}

/**
 * Penugasan anggota Satgas oleh Ketua Satgas (PRD bagian 4). Hanya anggota yang boleh membuka kasus dan
 * tidak berkonflik kepentingan yang bisa dipilih; anggota sejenis kelamin dengan korban disarankan.
 */
export function AssignDialog({
  record,
  open,
  onOpenChange,
}: {
  record: CaseRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const user = useCurrentUser();
  const groupId = useId();
  const allCases = useAllCases();
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [seenOpen, setSeenOpen] = useState(false);
  if (open !== seenOpen) {
    setSeenOpen(open);
    if (open && record) {
      setSelected(record.ditugaskan);
      setError(undefined);
    }
  }

  const load = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of allCases) {
      if (item.status === "selesai") continue;
      for (const id of item.ditugaskan) counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  }, [allCases]);

  if (!record) return null;
  const korbanLabel = record.korban.jenisKelamin === "P" ? "perempuan" : "laki-laki";
  const sameGender = selected.some((id) => MEMBERS.find((member) => member.id === id)?.jenisKelamin === record.korban.jenisKelamin);
  const wanted = record.petugasDiinginkan;
  const wantedLabel = wanted === "P" ? "perempuan" : "laki-laki";
  const wantedMet = !wanted || selected.some((id) => MEMBERS.find((member) => member.id === id)?.jenisKelamin === wanted);
  const editing = record.ditugaskan.length > 0;

  const submit = () => {
    if (selected.length === 0) {
      setError("Pilih sedikitnya satu anggota Satgas.");
      return;
    }
    const names = formatNameList(selected.map(memberName));
    commitCase(
      record,
      { ditugaskan: selected, ...withKronologi(record, { kegiatan: editing ? "Penugasan anggota Satgas diubah" : "Anggota Satgas ditugaskan", pelaksana: user.name, hasil: names }) },
      { actor: user, reason: `Menugaskan ${names}` }
    );
    toast.success(`${record.id} ditugaskan kepada ${names}.`, {
      description: "Anggota mendapat notifikasi tanpa nomor atau rincian kasus, lalu menyatakan bebas konflik kepentingan saat pertama membuka kasus.",
    });
    onOpenChange(false);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? `Ubah penugasan ${record.id}` : `Tugaskan ${record.id}`}
      description="Pilih anggota Satgas yang menangani kasus ini. Sedapat mungkin dua orang, termasuk yang sejenis kelamin dengan korban."
      submitLabel="Tugaskan"
      onSubmit={submit}
    >
      <Alert
        tone={sameGender ? "success" : "info"}
        size="sm"
        icon={InfoIcon}
        title={`Korban ${korbanLabel}`}
        description={
          sameGender
            ? `Sudah ada anggota ${korbanLabel} di antara yang dipilih.`
            : `Sertakan sedikitnya satu anggota ${korbanLabel}, supaya korban bisa ditemani petugas sejenis kelamin.`
        }
      />
      {wanted ? (
        <Alert
          tone={wantedMet ? "success" : "warning"}
          size="sm"
          icon={InfoIcon}
          title={`Pelapor ingin dihubungi petugas ${wantedLabel}`}
          description={wantedMet ? "Permintaan pelapor sudah terpenuhi." : `Sertakan anggota ${wantedLabel} untuk menghubungi pelapor.`}
        />
      ) : null}
      <div className="space-y-1.5">
        <p id={`${groupId}-label`} className="text-xs font-medium">
          Anggota Satgas<span className="ml-0.5 text-destructive" aria-hidden>*</span>
        </p>
        <ul role="group" aria-labelledby={`${groupId}-label`} className="divide-y divide-border/60 rounded-xl border border-border">
          {MEMBERS.map((member) => {
            const blocked = blockedReason(member, record);
            const checked = selected.includes(member.id);
            const suggested = !blocked && (member.jenisKelamin === record.korban.jenisKelamin || member.jenisKelamin === wanted);
            const inputId = `${groupId}-${member.id}`;
            return (
              <li key={member.id} className={cn("flex gap-3 px-3 py-2.5", blocked && "bg-muted/40")}>
                <Checkbox
                  id={inputId}
                  checked={checked}
                  disabled={!!blocked}
                  onCheckedChange={(next) => {
                    setError(undefined);
                    setSelected((current) => (next ? [...current, member.id] : current.filter((id) => id !== member.id)));
                  }}
                  className="mt-0.5"
                  aria-describedby={blocked ? `${inputId}-alasan` : undefined}
                />
                <div className="min-w-0 flex-1">
                  <label htmlFor={inputId} className={cn("flex flex-wrap items-center gap-1.5 text-sm font-medium", blocked ? "cursor-not-allowed text-muted-foreground" : "cursor-pointer")}>
                    {member.nama}
                    {member.jabatan === "ketua" ? <Badge variant="muted" size="sm">Ketua</Badge> : null}
                    {suggested ? <Badge variant="info" size="sm">Disarankan</Badge> : null}
                  </label>
                  <p className="text-xs text-muted-foreground">
                    {member.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"} · {SATGAS_UNSUR_LABEL[member.unsur]}
                    {member.kompetensi ? ` · ${member.kompetensi}` : ""}
                    {!blocked ? ` · ${load[member.id] ?? 0} kasus berjalan` : ""}
                  </p>
                  {blocked ? (
                    <p id={`${inputId}-alasan`} className="mt-0.5 text-xs text-warning">
                      {blocked}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
        {error ? <FormErrorText>{error}</FormErrorText> : null}
      </div>
    </FormDialog>
  );
}
