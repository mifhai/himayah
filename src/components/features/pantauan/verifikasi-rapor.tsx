"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { AwardIcon, StampIcon } from "@/components/icons";
import { RadioField, SelectField, TextAreaField } from "@/components/form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { Stepper } from "@/components/ui/stepper";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { TIM_PRA_BOGOR, pilotById, type PilotPesantren, type StatusVerifikasiLevel, type VerifikasiLevel } from "@/lib/himayah/demo/wilayah";
import { formatDateId, formatNameList, formatNumber } from "@/lib/formatters";
import { akhiriKalimat, type BagianWilayah, type Wilayah } from "@/components/features/pantauan/model";
import { updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";
import { LevelBadge, PesantrenLink } from "@/components/features/pantauan/shared";

const STATUS: Record<StatusVerifikasiLevel, { label: string; tone: "muted" | "success" | "warning" }> = {
  belum: { label: "Belum diverifikasi", tone: "muted" },
  sesuai: { label: "Sesuai", tone: "success" },
  koreksi: { label: "Usul koreksi", tone: "warning" },
};

const LEVEL_OPTIONS = [1, 2, 3, 4, 5].map((level) => ({ value: String(level), label: `Level ${level}` }));

export function RaporPraTab({ wilayah }: { wilayah: Wilayah }) {
  return wilayah.role === "ditjen" ? <RaporDitjen wilayah={wilayah} /> : <RaporKankemenag wilayah={wilayah} />;
}

function Alur({ ditetapkan }: { ditetapkan: boolean }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <Stepper
          label="Alur penetapan level PRA"
          active={ditetapkan ? "rapor" : "verifikasi"}
          steps={[
            { id: "impor", label: "Impor level awal", shortLabel: "Impor", hint: "PR-2", state: "completed" },
            { id: "verifikasi", label: "Verifikasi tim PRA Kankemenag", shortLabel: "Verifikasi", hint: "Keputusan 10", state: ditetapkan ? "completed" : "in_progress" },
            { id: "berita-acara", label: "Berita acara Ditjen", shortLabel: "Berita acara", hint: "Per siklus, keputusan 13", state: ditetapkan ? "completed" : "pending" },
            { id: "rapor", label: "Rapor PRA siklus 2027", shortLabel: "Rapor 2027", hint: "Sesudah instrumen versi 1", state: "pending" },
          ]}
        />
      </CardContent>
    </Card>
  );
}

