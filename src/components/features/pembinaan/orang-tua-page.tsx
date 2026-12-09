"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DateField, NumberField, TextAreaField, TextField } from "@/components/form";
import {
  CalendarIcon,
  FileCheckIcon,
  FileTextIcon,
  InboxIcon,
  InfoIcon,
  LockIcon,
  SendIcon,
  UsersIcon,
  WarningIcon,
  WhatsappIcon,
} from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { BATAS_ISIAN, formatHariTanggal, HARI_INI, hariIniLokal } from "@/components/features/pembinaan/tanggal";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { FormDialog } from "@/components/ui/form-dialog";
import { Progress } from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { TextLink } from "@/components/ui/text-link";
import {
  AGENDA_TETAP_WALI,
  ASRAMA_WALI,
  KANAL_DIBAGIKAN,
  PERTEMUAN_WALI,
  WALI_WHATSAPP,
  type AsramaWali,
  type PertemuanWali,
} from "@/lib/himayah/demo/pembinaan";
import { SATGAS } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { KEBIJAKAN, ORANG_TUA } from "@/lib/himayah/demo/safeguard";
import { KONTAK_NASIONAL } from "@/lib/himayah/juknis";
import { formatDateId, formatNumber, formatPercent } from "@/lib/formatters";

const JENIS_ASRAMA_LABEL: Record<AsramaWali["jenis"], string> = {
  putra: "Putra",
  putri: "Putri",
  nonmukim: "Tidak mukim",
};

const PETUGAS = SATGAS.anggota.filter((anggota) => "penerimaLaporan" in anggota && anggota.penerimaLaporan).map((anggota) => anggota.nama);

/** Pesan WhatsApp untuk wali: tanpa nama santri, nomor kasus, atau data sensitif lain. */
const PESAN_WHATSAPP = [
  `Assalamu'alaikum, Bapak/Ibu wali santri ${DEMO_PESANTREN.nama}.`,
  "Pesantren telah menetapkan Kebijakan Pelindungan Santri. Mohon baca ringkasannya dan konfirmasi penerimaan lewat tautan berikut. Tautan ini khusus untuk Bapak/Ibu dan hanya berlaku satu kali:",
  "himayah.kemenag.example/w/7KQ2-X9PD",
  `Pengaduan dapat disampaikan langsung ke Satgas PPK di ${DEMO_PESANTREN.nomorPengaduan}, tanpa melalui pengasuh.`,
  "Wassalamu'alaikum.",
];

function persen(bagian: number, total: number): number {
  return total ? (bagian / total) * 100 : 0;
}

function asramaColumns(terkirim: boolean): ColumnDef<AsramaWali, unknown>[] {
  return [
    {
      id: "nama",
      accessorKey: "nama",
      header: "Asrama",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.nama}</p>
          <p className="text-xs text-muted-foreground">{JENIS_ASRAMA_LABEL[row.original.jenis]}</p>
        </div>
      ),
    },
    { id: "wali", accessorKey: "wali", header: "Wali", meta: { headerAlign: "right", cellAlign: "right" } },
    {
      id: "kanal",
      accessorKey: "kanalDibaca",
      header: "Kanal Dibaca",
      cell: ({ row }) => {
        const nilai = persen(row.original.kanalDibaca, row.original.wali);
        return (
          <div className="min-w-32 space-y-1">
            <p className="tabular-nums">
              {row.original.kanalDibaca} <span className="text-xs text-muted-foreground">({formatPercent(nilai)})</span>
            </p>
            <Progress size="sm" value={nilai} label={`Kanal dibaca wali ${row.original.nama}`} tone="info" />
          </div>
        );
      },
    },
    {
      id: "kebijakan",
      accessorFn: () => 0,
      header: "Kebijakan Dikonfirmasi",
      cell: ({ row }) => (
        <span className="tabular-nums text-muted-foreground">
          0 dari {row.original.wali}
          <span className="block text-xs">{terkirim ? "Menunggu konfirmasi" : "Belum dikirim"}</span>
        </span>
      ),
    },
  ];
}

