"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CheckboxGroupField, NumberField, SelectField, TextField } from "@/components/form";
import {
  CheckCircleIcon,
  ComputerIcon,
  ExternalLinkIcon,
  InboxIcon,
  InfoIcon,
  MapPinIcon,
  PrinterIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  UsersIcon,
  WarningIcon,
} from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CopyButton } from "@/components/ui/copy-button";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { QrCode } from "@/components/ui/qr-code";
import { ReminderList, type Reminder } from "@/components/ui/reminder-list";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSessionState } from "@/components/ui/use-session-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { SATGAS, SATGAS_UNSUR_LABEL, satgasMemberById, type SatgasMember } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { KOTAK_BATAS_HARI, LOKASI_PAPAN, type KotakLogEntry } from "@/lib/himayah/demo/safelapor";
import { KANAL } from "@/lib/himayah/juknis";
import { withBasePath } from "@/lib/base-path";
import { formatDateId, formatNameList } from "@/lib/formatters";
import { LIMITS, addMonths, daysBetween, initialsOf, memberName, toWibIso, useHydrated, useOrigin, wibDate, wibTime } from "./case-logic";
import { CaseSkeleton, DateTimeFields } from "./case-shared";
import { KanalPoster } from "./kanal-poster";
import { updateSafelaporDemo, useSafelaporDemo } from "./safelapor-store";

type KanalTab = "papan" | "internal" | "formulir" | "petugas";

const MEMBERS: SatgasMember[] = SATGAS.anggota;
const MEMBERS_KASUS = MEMBERS.filter((member) => member.aksesKasus);
const INTERNAL = KANAL.filter((kanal) => kanal.jenis === "internal");
const EKSTERNAL = KANAL.filter((kanal) => kanal.jenis === "eksternal");
const VERIFIKASI_BULAN = 3;

export function KanalPage() {
  return (
    <RoleGate route="/safelapor/kanal">
      <KanalContent />
    </RoleGate>
  );
}

/**
 * Kanal pelaporan pesantren (LP-1, LP-2, LP-3, LP-6; Tabel 5.1; juknis Bab IX c): papan informasi siap
 * cetak, status kanal internal dan log pembukaan kotak, formulir daring dan tablet bersama, serta petugas
 * penerima laporan laki-laki dan perempuan.
 */