function RaporKankemenag({ wilayah }: { wilayah: Wilayah }) {
  const { name } = useCurrentUser();
  const { verifikasiLevel, beritaAcara } = usePantauan();
  const [dibuka, setDibuka] = useState<string | null>(null);
  const [form, setForm] = useState<{ status: "sesuai" | "koreksi" | ""; usulan: string; alasan: string }>({ status: "", usulan: "", alasan: "" });
  const [salah, setSalah] = useState(false);
  const row = dibuka ? pilotById(dibuka) : undefined;
  const levelSekarang = (id: string) => wilayah.rows.find((item) => item.id === id)?.levelAwal ?? 0;

  const buka = (target: PilotPesantren) => {
    const current = verifikasiLevel[target.id];
    setForm({ status: current?.status === "belum" || !current ? "" : current.status, usulan: current?.usulan ? String(current.usulan) : "", alasan: current?.alasan ?? "" });
    setSalah(false);
    setDibuka(target.id);
  };

  const simpan = () => {
    if (!row) return;
    if (!form.status || (form.status === "koreksi" && (!form.usulan || !form.alasan.trim()))) {
      setSalah(true);
      return;
    }
    const value: VerifikasiLevel =
      form.status === "sesuai"
        ? { status: "sesuai", oleh: `Tim PRA ${wilayah.instansi} (${name})`, at: DEMO_NOW_ISO }
        : { status: "koreksi", usulan: Number(form.usulan), alasan: form.alasan.trim(), oleh: `Tim PRA ${wilayah.instansi} (${name})`, at: DEMO_NOW_ISO };
    updatePantauan((current) => ({ ...current, verifikasiLevel: { ...current.verifikasiLevel, [row.id]: value } }));
    toast.success(form.status === "sesuai" ? `Level awal ${row.nama} diverifikasi sesuai.` : `Usul koreksi level ${row.nama} dikirim ke Ditjen.`);
    setDibuka(null);
  };

  const columns: ColumnDef<PilotPesantren, unknown>[] = [
    { id: "nama", header: "Pesantren", accessorFn: (item) => item.nama, cell: ({ row: item }) => <PesantrenLink row={item.original} /> },
    { id: "level", header: "Level Awal", accessorFn: (item) => item.levelAwal, cell: ({ row: item }) => <LevelBadge level={item.original.levelAwal} /> },
    {
      id: "status",
      header: "Verifikasi",
      cell: ({ row: item }) => {
        const value = verifikasiLevel[item.original.id] ?? { status: "belum" as const };
        return (
          <div className="space-y-1">
            <Badge variant={STATUS[value.status].tone}>
              {value.status === "koreksi" ? `Usul level ${value.usulan ?? "—"}` : STATUS[value.status].label}
            </Badge>
            {value.at ? <span className="block text-xs text-muted-foreground">{formatDateId(value.at)}</span> : null}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row: item }) => (
        <Button type="button" size="xs" variant="outline" onClick={() => buka(item.original)}>
          {(verifikasiLevel[item.original.id]?.status ?? "belum") === "belum" ? "Verifikasi" : "Ubah"}
        </Button>
      ),
    },
  ];

  return (
    <>
      <Alur ditetapkan={!!beritaAcara} />
      <Alert
        tone="info"
        icon={AwardIcon}
        title="Rapor PRA siklus 2027 dibuka setelah Ditjen mengesahkan instrumen PRA versi 1 (keputusan 5)"
        description={`Sementara itu tim PRA Kankemenag memverifikasi level awal hasil impor terhadap dokumen penilaian PRA 2025. ${akhiriKalimat(`Tim: ${formatNameList(TIM_PRA_BOGOR, TIM_PRA_BOGOR.length)}`)}`}
      />
      <DataTable label="Verifikasi level awal" columns={columns} data={wilayah.rows} hideToolbar paginated={false} />

      <FormDialog
        open={!!row}
        onOpenChange={(next) => (next ? undefined : setDibuka(null))}
        title={`Verifikasi level awal ${row?.nama ?? ""}`}
        description={row ? `Level awal hasil impor: level ${levelSekarang(row.id)}. Periksa terhadap dokumen penilaian PRA 2025 dan, bila perlu, visitasi.` : undefined}
        submitLabel={form.status === "koreksi" ? "Kirim usul koreksi" : "Simpan verifikasi"}
        onSubmit={simpan}
      >
        <div className="space-y-4">
          <RadioField
            id="verifikasi-level-status"
            label="Hasil verifikasi"
            value={form.status}
            onChange={(value) => setForm((current) => ({ ...current, status: value }))}
            options={[
              { value: "sesuai", label: "Sesuai", description: "Level awal sesuai dokumen penilaian." },
              { value: "koreksi", label: "Usulkan koreksi", description: "Ditjen memutuskan koreksinya di berita acara." },
            ]}
            layout="stack"
            required
            error={salah && !form.status ? "Pilih hasil verifikasi." : undefined}
          />
          {form.status === "koreksi" ? (
            <>
              <SelectField
                id="verifikasi-level-usulan"
                label="Level yang diusulkan"
                value={form.usulan}
                onChange={(value: string) => setForm((current) => ({ ...current, usulan: value }))}
                options={LEVEL_OPTIONS.filter((option) => Number(option.value) !== (row ? levelSekarang(row.id) : 0))}
                required
                error={salah && !form.usulan ? "Pilih level yang diusulkan." : undefined}
              />
              <TextAreaField
                id="verifikasi-level-alasan"
                label="Alasan koreksi"
                value={form.alasan}
                onChange={(value) => setForm((current) => ({ ...current, alasan: value }))}
                required
                maxLength={500}
                rows={3}
                error={salah && !form.alasan.trim() ? "Tulis alasan koreksi." : undefined}
              />
            </>
          ) : null}
        </div>
      </FormDialog>
    </>
  );
}

interface BarisProvinsi {
  bagian: BagianWilayah;
  sesuai: number;
  koreksi: number;
  belum: number;
}

