"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { updateSatgas, useSafeguardR1 } from "@/components/features/safeguard/safeguard-r1-store";
import { CheckList, CheckRow, DEMO_TODAY, GuardedButton, PrintArea, printDocument } from "@/components/features/safeguard/safeguard-r1-ui";
import { cekKomposisi } from "@/components/features/safeguard/satgas-komposisi";
import { SatgasSkDocument } from "@/components/features/safeguard/satgas-sk-document";
import { SatgasUbahDialog } from "@/components/features/safeguard/satgas-ubah-dialog";
import { TextField } from "@/components/form";
import {
  ChecklistIcon,
  HistoryIcon,
  InfoIcon,
  PencilIcon,
  PrinterIcon,
  ShieldCheckIcon,
  StampIcon,
  WarningIcon,
  XCircleIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { InfoRow } from "@/components/ui/info-row";
import { SectionHeader } from "@/components/ui/section-header";
import { Timeline } from "@/components/ui/timeline";
import { TextLink } from "@/components/ui/text-link";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { DEMO_USERS, SATGAS_UNSUR_LABEL, type SatgasMember } from "@/lib/himayah/demo/people";
import { KANAL_PESANTREN } from "@/lib/himayah/demo/safeguard";
import { SAFEGUARD_TEXT_LIMITS, TUGAS_SATGAS } from "@/lib/himayah/demo/safeguard-extra";
import { LARANGAN_SATGAS } from "@/lib/himayah/juknis";
import { canOpen } from "@/lib/himayah/roles";

const JABATAN_LABEL = { ketua: "Ketua", sekretaris: "Sekretaris", anggota: "Anggota" } as const;
const BIDANG_BADGE = {
  pencegahan: { label: "Pencegahan", tone: "success" },
  penanganan: { label: "Penanganan kasus", tone: "info" },
  umum: { label: "Semua anggota", tone: "muted" },
} as const;

export function SatgasPage() {
  return (
    <RoleGate route="/safeguard/satgas">
      <SatgasContent />
    </RoleGate>
  );
}

function SatgasContent() {
  const user = useCurrentUser();
  const { satgas, personel } = useSafeguardR1();
  const [editOpen, setEditOpen] = useState(false);
  const [skOpen, setSkOpen] = useState(false);
  const [skNomor, setSkNomor] = useState("014/SK/PP-DH/XII/2026");
  const [skError, setSkError] = useState<string>();

  const readOnly = user.role === "anggota_satgas";
  const canChange = user.role === "pimpinan" || user.role === "operator";
  const changeBlocked = canChange
    ? null
    : user.role === "ketua_satgas"
      ? "Susunan Satgas ditetapkan pimpinan melalui SK dan disiapkan operator. Sampaikan usulan perubahan kepada pimpinan."
      : "Anggota Satgas hanya dapat membaca halaman ini.";
  const skBlocked =
    user.role === "pimpinan"
      ? null
      : `SK perubahan ditetapkan ${DEMO_USERS.pimpinan.name} selaku pimpinan pesantren.`;

  const checks = cekKomposisi(satgas.anggota, personel, {
    mode: "berlaku",
    berubahSejakSk: satgas.berubahSejakSk,
    publikasi: { lokasi: KANAL_PESANTREN.papanDipasang.length, sejak: KANAL_PESANTREN.papanDicetak },
    tembusan: satgas.tembusanKankemenag,
  });
  const okCount = checks.filter((check) => check.state === "ok").length;
  const hasFail = checks.some((check) => check.state === "fail");
  const belumSk = satgas.anggota.filter((member) => !satgas.anggotaSk.includes(member.id));
  const perempuan = satgas.anggota.filter((member) => member.jenisKelamin === "P").length;

  const columns: ColumnDef<SatgasMember, unknown>[] = [
    {
      id: "nama",
      header: "Nama",
      accessorFn: (row) => row.nama,
      cell: ({ row }) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium">{row.original.nama}</span>
          {belumSk.some((member) => member.id === row.original.id) ? <Badge variant="warning">Menunggu SK</Badge> : null}
        </div>
      ),
    },
    {
      id: "jabatan",
      header: "Jabatan",
      accessorFn: (row) => JABATAN_LABEL[row.jabatan],
      cell: ({ row }) => (
        <Badge variant={row.original.jabatan === "anggota" ? "muted" : "info"}>{JABATAN_LABEL[row.original.jabatan]}</Badge>
      ),
    },
    { id: "unsur", header: "Unsur", accessorFn: (row) => SATGAS_UNSUR_LABEL[row.unsur] },
    {
      id: "jk",
      header: "Jenis Kelamin",
      accessorFn: (row) => (row.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"),
    },
    {
      id: "kompetensi",
      header: "Kompetensi",
      accessorFn: (row) => row.kompetensi ?? "",
      cell: ({ row }) => row.original.kompetensi ?? "—",
    },
    {
      id: "penerima",
      header: "Penerima Laporan",
      accessorFn: (row) => (row.penerimaLaporan ? 1 : 0),
      cell: ({ row }) => (row.original.penerimaLaporan ? <Badge variant="info">Ya</Badge> : "—"),
    },
    {
      id: "akses",
      header: "Akses Kasus",
      accessorFn: (row) => (row.aksesKasus ? 1 : 0),
      cell: ({ row }) =>
        row.original.aksesKasus ? <Badge variant="success">Ya</Badge> : <Badge variant="muted">Tidak, bidang pencegahan</Badge>,
    },
    {
      id: "pelatihan",
      header: "Pelatihan PPK",
      accessorFn: (row) => row.pelatihanPPK ?? "",
      cell: ({ row }) =>
        row.original.pelatihanPPK ? formatDateId(row.original.pelatihanPPK) : <Badge variant="warning">Belum</Badge>,
    },
  ];

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="Satgas PPK"
          titleBadge={<FeatureTag ids={["GD-4"]} />}
          description={
            <>
              Susunan Satuan Tugas Pencegahan dan Penanganan Kekerasan, pemeriksaan komposisinya, dan SK pembentukannya. Satgas
              menerima laporan dan menangani kasus, jadi susunannya harus memenuhi syarat juknis. <JuknisRef>Bab V D</JuknisRef>
            </>
          }
          actions={
            <>
              {!readOnly ? (
                <GuardedButton variant="outline" blockedReason={changeBlocked} onClick={() => setEditOpen(true)}>
                  <PencilIcon size={16} />
                  Ubah susunan
                </GuardedButton>
              ) : null}
              <Button variant={readOnly ? "outline" : "default"} onClick={() => printDocument()}>
                <PrinterIcon size={16} />
                Cetak SK
              </Button>
            </>
          }
        />

        {readOnly ? (
          <Alert
            tone="muted"
            size="sm"
            icon={InfoIcon}
            description="Anda melihat halaman ini sebagai anggota Satgas: hanya baca. Perubahan susunan disiapkan operator dan ditetapkan pimpinan."
          />
        ) : null}

        {satgas.berubahSejakSk ? (
          <Alert
            tone="warning"
            icon={WarningIcon}
            title={`Susunan berubah sejak SK ${satgas.skNomor}`}
            description={`Tetapkan SK perubahan supaya susunan baru berlaku, lalu tembusannya dikirim otomatis ke ${DEMO_WILAYAH.kankemenag}.${
              belumSk.length ? ` Anggota baru (${belumSk.map((member) => member.nama).join(", ")}) belum membuka kasus sampai SK ditetapkan.` : ""
            }`}
            action={
              !readOnly ? (
                <GuardedButton size="sm" blockedReason={skBlocked} onClick={() => setSkOpen(true)}>
                  <StampIcon size={16} />
                  Tetapkan SK perubahan
                </GuardedButton>
              ) : null
            }
          />
        ) : null}

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="min-w-0 space-y-6 xl:col-span-2">
            <Card>
              <CardHeading
                icon={ChecklistIcon}
                title="Pemeriksaan Komposisi"
                description={
                  <>
                    Diperiksa otomatis setiap kali susunan berubah. <JuknisRef>Bab V D1</JuknisRef>
                  </>
                }
                actions={
                  <Badge variant={hasFail ? "danger" : okCount === checks.length ? "success" : "warning"}>
                    {okCount} dari {checks.length} terpenuhi
                  </Badge>
                }
              />
              <CardContent>
                <CheckList label="Pemeriksaan komposisi Satgas">
                  {checks.map((check, index) => (
                    <CheckRow
                      key={check.id}
                      marker={String.fromCharCode(97 + index)}
                      state={check.state}
                      title={check.title}
                      label={check.label}
                      detail={check.detail}
                      action={
                        check.id === "pelatihan" && check.state !== "ok" && canOpen(user.role, "/safeguard/pelatihan") ? (
                          <TextLink href="/safeguard/pelatihan" className="text-xs">
                            Jadwalkan di Pelatihan
                          </TextLink>
                        ) : check.id === "publikasi" && check.state !== "ok" && canOpen(user.role, "/safelapor/kanal") ? (
                          <TextLink href="/safelapor/kanal" className="text-xs">
                            Cetak ulang papan di Kanal Pelaporan
                          </TextLink>
                        ) : undefined
                      }
                    />
                  ))}
                </CheckList>
              </CardContent>
            </Card>

            <section className="space-y-3">
              <SectionHeader
                title="Anggota"
                count={satgas.anggota.length}
                description={`${perempuan} perempuan, ${satgas.anggota.length - perempuan} laki-laki. Penerima laporan dipasang di papan informasi kanal.`}
              />
              <DataTable
                label="Daftar anggota Satgas PPK"
                columns={columns}
                data={satgas.anggota}
                hideToolbar
                paginated={false}
                emptyText="Belum ada anggota."
                renderRowNote={(row) =>
                  row.unsur === "santri" ? (
                    <p className="text-xs text-muted-foreground">
                      Bekerja di bidang pencegahan (sosialisasi, pemetaan titik rawan) dan tidak membuka kasus.
                    </p>
                  ) : row.keluargaDari ? (
                    <p className="text-xs text-muted-foreground">
                      Keluarga pimpinan pesantren: tidak menangani kasus yang melibatkan keluarganya dan otomatis dikeluarkan dari
                      kasus itu (Bab V D3e).
                    </p>
                  ) : null
                }
              />
              <Alert
                tone="info"
                size="sm"
                icon={ShieldCheckIcon}
                title="Perwakilan santri tidak membuka kasus"
                description="Rekomendasi: santri masih anak dan bisa sebaya dengan korban atau terlapor. Perwakilan santri ikut menyusun program pencegahan, sosialisasi, dan pemetaan titik rawan, tetapi tidak membuka register kasus."
              />
            </section>
          </div>

          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeading
                icon={StampIcon}
                title="SK Pembentukan"
                description="Ditetapkan pimpinan; tembusannya ke Kankemenag."
                actions={<Badge variant={satgas.berubahSejakSk ? "warning" : "success"}>{satgas.berubahSejakSk ? "Perlu SK perubahan" : "Berlaku"}</Badge>}
              />
              <CardContent className="space-y-3">
                <InfoRow boxed label="Nomor SK" value={satgas.skNomor} copyValue={satgas.skNomor} />
                <InfoRow boxed label="Tanggal SK" value={formatDateId(satgas.skTanggal)} helper={`Ditetapkan ${DEMO_USERS.pimpinan.name}`} />
                <InfoRow
                  boxed
                  label="Tembusan Kankemenag"
                  value={formatDateId(satgas.tembusanKankemenag)}
                  helper={`Terkirim ke ${DEMO_WILAYAH.kankemenag}`}
                />
                <InfoRow
                  boxed
                  label="Publikasi"
                  value={`Papan informasi, ${KANAL_PESANTREN.papanDipasang.length} lokasi`}
                  helper={KANAL_PESANTREN.papanDipasang.join(", ")}
                />
                <Button variant="outline" className="w-full" onClick={() => printDocument()}>
                  <PrinterIcon size={16} />
                  Cetak SK
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeading icon={HistoryIcon} title="Riwayat Susunan" description="Setiap perubahan tercatat." />
              <CardContent>
                <Timeline
                  items={satgas.riwayat.map((item, index) => ({
                    id: `${item.at}-${index}`,
                    icon: index === 0 && satgas.berubahSejakSk ? PencilIcon : StampIcon,
                    tone: index === 0 && satgas.berubahSejakSk ? "warning" : "primary",
                    title: item.aksi,
                    meta: `${item.oleh} · ${formatDateId(item.at)}`,
                  }))}
                />
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeading
              icon={ShieldCheckIcon}
              title="Tugas Satgas"
              description={
                <>
                  Perwakilan santri ikut tugas bidang pencegahan saja. <JuknisRef>Bab V D2</JuknisRef>
                </>
              }
            />
            <CardContent>
              <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
                {TUGAS_SATGAS.map((tugas) => {
                  const bidang = BIDANG_BADGE[tugas.bidang];
                  return (
                    <li key={tugas.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
                      <span className="w-4 shrink-0 font-semibold text-muted-foreground">{tugas.id}.</span>
                      <span className="min-w-0 flex-1 basis-48">{tugas.title}</span>
                      <Badge variant={bidang.tone} size="sm">
                        {bidang.label}
                      </Badge>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeading
              icon={XCircleIcon}
              title="Larangan bagi Anggota"
              description={
                <>
                  Ditampilkan juga saat anggota membuka kasus. <JuknisRef>Bab V D3</JuknisRef>
                </>
              }
            />
            <CardContent>
              <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
                {LARANGAN_SATGAS.map((larangan) => (
                  <li key={larangan.id} className="flex gap-3 px-4 py-2.5 text-sm">
                    <span className="w-4 shrink-0 font-semibold text-muted-foreground">{larangan.id}.</span>
                    <span className="min-w-0">
                      {larangan.title}
                      {larangan.detail ? <span className="block text-xs text-muted-foreground">{larangan.detail}</span> : null}
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>

      <SatgasUbahDialog open={editOpen} onOpenChange={setEditOpen} satgas={satgas} personel={personel} />

      <ConfirmDialog
        open={skOpen}
        onOpenChange={setSkOpen}
        title="Tetapkan SK perubahan Satgas?"
        description={`SK baru menggantikan SK ${satgas.skNomor}. Susunan baru langsung berlaku dan tembusannya dikirim ke ${DEMO_WILAYAH.kankemenag}.`}
        confirmLabel="Tetapkan"
        onConfirm={() => {
          const nomor = skNomor.trim();
          if (!nomor) {
            setSkError("Nomor SK wajib diisi");
            return;
          }
          updateSatgas(
            {
              skNomor: nomor,
              skTanggal: DEMO_TODAY,
              tembusanKankemenag: DEMO_TODAY,
              anggotaSk: satgas.anggota.map((member) => member.id),
              berubahSejakSk: false,
            },
            { oleh: user.name, aksi: `SK perubahan ${nomor} ditetapkan; tembusan dikirim ke Kankemenag` }
          );
          setSkOpen(false);
          toast.success("SK perubahan ditetapkan.", {
            description: `Tembusan dikirim ke ${DEMO_WILAYAH.kankemenag}. Cetak ulang papan informasi supaya kontak penerima laporan tetap benar.`,
          });
        }}
      >
        <TextField
          id="sk-perubahan"
          label="Nomor SK perubahan"
          required
          value={skNomor}
          onChange={(value) => {
            setSkNomor(value);
            if (skError) setSkError(undefined);
          }}
          error={skError}
          maxLength={SAFEGUARD_TEXT_LIMITS["kebijakan.nomor_sk"]}
        />
      </ConfirmDialog>

      <PrintArea>
        <SatgasSkDocument satgas={satgas} />
      </PrintArea>
    </>
  );
}
