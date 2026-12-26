"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ComboboxField, RadioField, SelectField } from "@/components/form";
import { InfoIcon, WarningIcon } from "@/components/icons";
import { tempatKasus } from "@/components/features/kasus/kasus-logic";
import { ChoiceCards } from "@/components/features/kasus/kasus-shared";
import { Alert } from "@/components/ui/alert";
import { FormDialog } from "@/components/ui/form-dialog";
import type { CurrentUser } from "@/lib/auth/current-user";
import { lowerFirst } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { bisaDitunjuk, type Akun } from "@/lib/himayah/demo/lembaga";
import { PESANTREN, namaDanTempat, pesantrenById, pihakDiAtasPimpinan } from "@/lib/himayah/demo/pesantren";
import { kasusSepesantren, ubahKasus, useDirektori, useSemuaKasus } from "@/lib/himayah/demo-store";
import { JALUR_KETERANGAN, JALUR_LABEL, statusKasus, terlaporBerkuasa, usulJalur, wajibBerat, type Jalur, type Kasus } from "@/lib/himayah/kasus";
import type { Lembaga } from "@/lib/himayah/lembaga";
import { CeritaPelapor, IsiLaporan, TandaBahayaBadges } from "./isi-laporan";

const KASUS_BARU = "baru";

/** Makin dekat wilayahnya makin kecil; petugas pusat di tengah, supaya bisa dipilih bila daerah berkepentingan. */
function jarak(lembaga: Lembaga, kabko: string | undefined, provinsiKode: string | undefined): number {
  if (lembaga.kabko) return lembaga.kabko === kabko ? 0 : 9;
  if (lembaga.provinsiKode) return lembaga.provinsiKode === provinsiKode ? 1 : 9;
  return 2;
}

/**
 * Menerima satu laporan (PRD bagian 5, fitur 4): membaca isinya, mencocokkan dengan kasus lain dari pesantren yang
 * sama termasuk satpennya, menetapkan jalur sementara, lalu menunjuk penanggung jawab dan pendamping korban. Rujukan
 * ke UPTD PPA pendampingnya dibuat sekaligus.
 */
