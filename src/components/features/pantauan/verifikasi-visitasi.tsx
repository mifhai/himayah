"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarIcon, MapPinIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { DateField, SelectField, TextAreaField, TextField } from "@/components/form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { SectionHeader } from "@/components/ui/section-header";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { RADIUS_VISITASI_M, TIM_PRA_BOGOR, VISITASI, pilotById, type TujuanVisitasi, type Visitasi } from "@/lib/himayah/demo/wilayah";
import { formatDateId, formatNameList, formatNumber } from "@/lib/formatters";
import { akhiriKalimat, jarakKm, type Wilayah } from "@/components/features/pantauan/model";
import { idBaru, updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";
import { PesantrenLink } from "@/components/features/pantauan/shared";

const TUJUAN: Record<TujuanVisitasi, string> = {
  "sampel-safeindeks": "Pemeriksaan sampel SAFEINDEKS",
  "level-awal": "Verifikasi level awal",
  pembinaan: "Pembinaan langkah awal",
};

function teksJarak(meter: number): string {
  return meter >= 1000 ? `${formatNumber(Math.round(meter / 100) / 10)} km` : `${formatNumber(Math.round(meter))} m`;
}

/** Visitasi luring dengan stempel waktu dan lokasi (PR-10, Rilis 3). */
export function VisitasiTab({ wilayah }: { wilayah: Wilayah }) {
  const { name, role } = useCurrentUser();
  const { visitasi, visitasiBaru } = usePantauan();
  const [jadwal, setJadwal] = useState(false);
  const [catat, setCatat] = useState<string | null>(null);
  const [form, setForm] = useState({ pesantren: "", tanggal: "", tujuan: "" as TujuanVisitasi | "", tim: "" });
  const [hasil, setHasil] = useState("");
  const [salah, setSalah] = useState(false);
  const bolehUbah = role === "kankemenag";
  const ids = new Set(wilayah.rows.map((row) => row.id));
  const daftar = [...VISITASI, ...visitasiBaru]
    .map((item) => ({ ...item, ...visitasi[item.id] }))
    .filter((item) => ids.has(item.pesantrenId))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const dicatat = catat ? daftar.find((item) => item.id === catat) : undefined;
  const minDate = demoNow();

  const resetJadwal = () => {
    setForm({ pesantren: "", tanggal: "", tujuan: "", tim: "" });
    setSalah(false);
  };

  const simpanJadwal = () => {
    if (!form.pesantren || !form.tanggal || !form.tujuan) {
      setSalah(true);
      return;
    }
    const baru: Visitasi = {
      id: idBaru("visitasi"),
      pesantrenId: form.pesantren,
      tanggal: form.tanggal,
      tujuan: form.tujuan,
      tim: form.tim.trim() ? form.tim.split(",").map((item) => item.trim()).filter(Boolean) : [name],
      status: "terjadwal",
    };
    updatePantauan((current) => ({ ...current, visitasiBaru: [...current.visitasiBaru, baru] }));
    toast.success(`Visitasi ke ${pilotById(form.pesantren)?.nama ?? "pesantren"} dijadwalkan ${formatDateId(form.tanggal)}.`, {
      description: "Pimpinan pesantren menerima pemberitahuan jadwalnya.",
    });
    setJadwal(false);
    resetJadwal();
  };

  const simpanHasil = () => {
    if (!dicatat) return;
    if (!hasil.trim()) {
      setSalah(true);
      return;
    }
    const pesantren = pilotById(dicatat.pesantrenId);
    // Prototipe: titik perangkat dicontohkan beberapa puluh meter dari titik pesantren.
    const titik = pesantren ? { lat: pesantren.koordinat.lat + 0.0004, lng: pesantren.koordinat.lng + 0.0003 } : { lat: 0, lng: 0 };
    const jarakM = pesantren ? jarakKm(pesantren.koordinat, titik) * 1000 : 0;
    updatePantauan((current) => ({
      ...current,
      visitasi: {
        ...current.visitasi,
        [dicatat.id]: { status: "selesai", catatan: hasil.trim(), stempel: { at: DEMO_NOW_ISO, ...titik, akurasiM: 15, jarakM: Math.round(jarakM) } },
      },
    }));
    toast.success(`Hasil visitasi ${pesantren?.nama ?? ""} tersimpan dengan stempel waktu dan lokasi.`);
    setCatat(null);
    setHasil("");
    setSalah(false);
  };

  const columns: ColumnDef<Visitasi, unknown>[] = [
    {
      id: "tanggal",
      header: "Tanggal",
      accessorFn: (row) => row.tanggal,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="whitespace-nowrap font-medium">{formatDateId(row.original.tanggal)}</p>
          <p className="text-xs text-muted-foreground">{TUJUAN[row.original.tujuan]}</p>
        </div>
      ),
    },
    {
      id: "pesantren",
      header: "Pesantren",
      accessorFn: (row) => pilotById(row.pesantrenId)?.nama ?? "",
      cell: ({ row }) => {
        const pesantren = pilotById(row.original.pesantrenId);
        return pesantren ? <PesantrenLink row={pesantren} showKabko={wilayah.level !== "kabko"} /> : "—";
      },
    },
    { id: "tim", header: "Tim", meta: { hideOnMobile: true }, cell: ({ row }) => <span className="text-xs">{row.original.tim.join(", ")}</span> },
    {
      id: "status",
      header: "Status",
      accessorFn: (row) => row.status,
      cell: ({ row }) => <Badge variant={row.original.status === "selesai" ? "success" : "info"}>{row.original.status === "selesai" ? "Selesai" : "Terjadwal"}</Badge>,
    },
    {
      id: "stempel",
      header: "Stempel Waktu dan Lokasi",
      cell: ({ row }) => {
        const stempel = row.original.stempel;
        if (!stempel) return <span className="text-xs text-muted-foreground">Dicatat saat hasil disimpan di lokasi</span>;
        const diLokasi = stempel.jarakM <= RADIUS_VISITASI_M;
        return (
          <div className="space-y-1 text-xs">
            <p className="tabular-nums">{formatDateId(stempel.at, true)}</p>
            <p className="tabular-nums text-muted-foreground">
              {stempel.lat.toFixed(4)}, {stempel.lng.toFixed(4)} (±{formatNumber(stempel.akurasiM)} m)
            </p>
            <Badge variant={diLokasi ? "success" : "warning"}>
              {diLokasi ? `Di lokasi, ${teksJarak(stempel.jarakM)} dari titik pesantren` : `Di luar radius, ${teksJarak(stempel.jarakM)}`}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) =>
        bolehUbah && row.original.status === "terjadwal" ? (
          <Button type="button" size="xs" variant="outline" onClick={() => setCatat(row.original.id)}>
            Catat hasil
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <Alert tone="muted" size="sm" description="Visitasi luring (PR-10, Rilis 3): catatan hasil disimpan dengan stempel waktu dan lokasi perangkat sebagai bukti kunjungan." action={<FeatureTag ids={["PR-10"]} />} />
      <section className="space-y-3">
        <SectionHeader
          title="Jadwal dan Catatan Visitasi"
          description={bolehUbah ? akhiriKalimat(`Tim PRA ${wilayah.instansi}: ${formatNameList(TIM_PRA_BOGOR, TIM_PRA_BOGOR.length)}`) : "Dijadwalkan Kankemenag; Ditjen memantau seluruh wilayah pilot."}
          count={daftar.length}
          actions={
            bolehUbah ? (
              <Button type="button" size="sm" onClick={() => setJadwal(true)}>
                <CalendarIcon size={16} />
                Jadwalkan visitasi
              </Button>
            ) : null
          }
        />
        <DataTable label="Jadwal dan catatan visitasi" columns={columns} data={daftar} searchPlaceholder="Cari pesantren…" emptyText="Belum ada visitasi." renderRowNote={(row) => (row.catatan ? <p className="text-xs text-muted-foreground">Catatan: {row.catatan}</p> : null)} />
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPinIcon size={14} />
          Disebut di lokasi bila titik perangkat paling jauh {formatNumber(RADIUS_VISITASI_M)} m dari titik pesantren.
        </p>
      </section>

      <FormDialog
        open={jadwal}
        onOpenChange={(next) => {
          setJadwal(next);
          if (!next) resetJadwal();
        }}
        title="Jadwalkan visitasi"
        submitLabel="Jadwalkan"
        onSubmit={simpanJadwal}
      >
        <div className="space-y-4">
          <SelectField
            id="visitasi-pesantren"
            label="Pesantren"
            value={form.pesantren}
            onChange={(value: string) => setForm((current) => ({ ...current, pesantren: value }))}
            options={wilayah.rows.map((row) => ({ value: row.id, label: row.nama }))}
            required
            error={salah && !form.pesantren ? "Pilih pesantren." : undefined}
          />
          <DateField
            id="visitasi-tanggal"
            label="Tanggal"
            value={form.tanggal}
            onChange={(value) => setForm((current) => ({ ...current, tanggal: value }))}
            minDate={minDate}
            required
            error={salah && !form.tanggal ? "Pilih tanggal." : undefined}
          />
          <SelectField
            id="visitasi-tujuan"
            label="Tujuan"
            value={form.tujuan}
            onChange={(value: TujuanVisitasi) => setForm((current) => ({ ...current, tujuan: value }))}
            options={(Object.keys(TUJUAN) as TujuanVisitasi[]).map((key) => ({ value: key, label: TUJUAN[key] }))}
            required
            error={salah && !form.tujuan ? "Pilih tujuan." : undefined}
          />
          <TextField
            id="visitasi-tim"
            label="Tim"
            value={form.tim}
            onChange={(value) => setForm((current) => ({ ...current, tim: value }))}
            maxLength={200}
            hint="Pisahkan nama dengan koma. Kosong berarti Anda sendiri."
          />
        </div>
      </FormDialog>

      <FormDialog
        open={!!dicatat}
        onOpenChange={(next) => {
          if (next) return;
          setCatat(null);
          setHasil("");
          setSalah(false);
        }}
        title={`Catat hasil visitasi ${dicatat ? (pilotById(dicatat.pesantrenId)?.nama ?? "") : ""}`}
        description="Waktu dan lokasi perangkat dicatat otomatis saat menyimpan. Mode prototipe memakai titik contoh di sekitar pesantren."
        submitLabel="Simpan dengan stempel"
        onSubmit={simpanHasil}
      >
        <TextAreaField
          id="visitasi-hasil"
          label="Catatan hasil"
          value={hasil}
          onChange={setHasil}
          required
          maxLength={1000}
          rows={5}
          placeholder="Bukti yang diperiksa, temuan, dan tindak lanjut. Jangan menulis identitas santri atau isi kasus."
          error={salah && !hasil.trim() ? "Tulis catatan hasil visitasi." : undefined}
        />
      </FormDialog>
    </>
  );
}
