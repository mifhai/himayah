"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DateField, SelectField, TextField } from "@/components/form";
import { InfoIcon, PlusIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { LIMITS, useHydrated } from "@/components/features/kasus/kasus-logic";
import { KasusSkeleton, Muted } from "@/components/features/kasus/kasus-shared";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser, type CurrentUser } from "@/lib/auth/current-user";
import { formatDateId, lowerFirst } from "@/lib/formatters";
import { AKUN_STATUS_LABEL, statusAkun, type Akun } from "@/lib/himayah/demo/lembaga";
import { tambahAkun, tambahLembaga, ubahAkun, ubahLembaga, useDirektori } from "@/lib/himayah/demo-store";
import { LEMBAGA_KIND_ANDIL, LEMBAGA_KIND_LABEL, PERJANJIAN_LABEL, type Lembaga, type LembagaKind } from "@/lib/himayah/lembaga";
import { ROLE_LABEL, ROLE_NOTE, type Role } from "@/lib/himayah/roles";

export function AkunPage() {
  return (
    <RoleGate route="/pengaturan/akun">
      <LembagaDanAkun />
    </RoleGate>
  );
}

/**
 * Lembaga satgas dan akunnya (PRD bagian 5, fitur 12). Admin Ditjen mendaftarkan lembaga; koordinator mengelola akun
 * lembaganya sendiri. Akun lembaga di luar Kemenag baru bisa dipakai sesudah perjanjiannya berlaku.
 */
function LembagaDanAkun() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const { lembaga, akun } = useDirektori();
  const [dialog, setDialog] = useState<"lembaga" | "akun" | null>(null);
  if (!hydrated) return <KasusSkeleton />;

  if (user.role !== "admin") {
    return (
      <>
        <PageHeader
          title="Lembaga dan Akun"
          description={`Akun ${user.lembaga.nama}. Anda menambah dan menonaktifkan akun lembaga sendiri.`}
          titleBadge={<FeatureTag ids={[12]} />}
          actions={
            <Button type="button" onClick={() => setDialog("akun")}>
              <PlusIcon size={16} />
              Tambah akun
            </Button>
          }
        />
        <TabelAkun akun={akun.filter((item) => item.lembagaId === user.lembagaId)} user={user} />
        {dialog === "akun" ? <AkunDialog user={user} onClose={() => setDialog(null)} /> : null}
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Lembaga dan Akun"
        description="Mendaftarkan lembaga baru tidak mengubah aplikasi: hak lihatnya mengikuti jenis lembaga dan undangan per kasus."
        titleBadge={<FeatureTag ids={[12]} />}
      />
      <Tabs defaultValue="lembaga">
        <TabsList>
          <TabsTrigger value="lembaga">
            Lembaga
            <TabsCount count={lembaga.length} />
          </TabsTrigger>
          <TabsTrigger value="akun">
            Akun
            <TabsCount count={akun.length} />
          </TabsTrigger>
        </TabsList>
        <TabsContent value="lembaga">
          <TabelLembaga
            lembaga={lembaga}
            akun={akun}
            aksi={
              <Button type="button" size="sm" onClick={() => setDialog("lembaga")}>
                <PlusIcon size={16} />
                Daftarkan lembaga
              </Button>
            }
          />
        </TabsContent>
        <TabsContent value="akun">
          <TabelAkun
            akun={akun}
            user={user}
            aksi={
              <Button type="button" size="sm" onClick={() => setDialog("akun")}>
                <PlusIcon size={16} />
                Tambah akun
              </Button>
            }
          />
        </TabsContent>
      </Tabs>
      {dialog === "lembaga" ? <LembagaDialog onClose={() => setDialog(null)} /> : null}
      {dialog === "akun" ? <AkunDialog user={user} onClose={() => setDialog(null)} /> : null}
    </>
  );
}