export function TerimaDialog({ kasus, user, onClose }: { kasus: Kasus; user: CurrentUser; onClose: () => void }) {
  const { akun, lembagaById, nama } = useDirektori();
  const semua = useSemuaKasus();
  const usul = usulJalur(kasus);

  const [tujuan, setTujuan] = useState(KASUS_BARU);
  const [pesantrenId, setPesantrenId] = useState(kasus.pesantrenId ?? "");
  const [jalur, setJalur] = useState<Jalur | "">(kasus.jalur ?? usul.jalur);
  const [penanggungJawab, setPenanggungJawab] = useState("");
  // Kasus yang kembali ke sini karena penanggung jawabnya keluar tetap memakai pendamping korban yang sama.
  const [pendamping, setPendamping] = useState(kasus.pendamping ?? "");
  const [errors, setErrors] = useState<{ penanggungJawab?: string; pendamping?: string }>({});

  const pesantren = pesantrenById(pesantrenId);
  const digabung = tujuan !== KASUS_BARU;

  // Memakai lembaga yang sedang dipilih, jadi laporan yang baru dicocokkan di sini ikut diperiksa.
  const serupa = kasusSepesantren(semua, { id: kasus.id, pesantrenId: pesantrenId || undefined });
  const bisaDigabung = serupa.filter((item) => statusKasus(item) === "berjalan");
  const belumDitugaskan = serupa.filter((item) => statusKasus(item) === "baru");
  /** Nama lembaganya bila bukan lembaga yang sama, mis. satpen dari pesantren ini. */
  const lembagaLain = (item: Kasus) => (item.pesantrenId === pesantrenId ? "" : tempatKasus(item).nama);
  const pilihPesantren = (id: string) => {
    setPesantrenId(id);
    setTujuan(KASUS_BARU);
  };

  const beban = useMemo(() => {
    const hitung = new Map<string, number>();
    for (const item of semua) {
      if (statusKasus(item) !== "berjalan") continue;
      for (const id of [item.penanggungJawab, item.pendamping]) if (id) hitung.set(id, (hitung.get(id) ?? 0) + 1);
    }
    return hitung;
  }, [semua]);

  const pilihan = (saring: (akun: Akun, lembaga: Lembaga) => boolean) =>
    akun
      .flatMap((item) => {
        const lembaga = lembagaById(item.lembagaId);
        return lembaga && bisaDitunjuk(item, lembaga) && !kasus.keluar.some((keluar) => keluar.akunId === item.id) && saring(item, lembaga) ? [{ item, lembaga }] : [];
      })
      .sort((a, b) => jarak(a.lembaga, pesantren?.kabko, pesantren?.provinsiKode) - jarak(b.lembaga, pesantren?.kabko, pesantren?.provinsiKode))
      .map(({ item, lembaga }) => ({
        value: item.id,
        label: `${item.nama} · ${lembaga.singkat} · ${beban.get(item.id) ?? 0} kasus`,
      }));

  // Jalur berat dipegang pusat atau Kanwil; jalur ringan juga boleh Kankemenag.
  const pilihanPenanggungJawab = pilihan((item, lembaga) => lembaga.kind === "kemenag" && item.role === "anggota" && (jalur === "ringan" || !lembaga.kabko));
  const pilihanPendamping = pilihan((_, lembaga) => lembaga.kind === "pppa");

  const submit = () => {
    if (digabung) {
      const target = semua.find((item) => item.id === tujuan);
      ubahKasus(kasus.id, () => ({ digabungKe: tujuan }), { akunId: user.id, catatan: `Digabung ke ${tujuan}` });
      ubahKasus(tujuan, () => ({}), { akunId: user.id, teks: `Laporan ${kasus.id} digabungkan ke kasus ini: ${lowerFirst(kasus.ringkasan)}`, untuk: "inti", catatan: `Menggabungkan laporan ${kasus.id}` });
      toast.success(`${kasus.id} digabungkan ke ${tujuan}.`, { description: target?.penanggungJawab ? `${nama(target.penanggungJawab)} diberi tahu.` : undefined });
      onClose();
      return;
    }
    const next: typeof errors = {};
    if (!penanggungJawab) next.penanggungJawab = "Pilih penanggung jawab.";
    if (jalur === "berat" && !pendamping) next.pendamping = "Jalur berat wajib punya pendamping korban.";
    setErrors(next);
    if (Object.keys(next).length || !jalur) return;

    const uptd = lembagaById(akun.find((item) => item.id === pendamping)?.lembagaId);
    const sudahDirujuk = kasus.rujukan.some((item) => item.layanan === "uptd" && item.nama === uptd?.nama);
    const dirujuk = jalur === "berat" && uptd && !sudahDirujuk ? [{ id: `r-${kasus.rujukan.length + 1}`, layanan: "uptd" as const, nama: uptd.nama, dikirimAt: DEMO_NOW_ISO, status: "dikirim" as const }] : [];
    ubahKasus(
      kasus.id,
      (item) => ({
        jalur,
        pesantrenId: pesantrenId || undefined,
        ditugaskanAt: DEMO_NOW_ISO,
        penanggungJawab,
        pendamping: jalur === "berat" ? pendamping : undefined,
        rujukan: [...item.rujukan, ...dirujuk],
      }),
      {
        akunId: user.id,
        teks: jalur === "berat" ? "Penanggung jawab dan pendamping korban ditunjuk." : "Penanggung jawab ditunjuk.",
        untuk: "tim",
        catatan: `Menunjuk ${[penanggungJawab, jalur === "berat" ? pendamping : ""].filter(Boolean).map(nama).join(" dan ")}`,
      }
    );
    toast.success(`${kasus.id} ditugaskan kepada ${nama(penanggungJawab)}.`, {
      description: "Petugas diberi tahu lewat WhatsApp, tanpa nomor dan rincian kasus.",
    });
    onClose();
  };

  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Terima dan tugaskan ${kasus.id}`}
      description={`${pesantren?.nama ?? kasus.pesantrenLain ?? "Pesantren belum diketahui"}${pesantren ? `, ${pesantren.kabko}` : ""}`}
      submitLabel={digabung ? "Gabungkan" : "Tugaskan"}
      onSubmit={submit}
      className="sm:max-w-2xl"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <TandaBahayaBadges kasus={kasus} />
        </div>
        <CeritaPelapor kasus={kasus} />
        <IsiLaporan kasus={kasus} nama />
      </div>

      {!kasus.pesantrenId ? (
        <ComboboxField
          id="terima-pesantren"
          label="Cocokkan dengan data SIMTREN"
          value={pesantrenId}
          onChange={pilihPesantren}
          onClear={() => pilihPesantren("")}
          options={PESANTREN.map((item) => ({ value: item.id, label: namaDanTempat(item) }))}
          placeholder="Belum terdaftar"
          searchPlaceholder="Cari nama, kecamatan, atau kab/kota…"
          hint={`Pelapor menulis: ${kasus.pesantrenLain ?? "tidak disebut"}. Biarkan kosong bila belum terdaftar; kasusnya tetap ditangani.`}
        />
      ) : null}

      {bisaDigabung.length ? (
        <RadioField
          id="terima-tujuan"
          label="Ada kasus lain dari pesantren ini"
          layout="stack"
          value={tujuan}
          onChange={setTujuan}
          options={[
            { value: KASUS_BARU, label: "Tangani sebagai kasus baru" },
            ...bisaDigabung.map((item) => ({ value: item.id, label: `Gabungkan ke ${item.id}`, description: [lembagaLain(item), item.ringkasan].filter(Boolean).join(": ") })),
          ]}
          hint="Gabungkan hanya bila peristiwanya sama, supaya korban tidak ditanya dua kali."
        />
      ) : null}
      {belumDitugaskan.length ? (
        <Alert
          tone="info"
          size="sm"
          icon={InfoIcon}
          title={`Ada laporan lain dari pesantren ini: ${belumDitugaskan.map((item) => (lembagaLain(item) ? `${item.id} (${lembagaLain(item)})` : item.id)).join(", ")}`}
          description="Bila peristiwanya sama, tugaskan satu lebih dulu, lalu gabungkan yang lain ke kasus itu."
        />
      ) : null}

      {digabung ? (
        <Alert tone="info" size="sm" icon={InfoIcon} description="Laporan ini tidak punya nomor sendiri lagi. Pelapornya tetap bisa melacak dengan kode yang sama, dan penanggung jawab kasus itu diberi tahu." />
      ) : (
        <>
          <ChoiceCards
            id="terima-jalur"
            label="Jalur sementara"
            value={jalur}
            onChange={(value) => {
              setJalur(value);
              setPenanggungJawab("");
              setErrors({});
            }}
            required
            options={(["berat", "ringan"] as const).map((value) => ({
              value,
              title: JALUR_LABEL[value],
              description: JALUR_KETERANGAN[value],
              disabledReason: value === "ringan" && wajibBerat(kasus) ? "Kekerasan seksual selalu jalur berat." : undefined,
            }))}
            hint={usul.alasan.length ? `Disarankan jalur berat: ${usul.alasan.join(", ")}.` : "Disarankan jalur ringan: tidak ada luka, ancaman, atau unsur seksual."}
          />
          {jalur === "ringan" && usul.jalur === "berat" ? (
            <Alert tone="warning" size="sm" icon={WarningIcon} description={`Laporan ini memuat ${usul.alasan.join(" dan ")}. Pilih jalur ringan hanya bila Anda sudah memastikannya.`} />
          ) : null}
          {terlaporBerkuasa(kasus.terlapor.kedudukan) ? (
            <Alert
              tone="severe"
              size="sm"
              icon={WarningIcon}
              title="Lembaganya jangan dihubungi dulu"
              description={`Terlapornya memegang kendali di sana. Pastikan korban aman, lalu hubungi ${pihakDiAtasPimpinan(pesantren)}.`}
            />
          ) : null}
          <SelectField
            id="terima-pj"
            label="Penanggung jawab"
            value={penanggungJawab}
            onChange={(value) => {
              setPenanggungJawab(value);
              setErrors((current) => ({ ...current, penanggungJawab: undefined }));
            }}
            options={pilihanPenanggungJawab}
            required
            error={errors.penanggungJawab}
            hint="Selalu dari satgas Kemenag. Yang teratas paling dekat dengan pesantrennya."
          />
          {jalur === "berat" ? (
            <SelectField
              id="terima-pendamping"
              label="Pendamping korban"
              value={pendamping}
              onChange={(value) => {
                setPendamping(value);
                setErrors((current) => ({ ...current, pendamping: undefined }));
              }}
              options={pilihanPendamping}
              required
              error={errors.pendamping}
              hint={
                kasus.pelapor.petugas
                  ? `Pelapor ingin ditemui petugas ${kasus.pelapor.petugas === "P" ? "perempuan" : "laki-laki"}. Hanya pendamping yang menghubungi korban.`
                  : `Korban ${kasus.korban.jenisKelamin === "P" ? "perempuan" : "laki-laki"}; usahakan pendampingnya sejenis kelamin. Hanya pendamping yang menghubungi korban.`
              }
            />
          ) : null}
        </>
      )}
    </FormDialog>
  );
}
