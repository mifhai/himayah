"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { KeyIcon, LockIcon, PlusIcon, ShieldCheckIcon, UsersIcon } from "@/components/icons";
import { SelectField, TextField } from "@/components/form";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { demoAt } from "@/lib/himayah/clock";
import { SATGAS } from "@/lib/himayah/demo/people";
import { ROLE_LABEL, type Role } from "@/lib/himayah/roles";
import { formatDateId } from "@/lib/formatters";

interface Account {
  id: string;
  nama: string;
  role: Role;
  kontak: string;
  duaLangkah: "aktif" | "belum" | "tidak-wajib";
  masukTerakhir?: string;
}

/** Peran yang wajib verifikasi dua langkah: siapa pun yang bisa membuka isi kasus (FD-2, juknis Bab VIII D). */
const TWO_STEP_REQUIRED: Role[] = ["pimpinan", "ketua_satgas", "anggota_satgas"];

const TITLES = new Set(["ustadz", "ustadzah", "nyai", "hj.", "kh.", "dr.", "ibu", "bapak"]);

/** Alamat email contoh dari nama tanpa gelar, mis. "Dewi Lestari, S.Psi." menjadi "dewi". */
function demoEmail(nama: string): string {
  const first = nama
    .replace(/,.*$/, "")
    .split(" ")
    .find((word) => !TITLES.has(word.toLowerCase()));
  return `${(first ?? "pengguna").toLowerCase().replace(/[^a-z]/g, "")}@darulhikmah.example`;
}

const INITIAL_ACCOUNTS: Account[] = [
  { id: "u-01", nama: "KH. Ahmad Fauzan", role: "pimpinan", kontak: "pimpinan@darulhikmah.example", duaLangkah: "aktif", masukTerakhir: demoAt(-1, "20:10") },
  { id: "u-02", nama: "Rina Marlina", role: "operator", kontak: "operator@darulhikmah.example", duaLangkah: "tidak-wajib", masukTerakhir: demoAt(0, "07:45") },
  ...SATGAS.anggota
    .filter((member) => member.aksesKasus)
    .map<Account>((member, index) => ({
      id: `u-s${index + 1}`,
      nama: member.nama,
      role: member.jabatan === "ketua" ? "ketua_satgas" : "anggota_satgas",
      kontak: demoEmail(member.nama),
      duaLangkah: member.id === "s-07" ? "belum" : "aktif",
      masukTerakhir: member.id === "s-07" ? undefined : demoAt(-index, "08:30"),
    })),
  { id: "u-p1", nama: "Ustadz Yusuf Maulana", role: "personel", kontak: "0813-xxxx-2210 (WhatsApp)", duaLangkah: "tidak-wajib", masukTerakhir: demoAt(-1, "21:05") },
];

const INVITE_ROLES: Role[] = ["operator", "personel"];