function pertemuanColumns(onHadir: (pertemuan: PertemuanWali) => void): ColumnDef<PertemuanWali, unknown>[] {
  return [
    {
      id: "tanggal",
      accessorKey: "tanggal",
      header: "Tanggal",
      cell: ({ row }) => <span className="whitespace-nowrap">{formatDateId(row.original.tanggal)}</span>,
    },
    {
      id: "judul",
      accessorKey: "judul",
      header: "Pertemuan",
      cell: ({ row }) => (
        <div className="min-w-0 xl:min-w-56">
          <p className="font-medium">{row.original.judul}</p>
          <p className="text-xs text-muted-foreground">{row.original.tempat}</p>
          {row.original.agendaLain?.length ? (
            <p className="text-xs text-muted-foreground">Agenda lain: {row.original.agendaLain.join("; ")}</p>
          ) : null}
        </div>
      ),
    },
    {
      id: "agenda",
      accessorFn: (row) => (row.agendaKeamanan ? 1 : 0),
      header: "Agenda Keamanan",
      cell: ({ row }) =>
        row.original.agendaKeamanan ? (
          <Badge variant="success">Ada</Badge>
        ) : (
          <div className="space-y-0.5">
            <Badge variant="muted">Belum ada</Badge>
            <p className="text-xs text-muted-foreground">Sebelum juknis terbit</p>
          </div>
        ),
    },
    {
      id: "hadir",
      accessorFn: (row) => (row.hadir !== undefined ? persen(row.hadir, row.undangan) : -1),
      header: "Kehadiran",
      meta: { headerAlign: "right", cellAlign: "right" },
      cell: ({ row }) =>
        row.original.hadir !== undefined ? (
          <span className="tabular-nums">
            {formatNumber(row.original.hadir)} dari {formatNumber(row.original.undangan)}
            <span className="block text-xs text-muted-foreground">{formatPercent(persen(row.original.hadir, row.original.undangan))}</span>
          </span>
        ) : (
          <Badge variant="info">Terjadwal</Badge>
        ),
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => {
        const pertemuan = row.original;
        if (pertemuan.hadir !== undefined) return null;
        const belumHari = pertemuan.tanggal > HARI_INI;
        return (
          <Button
            size="xs"
            variant="outline"
            aria-disabled={belumHari || undefined}
            onClick={() => {
              if (belumHari) {
                toast.info(`Kehadiran dicatat pada hari pertemuan, ${formatHariTanggal(pertemuan.tanggal)}.`);
                return;
              }
              onHadir(pertemuan);
            }}
          >
            Catat kehadiran
          </Button>
        );
      },
    },
  ];
}

function JadwalPertemuanDialog({
  open,
  onOpenChange,
  onSave,
  nomor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (pertemuan: PertemuanWali) => void;
  nomor: number;
}) {
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [tempat, setTempat] = useState("");
  const [undangan, setUndangan] = useState<number | null>(ORANG_TUA.jumlahWali);
  const [agendaLain, setAgendaLain] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const submit = () => {
    const next = {
      judul: judul.trim() ? undefined : "Tulis nama pertemuan",
      tanggal: tanggal ? undefined : "Isi tanggal pertemuan",
      tempat: tempat.trim() ? undefined : "Tulis tempat pertemuan",
      undangan: undangan && undangan > 0 ? undefined : "Isi jumlah wali yang diundang",
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    onSave({
      id: `pw-baru-${nomor}`,
      tanggal,
      judul: judul.trim(),
      tempat: tempat.trim(),
      undangan: undangan ?? ORANG_TUA.jumlahWali,
      terjadwal: true,
      agendaKeamanan: true,
      agendaLain: agendaLain
        .split("\n")
        .map((baris) => baris.trim())
        .filter(Boolean),
    });
  };

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Jadwalkan pertemuan wali" description="Agenda keamanan dan kesejahteraan santri ikut otomatis." submitLabel="Jadwalkan" onSubmit={submit}>
      <TextField id="pw-judul" label="Nama pertemuan" required value={judul} onChange={setJudul} placeholder="Mis. Pertemuan wali awal semester genap" maxLength={BATAS_ISIAN.judul} error={errors.judul} />
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField id="pw-tanggal" label="Tanggal" required value={tanggal} onChange={setTanggal} minDate={hariIniLokal()} error={errors.tanggal} />
        <NumberField id="pw-undangan" label="Wali diundang" required value={undangan} onChange={setUndangan} min={1} error={errors.undangan} />
      </div>
      <TextField id="pw-tempat" label="Tempat" required value={tempat} onChange={setTempat} maxLength={BATAS_ISIAN.tempat} error={errors.tempat} />
      <div className="space-y-1.5 rounded-lg border border-border/60 bg-muted/30 px-4 py-3">
        <p className="flex items-center gap-1.5 text-xs font-medium">
          <LockIcon size={14} className="text-muted-foreground" />
          Agenda tetap, tidak bisa dihapus (juknis Bab IV H3)
        </p>
        <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
          {AGENDA_TETAP_WALI.map((agenda) => (
            <li key={agenda}>{agenda}</li>
          ))}
        </ul>
      </div>
      <TextAreaField
        id="pw-agenda"
        label="Agenda lain"
        rows={3}
        value={agendaLain}
        onChange={setAgendaLain}
        maxLength={BATAS_ISIAN.catatan}
        hint="Satu agenda per baris, mis. pembagian rapor."
      />
    </FormDialog>
  );
}

