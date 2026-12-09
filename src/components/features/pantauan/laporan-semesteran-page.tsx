"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { BellIcon, ClockIcon, FileChartIcon, FileCheckIcon, MosqueIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO, formatDueIn } from "@/lib/himayah/clock";
import { SEMESTER_BERJALAN, type IsiSemesteran, type KualifikasiAtauBelum, type PilotPesantren, type StatusPilar } from "@/lib/himayah/demo/wilayah";
import { KUALIFIKASI, PILAR, type LayananRujukanId } from "@/lib/himayah/juknis";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";
import { LAYANAN_SINGKAT, samarkanKelompok, useWilayah, type BagianWilayah } from "@/components/features/pantauan/model";
import { updatePantauan, usePantauan } from "@/components/features/pantauan/pantauan-store";
import { CATATAN_SAMAR, CakupanNote, PesantrenLink, SelSamarText, SemesteranBadge, TafsirLaporan } from "@/components/features/pantauan/shared";

const URUT_KUALIFIKASI: KualifikasiAtauBelum[] = ["etik-ringan", "etik-berat", "pidana", "perundungan", "pelaku-anak", "belum"];
const URUT_LAYANAN: LayananRujukanId[] = ["kesehatan", "uptd", "polisi", "psikolog", "hukum", "lpsk", "kpai", "sapa", "kemenag"];
const PILAR_TONE: Record<StatusPilar, "success" | "warning" | "muted"> = { lengkap: "success", sebagian: "warning", belum: "muted" };

/** Laporan semesteran sisi penerima (IX-5, juknis Bab VIII C3): status per pesantren dan isi agregatnya. */
export function LaporanSemesteranPage() {
  return (
    <RoleGate route="/pantauan/laporan-semesteran">
      <LaporanSemesteranContent />
    </RoleGate>
  );
}

