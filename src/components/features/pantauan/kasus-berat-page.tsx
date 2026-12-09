"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CheckCircleIcon, ClockIcon, CommentIcon, FileWarningIcon, InboxIcon, LockIcon } from "@/components/icons";
import { DueBadge } from "@/components/features/himayah/deadline-badge";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { TextAreaField } from "@/components/form";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { STATUS_HUKUM_LABEL, TERLAPOR_LABEL } from "@/lib/himayah/cases";
import { KUALIFIKASI } from "@/lib/himayah/juknis";
import { formatDateId, formatNumber } from "@/lib/formatters";
import { useLaporanBerat, type ItemLaporanBerat } from "@/components/features/pantauan/data-hooks";
import { LAYANAN_SINGKAT, useWilayah } from "@/components/features/pantauan/model";
import { updatePantauan, usePantauan, type Telaah } from "@/components/features/pantauan/pantauan-store";
import { CakupanNote } from "@/components/features/pantauan/shared";

type StatusKotak = "baru" | "ditelaah" | "klarifikasi" | "ditunggu";

const STATUS_KOTAK: Record<StatusKotak, { label: string; tone: "severe" | "success" | "warning" | "muted" }> = {
  baru: { label: "Belum ditelaah", tone: "severe" },
  ditelaah: { label: "Ditelaah", tone: "success" },
  klarifikasi: { label: "Klarifikasi diminta", tone: "warning" },
  ditunggu: { label: "Belum masuk", tone: "muted" },
};

const JENIS_LABEL = { kejadian: "Kejadian", perkembangan: "Perkembangan", akhir: "Akhir" } as const;

const BATAS_PERTANYAAN = 500;

interface BarisKotak extends ItemLaporanBerat {
  status: StatusKotak;
  telaah?: Telaah;
}

/** Laporan kasus berat (LP-13, juknis Bab VIII C4): hanya nomor kasus atau inisial, tanpa uraian peristiwa. */
export function KasusBeratPage() {
  return (
    <RoleGate route="/pantauan/kasus-berat">
      <KasusBeratContent />
    </RoleGate>
  );
}