/** Akun dan peran pesantren (FD-2). Peran Satgas mengikuti SK Satgas, bukan diberi operator. */
export function AkunPage() {
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<{ nama: string; kontak: string; role: Role | "" }>({ nama: "", kontak: "", role: "" });
  const [errors, setErrors] = useState<{ nama?: string; kontak?: string; role?: string }>({});

  const columns = useMemo<ColumnDef<Account>[]>(
    () => [
      { accessorKey: "nama", header: "Nama", cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
      { accessorKey: "role", header: "Peran", cell: ({ row }) => ROLE_LABEL[row.original.role] },
      { accessorKey: "kontak", header: "Email atau WhatsApp", cell: ({ row }) => <span className="wrap-anywhere">{row.original.kontak}</span>, meta: { hideOnMobile: true } },
      {
        accessorKey: "duaLangkah",
        header: "Verifikasi Dua Langkah",
        cell: ({ row }) =>
          row.original.duaLangkah === "aktif" ? (
            <Badge variant="success">Aktif</Badge>
          ) : row.original.duaLangkah === "belum" ? (
            <Badge variant="danger">Belum aktif, akses kasus ditahan</Badge>
          ) : (
            <Badge variant="muted">Tidak wajib</Badge>
          ),
      },
      {
        accessorKey: "masukTerakhir",
        header: "Masuk Terakhir",
        cell: ({ row }) => (row.original.masukTerakhir ? formatDateId(row.original.masukTerakhir, true) : "Belum pernah"),
        meta: { hideOnMobile: true },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) =>
          TWO_STEP_REQUIRED.includes(row.original.role) ? (
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                toast.info(
                  "Verifikasi dua langkah Satgas dan pimpinan diatur ulang lewat Kankemenag, bukan oleh operator pesantren."
                )
              }
            >
              <KeyIcon size={14} />
              Atur ulang
            </Button>
          ) : (
            <Button size="xs" variant="outline" onClick={() => toast.success(`Tautan atur ulang kata sandi dikirim ke ${row.original.nama}.`)}>
              <KeyIcon size={14} />
              Atur ulang
            </Button>
          ),
      },
    ],
    []
  );

  function submit() {
    const found: typeof errors = {};
    if (!draft.nama.trim()) found.nama = "Nama wajib diisi.";
    if (!draft.kontak.trim()) found.kontak = "Email atau nomor WhatsApp wajib diisi.";
    if (!draft.role) found.role = "Pilih peran.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setAccounts((current) => [
      ...current,
      { id: `u-new-${current.length}`, nama: draft.nama.trim(), role: draft.role as Role, kontak: draft.kontak.trim(), duaLangkah: "tidak-wajib" },
    ]);
    setOpen(false);
    setDraft({ nama: "", kontak: "", role: "" });
    toast.success("Undangan dikirim. Akun aktif setelah tautan dibuka.");
  }

  const satgasCount = accounts.filter((account) => account.role === "ketua_satgas" || account.role === "anggota_satgas").length;
  const missingTwoStep = accounts.filter((account) => TWO_STEP_REQUIRED.includes(account.role) && account.duaLangkah !== "aktif").length;

  return (
    <RoleGate route="/pengaturan/akun">
      <PageHeader
        title="Akun dan Peran"
        description="Siapa yang bisa masuk ke HIMAYAH pesantren ini dan apa yang boleh dilihatnya."
        titleBadge={<FeatureTag ids={["FD-2"]} />}
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <PlusIcon size={16} />
            Undang pengguna
          </Button>
        }
      />
      <StatGrid columns={3}>
        <StatCard label="Akun Aktif" value={accounts.length} icon={UsersIcon} />
        <StatCard label="Akun Satgas" value={satgasCount} icon={ShieldCheckIcon} helper={`Sesuai SK ${SATGAS.skNomor}`} />
        <StatCard
          label="Wajib Dua Langkah, Belum Aktif"
          value={missingTwoStep}
          icon={LockIcon}
          tone={missingTwoStep ? "danger" : "success"}
          helper="Akses kasus ditahan sampai aktif"
        />
      </StatGrid>
      <DataTable label="Daftar akun" columns={columns} data={accounts} searchPlaceholder="Cari nama" defaultSorting={[{ id: "nama", desc: false }]} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeading icon={LockIcon} title="Verifikasi Dua Langkah" />
          <CardContent className="text-sm text-muted-foreground">
            Wajib bagi pimpinan dan seluruh anggota Satgas yang membuka kasus. Akun yang belum mengaktifkannya tidak bisa
            membuka isi kasus.
          </CardContent>
        </Card>
        <Card>
          <CardHeading icon={KeyIcon} title="Pemisahan Tugas" />
          <CardContent className="text-sm text-muted-foreground">
            Operator tidak bisa memberi peran Satgas atau mengatur ulang verifikasi dua langkah Satgas dan pimpinan. Keduanya
            lewat SK Satgas dan Kankemenag, supaya tidak ada satu orang di pesantren yang bisa membuka kasus diam-diam.
          </CardContent>
        </Card>
        <Card>
          <CardHeading icon={UsersIcon} title="Tanpa Akun" />
          <CardContent className="text-sm text-muted-foreground">
            Tenaga pendukung, pihak ketiga, dan orang tua tidak perlu akun. Tanda tangan pakta dan konfirmasi kebijakan cukup
            lewat tautan sekali pakai dan kode OTP.
          </CardContent>
        </Card>
      </div>
      <Alert tone="muted" icon={ShieldCheckIcon}>
        Perubahan susunan Satgas selagi ada kasus berjalan diberitahukan otomatis ke Kankemenag.
      </Alert>

      <FormDialog open={open} onOpenChange={setOpen} title="Undang pengguna" submitLabel="Kirim undangan" onSubmit={submit}>
        <div className="grid gap-4">
          <TextField id="undang-nama" label="Nama" value={draft.nama} onChange={(nama) => setDraft((current) => ({ ...current, nama }))} error={errors.nama} required />
          <TextField
            id="undang-kontak"
            label="Email atau nomor WhatsApp"
            value={draft.kontak}
            onChange={(kontak) => setDraft((current) => ({ ...current, kontak }))}
            error={errors.kontak}
            required
          />
          <SelectField
            id="undang-peran"
            label="Peran"
            value={draft.role}
            onChange={(role) => setDraft((current) => ({ ...current, role }))}
            options={INVITE_ROLES.map((role) => ({ value: role, label: ROLE_LABEL[role] }))}
            error={errors.role}
            hint="Peran Satgas diberikan lewat SK Satgas di halaman Satgas PPK."
            required
          />
        </div>
      </FormDialog>
    </RoleGate>
  );
}
