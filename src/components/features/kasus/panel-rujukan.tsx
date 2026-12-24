"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SelectField, TextField } from "@/components/form";
import { LinkIcon, PlusIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormDialog } from "@/components/ui/form-dialog";
import type { CurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { ubahKasus } from "@/lib/himayah/demo-store";
import { LAYANAN_RUJUKAN, type LayananRujukanId } from "@/lib/himayah/juknis";
import { RUJUKAN_STATUS_LABEL, statusKasus, wajibRujuk, type Akses, type Kasus, type Rujukan, type RujukanStatus } from "@/lib/himayah/kasus";
import { LIMITS } from "./kasus-logic";
import { Muted } from "./kasus-shared";

/** Layanan yang dirujuk dari kasus. SAPA 129 dan Kemenag bukan tujuan rujukan: keduanya sudah di dalam alur. */
const LAYANAN = LAYANAN_RUJUKAN.filter((item) => item.id !== "sapa" && item.id !== "kemenag");

/** Nama nomor di sistem penerima, supaya UPTD PPA dan polisi tidak mencatat dua kali. */
function namaNomor(layanan: LayananRujukanId): string {
  if (layanan === "uptd") return "Nomor Simfoni PPA";
  if (layanan === "polisi") return "Nomor laporan polisi";
  return "Nomor atau catatan";
}

const LANJUT: Partial<Record<RujukanStatus, { ke: RujukanStatus; tombol: string }>> = {
  dikirim: { ke: "diterima", tombol: "Catat diterima" },
  diterima: { ke: "selesai", tombol: "Catat selesai" },
};

/** Rujukan ke UPTD PPA, polisi, dan layanan lain (PRD bagian 5, fitur 8). */
export function PanelRujukan({ kasus, akses, user }: { kasus: Kasus; akses: Akses; user: CurrentUser }) {
  const [menambah, setMenambah] = useState(false);
  const [diterima, setDiterima] = useState<Rujukan | null>(null);
  const [layanan, setLayanan] = useState<LayananRujukanId | "">("");
  const [nama, setNama] = useState("");
  const [nomor, setNomor] = useState("");
  const [errors, setErrors] = useState<{ layanan?: string; nama?: string; nomor?: string }>({});
  const ubah = akses.kerjakan && statusKasus(kasus) !== "selesai";
  const kurang = wajibRujuk(kasus)
    ? (["uptd", "polisi"] as const).filter((id) => !kasus.rujukan.some((item) => item.layanan === id) && !(id === "polisi" && kasus.pelindungan.aph?.at))
    : [];

  const tambah = () => {
    const next: typeof errors = {};
    if (!layanan) next.layanan = "Pilih layanannya.";
    if (!nama.trim()) next.nama = "Tulis nama lembaganya.";
    setErrors(next);
    if (Object.keys(next).length || !layanan) return;
    ubahKasus(
      kasus.id,
      (item) => ({ rujukan: [...item.rujukan, { id: `r-${item.rujukan.length + 1}-${Date.now()}`, layanan, nama: nama.trim(), dikirimAt: DEMO_NOW_ISO, status: "dikirim" }] }),
      { akunId: user.id, teks: `Dirujuk ke ${nama.trim()}.`, untuk: "inti" }
    );
    toast.success(`Rujukan ke ${nama.trim()} dicatat.`);
    setMenambah(false);
  };

  const majukan = (rujukan: Rujukan, isian: Partial<Rujukan>) => {
    const ke = LANJUT[rujukan.status]?.ke;
    if (!ke) return;
    ubahKasus(
      kasus.id,
      (item) => ({ rujukan: item.rujukan.map((entry) => (entry.id === rujukan.id ? { ...entry, ...isian, status: ke } : entry)) }),
      { akunId: user.id, teks: `Rujukan ${rujukan.nama} ${ke === "diterima" ? "diterima" : "selesai"}.`, untuk: "inti" }
    );
    toast.success(`Rujukan ${rujukan.nama} ${ke === "diterima" ? "diterima" : "selesai"}.`);
  };

  const terima = () => {
    if (!diterima) return;
    if (diterima.layanan === "uptd" && !nomor.trim()) {
      setErrors({ nomor: "Tulis nomor Simfoni supaya kasusnya tidak dicatat dua kali." });
      return;
    }
    majukan(diterima, { nomor: nomor.trim() || undefined, petugas: user.name });
    setDiterima(null);
  };

  return (
    <Card>
      <CardHeading
        title="Rujukan"
        description="Penerima bekerja di sistemnya sendiri. Di sini cukup status dan nomornya."
        actions={
          ubah ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setLayanan("");
                setNama("");
                setErrors({});
                setMenambah(true);
              }}
            >
              <PlusIcon size={18} />
              Tambah rujukan
            </Button>
          ) : null
        }
      />
      <CardContent className="space-y-3">
        {kurang.length ? (
          <Alert
            tone="danger"
            title={`Belum dirujuk ke ${kurang.map((id) => (id === "uptd" ? "UPTD PPA" : "polisi")).join(" dan ")}`}
            description="Dugaan pidana dirujuk paling lambat 3&nbsp;×&nbsp;24&nbsp;jam sejak laporan diterima. Tahap Nilai tidak bisa selesai sebelum ini dicatat."
          />
        ) : null}
        {kasus.rujukan.length ? (
          <ul className="divide-y divide-border border-t border-border">
            {kasus.rujukan.map((rujukan) => {
              const status = RUJUKAN_STATUS_LABEL[rujukan.status];
              const lanjut = LANJUT[rujukan.status];
              return (
                <li key={rujukan.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0 space-y-0.5">
                    <p className="flex flex-wrap items-center gap-2.5 text-base font-semibold">
                      {rujukan.nama}
                      <Badge variant={status.tone}>{status.label}</Badge>
                    </p>
                    <Muted>
                      {[`Dikirim ${formatDateId(rujukan.dikirimAt, true)}`, rujukan.nomor ? `${namaNomor(rujukan.layanan)} ${rujukan.nomor}` : null, rujukan.petugas].filter(Boolean).join(" · ")}
                    </Muted>
                  </div>
                  {ubah && lanjut ? (
                    <Button
                      type="button"
                      size="sm"
                      variant={rujukan.status === "dikirim" ? "default" : "outline"}
                      onClick={() => {
                        if (rujukan.status !== "dikirim") {
                          majukan(rujukan, {});
                          return;
                        }
                        setNomor("");
                        setErrors({});
                        setDiterima(rujukan);
                      }}
                    >
                      {rujukan.status === "dikirim" && rujukan.layanan === "uptd" && user.kind === "pppa" ? "Terima rujukan" : lanjut.tombol}
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={LinkIcon}>{kasus.jalur === "ringan" ? "Belum ada rujukan. Jalur ringan tidak wajib dirujuk." : "Belum ada rujukan."}</EmptyState>
        )}
      </CardContent>

      <FormDialog open={menambah} onOpenChange={setMenambah} title="Tambah rujukan" onSubmit={tambah}>
        <SelectField
          id="rujukan-layanan"
          label="Layanan"
          value={layanan}
          onChange={(value) => {
            setLayanan(value);
            setErrors((current) => ({ ...current, layanan: undefined }));
          }}
          options={LAYANAN.map((item) => ({ value: item.id, label: item.title }))}
          required
          error={errors.layanan}
          hint={LAYANAN.find((item) => item.id === layanan)?.fungsi}
        />
        <TextField
          id="rujukan-nama"
          label="Nama lembaga"
          value={nama}
          onChange={(value) => {
            setNama(value);
            setErrors((current) => ({ ...current, nama: undefined }));
          }}
          required
          error={errors.nama}
          placeholder="Mis. Unit PPA Polres Bogor"
          maxLength={LIMITS.singkat}
        />
      </FormDialog>

      <FormDialog open={diterima !== null} onOpenChange={(open) => !open && setDiterima(null)} title={`Rujukan ${diterima?.nama ?? ""} diterima`} onSubmit={terima}>
        <TextField
          id="rujukan-nomor"
          label={diterima ? namaNomor(diterima.layanan) : "Nomor"}
          value={nomor}
          onChange={(value) => {
            setNomor(value);
            setErrors({});
          }}
          required={diterima?.layanan === "uptd"}
          error={errors.nomor}
          maxLength={LIMITS.singkat}
        />
      </FormDialog>
    </Card>
  );
}