function LaporanSemesteranContent() {
  const { role } = useCurrentUser();
  const wilayah = useWilayah();
  const { pengingat } = usePantauan();
  const [lihat, setLihat] = useState<string | null>(null);
  const [ingatkan, setIngatkan] = useState<{ kunci: string[]; judul: string; kepada: string } | null>(null);
  const rows = wilayah.rows;
  const terkirim = rows.filter((row) => row.semesteran.status === "terkirim");
  const menunggu = rows.filter((row) => row.semesteran.status === "menunggu");
  const belumKirim = rows.filter((row) => row.semesteran.status !== "terkirim");
  const perPesantren = role === "kankemenag";
  const dibuka = rows.find((row) => row.id === lihat);

  const kirimPengingat = () => {
    if (!ingatkan) return;
    updatePantauan((current) => ({
      ...current,
      pengingat: { ...current.pengingat, ...Object.fromEntries(ingatkan.kunci.map((key) => [key, DEMO_NOW_ISO])) },
    }));
    toast.success(`Pengingat dikirim ke ${ingatkan.kepada}.`, { description: "Pengingat hanya berisi ajakan membuka HIMAYAH." });
    setIngatkan(null);
  };
  const sudahDiingatkan = (key: string) => pengingat[key];

  const kolomPesantren: ColumnDef<PilotPesantren, unknown>[] = [
    {
      id: "nama",
      header: "Pesantren",
      accessorFn: (row) => row.nama,
      cell: ({ row }) => <PesantrenLink row={row.original} />,
    },
    {
      id: "status",
      header: "Status",
      accessorFn: (row) => row.semesteran.status,
      cell: ({ row }) => <SemesteranBadge row={row.original} />,
    },
    {
      id: "dikirim",
      header: "Dikirim",
      accessorFn: (row) => row.semesteran.at ?? "",
      cell: ({ row }) => <span className="whitespace-nowrap text-sm">{row.original.semesteran.at ? formatDateId(row.original.semesteran.at, true) : "—"}</span>,
    },
    {
      id: "ringkas",
      header: "Isi Ringkas",
      meta: { hideOnMobile: true },
      cell: ({ row }) => {
        const isi = row.original.semesteran.isi;
        if (!isi) return <span className="text-xs text-muted-foreground">Terbaca sesudah disetujui pimpinan dan dikirim</span>;
        return (
          <span className="text-xs">
            SAFEINDEKS {isi.safeindeks === undefined ? "—" : formatNumber(isi.safeindeks)} · RTL {formatNumber(isi.rtl.selesai)}/{formatNumber(isi.rtl.total)} · tenggat tepat{" "}
            {isi.tahap.total ? formatPercent((isi.tahap.tepat / isi.tahap.total) * 100) : "—"}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const key = `semesteran:${row.original.id}`;
        if (row.original.semesteran.isi) {
          return (
            <Button type="button" size="xs" variant="outline" onClick={() => setLihat(row.original.id)}>
              Lihat isi
            </Button>
          );
        }
        if (sudahDiingatkan(key)) return <span className="text-xs text-muted-foreground">Diingatkan {formatDateId(sudahDiingatkan(key), true)}</span>;
        return (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => setIngatkan({ kunci: [key], judul: row.original.nama, kepada: `pimpinan ${row.original.nama}` })}
          >
            Kirim pengingat
          </Button>
        );
      },
    },
  ];

  const kolomBagian: ColumnDef<BagianWilayah, unknown>[] = [
    { id: "nama", header: "Kab/Kota", accessorFn: (row) => row.nama, cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
    { id: "pesantren", header: "Pesantren", accessorFn: (row) => row.rows.length, meta: { headerAlign: "right", cellAlign: "right" } },
    {
      id: "masuk",
      header: "Sudah Masuk",
      accessorFn: (row) => row.rows.filter((item) => item.semesteran.status === "terkirim").length,
      meta: { headerAlign: "right", cellAlign: "right" },
    },
    {
      id: "menunggu",
      header: "Menunggu Pimpinan",
      accessorFn: (row) => row.rows.filter((item) => item.semesteran.status === "menunggu").length,
      meta: { headerAlign: "right", cellAlign: "right" },
    },
    {
      id: "belum",
      header: "Belum",
      accessorFn: (row) => row.rows.filter((item) => item.semesteran.status === "belum").length,
      meta: { headerAlign: "right", cellAlign: "right" },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const belum = row.original.rows.filter((item) => item.semesteran.status !== "terkirim").length;
        const key = `semesteran-kankemenag:${row.original.id}`;
        if (!belum) return <Badge variant="success">Lengkap</Badge>;
        if (sudahDiingatkan(key)) return <span className="text-xs text-muted-foreground">Diingatkan {formatDateId(sudahDiingatkan(key), true)}</span>;
        return (
          <Button type="button" size="xs" variant="outline" onClick={() => setIngatkan({ kunci: [key], judul: row.original.nama, kepada: `Kankemenag ${row.original.nama}` })}>
            Ingatkan Kankemenag
          </Button>
        );
      },
    },
  ];

  const belumDiingatkan = belumKirim.filter((row) => !sudahDiingatkan(`semesteran:${row.id}`));

  return (
    <>
      <PageHeader
        title="Laporan Semesteran"
        description={`Laporan berkala safeguarding semester ${SEMESTER_BERJALAN.nama} dari pesantren pilot: angka agregat tanpa identitas, dibuat otomatis lalu disetujui pimpinan.`}
        titleBadge={<FeatureTag ids={["IX-5"]} />}
        actions={
          perPesantren && belumDiingatkan.length ? (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setIngatkan({
                  kunci: belumDiingatkan.map((row) => `semesteran:${row.id}`),
                  judul: `${formatNumber(belumDiingatkan.length)} pesantren`,
                  kepada: `pimpinan ${formatNumber(belumDiingatkan.length)} pesantren`,
                })
              }
            >
              <BellIcon size={16} />
              Ingatkan {formatNumber(belumDiingatkan.length)} pesantren
            </Button>
          ) : null
        }
      />
      <CakupanNote wilayah={wilayah} />

      <StatGrid>
        <StatCard label="Wajib Lapor" value={rows.length} icon={MosqueIcon} helper={`Jatuh tempo 15 Januari 2027 (${formatDueIn(SEMESTER_BERJALAN.jatuhTempo)})`} />
        <StatCard label="Sudah Masuk" value={terkirim.length} icon={FileCheckIcon} tone="success" helper={`${formatPercent(rows.length ? (terkirim.length / rows.length) * 100 : 0)} dari wajib lapor; target tepat waktu ≥ 90%`} />
        <StatCard label="Menunggu Persetujuan Pimpinan" value={menunggu.length} icon={ClockIcon} tone="warning" helper="Draf otomatis sudah jadi; isinya terbaca sesudah dikirim" />
        <StatCard label="Belum Dikirim" value={rows.length - terkirim.length - menunggu.length} icon={FileChartIcon} tone="muted" />
      </StatGrid>

      {perPesantren ? (
        <DataTable label="Status laporan semesteran per pesantren" columns={kolomPesantren} data={rows} searchPlaceholder="Cari pesantren…" emptyText="Belum ada pesantren pilot." />
      ) : (
        <section className="space-y-3">
          <SectionHeader title="Status per Kab/Kota" description="Kanwil membina Kankemenag; laporan per pesantren dibaca Kankemenag (PRD bagian 8)." />
          <DataTable label="Status laporan semesteran per kab/kota" columns={kolomBagian} data={wilayah.bagian} hideToolbar paginated={false} />
        </section>
      )}

      <Card>
        <CardHeading
          icon={FileChartIcon}
          title="Isi Agregat Laporan yang Masuk"
          description={
            <>
              {formatNumber(terkirim.length)} laporan, format baku keputusan 7 · <JuknisRef>Bab VIII C3</JuknisRef>
            </>
          }
        />
        <CardContent>
          {terkirim.length ? (
            <IsiAgregat isi={terkirim.flatMap((row) => (row.semesteran.isi ? [row.semesteran.isi] : []))} />
          ) : (
            <EmptyState icon={FileChartIcon} framed>
              Belum ada laporan semesteran yang masuk.
            </EmptyState>
          )}
        </CardContent>
      </Card>

      <DetailDrawer open={!!dibuka} onOpenChange={(next) => (next ? undefined : setLihat(null))} title={dibuka ? `Laporan semesteran ${dibuka.nama}` : "Laporan semesteran"}>
        {dibuka?.semesteran.isi ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Semester {dibuka.semesteran.isi.periode}, disetujui pimpinan dan dikirim {formatDateId(dibuka.semesteran.isi.disetujuiAt, true)}.
            </p>
            <IsiAgregat isi={[dibuka.semesteran.isi]} />
          </div>
        ) : null}
      </DetailDrawer>

      <ConfirmDialog
        open={!!ingatkan}
        onOpenChange={(next) => (next ? undefined : setIngatkan(null))}
        title="Kirim pengingat laporan semesteran?"
        description={ingatkan ? `Pengingat dikirim ke ${ingatkan.kepada} lewat HIMAYAH, email, dan WhatsApp. Laporan jatuh tempo 15 Januari 2027.` : undefined}
        confirmLabel="Kirim pengingat"
        onConfirm={kirimPengingat}
      />
    </>
  );
}