function TabelLembaga({ lembaga, akun, aksi }: { lembaga: Lembaga[]; akun: Akun[]; aksi: React.ReactNode }) {
  const [perjanjian, setPerjanjian] = useState<Lembaga | null>(null);
  const kolom = useMemo<ColumnDef<Lembaga, unknown>[]>(
    () => [
      {
        id: "nama",
        accessorKey: "nama",
        header: "Lembaga",
        cell: ({ row: { original } }) => (
          <div className="xl:min-w-56">
            <p className="font-medium">{original.nama}</p>
            <Muted>{original.cakupan}</Muted>
          </div>
        ),
      },
      {
        id: "kind",
        accessorFn: (row) => LEMBAGA_KIND_LABEL[row.kind],
        header: "Jenis dan Andil",
        cell: ({ row: { original } }) => (
          <div className="max-w-80">
            <p className="text-sm">{LEMBAGA_KIND_LABEL[original.kind]}</p>
            <Muted>{LEMBAGA_KIND_ANDIL[original.kind].andil}</Muted>
          </div>
        ),
      },
      {
        id: "akun",
        accessorFn: (row) => akun.filter((item) => item.lembagaId === row.id).length,
        header: "Akun",
        meta: { headerAlign: "right", cellAlign: "right" },
        cell: ({ row: { original } }) => <span className="tabular-nums">{akun.filter((item) => item.lembagaId === original.id).length}</span>,
      },
      {
        id: "perjanjian",
        accessorFn: (row) => PERJANJIAN_LABEL[row.perjanjian.status].label,
        header: "Perjanjian Data",
        meta: { headerWrap: true },
        cell: ({ row: { original } }) => {
          const { label, tone } = PERJANJIAN_LABEL[original.perjanjian.status];
          return (
            <div className="space-y-1">
              <Badge variant={tone}>{label}</Badge>
              {original.perjanjian.nomor ? (
                <Muted className="wrap-anywhere">
                  {original.perjanjian.nomor}, sampai {formatDateId(original.perjanjian.sampai)}
                </Muted>
              ) : null}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row: { original } }) =>
          original.perjanjian.status === "proses" ? (
            <Button type="button" size="xs" variant="outline" onClick={() => setPerjanjian(original)}>
              Catat perjanjian
            </Button>
          ) : null,
      },
    ],
    [akun]
  );
  return (
    <>
      <DataTable label="Daftar lembaga" columns={kolom} data={lembaga} searchPlaceholder="Cari lembaga…" emptyText="Belum ada lembaga." filters={aksi} />
      {perjanjian ? <PerjanjianDialog lembaga={perjanjian} onClose={() => setPerjanjian(null)} /> : null}
    </>
  );
}