function CatatHadirDialog({
  open,
  onOpenChange,
  onSave,
  pertemuan,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (hadir: number) => void;
  pertemuan: PertemuanWali;
}) {
  const [hadir, setHadir] = useState<number | null>(null);
  const [error, setError] = useState<string>();

  const submit = () => {
    const message =
      hadir === null || hadir < 0 ? "Isi jumlah wali yang hadir" : hadir > pertemuan.undangan ? `Paling banyak ${pertemuan.undangan} wali yang diundang` : undefined;
    setError(message);
    if (message || hadir === null) return;
    onSave(hadir);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat kehadiran wali"
      description={`${pertemuan.judul} · ${formatHariTanggal(pertemuan.tanggal)}`}
      submitLabel="Simpan kehadiran"
      onSubmit={submit}
    >
      <NumberField
        id="pw-hadir"
        label="Wali yang hadir"
        required
        value={hadir}
        onChange={setHadir}
        min={0}
        max={pertemuan.undangan}
        error={error}
        hint={`Dari ${pertemuan.undangan} wali yang diundang, menurut daftar hadir. Tingkat kehadiran menjadi indikator Tabel 8.1.`}
      />
    </FormDialog>
  );
}

function FormulirKertas() {
  return (
    <div className="space-y-4 text-sm">
      <Alert
        tone="warning"
        size="sm"
        icon={WarningIcon}
        description="Pratinjau. Formulir dicetak sesudah kebijakan ditetapkan, karena memuat nomor SK dan ringkasan versi yang berlaku."
      />
      <div className="space-y-3 rounded-xl border border-border/60 p-4">
        <div className="text-center">
          <p className="font-semibold">{DEMO_PESANTREN.nama}</p>
          <p className="text-xs text-muted-foreground">
            {DEMO_PESANTREN.alamat}, {DEMO_PESANTREN.kabupaten}
          </p>
        </div>
        <p className="text-center font-semibold">Tanda Terima Kebijakan Pelindungan Santri</p>
        <p className="text-xs text-muted-foreground">Nomor SK: diisi sesudah kebijakan ditetapkan</p>
        <div className="space-y-1">
          <p className="text-xs font-medium">Saya sudah menerima dan membaca:</p>
          <ul className="list-disc space-y-0.5 pl-5 text-xs">
            <li>Ringkasan Kebijakan Pelindungan Santri, termasuk larangan hukuman fisik dan perlakuan yang merendahkan.</li>
            <li>Ringkasan kode etik perilaku seluruh personel pesantren.</li>
            <li>
              Kanal pengaduan: Satgas PPK {DEMO_PESANTREN.nomorPengaduan}, petugas {PETUGAS.join(" dan ")}, formulir daring, Telepontren{" "}
              {KONTAK_NASIONAL.telepontren.kontak}, dan SAPA 129.
            </li>
          </ul>
        </div>
        <div className="grid gap-2 text-xs sm:grid-cols-2">
          {["Nama wali", "Nama santri", "Asrama atau kelas", "Tanggal"].map((label) => (
            <div key={label} className="space-y-1">
              <p className="text-muted-foreground">{label}</p>
              <div className="h-6 border-b border-dashed border-border" />
            </div>
          ))}
        </div>
        <div className="space-y-1 text-xs">
          <p className="text-muted-foreground">Tanda tangan wali</p>
          <div className="h-12 border-b border-dashed border-border" />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Lembar yang kembali dicatat operator per asrama, sehingga kemajuan kertas dan WhatsApp terlihat di tabel yang sama. Nama santri di lembar
        kertas tidak dimasukkan ke pesan WhatsApp mana pun.
      </p>
    </div>
  );
}