/** Isi baku laporan semesteran (keputusan 7) untuk satu atau beberapa laporan, dengan penyamaran kelompok kecil. */
function IsiAgregat({ isi }: { isi: IsiSemesteran[] }) {
  const jumlah = (fn: (item: IsiSemesteran) => number) => isi.reduce((total, item) => total + fn(item), 0);
  const kualifikasi = URUT_KUALIFIKASI.map((key) => jumlah((item) => item.kualifikasi[key]));
  const laporan = kualifikasi.reduce((total, value) => total + value, 0);
  const selKualifikasi = samarkanKelompok(kualifikasi);
  const layanan = URUT_LAYANAN.filter((key) => isi.some((item) => (item.rujukan[key] ?? 0) > 0));
  const selLayanan = samarkanKelompok(layanan.map((key) => jumlah((item) => item.rujukan[key] ?? 0)));
  const tahapTepat = jumlah((item) => item.tahap.tepat);
  const tahapTotal = jumlah((item) => item.tahap.total);
  const korban = jumlah((item) => item.pemulihan.korban);
  const mendapat = jumlah((item) => item.pemulihan.mendapat);
  const skor = isi.flatMap((item) => (item.safeindeks === undefined ? [] : [item.safeindeks]));
  const rtlSelesai = jumlah((item) => item.rtl.selesai);
  const rtlTotal = jumlah((item) => item.rtl.total);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Angka label="Laporan Kasus" value={formatNumber(laporan)} helper="Di register pesantren selama semester" />
        <Angka label="Tenggat Tepat Waktu" value={tahapTotal ? formatPercent((tahapTepat / tahapTotal) * 100) : "—"} helper={`${formatNumber(tahapTepat)} dari ${formatNumber(tahapTotal)} langkah alur`} />
        <Angka label="Korban Mendapat Pemulihan" value={korban ? formatPercent((mendapat / korban) * 100) : "—"} helper="Target 100% kasus dengan korban" />
        <Angka
          label="Rata-rata SAFEINDEKS"
          value={skor.length ? formatNumber(Math.round(skor.reduce((total, value) => total + value, 0) / skor.length)) : "—"}
          helper={`RTL selesai ${formatNumber(rtlSelesai)} dari ${formatNumber(rtlTotal)}`}
        />
      </div>
      <TafsirLaporan />
      <div className="grid gap-5 lg:grid-cols-3">
        <table className="w-full text-sm">
          <caption className="pb-1 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Laporan per Kualifikasi</caption>
          <tbody className="divide-y divide-border/60">
            {URUT_KUALIFIKASI.map((key, index) => (
              <tr key={key}>
                <th scope="row" className="py-1.5 text-left font-normal">
                  {key === "belum" ? "Belum dikualifikasi" : (KUALIFIKASI.find((item) => item.id === key)?.title ?? key)}
                </th>
                <td className="py-1.5 text-right">{selKualifikasi[index] ? <SelSamarText cell={selKualifikasi[index]} /> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <table className="w-full text-sm">
          <caption className="pb-1 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Rujukan per Layanan</caption>
          <tbody className="divide-y divide-border/60">
            {layanan.length ? (
              layanan.map((key, index) => (
                <tr key={key}>
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {LAYANAN_SINGKAT[key]}
                  </th>
                  <td className="py-1.5 text-right">{selLayanan[index] ? <SelSamarText cell={selLayanan[index]} /> : null}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="py-1.5 text-muted-foreground">Tidak ada rujukan luar.</td>
              </tr>
            )}
          </tbody>
        </table>
        <table className="w-full text-sm">
          <caption className="pb-1 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">Status Empat Pilar</caption>
          <tbody className="divide-y divide-border/60">
            {PILAR.map((pilar) => {
              const hitung = (status: StatusPilar) => isi.filter((item) => item.pilar[pilar.id] === status).length;
              return (
                <tr key={pilar.id}>
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {pilar.title}
                  </th>
                  <td className="py-1.5 text-right">
                    {isi.length === 1 ? (
                      <Badge variant={PILAR_TONE[isi[0]?.pilar[pilar.id] ?? "belum"]}>{isi[0]?.pilar[pilar.id] === "lengkap" ? "Lengkap" : isi[0]?.pilar[pilar.id] === "sebagian" ? "Sebagian" : "Belum"}</Badge>
                    ) : (
                      <span className="text-xs tabular-nums">
                        {formatNumber(hitung("lengkap"))} lengkap · {formatNumber(hitung("sebagian"))} sebagian
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">{CATATAN_SAMAR}</p>
    </div>
  );
}

function Angka({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-xl border border-border/60 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{helper}</p>
    </div>
  );
}
