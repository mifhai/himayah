"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { CheckIcon, ChecklistIcon, InfoIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RadioGroup, SelectField, TextField } from "@/components/form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { Progress } from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { JAWABAN_LABEL, JAWABAN_SKOR, JAWABAN_TONE, PENILAIAN_2026, type SafeindeksJawaban } from "@/lib/himayah/demo/safeindeks";
import {
  JAWABAN_SAMPEL,
  SAMPEL_SAFEINDEKS_BOGOR,
  VERIFIKASI_KABKO,
  pilotById,
  type PilotPesantren,
  type PutusanSampel,
} from "@/lib/himayah/demo/wilayah";
import { SAFEINDEKS_DIMENSI, SAFEINDEKS_PERNYATAAN } from "@/lib/himayah/juknis";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";
import { skorKeseluruhan, type Wilayah } from "@/components/features/pantauan/model";
import { updatePantauan, usePantauan, type PantauanState } from "@/components/features/pantauan/pantauan-store";
import { PesantrenLink } from "@/components/features/pantauan/shared";

/** Minimal 20% pesantren per tahun diperiksa (keputusan 10). */
export function wajibSampel(jumlahPesantren: number): number {
  return Math.ceil(jumlahPesantren * 0.2);
}

/** Jawaban penilaian mandiri pesantren sampel. PP Darul Hikmah diambil dari penilaiannya sendiri. */
function jawabanPesantren(id: string): Record<string, { jawaban?: SafeindeksJawaban; bukti?: string }> {
  if (id === "pp-darul-hikmah") {
    return Object.fromEntries(
      PENILAIAN_2026.answers.map((answer): [string, { jawaban?: SafeindeksJawaban; bukti?: string }] => [answer.id, { jawaban: answer.jawaban, bukti: answer.bukti?.teks ?? answer.catatan }])
    );
  }
  return JAWABAN_SAMPEL[id] ?? {};
}

/** Rekap pemeriksaan sampel Kabupaten Bogor dari keadaan halaman. */
export function ringkasSampelBogor(state: Pick<PantauanState, "sampel" | "sampelSelesai">) {
  const putusan = SAMPEL_SAFEINDEKS_BOGOR.pesantren.flatMap((id) => Object.values(state.sampel[id] ?? {}));
  return {
    dipilih: SAMPEL_SAFEINDEKS_BOGOR.pesantren.length,
    selesai: SAMPEL_SAFEINDEKS_BOGOR.pesantren.filter((id) => state.sampelSelesai[id]).length,
    pernyataan: putusan.length,
    dikoreksi: putusan.filter((item) => !item.setuju).length,
  };
}

function skorDari(jawaban: Record<string, { jawaban?: SafeindeksJawaban }>, putusan: Record<string, PutusanSampel> = {}): number {
  const total = SAFEINDEKS_PERNYATAAN.reduce((sum, item) => {
    const koreksi = putusan[item.id];
    const nilai = koreksi && !koreksi.setuju ? koreksi.koreksi : jawaban[item.id]?.jawaban;
    return sum + (nilai ? JAWABAN_SKOR[nilai] : 0);
  }, 0);
  return Math.round((total / SAFEINDEKS_PERNYATAAN.length) * 100);
}

export function SampelTab({ wilayah }: { wilayah: Wilayah }) {
  return wilayah.role === "ditjen" ? <SampelNasional wilayah={wilayah} /> : <SampelKankemenag wilayah={wilayah} />;
}