function KasusBeratContent() {
  const { role, name } = useCurrentUser();
  const wilayah = useWilayah();
  const items = useLaporanBerat(wilayah);
  const { telaah, pengingat } = usePantauan();
  const [saringan, setSaringan] = useState<FilterValue<StatusKotak>>(FILTER_ALL);
  const [bagian, setBagian] = useState<FilterValue<string>>(FILTER_ALL);
  const [openId, setOpenId] = useState<string | null>(null);
  const [klarifikasiId, setKlarifikasiId] = useState<string | null>(null);
  const [pertanyaan, setPertanyaan] = useState("");
  const [ingatkanId, setIngatkanId] = useState<string | null>(null);
  const tampilInisial = role === "kankemenag";

  const rows = useMemo<BarisKotak[]>(
    () =>
      items
        .map((item) => {
          const entry = telaah[`${role}:${item.id}`];
          const status: StatusKotak = !item.kiriman.sentAt ? "ditunggu" : (entry?.status ?? "baru");
          return { ...item, status, telaah: entry };
        })
        .sort((a, b) => Date.parse(b.kiriman.sentAt ?? b.kiriman.dueAt) - Date.parse(a.kiriman.sentAt ?? a.kiriman.dueAt)),
    [items, telaah, role]
  );
  const hitung = (status: StatusKotak) => rows.filter((row) => row.status === status).length;
  const tampil = rows.filter(
    (row) => (saringan === FILTER_ALL || row.status === saringan) && (bagian === FILTER_ALL || row.pesantren.kabko === bagian || row.pesantren.provinsiKode === bagian)
  );
  const open = rows.find((row) => row.id === openId) ?? null;
  const klarifikasi = rows.find((row) => row.id === klarifikasiId) ?? null;
  const ingatkan = rows.find((row) => row.id === ingatkanId) ?? null;
  const diterima = rows.filter((row) => row.kiriman.sentAt).length;

  const setTelaah = (row: BarisKotak, value: Telaah) => updatePantauan((current) => ({ ...current, telaah: { ...current.telaah, [`${role}:${row.id}`]: value } }));
  const tandaiDitelaah = (row: BarisKotak) => {
    setTelaah(row, { status: "ditelaah", at: DEMO_NOW_ISO, oleh: name });
    toast.success(`Laporan ${row.kasus.caseId} dari ${row.pesantren.nama} ditandai ditelaah.`);
  };
  const saring = (status: StatusKotak) => setSaringan((current) => (current === status ? FILTER_ALL : status));

  const columns: ColumnDef<BarisKotak, unknown>[] = [
    {
      id: "nomor",
      header: "Nomor Kasus",
      accessorFn: (row) => `${row.kasus.caseId} ${row.pesantren.nama}`,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="font-medium tabular-nums">{row.original.kasus.caseId}</p>
          <p className="text-xs text-muted-foreground">{row.original.pengirim}</p>
        </div>
      ),
    },
    {
      id: "wilayah",
      header: wilayah.level === "kabko" ? "Kecamatan" : "Kab/Kota",
      accessorFn: (row) => (wilayah.level === "kabko" ? row.pesantren.kecamatan : row.pesantren.kabko),
      meta: { hideOnMobile: true },
    },
    {
      id: "jenis",
      header: "Laporan",
      accessorFn: (row) => row.kiriman.judul,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p>{JENIS_LABEL[row.original.kiriman.jenis]}</p>
          <p className="text-xs text-muted-foreground">{row.original.kiriman.judul}</p>
        </div>
      ),
    },
    {
      id: "kualifikasi",
      header: "Kualifikasi",
      accessorFn: (row) => row.kasus.kualifikasi,
      cell: ({ row }) => <span className="text-sm">{KUALIFIKASI.find((item) => item.id === row.original.kasus.kualifikasi)?.title}</span>,
    },
    {
      id: "masuk",
      header: "Masuk",
      accessorFn: (row) => Date.parse(row.kiriman.sentAt ?? row.kiriman.dueAt),
      cell: ({ row }) =>
        row.original.kiriman.sentAt ? (
          <div className="min-w-0">
            <p className="whitespace-nowrap">{formatDateId(row.original.kiriman.sentAt, true)}</p>
            {Date.parse(row.original.kiriman.sentAt) > Date.parse(row.original.kiriman.dueAt) ? (
              <Badge variant="warning">Terlambat</Badge>
            ) : (
              <span className="text-xs text-muted-foreground">Tepat waktu</span>
            )}
          </div>
        ) : (
          <DueBadge dueAt={row.original.kiriman.dueAt} />
        ),
    },
    {
      id: "status",
      header: "Status",
      accessorFn: (row) => row.status,
      cell: ({ row }) => <Badge variant={STATUS_KOTAK[row.original.status].tone}>{STATUS_KOTAK[row.original.status].label}</Badge>,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) =>
        row.original.status === "ditunggu" ? (
          row.original.terlambat ? (
            <Button type="button" size="xs" variant="outline" onClick={() => setIngatkanId(row.original.id)}>
              Ingatkan
            </Button>
          ) : null
        ) : row.original.status === "baru" ? (
          <Button type="button" size="xs" variant="outline" onClick={() => tandaiDitelaah(row.original)}>
            Tandai ditelaah
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeader
        title="Laporan Kasus Berat"
        description="Laporan kejadian dan perkembangan pelanggaran berat dan dugaan tindak pidana, paling lama 7 hari kerja. Hanya nomor kasus atau inisial; isi kasus tetap di pesantren."
        titleBadge={<FeatureTag ids={["LP-13"]} />}
      />
      <CakupanNote wilayah={wilayah} />
      <Alert
        tone="info"
        icon={LockIcon}
        size="sm"
        description={
          <>
            Isi laporan: nomor kasus, {tampilInisial ? "inisial, " : ""}kualifikasi, tindakan, rujukan, dan status hukum. Uraian peristiwa dan identitas tidak dikirim
            (PRD bagian 3 dan 8).{tampilInisial ? "" : " Kanwil dan Ditjen menerima nomor kasus tanpa inisial korban."} <JuknisRef>Bab VIII C4</JuknisRef>
          </>
        }
      />

      <StatGrid>
        <StatCard label="Laporan Diterima" value={diterima} icon={InboxIcon} tone="info" />
        <StatCard
          label="Belum Ditelaah"
          value={hitung("baru")}
          icon={FileWarningIcon}
          tone={hitung("baru") ? "severe" : "success"}
          onClick={hitung("baru") ? () => saring("baru") : undefined}
          active={saringan === "baru"}
        />
        <StatCard
          label="Klarifikasi Diminta"
          value={hitung("klarifikasi")}
          icon={CommentIcon}
          tone="warning"
          onClick={hitung("klarifikasi") ? () => saring("klarifikasi") : undefined}
          active={saringan === "klarifikasi"}
        />
        <StatCard
          label="Belum Masuk"
          value={hitung("ditunggu")}
          icon={ClockIcon}
          tone={rows.some((row) => row.terlambat) ? "danger" : "muted"}
          helper={`${formatNumber(rows.filter((row) => row.terlambat).length)} lewat batas 7 hari kerja`}
          onClick={hitung("ditunggu") ? () => saring("ditunggu") : undefined}
          active={saringan === "ditunggu"}
        />
      </StatGrid>

      <DataTable
        label="Kotak masuk laporan kasus berat"
        columns={columns}
        data={tampil}
        searchPlaceholder="Cari nomor kasus atau pesantren…"
        onRowClick={(row) => setOpenId(row.id)}
        onResetFilters={
          saringan !== FILTER_ALL || bagian !== FILTER_ALL
            ? () => {
                setSaringan(FILTER_ALL);
                setBagian(FILTER_ALL);
              }
            : undefined
        }
        emptyText="Belum ada laporan kasus berat di wilayah ini."
        filters={
          <>
            <FilterSelect
              value={saringan}
              onChange={setSaringan}
              options={(Object.keys(STATUS_KOTAK) as StatusKotak[]).map((key) => ({ value: key, label: STATUS_KOTAK[key].label }))}
              allLabel="Semua status"
              label="Status"
            />
            {wilayah.bagian.length ? (
              <FilterSelect
                value={bagian}
                onChange={setBagian}
                options={wilayah.bagian.map((item) => ({ value: item.id, label: item.nama }))}
                allLabel={wilayah.level === "nasional" ? "Semua provinsi" : "Semua kab/kota"}
                label={wilayah.bagianJudul ?? "Wilayah"}
              />
            ) : null}
          </>
        }
      />

      <DetailDrawer open={!!open} onOpenChange={(next) => (next ? undefined : setOpenId(null))} title={open ? `Laporan ${open.kasus.caseId}` : "Laporan kasus berat"}>
        {open ? (
          <RincianLaporan
            row={open}
            tampilInisial={tampilInisial}
            onTelaah={() => tandaiDitelaah(open)}
            onKlarifikasi={() => setKlarifikasiId(open.id)}
            onIngatkan={() => setIngatkanId(open.id)}
          />
        ) : null}
      </DetailDrawer>

      <FormDialog
        open={!!klarifikasi}
        onOpenChange={(next) => {
          if (next) return;
          setKlarifikasiId(null);
          setPertanyaan("");
        }}
        title="Minta klarifikasi"
        description={klarifikasi ? `Ke pimpinan ${klarifikasi.pesantren.nama} untuk laporan ${klarifikasi.kasus.caseId}. Jangan meminta identitas korban atau rincian peristiwa.` : undefined}
        submitLabel="Kirim permintaan"
        onSubmit={() => {
          if (!klarifikasi) return;
          if (!pertanyaan.trim()) {
            toast.error("Tulis hal yang perlu diklarifikasi.");
            return;
          }
          setTelaah(klarifikasi, { status: "klarifikasi", at: DEMO_NOW_ISO, oleh: name, pertanyaan: pertanyaan.trim() });
          toast.success(`Permintaan klarifikasi dikirim ke ${klarifikasi.pengirim}.`, { description: "Notifikasi email dan WhatsApp tidak memuat nomor atau rincian kasus." });
          setKlarifikasiId(null);
          setPertanyaan("");
        }}
      >
        <TextAreaField
          id="klarifikasi-pertanyaan"
          label="Hal yang perlu diklarifikasi"
          value={pertanyaan}
          onChange={setPertanyaan}
          required
          maxLength={BATAS_PERTANYAAN}
          rows={4}
          placeholder="Mis. apakah korban sudah dirujuk ke UPTD PPA, atau kapan pemeriksaan internal selesai"
        />
      </FormDialog>

      <ConfirmDialog
        open={!!ingatkan}
        onOpenChange={(next) => (next ? undefined : setIngatkanId(null))}
        title="Ingatkan pimpinan pesantren?"
        description={
          ingatkan
            ? `${ingatkan.kiriman.judul} ${ingatkan.kasus.caseId} dari ${ingatkan.pesantren.nama} belum masuk; batasnya ${formatDateId(ingatkan.kiriman.dueAt, true)}. Pengingat tidak memuat rincian kasus.`
            : undefined
        }
        confirmLabel="Kirim pengingat"
        onConfirm={() => {
          if (!ingatkan) return;
          updatePantauan((current) => ({ ...current, pengingat: { ...current.pengingat, [`berat:${role}:${ingatkan.id}`]: DEMO_NOW_ISO } }));
          toast.success(`Pengingat dikirim ke pimpinan ${ingatkan.pesantren.nama}.`);
          setIngatkanId(null);
        }}
      />
      {Object.keys(pengingat).some((key) => key.startsWith(`berat:${role}:`)) ? (
        <p className="text-xs text-muted-foreground">
          Pengingat terkirim:{" "}
          {Object.entries(pengingat)
            .filter(([key]) => key.startsWith(`berat:${role}:`))
            .map(([key, at]) => `${rows.find((row) => `berat:${role}:${row.id}` === key)?.kasus.caseId ?? "laporan"} (${formatDateId(at, true)})`)
            .join(", ")}
        </p>
      ) : null}
    </>
  );
}

