"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { HeartIcon, MosqueIcon, PlusIcon, UsersIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { DateField, SelectField, TextField } from "@/components/form";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { FormDialog } from "@/components/ui/form-dialog";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Timeline } from "@/components/ui/timeline";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, demoNow } from "@/lib/himayah/clock";
import { KAPASITAS_PENDAMPING, PASANGAN_SAHABAT, type PasanganSahabat, type PilotPesantren } from "@/lib/himayah/demo/wilayah";
import { formatDateId } from "@/lib/formatters";
import { formatJarak, jarakKm, useWilayah } from "@/components/features/pantauan/model";
import { idBaru, updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";
import { CakupanNote, LevelBadge, PesantrenLink } from "@/components/features/pantauan/shared";

const STATUS = {
  diusulkan: { label: "Diusulkan", tone: "warning" },
  berjalan: { label: "Berjalan", tone: "success" },
  selesai: { label: "Selesai", tone: "done" },
} as const;

interface BarisPasangan extends PasanganSahabat {
  pendamping: PilotPesantren;
  didampingi: PilotPesantren;
  jarak: number;
}

/** Pesantren Sahabat (PR-8, Rilis 3): pesantren level 4–5 mendampingi pesantren level 1–2 terdekat. */
export function PesantrenSahabatPage() {
  return (
    <RoleGate route="/pantauan/pesantren-sahabat">
      <PesantrenSahabatContent />
    </RoleGate>
  );
}

function PesantrenSahabatContent() {
  const { role } = useCurrentUser();
  const wilayah = useWilayah();
  const { pasanganBaru, kegiatanBaru } = usePantauan();
  const [usul, setUsul] = useState<string | null>(null);
  const [dibuka, setDibuka] = useState<string | null>(null);
  const bolehUsul = role === "kankemenag" || role === "kanwil";

  const byId = useMemo(() => new Map(wilayah.rows.map((row) => [row.id, row])), [wilayah.rows]);
  const pasangan = useMemo<BarisPasangan[]>(
    () =>
      [...PASANGAN_SAHABAT, ...pasanganBaru].flatMap((item) => {
        const pendamping = byId.get(item.pendampingId);
        const didampingi = byId.get(item.didampingiId);
        if (!pendamping || !didampingi) return [];
        return [{ ...item, kegiatan: [...item.kegiatan, ...(kegiatanBaru[item.id] ?? [])], pendamping, didampingi, jarak: jarakKm(pendamping.koordinat, didampingi.koordinat) }];
      }),
    [byId, pasanganBaru, kegiatanBaru]
  );
  const berpasangan = new Set(pasangan.map((item) => item.didampingiId));
  const pendampingTersedia = wilayah.rows.filter((row) => row.levelAwal >= 4);
  const belum = wilayah.rows.filter((row) => row.levelAwal <= 2 && !berpasangan.has(row.id));
  const bebanPendamping = (id: string) => pasangan.filter((item) => item.pendampingId === id && item.status !== "selesai").length;
  const terdekat = (row: PilotPesantren) =>
    pendampingTersedia
      .filter((item) => bebanPendamping(item.id) < KAPASITAS_PENDAMPING)
      .map((item) => ({ item, jarak: jarakKm(item.koordinat, row.koordinat) }))
      .sort((a, b) => a.jarak - b.jarak)[0];
  const open = pasangan.find((item) => item.id === dibuka) ?? null;

  const columns: ColumnDef<BarisPasangan, unknown>[] = [
    {
      id: "pendamping",
      header: "Pendamping",
      accessorFn: (row) => `${row.pendamping.nama} ${row.didampingi.nama}`,
      cell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-2">
          <PesantrenLink row={row.original.pendamping} showKabko={wilayah.level !== "kabko"} />
          <LevelBadge level={row.original.pendamping.levelAwal} />
        </div>
      ),
    },
    {
      id: "didampingi",
      header: "Didampingi",
      accessorFn: (row) => row.didampingi.nama,
      cell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-2">
          <PesantrenLink row={row.original.didampingi} showKabko={wilayah.level !== "kabko"} />
          <LevelBadge level={row.original.didampingi.levelAwal} />
        </div>
      ),
    },
    { id: "jarak", header: "Jarak", accessorFn: (row) => row.jarak, meta: { headerAlign: "right", cellAlign: "right" }, cell: ({ row }) => <span className="tabular-nums">{formatJarak(row.original.jarak)}</span> },
    {
      id: "kegiatan",
      header: "Kegiatan Terakhir",
      meta: { hideOnMobile: true },
      cell: ({ row }) => {
        const last = [...row.original.kegiatan].sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0];
        return last ? (
          <div className="min-w-0 text-xs">
            <p>{last.judul}</p>
            <p className="text-muted-foreground">{formatDateId(last.tanggal)}</p>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Belum ada kegiatan</span>
        );
      },
    },
    { id: "status", header: "Status", accessorFn: (row) => row.status, cell: ({ row }) => <Badge variant={STATUS[row.original.status].tone}>{STATUS[row.original.status].label}</Badge> },
  ];

  return (
    <>
      <PageHeader
        title="Pesantren Sahabat"
        description="Pesantren level 4–5 mendampingi pesantren level 1–2 terdekat untuk menjalankan safeguarding."
        titleBadge={<FeatureTag ids={["PR-8"]} />}
        actions={
          bolehUsul ? (
            <Button type="button" onClick={() => (belum.length ? setUsul("") : toast.info("Semua pesantren level 1–2 di wilayah ini sudah berpasangan."))}>
              <PlusIcon size={16} />
              Usulkan pasangan
            </Button>
          ) : null
        }
      />
      <CakupanNote wilayah={wilayah} />
      <Alert
        tone="muted"
        size="sm"
        description={
          <>
            Level memakai level awal hasil impor sampai Ditjen menetapkan level lewat berita acara. Satu pendamping paling banyak mendampingi {KAPASITAS_PENDAMPING} pesantren
            sekaligus · <JuknisRef>Bab II E</JuknisRef>
          </>
        }
      />

      <StatGrid>
        <StatCard label="Pasangan Berjalan" value={pasangan.filter((item) => item.status === "berjalan").length} icon={HeartIcon} tone="success" />
        <StatCard label="Diusulkan" value={pasangan.filter((item) => item.status === "diusulkan").length} icon={UsersIcon} tone="warning" helper="Menunggu kesediaan kedua pimpinan" />
        <StatCard label="Level 1–2 Belum Berpasangan" value={belum.length} icon={MosqueIcon} tone={belum.length ? "warning" : "success"} />
        <StatCard label="Calon Pendamping Level 4–5" value={pendampingTersedia.length} icon={MosqueIcon} tone="info" />
      </StatGrid>

      <DataTable
        label="Pasangan Pesantren Sahabat"
        columns={columns}
        data={pasangan}
        searchPlaceholder="Cari pesantren…"
        onRowClick={(row) => setDibuka(row.id)}
        emptyText="Belum ada pasangan Pesantren Sahabat di wilayah ini."
      />

      <section className="space-y-3">
        <SectionHeader title="Belum Berpasangan" description="Pesantren level 1–2 dengan calon pendamping terdekat yang masih punya kapasitas." count={belum.length} />
        {belum.length ? (
          <ul className="divide-y divide-border/60 rounded-xl border border-border/60 bg-card">
            {belum.map((row) => {
              const calon = terdekat(row);
              return (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="flex min-w-0 flex-1 basis-64 flex-wrap items-center gap-2">
                    <PesantrenLink row={row} showKabko={wilayah.level !== "kabko"} />
                    <LevelBadge level={row.levelAwal} />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {calon ? `Terdekat: ${calon.item.nama}, ${formatJarak(calon.jarak)}` : "Belum ada pendamping level 4–5 yang berkapasitas di wilayah ini"}
                  </span>
                  {bolehUsul && calon ? (
                    <Button type="button" size="xs" variant="outline" onClick={() => setUsul(row.id)}>
                      Usulkan
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Semua pesantren level 1–2 di wilayah ini sudah berpasangan.</p>
        )}
      </section>

      {usul !== null ? (
        <UsulDialog
          awal={usul}
          kandidat={belum}
          pendamping={pendampingTersedia.filter((item) => bebanPendamping(item.id) < KAPASITAS_PENDAMPING)}
          onClose={() => setUsul(null)}
        />
      ) : null}

      <DetailDrawer open={!!open} onOpenChange={(next) => (next ? undefined : setDibuka(null))} title={open ? `${open.pendamping.nama} dan ${open.didampingi.nama}` : "Pesantren Sahabat"}>
        {open ? <RincianPasangan pasangan={open} bolehUbah={bolehUsul} /> : null}
      </DetailDrawer>
    </>
  );
}

function UsulDialog({ awal, kandidat, pendamping, onClose }: { awal: string; kandidat: PilotPesantren[]; pendamping: PilotPesantren[]; onClose: () => void }) {
  const [didampingi, setDidampingi] = useState(awal);
  const target = kandidat.find((row) => row.id === didampingi);
  const urut = target ? [...pendamping].sort((a, b) => jarakKm(a.koordinat, target.koordinat) - jarakKm(b.koordinat, target.koordinat)) : pendamping;
  const [pilihan, setPilihan] = useState("");
  const pendampingId = pilihan || urut[0]?.id || "";
  const [salah, setSalah] = useState(false);

  const simpan = () => {
    if (!didampingi || !pendampingId) {
      setSalah(true);
      return;
    }
    const nama = (id: string) => [...kandidat, ...pendamping].find((row) => row.id === id)?.nama ?? "";
    updatePantauan((current) => ({
      ...current,
      pasanganBaru: [...current.pasanganBaru, { id: idBaru("sahabat"), pendampingId, didampingiId: didampingi, status: "diusulkan", diusulkanAt: DEMO_NOW_ISO, kegiatan: [] }],
    }));
    toast.success(`Usulan ${nama(pendampingId)} mendampingi ${nama(didampingi)} dikirim ke kedua pimpinan pesantren.`);
    onClose();
  };

  return (
    <FormDialog open onOpenChange={(next) => (next ? undefined : onClose())} title="Usulkan pasangan" description="Pasangan aktif setelah kedua pimpinan pesantren menyatakan bersedia." submitLabel="Kirim usulan" onSubmit={simpan}>
      <div className="space-y-4">
        <SelectField
          id="sahabat-didampingi"
          label="Pesantren yang didampingi (level 1–2)"
          value={didampingi}
          onChange={(value: string) => {
            setDidampingi(value);
            setPilihan("");
          }}
          options={kandidat.map((row) => ({ value: row.id, label: `${row.nama} · level ${row.levelAwal}` }))}
          required
          error={salah && !didampingi ? "Pilih pesantren yang didampingi." : undefined}
        />
        <SelectField
          id="sahabat-pendamping"
          label="Pendamping (level 4–5)"
          value={pendampingId}
          onChange={(value: string) => setPilihan(value)}
          options={urut.map((row) => ({
            value: row.id,
            label: `${row.nama} · level ${row.levelAwal}${target ? ` · ${formatJarak(jarakKm(row.koordinat, target.koordinat))}` : ""}`,
          }))}
          required
          hint="Diurutkan dari yang terdekat; hanya pendamping yang masih punya kapasitas."
          error={salah && !pendampingId ? "Pilih pendamping." : undefined}
        />
      </div>
    </FormDialog>
  );
}

function RincianPasangan({ pasangan, bolehUbah }: { pasangan: BarisPasangan; bolehUbah: boolean }) {
  const [tanggal, setTanggal] = useState("");
  const [judul, setJudul] = useState("");
  const maxDate = demoNow();
  const kegiatan = [...pasangan.kegiatan].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const tambah = () => {
    if (!tanggal || !judul.trim()) {
      toast.error("Isi tanggal dan nama kegiatan.");
      return;
    }
    updatePantauan((current) => ({
      ...current,
      kegiatanBaru: { ...current.kegiatanBaru, [pasangan.id]: [...(current.kegiatanBaru[pasangan.id] ?? []), { tanggal, judul: judul.trim() }] },
    }));
    toast.success("Kegiatan pendampingan dicatat.");
    setTanggal("");
    setJudul("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={STATUS[pasangan.status].tone}>{STATUS[pasangan.status].label}</Badge>
        <span className="text-sm text-muted-foreground">
          Jarak {formatJarak(pasangan.jarak)} · diusulkan {formatDateId(pasangan.diusulkanAt)}
          {pasangan.mulai ? ` · mulai ${formatDateId(pasangan.mulai)}` : ""}
        </span>
      </div>
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Kegiatan</h3>
        {kegiatan.length ? (
          <Timeline items={kegiatan.map((item, index) => ({ id: `${item.tanggal}-${index}`, icon: HeartIcon, tone: "success", title: item.judul, meta: formatDateId(item.tanggal) }))} />
        ) : (
          <p className="text-xs text-muted-foreground">{pasangan.status === "diusulkan" ? "Kegiatan dicatat setelah pasangan berjalan." : "Belum ada kegiatan."}</p>
        )}
      </section>
      {bolehUbah && pasangan.status === "berjalan" ? (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Catat Kegiatan</h3>
          <DateField id="sahabat-kegiatan-tanggal" label="Tanggal" value={tanggal} onChange={setTanggal} maxDate={maxDate} />
          <TextField id="sahabat-kegiatan-judul" label="Kegiatan" value={judul} onChange={setJudul} maxLength={160} placeholder="Mis. pelatihan bersama pengasuh asrama" />
          <Button type="button" size="sm" variant="outline" onClick={tambah}>
            Simpan kegiatan
          </Button>
        </section>
      ) : null}
    </div>
  );
}