function SampelKankemenag({ wilayah }: { wilayah: Wilayah }) {
  const state = usePantauan();
  const [periksa, setPeriksa] = useState<string | null>(null);
  const [ingatkan, setIngatkan] = useState<string | null>(null);
  const sampel = SAMPEL_SAFEINDEKS_BOGOR.pesantren.flatMap((id) => {
    const row = wilayah.rows.find((item) => item.id === id);
    return row ? [row] : [];
  });
  const wajib = wajibSampel(wilayah.rows.length);

  const columns: ColumnDef<PilotPesantren, unknown>[] = [
    { id: "nama", header: "Pesantren", accessorFn: (row) => row.nama, cell: ({ row }) => <PesantrenLink row={row.original} /> },
    {
      id: "penilaian",
      header: "Penilaian Mandiri",
      cell: ({ row }) =>
        row.original.safeindeks.status === "dikirim" ? (
          <Badge variant="success">Dikirim {row.original.safeindeks.at ? formatDateId(row.original.safeindeks.at) : ""}</Badge>
        ) : (
          <Badge variant="warning">{row.original.safeindeks.status === "draf" ? "Draf, belum dikirim" : "Belum mengisi"}</Badge>
        ),
    },
    {
      id: "kemajuan",
      header: "Pemeriksaan",
      cell: ({ row }) => {
        const jumlah = Object.keys(state.sampel[row.original.id] ?? {}).length;
        return (
          <div className="w-40 space-y-1">
            <Progress value={(jumlah / SAFEINDEKS_PERNYATAAN.length) * 100} label={`Pemeriksaan ${row.original.nama}`} size="sm" tone={jumlah === 30 ? "success" : "info"} />
            <span className="text-xs tabular-nums text-muted-foreground">
              {formatNumber(jumlah)} dari {SAFEINDEKS_PERNYATAAN.length} pernyataan
            </span>
          </div>
        );
      },
    },
    {
      id: "hasil",
      header: "Hasil",
      cell: ({ row }) => {
        const putusan = state.sampel[row.original.id] ?? {};
        const dikoreksi = Object.values(putusan).filter((item) => !item.setuju).length;
        if (row.original.safeindeks.status !== "dikirim") return <span className="text-xs text-muted-foreground">Menunggu penilaian dikirim</span>;
        return (
          <div className="text-xs">
            <p>
              Skor pesantren {formatNumber(skorKeseluruhan(row.original) ?? 0)} · terverifikasi {formatNumber(skorDari(jawabanPesantren(row.original.id), putusan))}
            </p>
            <p className="text-muted-foreground">{formatNumber(dikoreksi)} pernyataan dikoreksi</p>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        if (row.original.safeindeks.status !== "dikirim") {
          const key = `sampel:${row.original.id}`;
          if (state.pengingat[key]) return <span className="text-xs text-muted-foreground">Diingatkan {formatDateId(state.pengingat[key], true)}</span>;
          return (
            <Button type="button" size="xs" variant="outline" onClick={() => setIngatkan(row.original.id)}>
              Ingatkan pesantren
            </Button>
          );
        }
        return (
          <Button type="button" size="xs" variant={state.sampelSelesai[row.original.id] ? "outline" : "default"} onClick={() => setPeriksa(row.original.id)}>
            {state.sampelSelesai[row.original.id] ? "Lihat pemeriksaan" : "Periksa"}
          </Button>
        );
      },
    },
  ];

  const ingatkanRow = ingatkan ? pilotById(ingatkan) : undefined;

  return (
    <>
      <Alert
        tone="info"
        icon={InfoIcon}
        title={`Sampel ${SAMPEL_SAFEINDEKS_BOGOR.tahun}: ${formatNumber(sampel.length)} dari ${formatNumber(wilayah.rows.length)} pesantren (wajib minimal ${formatNumber(wajib)})`}
        description={`Dipilih acak ${formatDateId(SAMPEL_SAFEINDEKS_BOGOR.ditetapkan, true)} oleh ${SAMPEL_SAFEINDEKS_BOGOR.oleh}; benih acak ${SAMPEL_SAFEINDEKS_BOGOR.benih} tercatat dan tidak bisa diulang. SAFEINDEKS tetap penilaian mandiri; pemeriksaan sampel menjaga kejujuran pengisian (keputusan 10).`}
      />
      <DataTable label="Sampel pemeriksaan SAFEINDEKS" columns={columns} data={sampel} hideToolbar paginated={false} />
      <p className="text-xs text-muted-foreground">
        Pemeriksa menyatakan setuju atau mengoreksi tiap pernyataan berdasarkan bukti yang ditautkan · <JuknisRef>Bab VIII B</JuknisRef>
      </p>

      {periksa ? <PemeriksaanDialog id={periksa} onClose={() => setPeriksa(null)} /> : null}

      <ConfirmDialog
        open={!!ingatkanRow}
        onOpenChange={(next) => (next ? undefined : setIngatkan(null))}
        title="Ingatkan pesantren?"
        description={ingatkanRow ? `${ingatkanRow.nama} terpilih sebagai sampel, tetapi penilaian mandirinya belum dikirim. Pengingat dikirim ke pimpinan dan operator.` : undefined}
        confirmLabel="Kirim pengingat"
        onConfirm={() => {
          if (!ingatkanRow) return;
          updatePantauan((current) => ({ ...current, pengingat: { ...current.pengingat, [`sampel:${ingatkanRow.id}`]: DEMO_NOW_ISO } }));
          toast.success(`Pengingat dikirim ke ${ingatkanRow.nama}.`);
          setIngatkan(null);
        }}
      />
    </>
  );
}

const PILIHAN_PUTUSAN = [
  { value: "setuju", label: "Setuju" },
  { value: "koreksi", label: "Koreksi" },
] as const;

function PemeriksaanDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const state = usePantauan();
  const row = pilotById(id);
  const jawaban = jawabanPesantren(id);
  const [draf, setDraf] = useState<Record<string, PutusanSampel>>(() => state.sampel[id] ?? {});
  const [kosong, setKosong] = useState(false);
  const setPutusan = (key: string, value: PutusanSampel) => setDraf((current) => ({ ...current, [key]: value }));
  const jumlah = Object.keys(draf).length;
  const dikoreksi = Object.values(draf).filter((item) => !item.setuju).length;

  const simpan = () => {
    const tanpaKoreksi = Object.entries(draf).find(([, item]) => !item.setuju && !item.koreksi);
    if (tanpaKoreksi) {
      setKosong(true);
      toast.error(`Pilih jawaban hasil koreksi untuk pernyataan ${tanpaKoreksi[0]}.`);
      return;
    }
    const selesai = jumlah === SAFEINDEKS_PERNYATAAN.length;
    updatePantauan((current) => ({
      ...current,
      sampel: { ...current.sampel, [id]: draf },
      sampelSelesai: selesai ? { ...current.sampelSelesai, [id]: current.sampelSelesai[id] ?? DEMO_NOW_ISO } : current.sampelSelesai,
    }));
    toast.success(
      selesai
        ? `Pemeriksaan sampel ${row?.nama ?? ""} selesai: ${formatNumber(jumlah - dikoreksi)} setuju, ${formatNumber(dikoreksi)} dikoreksi.`
        : `Pemeriksaan disimpan: ${formatNumber(jumlah)} dari ${SAFEINDEKS_PERNYATAAN.length} pernyataan.`
    );
    onClose();
  };

  return (
    <FormDialog
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={`Periksa sampel ${row?.nama ?? ""}`}
      description={`Skor pesantren ${formatNumber(skorDari(jawaban))}, skor terverifikasi ${formatNumber(skorDari(jawaban, draf))}. ${formatNumber(jumlah)} dari ${SAFEINDEKS_PERNYATAAN.length} pernyataan diperiksa, ${formatNumber(dikoreksi)} dikoreksi.`}
      submitLabel={jumlah === SAFEINDEKS_PERNYATAAN.length ? "Simpan dan selesaikan" : "Simpan pemeriksaan"}
      onSubmit={simpan}
      className="sm:max-w-3xl"
    >
      <div className="space-y-6">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setDraf((current) => ({
              ...Object.fromEntries(SAFEINDEKS_PERNYATAAN.map((item) => [item.id, { setuju: true }])),
              ...current,
            }))
          }
        >
          <CheckIcon size={16} />
          Setujui yang belum diperiksa
        </Button>
        {SAFEINDEKS_DIMENSI.map((dim) => (
          <section key={dim.id} className="space-y-2">
            <SectionHeader title={`${dim.romawi}. ${dim.title}`} />
            <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
              {SAFEINDEKS_PERNYATAAN.filter((item) => item.dimensi === dim.id).map((item) => {
                const asal = jawaban[item.id];
                const putusan = draf[item.id];
                const labelId = `pernyataan-${item.id}`;
                return (
                  <li key={item.id} className="space-y-2 px-3 py-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p id={labelId} className="min-w-0 flex-1 basis-64 text-sm">
                        <span className="font-medium">{item.id}</span> {item.text}
                      </p>
                      {asal?.jawaban ? <Badge variant={JAWABAN_TONE[asal.jawaban]}>{JAWABAN_LABEL[asal.jawaban]}</Badge> : <Badge variant="muted">Tidak dijawab</Badge>}
                    </div>
                    {asal?.bukti ? <p className="text-xs text-muted-foreground">Bukti: {asal.bukti}</p> : null}
                    <RadioGroup
                      name={`putusan-${item.id}`}
                      aria-labelledby={labelId}
                      value={putusan ? (putusan.setuju ? "setuju" : "koreksi") : ""}
                      onChange={(value) => setPutusan(item.id, value === "setuju" ? { setuju: true } : { setuju: false, koreksi: putusan?.koreksi, catatan: putusan?.catatan })}
                      options={[...PILIHAN_PUTUSAN]}
                    />
                    {putusan && !putusan.setuju ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <SelectField
                          id={`koreksi-${item.id}`}
                          label="Jawaban hasil pemeriksaan"
                          value={putusan.koreksi ?? ""}
                          onChange={(value: SafeindeksJawaban) => setPutusan(item.id, { ...putusan, koreksi: value })}
                          options={(Object.keys(JAWABAN_LABEL) as SafeindeksJawaban[]).map((key) => ({ value: key, label: JAWABAN_LABEL[key] }))}
                          required
                          error={kosong && !putusan.koreksi ? "Pilih jawaban hasil pemeriksaan." : undefined}
                        />
                        <TextField
                          id={`catatan-${item.id}`}
                          label="Catatan pemeriksa"
                          value={putusan.catatan ?? ""}
                          onChange={(value) => setPutusan(item.id, { ...putusan, catatan: value })}
                          maxLength={300}
                        />
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </FormDialog>
  );
}

interface BarisNasional {
  id: string;
  nama: string;
  pesantren: number;
  wajib: number;
  dipilih: number;
  selesai: number;
  pernyataan: number;
  dikoreksi: number;
}

function SampelNasional({ wilayah }: { wilayah: Wilayah }) {
  const state = usePantauan();
  const bogor = ringkasSampelBogor(state);
  const data: BarisNasional[] = wilayah.bagian.map((bagian) => {
    const kabko = [...new Set(bagian.rows.map((row) => row.kabko))];
    const ringkas = kabko.map((nama) => {
      if (nama === "Kabupaten Bogor") return { ...bogor, pesantren: bagian.rows.filter((row) => row.kabko === nama).length };
      const item = VERIFIKASI_KABKO.find((entry) => entry.kabko === nama);
      return {
        dipilih: item?.sampelDipilih ?? 0,
        selesai: item?.sampelSelesai ?? 0,
        pernyataan: item?.pernyataan ?? 0,
        dikoreksi: item?.dikoreksi ?? 0,
        pesantren: bagian.rows.filter((row) => row.kabko === nama).length,
      };
    });
    const jumlah = (key: "dipilih" | "selesai" | "pernyataan" | "dikoreksi") => ringkas.reduce((total, item) => total + item[key], 0);
    return {
      id: bagian.id,
      nama: bagian.nama,
      pesantren: bagian.rows.length,
      wajib: ringkas.reduce((total, item) => total + wajibSampel(item.pesantren), 0),
      dipilih: jumlah("dipilih"),
      selesai: jumlah("selesai"),
      pernyataan: jumlah("pernyataan"),
      dikoreksi: jumlah("dikoreksi"),
    };
  });

  const columns: ColumnDef<BarisNasional, unknown>[] = [
    { id: "nama", header: "Provinsi", accessorFn: (row) => row.nama, cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
    { id: "pesantren", header: "Pesantren", accessorFn: (row) => row.pesantren, meta: { headerAlign: "right", cellAlign: "right" } },
    {
      id: "sampel",
      header: "Sampel Dipilih",
      accessorFn: (row) => row.dipilih,
      meta: { headerAlign: "right", cellAlign: "right" },
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNumber(row.original.dipilih)} <span className="text-xs text-muted-foreground">wajib {formatNumber(row.original.wajib)}</span>
        </span>
      ),
    },
    { id: "selesai", header: "Selesai Diperiksa", accessorFn: (row) => row.selesai, meta: { headerAlign: "right", cellAlign: "right" } },
    {
      id: "koreksi",
      header: "Pernyataan Dikoreksi",
      accessorFn: (row) => (row.pernyataan ? row.dikoreksi / row.pernyataan : -1),
      meta: { headerAlign: "right", cellAlign: "right" },
      cell: ({ row }) =>
        row.original.pernyataan ? (
          <span className="tabular-nums">
            {formatPercent((row.original.dikoreksi / row.original.pernyataan) * 100)}{" "}
            <span className="text-xs text-muted-foreground">
              ({formatNumber(row.original.dikoreksi)} dari {formatNumber(row.original.pernyataan)})
            </span>
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">Belum ada</span>
        ),
    },
  ];

  return (
    <>
      <Alert
        tone="info"
        icon={ChecklistIcon}
        description="Kankemenag memeriksa sampel minimal 20% pesantren per tahun, dipilih acak (keputusan 10). Ditjen memantau kemajuan dan tingkat koreksinya; tingkat koreksi nol pada banyak sampel menjadi bahan kalibrasi."
      />
      <DataTable label="Kemajuan sampel SAFEINDEKS per provinsi" columns={columns} data={data} hideToolbar paginated={false} />
    </>
  );
}