function TabelAkun({ akun, user, aksi }: { akun: Akun[]; user: CurrentUser; aksi?: React.ReactNode }) {
  const { lembagaById } = useDirektori();
  const [ubah, setUbah] = useState<Akun | null>(null);
  const admin = user.role === "admin";
  const kolom = useMemo<ColumnDef<Akun, unknown>[]>(
    () => [
      {
        id: "nama",
        accessorKey: "nama",
        header: "Nama",
        cell: ({ row: { original } }) => (
          <div className="xl:min-w-44">
            <p className="font-medium">{original.nama}</p>
            <Muted className="wrap-anywhere">{original.email}</Muted>
          </div>
        ),
      },
      ...(admin
        ? ([
            {
              id: "lembaga",
              accessorFn: (row) => lembagaById(row.lembagaId)?.singkat ?? "",
              header: "Lembaga",
            },
          ] satisfies ColumnDef<Akun, unknown>[])
        : []),
      {
        id: "peran",
        accessorFn: (row) => ROLE_LABEL[row.role],
        header: "Peran",
        cell: ({ row: { original } }) => (
          <div>
            <p className="text-sm">{ROLE_LABEL[original.role]}</p>
            <Muted>{original.jabatan}</Muted>
          </div>
        ),
      },
      {
        id: "sk",
        accessorKey: "skSampai",
        header: "SK Berlaku Sampai",
        meta: { headerWrap: true },
        cell: ({ row: { original } }) => <span className="whitespace-nowrap">{formatDateId(original.skSampai)}</span>,
      },
      {
        id: "status",
        accessorFn: (row) => AKUN_STATUS_LABEL[statusAkun(row, lembagaById(row.lembagaId))].label,
        header: "Status",
        cell: ({ row: { original } }) => {
          const { label, tone } = AKUN_STATUS_LABEL[statusAkun(original, lembagaById(original.lembagaId))];
          return <Badge variant={tone}>{label}</Badge>;
        },
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row: { original } }) =>
          original.id === user.id ? (
            <Muted>Akun Anda</Muted>
          ) : (
            <Button type="button" size="xs" variant="outline" onClick={() => setUbah(original)}>
              {original.nonaktif ? "Aktifkan" : "Nonaktifkan"}
            </Button>
          ),
      },
    ],
    [admin, lembagaById, user.id]
  );
  return (
    <>
      <DataTable label="Daftar akun" columns={kolom} data={akun} searchPlaceholder="Cari nama…" emptyText="Belum ada akun." filters={aksi} />
      {ubah ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setUbah(null)}
          title={ubah.nonaktif ? `Aktifkan akun ${ubah.nama}?` : `Nonaktifkan akun ${ubah.nama}?`}
          description={
            ubah.nonaktif
              ? "Akunnya bisa dipakai lagi. Kasus lama tidak ikut terbuka sebelum ditunjuk ulang."
              : "Akunnya langsung tertutup. Kasus yang dipegangnya perlu ditunjukkan penggantinya; catatannya tetap tersimpan."
          }
          confirmLabel={ubah.nonaktif ? "Aktifkan" : "Nonaktifkan"}
          variant={ubah.nonaktif ? "default" : "destructive"}
          onConfirm={() => {
            ubahAkun(ubah.id, { nonaktif: !ubah.nonaktif });
            toast.success(`Akun ${ubah.nama} ${ubah.nonaktif ? "aktif lagi" : "dinonaktifkan"}.`);
            setUbah(null);
          }}
        />
      ) : null}
    </>
  );
}

const JENIS_DIDAFTARKAN = (["pppa", "ormas", "pemantau", "kemenag"] as const satisfies readonly LembagaKind[]).map((value) => ({ value, label: LEMBAGA_KIND_LABEL[value] }));

function LembagaDialog({ onClose }: { onClose: () => void }) {
  const [nama, setNama] = useState("");
  const [singkat, setSingkat] = useState("");
  const [kind, setKind] = useState<LembagaKind | "">("");
  const [cakupan, setCakupan] = useState("");
  const [errors, setErrors] = useState<{ nama?: string; kind?: string; cakupan?: string }>({});
  const submit = () => {
    const next: typeof errors = {};
    if (!nama.trim()) next.nama = "Tulis nama lembaganya.";
    if (!kind) next.kind = "Pilih jenis lembaganya.";
    if (!cakupan.trim()) next.cakupan = "Tulis cakupannya.";
    setErrors(next);
    if (Object.keys(next).length || !kind) return;
    tambahLembaga({ nama: nama.trim(), singkat: singkat.trim() || nama.trim(), kind, cakupan: cakupan.trim(), perjanjian: { status: kind === "kemenag" ? "tidak-perlu" : "proses" } });
    toast.success(`${nama.trim()} didaftarkan.`, { description: kind === "kemenag" ? "Akunnya bisa langsung dibuat." : "Akunnya bisa dipakai sesudah perjanjian data dicatat." });
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Daftarkan lembaga" submitLabel="Daftarkan" onSubmit={submit}>
      <TextField
        id="lembaga-nama"
        label="Nama lembaga"
        value={nama}
        onChange={(value) => {
          setNama(value);
          setErrors((current) => ({ ...current, nama: undefined }));
        }}
        required
        error={errors.nama}
        placeholder="Mis. Satgas RMI PWNU Jawa Timur"
        maxLength={LIMITS.singkat}
      />
      <TextField id="lembaga-singkat" label="Nama pendek" value={singkat} onChange={setSingkat} hint="Untuk tabel dan lencana." maxLength={40} />
      <SelectField
        id="lembaga-jenis"
        label="Jenis"
        value={kind}
        onChange={(value) => {
          setKind(value);
          setErrors((current) => ({ ...current, kind: undefined }));
        }}
        options={JENIS_DIDAFTARKAN}
        required
        error={errors.kind}
      />
      {kind ? <Alert tone="info" size="sm" icon={InfoIcon} title={LEMBAGA_KIND_ANDIL[kind].andil} description={`Yang terlihat: ${lowerFirst(LEMBAGA_KIND_ANDIL[kind].terlihat)}`} /> : null}
      <TextField
        id="lembaga-cakupan"
        label="Cakupan"
        value={cakupan}
        onChange={(value) => {
          setCakupan(value);
          setErrors((current) => ({ ...current, cakupan: undefined }));
        }}
        required
        error={errors.cakupan}
        placeholder="Mis. Nasional atau Provinsi Jawa Timur"
        maxLength={LIMITS.singkat}
      />
    </FormDialog>
  );
}

