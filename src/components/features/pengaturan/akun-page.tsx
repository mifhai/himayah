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
import { AccountAvatar } from "@/components/layout/account-avatar";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { FormDialog } from "@/components/ui/form-dialog";
import { SearchInput } from "@/components/ui/search-input";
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
              <PlusIcon size={18} />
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
          <DaftarLembaga
            lembaga={lembaga}
            akun={akun}
            aksi={
              <Button type="button" onClick={() => setDialog("lembaga")}>
                <PlusIcon size={18} />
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
              <Button type="button" onClick={() => setDialog("akun")}>
                <PlusIcon size={18} />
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

const URUTAN_JENIS: LembagaKind[] = ["kemenag", "pppa", "ormas", "pemantau"];

/**
 * Daftar lembaga menurut jenisnya. Andil dan hak lihatnya sama bagi satu jenis, jadi ditulis sekali di kepala
 * kelompoknya, bukan diulang di tiap baris.
 */
function DaftarLembaga({ lembaga, akun, aksi }: { lembaga: Lembaga[]; akun: Akun[]; aksi: React.ReactNode }) {
  const [perjanjian, setPerjanjian] = useState<Lembaga | null>(null);
  const [cari, setCari] = useState("");
  const kata = cari.trim().toLowerCase();
  const cocok = kata ? lembaga.filter((item) => `${item.nama} ${item.singkat} ${item.cakupan}`.toLowerCase().includes(kata)) : lembaga;
  const kelompok = URUTAN_JENIS.map((kind) => ({ kind, isi: cocok.filter((item) => item.kind === kind) })).filter((item) => item.isi.length);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {aksi}
        <SearchInput value={cari} onChange={setCari} placeholder="Cari lembaga…" label="Cari lembaga" className="w-auto min-w-40" />
      </div>
      {kelompok.length ? (
        kelompok.map(({ kind, isi }) => (
          <section key={kind} aria-labelledby={`jenis-${kind}`} className="grid gap-x-10 gap-y-5 rounded-3xl bg-card p-5 sm:p-7 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <div>
              <h2 id={`jenis-${kind}`} className="judul text-2xl">
                {LEMBAGA_KIND_LABEL[kind]}
              </h2>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">{LEMBAGA_KIND_ANDIL[kind].andil}</p>
              <p className="mt-3 text-sm text-pretty">
                <span className="font-semibold">Yang terlihat:</span> {lowerFirst(LEMBAGA_KIND_ANDIL[kind].terlihat)}
              </p>
            </div>
            <ul className="divide-y divide-border max-lg:border-t max-lg:border-border">
              {isi.map((item) => {
                const { label, tone } = PERJANJIAN_LABEL[item.perjanjian.status];
                const jumlah = akun.filter((orang) => orang.lembagaId === item.id).length;
                return (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 last:pb-0 lg:first:pt-0">
                    <div className="min-w-0 flex-1 basis-60">
                      <p className="text-base leading-snug font-semibold">{item.nama}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {item.cakupan}, {jumlah ? `${jumlah} akun` : "belum punya akun"}
                      </p>
                    </div>
                    {item.perjanjian.status === "tidak-perlu" ? null : (
                      <div className="text-sm sm:text-right">
                        <Badge variant={tone}>Perjanjian {lowerFirst(label)}</Badge>
                        {item.perjanjian.nomor ? (
                          <p className="mt-1 text-xs wrap-anywhere text-muted-foreground">
                            {item.perjanjian.nomor}, sampai <span className="whitespace-nowrap">{formatDateId(item.perjanjian.sampai)}</span>
                          </p>
                        ) : null}
                      </div>
                    )}
                    {item.perjanjian.status === "proses" ? (
                      <Button type="button" onClick={() => setPerjanjian(item)}>
                        Catat perjanjian
                      </Button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      ) : (
        <EmptyState
          framed
          action={
            <Button type="button" variant="outline" onClick={() => setCari("")}>
              Hapus pencarian
            </Button>
          }
        >
          Tidak ada lembaga yang cocok dengan pencarian.
        </EmptyState>
      )}
      {perjanjian ? <PerjanjianDialog lembaga={perjanjian} onClose={() => setPerjanjian(null)} /> : null}
    </div>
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
          <div className="flex items-center gap-3 xl:min-w-56">
            <span className="max-md:hidden">
              <AccountAvatar avatar="" initials={original.initials} size={40} />
            </span>
            <div className="min-w-0">
              <p className="text-base leading-snug font-semibold">{original.nama}</p>
              <Muted className="wrap-anywhere">{original.email}</Muted>
            </div>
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
            <Button type="button" size="sm" variant="outline" onClick={() => setUbah(original)}>
              {original.nonaktif ? "Aktifkan" : "Nonaktifkan"}
            </Button>
          ),
      },
    ],
    [admin, lembagaById, user.id]
  );
  return (
    <>
      <DataTable
        label="Daftar akun"
        columns={kolom}
        data={akun}
        searchPlaceholder="Cari nama…"
        emptyText="Belum ada akun."
        filters={aksi}
        renderCardSummary={(row) => {
          const { label, tone } = AKUN_STATUS_LABEL[statusAkun(row, lembagaById(row.lembagaId))];
          return (
            <div className="space-y-2.5 pt-1">
              <p className="text-sm">
                {[ROLE_LABEL[row.role], admin ? lembagaById(row.lembagaId)?.singkat : null, row.jabatan].filter(Boolean).join(" · ")}
              </p>
              <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge variant={tone}>{label}</Badge>
                SK sampai {formatDateId(row.skSampai)}
              </p>
            </div>
          );
        }}
      />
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