function KanalContent() {
  const hydrated = useHydrated();
  const router = useRouter();
  const user = useCurrentUser();
  const origin = useOrigin();
  const demo = useSafelaporDemo();
  const [stored, setTab] = useSessionState<KanalTab>("safelapor/kanal/tab", "papan");
  const tab: KanalTab = ["papan", "internal", "formulir", "petugas"].includes(stored) ? stored : "papan";
  const ketua = user.role === "ketua_satgas";
  const pengelola = ketua || user.role === "pimpinan";

  const today = wibDate();
  const formUrl = `${origin}${withBasePath("/lapor")}?p=${DEMO_PESANTREN.nspp}`;
  const tabletUrl = `/lapor/tablet?p=${DEMO_PESANTREN.nspp}`;
  const penerimaL = satgasMemberById(demo.penerima.L);
  const penerimaP = satgasMemberById(demo.penerima.P);
  const uptd = demo.direktori.find((entry) => entry.jenis === "uptd-kab");
  const kankemenag = demo.direktori.find((entry) => entry.jenis === "kankemenag");
  const aktif = INTERNAL.filter((kanal) => demo.kanalAktif[kanal.id] !== false).length;
  const verifikasiSisa = daysBetween(today, demo.papan.verifikasiBerikutnya);

  const kotakStatus = demo.kotak.map((kotak) => {
    const last = demo.kotakLog.filter((entry) => entry.kotakId === kotak.id).sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
    const days = last ? daysBetween(wibDate(last.at), today) : null;
    return { ...kotak, last, days, late: days === null || days > KOTAK_BATAS_HARI };
  });

  // Dialog
  const [verifying, setVerifying] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [lokasiPapan, setLokasiPapan] = useState<string[]>([]);
  const [opening, setOpening] = useState(false);
  const [kotakId, setKotakId] = useState("");
  const [openDate, setOpenDate] = useState(wibDate());
  const [openTime, setOpenTime] = useState(wibTime());
  const [pembuka, setPembuka] = useState<string[]>([]);
  const [isi, setIsi] = useState<number | null>(0);
  const [openErrors, setOpenErrors] = useState<{ kotak?: string; waktu?: string; pembuka?: string }>({});
  const [tabletOpen, setTabletOpen] = useState(false);
  const [tabletLokasi, setTabletLokasi] = useState("");
  const [tabletError, setTabletError] = useState<string>();

  const print = () => {
    setTab("papan");
    updateSafelaporDemo((current) => ({ ...current, papan: { ...current.papan, dicetak: today, perluCetakUlang: false } }));
    toast.success("Papan informasi siap dicetak.", { description: "Pasang di tempat yang dibaca santri setiap hari, mis. serambi masjid dan lorong asrama." });
    window.setTimeout(() => window.print(), 200);
  };

  const openKotakDialog = (id?: string) => {
    setKotakId(id ?? "");
    setOpenDate(wibDate());
    setOpenTime(wibTime());
    setPembuka([]);
    setIsi(0);
    setOpenErrors({});
    setOpening(true);
  };

  const saveOpening = () => {
    const at = toWibIso(openDate, openTime);
    const next: typeof openErrors = {};
    if (!kotakId) next.kotak = "Pilih kotak yang dibuka.";
    if (!at) next.waktu = "Isi tanggal dan jam, mis. 15.00.";
    if (pembuka.length !== 2) next.pembuka = "Kotak dibuka dua anggota Satgas; pilih tepat dua.";
    setOpenErrors(next);
    if (Object.keys(next).length || !at) return;
    const lokasi = demo.kotak.find((kotak) => kotak.id === kotakId)?.lokasi ?? "";
    updateSafelaporDemo((current) => ({
      ...current,
      kotakLog: [{ id: `kl-${Date.now()}`, kotakId, at, olehAnggota: pembuka, isi: isi ?? 0 }, ...current.kotakLog],
    }));
    if ((isi ?? 0) > 0) {
      toast.success(`Pembukaan kotak ${lokasi.toLowerCase()} dicatat: ${isi} laporan.`, {
        description: "Catat setiap laporan lewat Catat Laporan dengan cara Kotak pengaduan, supaya masuk register dan bertenggat.",
        action: ketua ? { label: "Catat laporan", onClick: () => router.push("/safelapor/catat") } : undefined,
      });
    } else {
      toast.success(`Pembukaan kotak ${lokasi.toLowerCase()} dicatat: kosong.`);
    }
    setOpening(false);
  };

  const reminders: Reminder[] = [];
  for (const kotak of kotakStatus.filter((item) => item.late)) {
    reminders.push({
      id: `kotak-${kotak.id}`,
      icon: InboxIcon,
      title: `Kotak pengaduan ${kotak.lokasi.toLowerCase()} belum dibuka ${kotak.days ?? "lebih dari " + KOTAK_BATAS_HARI} hari`,
      detail: kotak.last ? `Terakhir ${formatDateId(kotak.last.at)} oleh ${formatNameList(kotak.last.olehAnggota.map(memberName))}` : "Belum pernah dibuka",
      action: ketua ? (
        <Button type="button" size="xs" onClick={() => openKotakDialog(kotak.id)}>
          Catat pembukaan
        </Button>
      ) : undefined,
    });
  }
  if (demo.papan.perluCetakUlang) {
    reminders.push({
      id: "cetak-ulang",
      icon: PrinterIcon,
      title: "Papan informasi perlu dicetak ulang",
      detail: "Petugas penerima laporan berubah sesudah papan terakhir dicetak",
      action: (
        <Button type="button" size="xs" onClick={print}>
          Cetak papan
        </Button>
      ),
    });
  }
  if (verifikasiSisa <= 14) {
    reminders.push({
      id: "verifikasi",
      icon: ShieldCheckIcon,
      title: verifikasiSisa < 0 ? `Verifikasi papan informasi lewat ${-verifikasiSisa} hari` : `Verifikasi papan informasi ${verifikasiSisa} hari lagi`,
      detail: "Nomor dan nama layanan diperiksa ulang oleh Satgas",
      action: ketua ? (
        <Button type="button" size="xs" onClick={() => setVerifying(true)}>
          Tandai sudah diverifikasi
        </Button>
      ) : undefined,
    });
  }
  if (aktif < 3) {
    reminders.push({ id: "kanal", icon: WarningIcon, title: `Kanal internal aktif hanya ${aktif}`, detail: "Juknis mewajibkan sekurang-kurangnya tiga kanal internal" });
  }

  const logColumns = useMemo<ColumnDef<KotakLogEntry, unknown>[]>(
    () => [
      { id: "at", accessorFn: (row) => row.at, header: "Tanggal", cell: ({ row }) => <span className="tabular-nums">{formatDateId(row.original.at, true)}</span> },
      { id: "kotak", accessorFn: (row) => demo.kotak.find((kotak) => kotak.id === row.kotakId)?.lokasi ?? row.kotakId, header: "Kotak" },
      { id: "oleh", accessorFn: (row) => row.olehAnggota.map(memberName).join(", "), header: "Dibuka Oleh", enableSorting: false },
      {
        id: "isi",
        accessorFn: (row) => row.isi,
        header: "Isi",
        cell: ({ row }) => (row.original.isi ? <Badge variant="info">{row.original.isi} laporan</Badge> : <Badge variant="muted">Kosong</Badge>),
      },
      { id: "catatan", accessorFn: (row) => row.catatan ?? "", header: "Catatan", enableSorting: false, meta: { hideOnMobile: true } },
    ],
    [demo.kotak]
  );

  if (!hydrated) return <CaseSkeleton />;

  return (
    <>
      <PageHeader
        title="Kanal Pelaporan"
        description="Papan informasi, kanal internal dan eksternal, formulir daring, dan petugas penerima laporan."
        titleBadge={<FeatureTag ids={["LP-1", "LP-2", "LP-3", "LP-6"]} />}
        actions={
          <Button type="button" onClick={print}>
            <PrinterIcon size={16} />
            Cetak papan
          </Button>
        }
      />
      <ReminderList reminders={reminders} noun="pengingat" storageKey="himayah/safelapor/kanal-pengingat" />

      <StatGrid>
        <StatCard label="Kanal Internal Aktif" value={`${aktif} dari ${INTERNAL.length}`} icon={InboxIcon} tone={aktif >= 3 ? "success" : "danger"} helper="Syarat minimal tiga (Bab V B)" />
        <StatCard label="Papan Terpasang" value={`${demo.papan.dipasang.length} lokasi`} icon={MapPinIcon} tone="info" helper={`Dicetak ${formatDateId(demo.papan.dicetak)}`} />
        <StatCard label="Kotak Pengaduan" value={demo.kotak.length} icon={InboxIcon} tone={kotakStatus.some((item) => item.late) ? "warning" : "success"} helper={`Dibuka paling lama tiap ${KOTAK_BATAS_HARI} hari`} />
        <StatCard label="Verifikasi Berikutnya" value={formatDateId(demo.papan.verifikasiBerikutnya)} valueSize="sm" icon={ShieldCheckIcon} tone={verifikasiSisa <= 14 ? "warning" : "info"} helper={`Terakhir ${formatDateId(demo.papan.diverifikasi)}`} />
      </StatGrid>

      <Tabs value={tab} onValueChange={(value) => setTab(value as KanalTab)}>
        <TabsList>
          <TabsTrigger value="papan">Papan Informasi</TabsTrigger>
          <TabsTrigger value="internal">Kanal Internal</TabsTrigger>
          <TabsTrigger value="formulir">Formulir dan Tablet</TabsTrigger>
          <TabsTrigger value="petugas">Petugas Penerima</TabsTrigger>
        </TabsList>

        <TabsContent value="papan" className="space-y-4">
          <Card>
            <CardHeading
              icon={PrinterIcon}
              title="Status Papan Informasi"
              description="Nomor dan nama layanan wajib diverifikasi dan diperbarui berkala oleh Satgas, lalu dipasang di tempat yang mudah dibaca santri (Tabel 5.1)."
              actions={
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setLokasiPapan(demo.papan.dipasang);
                      setPlacing(true);
                    }}
                  >
                    Catat lokasi pemasangan
                  </Button>
                  {ketua ? (
                    <Button type="button" size="sm" variant="outline" onClick={() => setVerifying(true)}>
                      Tandai sudah diverifikasi
                    </Button>
                  ) : null}
                </div>
              }
            />
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <InfoRow label="Dicetak" value={formatDateId(demo.papan.dicetak)} helper={demo.papan.perluCetakUlang ? "Perlu dicetak ulang" : undefined} />
              <InfoRow label="Dipasang di" value={demo.papan.dipasang.join(", ") || "—"} />
              <InfoRow label="Diverifikasi" value={formatDateId(demo.papan.diverifikasi)} helper={!ketua ? "Diverifikasi Satgas." : undefined} />
              <InfoRow
                label="Verifikasi Berikutnya"
                value={formatDateId(demo.papan.verifikasiBerikutnya)}
                helper={`Tiap ${VERIFIKASI_BULAN} bulan; juknis menulis "berkala" tanpa jangka.`}
              />
            </CardContent>
          </Card>
          <KanalPoster
            penerimaL={penerimaL}
            penerimaP={penerimaP}
            kotak={demo.kotak}
            formUrl={formUrl}
            tabletLokasi={demo.tablet.lokasi}
            uptd={uptd}
            kankemenag={kankemenag}
            diverifikasi={demo.papan.diverifikasi}
          />
        </TabsContent>

        <TabsContent value="internal" className="space-y-4">
          <Alert
            tone={aktif >= 3 ? "success" : "danger"}
            icon={aktif >= 3 ? CheckCircleIcon : WarningIcon}
            title={aktif >= 3 ? `${aktif} dari ${INTERNAL.length} kanal internal aktif` : `Kanal internal aktif hanya ${aktif}`}
            description="Pesantren wajib menyediakan sekurang-kurangnya tiga kanal internal dan menyampaikan kanal eksternal. Tidak ada kanal yang mewajibkan izin dari pengasuh (Bab V A1 dan B)."
          />
          <Card>
            <CardHeading icon={InboxIcon} title="Kanal Internal" description="Tabel 5.1. Matikan kanal yang sedang tidak bisa dipakai, mis. nomor pengaduan yang hilang." />
            <CardContent>
              <ul className="divide-y divide-border/60">
                {INTERNAL.map((kanal) => {
                  const on = demo.kanalAktif[kanal.id] !== false;
                  const keterangan =
                    kanal.id === "petugas"
                      ? `${memberName(demo.penerima.P)} dan ${memberName(demo.penerima.L)}`
                      : kanal.id === "kotak"
                        ? demo.kotak.map((kotak) => kotak.lokasi).join(" dan ")
                        : kanal.id === "telepon"
                          ? DEMO_PESANTREN.nomorPengaduan
                          : kanal.id === "daring"
                            ? `Tautan, kode QR, dan tablet bersama di ${demo.tablet.lokasi.toLowerCase()}`
                            : "Wali kamar, guru BK, dan perawat klinik";
                  return (
                    <li key={kanal.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                          {kanal.title}
                          <Badge variant={on ? "success" : "muted"}>{on ? "Aktif" : "Nonaktif"}</Badge>
                        </p>
                        <p className="text-xs text-muted-foreground">{kanal.detail}</p>
                        <p className="text-xs">{keterangan}</p>
                      </div>
                      {pengelola ? (
                        <Switch
                          checked={on}
                          aria-label={`${kanal.title} aktif`}
                          onCheckedChange={(next) => {
                            updateSafelaporDemo((current) => ({ ...current, kanalAktif: { ...current.kanalAktif, [kanal.id]: next } }));
                            toast.success(`${kanal.title} ${next ? "diaktifkan" : "dinonaktifkan"}.`, {
                              description: !next && aktif - 1 < 3 ? "Kanal internal aktif kurang dari tiga." : undefined,
                            });
                          }}
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeading
              icon={InboxIcon}
              title="Kotak Pengaduan"
              description={`Mudah dijangkau tetapi tidak terlihat orang lain saat dipakai; dibuka berkala oleh dua anggota Satgas. Prototipe mengingatkan bila lebih dari ${KOTAK_BATAS_HARI} hari belum dibuka.`}
              actions={
                ketua ? (
                  <Button type="button" size="sm" onClick={() => openKotakDialog()}>
                    Catat pembukaan kotak
                  </Button>
                ) : null
              }
            />
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {kotakStatus.map((kotak) => (
                  <div key={kotak.id} className="space-y-1 rounded-xl border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{kotak.lokasi}</p>
                      <Badge variant={kotak.late ? "warning" : "success"}>
                        {kotak.days === null ? "Belum pernah dibuka" : kotak.days === 0 ? "Dibuka hari ini" : `${kotak.days} hari lalu`}
                      </Badge>
                    </div>
                    {kotak.last ? (
                      <p className="text-xs text-muted-foreground">
                        Terakhir {formatDateId(kotak.last.at, true)} oleh {formatNameList(kotak.last.olehAnggota.map(memberName))}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
              {!ketua ? <p className="text-xs text-muted-foreground">Pembukaan kotak dicatat Ketua Satgas bersama anggota yang membukanya.</p> : null}
            </CardContent>
          </Card>
          <DataTable
            label="Log pembukaan kotak pengaduan"
            columns={logColumns}
            data={demo.kotakLog}
            defaultSorting={[{ id: "at", desc: true }]}
            searchPlaceholder="Cari kotak atau anggota…"
            emptyText="Belum ada pembukaan kotak yang dicatat."
          />

          <Card>
            <CardHeading icon={ShieldCheckIcon} title="Kanal Eksternal" description="Disampaikan kepada santri dan orang tua lewat papan informasi (Tabel 5.1)." />
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-2">
                {EKSTERNAL.map((kanal) => {
                  const kontak = kanal.kontak ?? (kanal.id === "uptd" ? uptd?.kontak : kanal.id === "kemenag" ? kankemenag?.kontak : undefined);
                  return (
                    <li key={kanal.id} className="rounded-xl border border-border p-3">
                      <p className="text-sm font-medium">{kanal.title}</p>
                      <p className="text-xs text-muted-foreground">{kanal.detail}</p>
                      {kontak ? <p className="mt-1 text-sm tabular-nums">{kontak}</p> : null}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="formulir" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeading icon={QrCodeIcon} title="Formulir Pengaduan Daring" description="Ramah anak, tanpa login, dan boleh anonim (LP-2)." />
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                  <QrCode value={formUrl} label="Kode QR formulir pengaduan daring" size={144} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-xs text-muted-foreground">Tautan formulir pesantren ini</p>
                    <p className="flex items-center gap-1 text-sm font-medium wrap-anywhere">
                      {formUrl}
                      <CopyButton value={formUrl} label="tautan formulir" />
                    </p>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/lapor?p=${DEMO_PESANTREN.nspp}`} target="_blank">
                        <ExternalLinkIcon size={16} />
                        Buka formulir
                      </Link>
                    </Button>
                  </div>
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  <li>Laporan langsung masuk register dan tidak bisa ditolak penerima (Bab V A4).</li>
                  <li>Pelapor mendapat kode lacak untuk melihat status dan membalas pesan Satgas.</li>
                  <li>Pelapor yang tidak percaya Satgas bisa memilih kirim langsung ke Kankemenag (LP-8).</li>
                  <li>Tidak menerima foto atau video korban (Bab VIII D5).</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeading
                icon={ComputerIcon}
                title="Mode Tablet Bersama"
                description="Untuk santri yang tidak memegang ponsel (LP-3; keputusan 5 PRD)."
                actions={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setTabletLokasi(demo.tablet.lokasi);
                      setTabletError(undefined);
                      setTabletOpen(true);
                    }}
                  >
                    Ubah lokasi
                  </Button>
                }
              />
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <InfoRow label="Lokasi" value={demo.tablet.lokasi} />
                  <InfoRow label="Aktif Sejak" value={formatDateId(demo.tablet.aktifSejak)} />
                </div>
                <div className="space-y-1.5">
                  <p id="tablet-bersih-label" className="text-xs font-medium">
                    Sesi bersih otomatis sesudah tidak disentuh
                  </p>
                  <Select
                    value={String(demo.tablet.bersihMenit)}
                    onValueChange={(value) => {
                      updateSafelaporDemo((current) => ({ ...current, tablet: { ...current.tablet, bersihMenit: Number(value) } }));
                      toast.success(`Sesi tablet dibersihkan sesudah ${value} menit tanpa sentuhan.`);
                    }}
                  >
                    <SelectTrigger className="w-48" aria-labelledby="tablet-bersih-label">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 5].map((menit) => (
                        <SelectItem key={menit} value={String(menit)}>
                          {menit} menit
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  <li>Tanpa riwayat: isian, riwayat browser, dan kode lacak tidak disimpan di perangkat.</li>
                  <li>Kode lacak tampil sekali sesudah mengirim, untuk dicatat atau diingat santri.</li>
                  <li>Tombol Selesai membersihkan sesi seketika, dan sesi juga bersih sendiri sesudah {demo.tablet.bersihMenit} menit.</li>
                </ul>
                <Button asChild size="sm">
                  <Link href={tabletUrl} target="_blank">
                    <ExternalLinkIcon size={16} />
                    Buka mode tablet
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeading icon={MapPinIcon} title="Saran Penempatan Tablet" description="Tempat netral yang bisa didatangi santri tanpa ditanya alasannya." />
            <CardContent>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">
                <li>Ruang tunggu klinik atau perpustakaan, yang biasa didatangi tanpa alasan khusus.</li>
                <li>Tidak terlihat dari kantor pengasuh, ruang pimpinan, atau kamar musyrif.</li>
                <li>Layar tidak menghadap lorong ramai, supaya isian tidak terbaca orang lain.</li>
                <li>Bisa dipakai tanpa izin siapa pun; petugas di dekatnya hanya membantu santri kecil membaca bila diminta.</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="petugas" className="space-y-4">
          <Alert tone="info" icon={InfoIcon}>
            <p>
              Petugas penerima laporan ditunjuk tertulis lewat SK Satgas {SATGAS.skNomor}, terdiri atas laki-laki dan perempuan, dengan nama
              dan foto dipasang di tempat yang mudah dilihat santri. Prototipe memakai inisial sebagai pengganti foto.{" "}
              <JuknisRef>Tabel 5.1</JuknisRef>
            </p>
          </Alert>
          <div className="grid gap-4 md:grid-cols-2">
            {(["P", "L"] as const).map((gender) => {
              const current = gender === "P" ? penerimaP : penerimaL;
              const options = MEMBERS_KASUS.filter((member) => member.jenisKelamin === gender);
              return (
                <Card key={gender}>
                  <CardHeading icon={UsersIcon} title={gender === "P" ? "Petugas Perempuan" : "Petugas Laki-laki"} />
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-50 text-lg font-bold text-primary-700">
                        {current ? initialsOf(current.nama) : "?"}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{current?.nama ?? "Belum ditunjuk"}</p>
                        {current ? (
                          <p className="text-xs text-muted-foreground">
                            {SATGAS_UNSUR_LABEL[current.unsur]}
                            {current.jabatan === "ketua" ? " · Ketua Satgas" : ""}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    {pengelola ? (
                      <SelectField
                        id={`penerima-${gender}`}
                        label="Ganti petugas"
                        value={current?.id ?? ""}
                        onChange={(value) => {
                          if (value === current?.id) return;
                          updateSafelaporDemo((state) => ({
                            ...state,
                            penerima: { ...state.penerima, [gender]: value },
                            papan: { ...state.papan, perluCetakUlang: true },
                          }));
                          toast.success(`${memberName(value)} dipasang sebagai petugas penerima laporan.`, {
                            description: "Papan informasi perlu dicetak ulang dan dipasang lagi.",
                          });
                        }}
                        options={options.map((member) => ({ value: member.id, label: member.nama }))}
                        hint="Hanya anggota Satgas yang boleh membuka kasus; perwakilan santri tidak menerima laporan."
                      />
                    ) : (
                      <p className="text-xs text-muted-foreground">Petugas ditunjuk pimpinan bersama Ketua Satgas.</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={verifying}
        onOpenChange={setVerifying}
        title="Tandai papan sudah diverifikasi?"
        description={`Nomor dan nama semua layanan di papan sudah diperiksa masih berlaku, termasuk UPTD PPA dan Kankemenag. Verifikasi berikutnya ${formatDateId(addMonths(today, VERIFIKASI_BULAN))}.`}
        confirmLabel="Tandai sudah diverifikasi"
        onConfirm={() => {
          updateSafelaporDemo((current) => ({ ...current, papan: { ...current.papan, diverifikasi: today, verifikasiBerikutnya: addMonths(today, VERIFIKASI_BULAN) } }));
          toast.success("Papan informasi ditandai sudah diverifikasi.", { description: `Verifikasi berikutnya ${formatDateId(addMonths(today, VERIFIKASI_BULAN))}.` });
          setVerifying(false);
        }}
      />

      <FormDialog
        open={placing}
        onOpenChange={setPlacing}
        title="Lokasi pemasangan papan"
        description="Tempat yang dibaca santri setiap hari (juknis Bab IX c)."
        onSubmit={() => {
          updateSafelaporDemo((current) => ({ ...current, papan: { ...current.papan, dipasang: lokasiPapan } }));
          toast.success(`Papan informasi tercatat terpasang di ${lokasiPapan.length} lokasi.`);
          setPlacing(false);
        }}
      >
        <CheckboxGroupField
          id="papan-lokasi"
          label="Dipasang di"
          value={lokasiPapan}
          onChange={setLokasiPapan}
          options={[...new Set([...LOKASI_PAPAN, ...demo.papan.dipasang])].map((lokasi) => ({ value: lokasi, label: lokasi }))}
        />
      </FormDialog>

      <FormDialog open={opening} onOpenChange={setOpening} title="Catat pembukaan kotak" description="Kotak dibuka berkala oleh dua anggota Satgas (Tabel 5.1)." onSubmit={saveOpening}>
        <SelectField
          id="buka-kotak"
          label="Kotak"
          value={kotakId}
          onChange={(value) => {
            setKotakId(value);
            setOpenErrors((current) => ({ ...current, kotak: undefined }));
          }}
          options={demo.kotak.map((kotak) => ({ value: kotak.id, label: kotak.lokasi }))}
          required
          error={openErrors.kotak}
        />
        <DateTimeFields idPrefix="buka-kotak" dateLabel="Tanggal dibuka" date={openDate} time={openTime} onDate={setOpenDate} onTime={setOpenTime} error={openErrors.waktu} required />
        <CheckboxGroupField
          id="buka-kotak-anggota"
          label="Dua anggota Satgas yang membuka"
          value={pembuka}
          onChange={(value) => {
            setPembuka(value);
            setOpenErrors((current) => ({ ...current, pembuka: undefined }));
          }}
          options={MEMBERS_KASUS.map((member) => ({ value: member.id, label: member.nama }))}
          required
          error={openErrors.pembuka}
        />
        <NumberField id="buka-kotak-isi" label="Jumlah surat laporan di dalam kotak" value={isi} onChange={setIsi} min={0} max={50} hint="Isinya dicatat lewat Catat Laporan, bukan di sini." />
      </FormDialog>

      <FormDialog
        open={tabletOpen}
        onOpenChange={setTabletOpen}
        title="Lokasi tablet bersama"
        onSubmit={() => {
          if (!tabletLokasi.trim()) {
            setTabletError("Tulis lokasi tablet.");
            return;
          }
          updateSafelaporDemo((current) => ({ ...current, tablet: { ...current.tablet, lokasi: tabletLokasi.trim(), aktifSejak: DEMO_NOW_ISO } }));
          toast.success(`Tablet bersama dipindah ke ${tabletLokasi.trim().toLowerCase()}.`, { description: "Papan informasi perlu dicetak ulang." });
          updateSafelaporDemo((current) => ({ ...current, papan: { ...current.papan, perluCetakUlang: true } }));
          setTabletOpen(false);
        }}
      >
        <TextField
          id="tablet-lokasi"
          label="Lokasi"
          value={tabletLokasi}
          onChange={(value) => {
            setTabletLokasi(value);
            setTabletError(undefined);
          }}
          required
          error={tabletError}
          maxLength={LIMITS.singkat}
          hint="Tempat netral, mis. ruang tunggu klinik atau perpustakaan."
        />
        <Alert tone="info" size="sm" icon={InfoIcon} description="Tablet tidak diletakkan di ruang pengasuh atau pimpinan, supaya santri bisa memakainya tanpa izin siapa pun." />
      </FormDialog>
    </>
  );
}