type DialogState = { key: number; open: boolean; kind: "jadwal" } | { key: number; open: boolean; kind: "hadir"; id: string };

function OrangTuaIsi() {
  const router = useRouter();
  const [pertemuan, setPertemuan] = useState<PertemuanWali[]>(PERTEMUAN_WALI);
  const [dialog, setDialog] = useState<DialogState>({ key: 0, open: false, kind: "jadwal" });
  const [formulirOpen, setFormulirOpen] = useState(false);
  const [tanyaPengingat, setTanyaPengingat] = useState(false);
  const [pengingatKanal, setPengingatKanal] = useState<string | null>(null);
  const [tanyaKirim, setTanyaKirim] = useState(false);
  const [kebijakanTerkirim, setKebijakanTerkirim] = useState<string | null>(null);

  const totalWali = ORANG_TUA.jumlahWali;
  const kanalDibaca = KANAL_DIBAGIKAN.dibacaWhatsapp + KANAL_DIBAGIKAN.kertasKembali;
  const belumBacaWhatsapp = KANAL_DIBAGIKAN.lewatWhatsapp - KANAL_DIBAGIKAN.dibacaWhatsapp;
  const kertasBelumKembali = KANAL_DIBAGIKAN.lewatKertas - KANAL_DIBAGIKAN.kertasKembali;
  const lampau = pertemuan.filter((item) => item.hadir !== undefined);
  const rataHadir = persen(
    lampau.reduce((sum, item) => sum + (item.hadir ?? 0), 0),
    lampau.reduce((sum, item) => sum + item.undangan, 0)
  );
  const bisaKirim = KEBIJAKAN.status === "ditetapkan";
  const pertemuanBerikutnya = pertemuan.filter((item) => item.terjadwal && item.tanggal >= HARI_INI).sort((a, b) => a.tanggal.localeCompare(b.tanggal))[0];
  const target = dialog.kind === "hadir" ? pertemuan.find((item) => item.id === dialog.id) : undefined;
  const tutup = (open: boolean) => {
    if (!open) setDialog((prev) => ({ ...prev, open: false }));
  };

  const kirimKebijakan = () => {
    if (!bisaKirim) {
      toast.warning("Konfirmasi belum bisa dikirim", {
        description: `Kebijakan masih ${KEBIJAKAN.versi} dan belum ber-SK. Wali harus menerima versi yang berlaku, jadi kirim sesudah pimpinan menetapkannya.`,
        action: { label: "Buka Kebijakan", onClick: () => router.push("/safeguard/kebijakan") },
      });
      return;
    }
    setTanyaKirim(true);
  };

  return (
    <>
      <PageHeader
        title="Keterlibatan Orang Tua"
        description="Penerimaan kebijakan dan kanal pengaduan oleh wali santri, serta pertemuan wali berkala."
        titleBadge={<FeatureTag ids={["GD-6"]} />}
      />

      <StatGrid>
        <StatCard
          label="Wali Santri"
          value={totalWali}
          icon={UsersIcon}
          helper={`${formatNumber(WALI_WHATSAPP)} lewat WhatsApp, ${formatNumber(totalWali - WALI_WHATSAPP)} lewat formulir kertas`}
        />
        <StatCard
          label="Kebijakan Dikonfirmasi"
          value={formatPercent(persen(ORANG_TUA.dikonfirmasi, totalWali))}
          icon={FileCheckIcon}
          tone="warning"
          helper={`${ORANG_TUA.dikonfirmasi} dari ${formatNumber(totalWali)} · menunggu kebijakan ditetapkan`}
        />
        <StatCard
          label="Informasi Kanal Dibaca"
          value={formatPercent(persen(kanalDibaca, totalWali))}
          icon={InboxIcon}
          tone="info"
          helper={`${formatNumber(kanalDibaca)} dari ${formatNumber(totalWali)} wali`}
        />
        <StatCard
          label="Kehadiran Pertemuan Wali"
          value={formatPercent(rataHadir)}
          icon={CalendarIcon}
          helper={`Rata-rata ${lampau.length} pertemuan terakhir`}
        />
      </StatGrid>

      <Card>
        <CardHeading
          icon={FileCheckIcon}
          title="Konfirmasi Penerimaan Kebijakan"
          description={
            <>
              Bukti penerimaan kebijakan, kode etik, dan nomor pengaduan · <JuknisRef>Bab IV H2, Tabel 8.1</JuknisRef>
            </>
          }
          actions={
            kebijakanTerkirim ? (
              <Badge variant="info">Terkirim {formatDateId(kebijakanTerkirim)}</Badge>
            ) : (
              <Badge variant="warning">Menunggu kebijakan ditetapkan</Badge>
            )
          }
        />
        <CardContent className="space-y-5">
          {!bisaKirim ? (
            <Alert
              tone="warning"
              icon={WarningIcon}
              title={`Kebijakan masih ${KEBIJAKAN.versi}, belum ber-SK`}
              action={<TextLink href="/safeguard/kebijakan">Buka Kebijakan</TextLink>}
            >
              <p>
                Diperbarui {formatDateId(KEBIJAKAN.diperbarui)}. Konfirmasi dikirim sesudah pimpinan menetapkannya, supaya wali menerima versi
                yang berlaku. Informasi kanal pengaduan boleh dibagikan lebih dulu, dan sudah dibagikan {formatDateId(KANAL_DIBAGIKAN.tanggal)}.
              </p>
            </Alert>
          ) : null}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-medium">
                {ORANG_TUA.dikonfirmasi} dari {formatNumber(totalWali)} wali mengonfirmasi
              </span>
              <span className="tabular-nums text-muted-foreground">{formatPercent(persen(ORANG_TUA.dikonfirmasi, totalWali))}</span>
            </div>
            <Progress value={persen(ORANG_TUA.dikonfirmasi, totalWali)} label="Wali yang mengonfirmasi penerimaan kebijakan" tone="success" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-border/60 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <WhatsappIcon size={18} className="text-primary-600" />
                Tautan WhatsApp Sekali Pakai
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>Tiap wali menerima tautan unik yang hanya berlaku satu kali.</li>
                <li>Tautan membuka ringkasan kebijakan, kode etik, dan kanal pengaduan tanpa akun dan tanpa kata sandi.</li>
                <li>Wali menekan &ldquo;Saya sudah menerima&rdquo;; konfirmasinya tercatat per wali dan per asrama.</li>
                <li>Sasaran: {formatNumber(WALI_WHATSAPP)} wali yang nomor WhatsApp-nya tercatat.</li>
              </ul>
            </div>
            <div className="space-y-2 rounded-xl border border-border/60 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <FileTextIcon size={18} className="text-primary-600" />
                Formulir Kertas
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>Masuk berkas penerimaan santri baru, dan dibagikan di pertemuan wali untuk wali santri lama.</li>
                <li>Berisi ringkasan dan lembar tanda terima bertanda tangan; operator mencatat lembar yang kembali per asrama.</li>
                <li>Sasaran: {formatNumber(totalWali - WALI_WHATSAPP)} wali tanpa WhatsApp, dan wali yang lebih nyaman dengan kertas.</li>
              </ul>
              <Button size="sm" variant="outline" onClick={() => setFormulirOpen(true)}>
                Pratinjau formulir
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold">Pratinjau Pesan WhatsApp</p>
            <div className="max-w-xl space-y-2 rounded-2xl rounded-tl-sm border border-border/60 bg-muted/40 px-4 py-3 text-sm">
              {PESAN_WHATSAPP.map((baris) => (
                <p key={baris} className={baris.startsWith("himayah.") ? "font-medium text-primary-700 wrap-anywhere" : undefined}>
                  {baris}
                </p>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Pesan tidak memuat nama santri, nomor kasus, atau data sensitif lain, karena ponsel sering dipakai bersama. Tautan yang unik per
              wali cukup untuk mencatat siapa yang sudah mengonfirmasi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button aria-disabled={!bisaKirim || undefined} onClick={kirimKebijakan}>
              <SendIcon size={16} />
              Kirim ke {formatNumber(WALI_WHATSAPP)} wali
            </Button>
            {!bisaKirim ? <p className="text-xs text-muted-foreground">Bisa dikirim sesudah kebijakan ber-SK.</p> : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeading
          icon={InboxIcon}
          title="Informasi Kanal Pengaduan"
          description={
            <>
              Dibagikan {formatDateId(KANAL_DIBAGIKAN.tanggal)}, sebelum kebijakan ditetapkan · <JuknisRef>Bab IV H4</JuknisRef>
            </>
          }
          actions={<Badge variant="success">Sudah dibagikan</Badge>}
        />
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-medium">
                {formatNumber(kanalDibaca)} dari {formatNumber(totalWali)} wali sudah membaca
              </span>
              <span className="tabular-nums text-muted-foreground">{formatPercent(persen(kanalDibaca, totalWali))}</span>
            </div>
            <Progress value={persen(kanalDibaca, totalWali)} label="Wali yang membaca informasi kanal pengaduan" tone="info" />
            <p className="text-xs text-muted-foreground">
              WhatsApp: {formatNumber(KANAL_DIBAGIKAN.dibacaWhatsapp)} dari {formatNumber(KANAL_DIBAGIKAN.lewatWhatsapp)} membuka tautan. Kertas:{" "}
              {KANAL_DIBAGIKAN.kertasKembali} dari {KANAL_DIBAGIKAN.lewatKertas} lembar kembali; sisanya dibagikan lagi di pertemuan wali
              {pertemuanBerikutnya ? ` ${formatDateId(pertemuanBerikutnya.tanggal)}` : ""}.
            </p>
          </div>
          <Alert tone="info" size="sm" icon={InfoIcon} description="Kanal ini bisa dipakai orang tua langsung, tanpa melalui pengasuh atau wali kamar anaknya (juknis Bab IV H4)." />
          <div className="space-y-1.5">
            <p className="text-sm font-semibold">Yang Dibagikan</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>
                Nomor pengaduan Satgas PPK {DEMO_PESANTREN.nomorPengaduan}, dikelola Satgas dan bukan nomor pribadi pengasuh.
              </li>
              <li>Petugas penerima laporan: {PETUGAS.join(" dan ")}.</li>
              <li>Formulir pengaduan daring tanpa akun, boleh tanpa nama, dengan kode lacak untuk melihat perkembangan laporan.</li>
              <li>Jalur langsung ke {DEMO_WILAYAH.kankemenag} bila yang dilaporkan pimpinan atau anggota Satgas.</li>
              <li>
                {KONTAK_NASIONAL.telepontren.title} {KONTAK_NASIONAL.telepontren.kontak} ({KONTAK_NASIONAL.telepontren.detail}),{" "}
                {KONTAK_NASIONAL.sapa.title}, dan {KONTAK_NASIONAL.polisi.title} {KONTAK_NASIONAL.polisi.kontak}.
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => setTanyaPengingat(true)}>
              <SendIcon size={16} />
              Kirim pengingat ke {formatNumber(belumBacaWhatsapp)} wali
            </Button>
            <p className="text-xs text-muted-foreground">
              {pengingatKanal ? `Pengingat terakhir dikirim ${formatDateId(pengingatKanal)}.` : "Untuk wali yang belum membuka tautan WhatsApp."}{" "}
              {kertasBelumKembali} lembar kertas belum kembali.
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3" aria-label="Kemajuan per asrama">
        <SectionHeader
          title="Kemajuan per Asrama"
          description="Informasi kanal yang sudah dibaca dan konfirmasi kebijakan, per asrama dan wali santri tidak mukim."
          count={ASRAMA_WALI.length}
        />
        <DataTable label="Kemajuan per asrama" columns={asramaColumns(!!kebijakanTerkirim)} data={ASRAMA_WALI} hideToolbar paginated={false} />
        <p className="text-xs text-muted-foreground">
          Jumlah: {formatNumber(totalWali)} wali · kanal dibaca {formatNumber(kanalDibaca)} · kebijakan dikonfirmasi {ORANG_TUA.dikonfirmasi}.
        </p>
      </section>

      <Card>
        <CardHeading
          icon={UsersIcon}
          title="Pertemuan Wali Berkala"
          description={
            <>
              Agenda tetap keamanan dan kesejahteraan santri; kehadiran menjadi indikator · <JuknisRef>Bab IV H3, Tabel 8.1</JuknisRef>
            </>
          }
          actions={
            <Button size="sm" variant="outline" onClick={() => setDialog((prev) => ({ key: prev.key + 1, open: true, kind: "jadwal" }))}>
              <CalendarIcon size={16} />
              Jadwalkan pertemuan
            </Button>
          }
        />
        <CardContent className="space-y-4">
          <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <LockIcon size={14} className="text-muted-foreground" />
              Agenda tetap setiap pertemuan
            </p>
            <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
              {AGENDA_TETAP_WALI.map((agenda) => (
                <li key={agenda}>{agenda}</li>
              ))}
            </ul>
          </div>
          <DataTable
            label="Pertemuan wali"
            columns={pertemuanColumns((item) => setDialog((prev) => ({ key: prev.key + 1, open: true, kind: "hadir", id: item.id })))}
            data={pertemuan}
            hideToolbar
            paginated={false}
            defaultSorting={[{ id: "tanggal", desc: false }]}
          />
        </CardContent>
      </Card>

      {dialog.kind === "jadwal" ? (
        <JadwalPertemuanDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          nomor={dialog.key}
          onSave={(baru) => {
            setPertemuan((current) => [...current, baru]);
            setDialog((prev) => ({ ...prev, open: false }));
            toast.success(`Pertemuan wali dijadwalkan ${formatHariTanggal(baru.tanggal)}, dengan agenda tetap keamanan santri.`);
          }}
        />
      ) : null}
      {target ? (
        <CatatHadirDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          pertemuan={target}
          onSave={(hadir) => {
            setPertemuan((current) => current.map((item) => (item.id === target.id ? { ...item, hadir, terjadwal: false } : item)));
            setDialog((prev) => ({ ...prev, open: false }));
            toast.success(`Kehadiran ${hadir} dari ${target.undangan} wali dicatat.`);
          }}
        />
      ) : null}
      <DetailDrawer open={formulirOpen} onOpenChange={setFormulirOpen} title="Formulir kertas tanda terima">
        <FormulirKertas />
      </DetailDrawer>
      <ConfirmDialog
        open={tanyaPengingat}
        onOpenChange={setTanyaPengingat}
        title={`Kirim pengingat ke ${formatNumber(belumBacaWhatsapp)} wali?`}
        description="Pengingat dikirim lewat WhatsApp ke wali yang belum membuka informasi kanal pengaduan. Isinya sama dengan kiriman 25 November dan tidak memuat data santri."
        confirmLabel="Kirim pengingat"
        onConfirm={() => {
          setPengingatKanal(HARI_INI);
          setTanyaPengingat(false);
          toast.success(`Pengingat dikirim ke ${formatNumber(belumBacaWhatsapp)} wali lewat WhatsApp.`);
        }}
      />
      <ConfirmDialog
        open={tanyaKirim}
        onOpenChange={setTanyaKirim}
        title={`Kirim konfirmasi ke ${formatNumber(WALI_WHATSAPP)} wali?`}
        description="Tiap wali menerima tautan sekali pakai untuk membaca ringkasan kebijakan dan mengonfirmasi penerimaannya."
        confirmLabel="Kirim"
        onConfirm={() => {
          setKebijakanTerkirim(HARI_INI);
          setTanyaKirim(false);
          toast.success(`Konfirmasi dikirim ke ${formatNumber(WALI_WHATSAPP)} wali.`);
        }}
      />
    </>
  );
}

/** Halaman Keterlibatan Orang Tua (GD-6): konfirmasi kebijakan, kanal pengaduan, dan pertemuan wali. */
export function OrangTuaPage() {
  return (
    <RoleGate route="/safeguard/orang-tua">
      <OrangTuaIsi />
    </RoleGate>
  );
}