/** Mencatat perjanjian pemrosesan data (UU 27/2022 Pasal 18). Sesudahnya akun lembaga itu bisa dipakai. */
function PerjanjianDialog({ lembaga, onClose }: { lembaga: Lembaga; onClose: () => void }) {
  const [nomor, setNomor] = useState("");
  const [sampai, setSampai] = useState("");
  const [errors, setErrors] = useState<{ nomor?: string; sampai?: string }>({});
  const submit = () => {
    const next: typeof errors = {};
    if (!nomor.trim()) next.nomor = "Tulis nomor perjanjiannya.";
    if (!sampai) next.sampai = "Isi tanggal berakhirnya.";
    setErrors(next);
    if (Object.keys(next).length) return;
    ubahLembaga(lembaga.id, { perjanjian: { status: "berlaku", nomor: nomor.trim(), sampai } });
    toast.success(`Perjanjian dengan ${lembaga.singkat} dicatat.`, { description: "Akunnya sekarang bisa dipakai dan lembaganya bisa diundang ke kasus." });
    onClose();
  };
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title="Catat perjanjian"
      description={`Perjanjian pemrosesan data dengan ${lembaga.nama} (UU 27/2022 Pasal 18). Catat sesudah ditandatangani kedua pihak.`}
      onSubmit={submit}
    >
      <TextField
        id="perjanjian-nomor"
        label="Nomor perjanjian"
        value={nomor}
        onChange={(value) => {
          setNomor(value);
          setErrors((current) => ({ ...current, nomor: undefined }));
        }}
        required
        error={errors.nomor}
        maxLength={LIMITS.singkat}
      />
      <DateField
        id="perjanjian-sampai"
        label="Berlaku sampai"
        value={sampai}
        onChange={(value) => {
          setSampai(value);
          setErrors((current) => ({ ...current, sampai: undefined }));
        }}
        required
        error={errors.sampai}
      />
    </FormDialog>
  );
}

function inisial(nama: string): string {
  const kata = nama
    .replace(/,.*$/, "")
    .split(/\s+/)
    .filter((item) => item && !/\.$/.test(item));
  return `${kata[0]?.[0] ?? "A"}${kata[1]?.[0] ?? ""}`.toUpperCase();
}