function RaporDitjen({ wilayah }: { wilayah: Wilayah }) {
  const { name } = useCurrentUser();
  const { verifikasiLevel, beritaAcara } = usePantauan();
  const [terbitkan, setTerbitkan] = useState(false);
  const [terima, setTerima] = useState<string | null>(null);
  const statusOf = (id: string) => verifikasiLevel[id]?.status ?? "belum";
  const data: BarisProvinsi[] = wilayah.bagian.map((bagian) => ({
    bagian,
    sesuai: bagian.rows.filter((row) => statusOf(row.id) === "sesuai").length,
    koreksi: bagian.rows.filter((row) => statusOf(row.id) === "koreksi").length,
    belum: bagian.rows.filter((row) => statusOf(row.id) === "belum").length,
  }));
  const sesuai = wilayah.rows.filter((row) => statusOf(row.id) === "sesuai");
  const usulan = wilayah.rows.filter((row) => statusOf(row.id) === "koreksi");
  const belum = wilayah.rows.filter((row) => statusOf(row.id) === "belum").length;
  const usulanDibuka = terima ? usulan.find((row) => row.id === terima) : undefined;

  const columns: ColumnDef<BarisProvinsi, unknown>[] = [
    { id: "nama", header: "Provinsi", accessorFn: (row) => row.bagian.nama, cell: ({ row }) => <span className="font-medium">{row.original.bagian.nama}</span> },
    { id: "pesantren", header: "Pesantren", accessorFn: (row) => row.bagian.rows.length, meta: { headerAlign: "right", cellAlign: "right" } },
    { id: "sesuai", header: "Sesuai", accessorFn: (row) => row.sesuai, meta: { headerAlign: "right", cellAlign: "right" } },
    { id: "koreksi", header: "Usul Koreksi", accessorFn: (row) => row.koreksi, meta: { headerAlign: "right", cellAlign: "right" } },
    { id: "belum", header: "Belum Diverifikasi", accessorFn: (row) => row.belum, meta: { headerAlign: "right", cellAlign: "right" } },
  ];

  return (
    <>
      <Alur ditetapkan={!!beritaAcara} />
      <DataTable label="Verifikasi level awal per provinsi" columns={columns} data={data} hideToolbar paginated={false} />

      {usulan.length ? (
        <Card>
          <CardHeading icon={AwardIcon} title="Usul Koreksi dari Kankemenag" description="Diputuskan Ditjen sebelum berita acara terbit" />
          <CardContent>
            <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
              {usulan.map((row) => {
                const value = verifikasiLevel[row.id];
                return (
                  <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1 basis-64">
                      <p className="text-sm font-medium">
                        {row.nama} · {row.kabko}: level {row.levelAwal} menjadi {value?.usulan ?? "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {value?.alasan} {value?.oleh ? `· ${value.oleh}` : ""}
                      </p>
                    </div>
                    <Button type="button" size="sm" variant="outline" onClick={() => setTerima(row.id)}>
                      Terima usulan
                    </Button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeading
          icon={StampIcon}
          title="Berita Acara Penetapan Level Awal"
          description="Penetapan per siklus lewat berita acara Ditjen, tanpa SK per pesantren (keputusan 13)"
          actions={
            beritaAcara ? (
              <Badge variant="success">Terbit</Badge>
            ) : (
              <Button type="button" size="sm" onClick={() => setTerbitkan(true)}>
                <StampIcon size={16} />
                Terbitkan berita acara
              </Button>
            )
          }
        />
        <CardContent className="space-y-3 text-sm">
          {beritaAcara ? (
            <p>
              Berita acara {beritaAcara.nomor} terbit {formatDateId(beritaAcara.at, true)} oleh {beritaAcara.oleh}, memuat {formatNumber(beritaAcara.jumlah)} pesantren. Pesantren
              lain masuk berita acara susulan.
            </p>
          ) : (
            <p>
              Siap dimuat: {formatNumber(sesuai.length)} pesantren yang levelnya diverifikasi sesuai. {formatNumber(usulan.length)} usul koreksi dan {formatNumber(belum)} belum
              diverifikasi masuk berita acara susulan.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Piagam digital ber-QR tersedia mulai level 3, dan pesantren boleh memilih tidak memajangnya (keputusan 13). Rapor PRA siklus 2027 menunggu pengesahan{" "}
            <TextLink href="/pengaturan/instrumen">instrumen PRA versi 1</TextLink>.
          </p>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={terbitkan}
        onOpenChange={setTerbitkan}
        title="Terbitkan berita acara?"
        description={`Berita acara penetapan level awal memuat ${formatNumber(sesuai.length)} pesantren yang levelnya diverifikasi sesuai. Berita acara yang terbit tidak bisa diubah; perbaikan lewat berita acara berikutnya.`}
        confirmLabel="Terbitkan"
        onConfirm={() => {
          updatePantauan((current) => ({ ...current, beritaAcara: { nomor: "BA-01/DJ.VI/PRA/XII/2026", at: DEMO_NOW_ISO, jumlah: sesuai.length, oleh: name } }));
          toast.success(`Berita acara terbit untuk ${formatNumber(sesuai.length)} pesantren.`);
          setTerbitkan(false);
        }}
      />

      <ConfirmDialog
        open={!!usulanDibuka}
        onOpenChange={(next) => (next ? undefined : setTerima(null))}
        title="Terima usul koreksi?"
        description={
          usulanDibuka
            ? `Level awal ${usulanDibuka.nama} berubah dari ${usulanDibuka.levelAwal} menjadi ${verifikasiLevel[usulanDibuka.id]?.usulan ?? "—"} dan siap dimuat di berita acara.`
            : undefined
        }
        confirmLabel="Terima"
        onConfirm={() => {
          if (!usulanDibuka) return;
          const level = verifikasiLevel[usulanDibuka.id]?.usulan;
          updatePantauan((current) => ({
            ...current,
            levelAwal: level ? { ...current.levelAwal, [usulanDibuka.id]: level } : current.levelAwal,
            verifikasiLevel: { ...current.verifikasiLevel, [usulanDibuka.id]: { status: "sesuai", oleh: `Diputus ${name} atas usul Kankemenag`, at: DEMO_NOW_ISO } },
          }));
          toast.success(`Level awal ${usulanDibuka.nama} dikoreksi menjadi level ${level ?? "—"}.`);
          setTerima(null);
        }}
      />
    </>
  );
}