function RincianLaporan({
  row,
  tampilInisial,
  onTelaah,
  onKlarifikasi,
  onIngatkan,
}: {
  row: BarisKotak;
  tampilInisial: boolean;
  onTelaah: () => void;
  onKlarifikasi: () => void;
  onIngatkan: () => void;
}) {
  const kasus = row.kasus;
  const hukum: TimelineItem[] = (kasus.statusHukum ?? []).map((item, index) => ({
    id: `${item.tahap}-${index}`,
    icon: CheckCircleIcon,
    tone: "info",
    title: STATUS_HUKUM_LABEL[item.tahap],
    meta: formatDateId(item.at),
  }));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={STATUS_KOTAK[row.status].tone}>{STATUS_KOTAK[row.status].label}</Badge>
        <Badge variant="muted">{row.kiriman.judul}</Badge>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <InfoRow label="Nomor Kasus" value={kasus.caseId} copyValue={kasus.caseId} />
        <InfoRow label="Pengirim" value={row.pengirim} helper={`${row.pesantren.nama} · ${row.pesantren.kabko}`} />
        <InfoRow label="Kualifikasi" value={KUALIFIKASI.find((item) => item.id === kasus.kualifikasi)?.title ?? kasus.kualifikasi} />
        <InfoRow
          label="Terlapor"
          value={tampilInisial ? kasus.terlapor.inisial : TERLAPOR_LABEL[kasus.terlapor.kedudukan]}
          helper={tampilInisial ? TERLAPOR_LABEL[kasus.terlapor.kedudukan] : "Inisial tidak diteruskan ke Kanwil dan Ditjen"}
        />
        {tampilInisial ? <InfoRow label="Korban" value={kasus.korbanInisial} helper="Inisial saja (Bab VIII D4)" /> : null}
        <InfoRow
          label={row.kiriman.sentAt ? "Diterima" : "Batas"}
          value={formatDateId(row.kiriman.sentAt ?? row.kiriman.dueAt, true)}
          helper={row.kiriman.sentAt ? `Batas ${formatDateId(row.kiriman.dueAt, true)}` : "Belum masuk"}
        />
      </div>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Tindakan</h3>
        {kasus.tindakan.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {kasus.tindakan.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">Belum ada tindakan yang dilaporkan.</p>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Rujukan</h3>
        {kasus.rujukan.length ? (
          <ul className="flex flex-wrap gap-2">
            {kasus.rujukan.map((item, index) => (
              <li key={`${item.layanan}-${index}`}>
                <Badge variant={item.status === "selesai" ? "done" : item.status === "diterima" ? "success" : "info"}>
                  {LAYANAN_SINGKAT[item.layanan]}: {item.status}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">Tidak ada rujukan luar.</p>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Status Hukum</h3>
        {hukum.length ? <Timeline items={hukum} /> : <p className="text-xs text-muted-foreground">Tidak diproses pidana atau belum dilaporkan ke kepolisian.</p>}
      </section>

      {row.telaah ? (
        <Alert
          tone={row.telaah.status === "klarifikasi" ? "warning" : "success"}
          size="sm"
          title={row.telaah.status === "klarifikasi" ? "Klarifikasi diminta" : "Sudah ditelaah"}
          description={`${row.telaah.oleh}, ${formatDateId(row.telaah.at, true)}${row.telaah.pertanyaan ? `: ${row.telaah.pertanyaan}` : ""}`}
        />
      ) : null}

      <div className="flex flex-wrap gap-2">
        {row.status === "ditunggu" ? (
          row.terlambat ? (
            <Button type="button" onClick={onIngatkan}>
              Ingatkan pimpinan pesantren
            </Button>
          ) : (
            <p className="text-xs text-muted-foreground">Laporan ini belum jatuh tempo; aksi tersedia sesudah laporan masuk.</p>
          )
        ) : (
          <>
            {row.status !== "ditelaah" ? (
              <Button type="button" onClick={onTelaah}>
                <CheckCircleIcon size={16} />
                Tandai ditelaah
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={onKlarifikasi}>
              <CommentIcon size={16} />
              Minta klarifikasi
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