function AkunDialog({ user, onClose }: { user: CurrentUser; onClose: () => void }) {
  const { lembaga, lembagaById } = useDirektori();
  const admin = user.role === "admin";
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState<"L" | "P" | "">("");
  const [lembagaId, setLembagaId] = useState(admin ? "" : user.lembagaId);
  const [role, setRole] = useState<Role | "">("");
  const [jabatan, setJabatan] = useState("");
  const [skSampai, setSkSampai] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"nama" | "email" | "jenisKelamin" | "lembagaId" | "role" | "jabatan" | "skSampai", string>>>({});
  const dipilih = lembagaById(lembagaId);
  const pilihanPeran: Role[] = dipilih?.kind === "pemantau" ? ["pemantau"] : ["koordinator", "anggota"];
  const bersihkan = (kunci: keyof typeof errors) => setErrors((current) => ({ ...current, [kunci]: undefined }));

  const submit = () => {
    const next: typeof errors = {};
    if (!nama.trim()) next.nama = "Tulis namanya.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Tulis alamat email yang benar.";
    if (!jenisKelamin) next.jenisKelamin = "Pilih jenis kelamin.";
    if (!lembagaId) next.lembagaId = "Pilih lembaganya.";
    if (!role || !pilihanPeran.includes(role)) next.role = "Pilih perannya.";
    if (!jabatan.trim()) next.jabatan = "Tulis jabatannya di satgas.";
    if (!skSampai) next.skSampai = "Isi tanggal berakhirnya SK.";
    setErrors(next);
    if (Object.keys(next).length || !jenisKelamin || !role) return;
    tambahAkun({ nama: nama.trim(), email: email.trim(), jenisKelamin, initials: inisial(nama), lembagaId, role, jabatan: jabatan.trim(), skSampai, duaLangkah: false });
    toast.success(`Undangan dikirim ke ${nama.trim()}.`, { description: "Akunnya aktif sesudah ia memasang verifikasi dua langkah." });
    onClose();
  };

  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Tambah akun" submitLabel="Kirim undangan" onSubmit={submit}>
      <TextField
        id="akun-nama"
        label="Nama"
        value={nama}
        onChange={(value) => {
          setNama(value);
          bersihkan("nama");
        }}
        required
        error={errors.nama}
        maxLength={LIMITS.singkat}
      />
      <TextField
        id="akun-email"
        label="Email dinas"
        value={email}
        onChange={(value) => {
          setEmail(value);
          bersihkan("email");
        }}
        required
        error={errors.email}
        type="email"
        maxLength={LIMITS.singkat}
      />
      <SelectField
        id="akun-jk"
        label="Jenis kelamin"
        value={jenisKelamin}
        onChange={(value) => {
          setJenisKelamin(value);
          bersihkan("jenisKelamin");
        }}
        options={[
          { value: "P", label: "Perempuan" },
          { value: "L", label: "Laki-laki" },
        ]}
        required
        error={errors.jenisKelamin}
        hint="Korban boleh meminta petugas perempuan atau laki-laki."
      />
      {admin ? (
        <SelectField
          id="akun-lembaga"
          label="Lembaga"
          value={lembagaId}
          onChange={(value) => {
            setLembagaId(value);
            setRole("");
            bersihkan("lembagaId");
          }}
          options={lembaga.map((item) => ({ value: item.id, label: item.nama }))}
          required
          error={errors.lembagaId}
          hint={dipilih?.perjanjian.status === "proses" ? "Perjanjiannya belum ditandatangani, jadi akun ini belum bisa dipakai." : undefined}
        />
      ) : null}
      <SelectField
        id="akun-peran"
        label="Peran"
        value={role}
        onChange={(value) => {
          setRole(value);
          bersihkan("role");
        }}
        options={pilihanPeran.map((value) => ({ value, label: ROLE_LABEL[value] }))}
        required
        error={errors.role}
        hint={role ? ROLE_NOTE[role] : undefined}
      />
      <TextField
        id="akun-jabatan"
        label="Jabatan di satgas"
        value={jabatan}
        onChange={(value) => {
          setJabatan(value);
          bersihkan("jabatan");
        }}
        required
        error={errors.jabatan}
        maxLength={LIMITS.singkat}
      />
      <DateField
        id="akun-sk"
        label="SK berlaku sampai"
        value={skSampai}
        onChange={(value) => {
          setSkSampai(value);
          bersihkan("skSampai");
        }}
        required
        error={errors.skSampai}
        hint="Akun tertutup sendiri sesudah tanggal ini."
      />
    </FormDialog>
  );
}
