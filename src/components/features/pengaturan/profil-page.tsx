"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarIcon, DormitoryIcon, MosqueIcon, PencilIcon, ResetIcon, UsersIcon } from "@/components/icons";
import { TextField, SelectField } from "@/components/form";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { BarChart } from "@/components/charts/bar-chart";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { NATIONAL_HOLIDAYS, WEEKDAY_LABEL, type Weekday } from "@/lib/himayah/workdays";
import { formatDateId, formatNumber } from "@/lib/formatters";

type LiburPilihan = "jumat" | "minggu" | "jumat-sabtu" | "sabtu-minggu";

const LIBUR_OPTIONS: { value: LiburPilihan; label: string; days: Weekday[] }[] = [
  { value: "jumat", label: "Jumat", days: [5] },
  { value: "minggu", label: "Minggu", days: [0] },
  { value: "jumat-sabtu", label: "Jumat dan Sabtu", days: [5, 6] },
  { value: "sabtu-minggu", label: "Sabtu dan Minggu", days: [6, 0] },
];

/** Profil dan data induk pesantren (FD-1). Data induk diambil dari EMIS supaya tidak diisi dua kali. */
export function ProfilPage() {
  const { role } = useCurrentUser();
  const [profile, setProfile] = useState({
    telepon: DEMO_PESANTREN.telepon,
    nomorPengaduan: DEMO_PESANTREN.nomorPengaduan,
  });
  const [libur, setLibur] = useState<LiburPilihan>("jumat");
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState(profile);
  const p = DEMO_PESANTREN;
  const totalSantri = p.santri.putra + p.santri.putri;
  const pengasuh = p.pengasuhAsrama.putra + p.pengasuhAsrama.putri;
  const liburLabel = LIBUR_OPTIONS.find((option) => option.value === libur)?.days.map((day) => WEEKDAY_LABEL[day]).join(" dan ");

  return (
    <RoleGate route="/pengaturan/profil">
      <PageHeader
        title="Profil Pesantren"
        description="Data induk yang dipakai seluruh modul, dari santri sampai hari kerja untuk tenggat kasus."
        titleBadge={<FeatureTag ids={["FD-1"]} />}
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setDraft(profile);
              setEditOpen(true);
            }}
          >
            <PencilIcon size={16} />
            Ubah kontak
          </Button>
        }
      />

      <Alert
        tone="info"
        icon={ResetIcon}
        title="Data induk dari EMIS Pesantren"
        description="Nama, NSPP, alamat, dan jumlah santri disinkronkan dari EMIS terakhir 1 Desember 2026. Diubah di EMIS, bukan di sini, supaya pesantren tidak mengisi hal yang sama dua kali."
        action={
          <Button size="sm" variant="outline" onClick={() => toast.success("Sinkronisasi dengan EMIS dimulai. Contoh: tidak ada perubahan.")}>
            Sinkronkan
          </Button>
        }
      />

      <StatGrid>
        <StatCard label="Santri" value={totalSantri} icon={UsersIcon} breakdown={[{ label: "Putra", value: p.santri.putra }, { label: "Putri", value: p.santri.putri }]} />
        <StatCard label="Santri Mukim" value={p.santri.mukim} icon={DormitoryIcon} helper={`${formatNumber(totalSantri - p.santri.mukim)} tidak bermukim`} />
        <StatCard label="Asrama" value={p.asrama.putra + p.asrama.putri} icon={MosqueIcon} breakdown={[{ label: "Putra", value: p.asrama.putra }, { label: "Putri", value: p.asrama.putri }]} />
        <StatCard
          label="Pengasuh Asrama"
          value={pengasuh}
          icon={UsersIcon}
          helper={`1 pengasuh untuk ${Math.round(p.santri.mukim / pengasuh)} santri mukim`}
        />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeading icon={MosqueIcon} title="Data Induk" description="Dari EMIS Pesantren" />
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <InfoRow label="Nama" value={p.nama} className="sm:col-span-2" />
            <InfoRow label="NSPP" value={p.nspp} copyValue={p.nspp} />
            <InfoRow label="Yayasan" value={p.yayasan} />
            <InfoRow label="Alamat" value={`${p.alamat}, Kec. ${p.kecamatan}`} className="sm:col-span-2" />
            <InfoRow label="Kabupaten/Kota" value={p.kabupaten} />
            <InfoRow label="Provinsi" value={p.provinsi} />
            <InfoRow label="Jenjang" value={p.jenjang.join(", ")} className="sm:col-span-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeading icon={PencilIcon} title="Kontak dan Status Pilot" description="Diubah operator atau pimpinan" />
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <InfoRow label="Telepon kantor" value={profile.telepon} />
            <InfoRow
              label="Nomor pengaduan Satgas"
              value={profile.nomorPengaduan}
              copyValue={profile.nomorPengaduan}
              helper={<>Nomor khusus Satgas, bukan nomor pribadi pengasuh · <JuknisRef>Tabel 5.1</JuknisRef></>}
            />
            <InfoRow label="Akun aktif" value={formatDateId(p.akunAktif)} helper="Awal hitungan 30 hari langkah awal" />
            <InfoRow label="Pesantren pilot" value="Pilot PRA dan HIMAYAH" helper="Keputusan 8 PRD: satu kelompok pilot" />
            <InfoRow label="Level PRA awal" value={<Badge variant="info">Level {p.levelAwal}</Badge>} helper="Hasil impor baseline (PR-2)" />
          </CardContent>
        </Card>
        <Card>
          <CardHeading icon={UsersIcon} title="Sebaran Usia Santri" description="Untuk formulir pelaporan dan materi edukasi yang sesuai usia" />
          <CardContent>
            <BarChart title="" data={p.usia.map((item) => ({ name: item.label, value: item.jumlah }))} ariaLabel="Sebaran usia santri" />
          </CardContent>
        </Card>
        <Card>
          <CardHeading
            icon={CalendarIcon}
            title="Hari Kerja Pesantren"
            description="Dasar tenggat 7 dan 14 hari kerja di SAFELAPOR"
          />
          <CardContent className="space-y-4">
            <SelectField
              id="libur-pekanan"
              label="Libur pekanan"
              value={libur}
              onChange={(value) => {
                setLibur(value);
                toast.success("Libur pekanan disimpan. Tenggat kasus berjalan dihitung ulang.");
              }}
              options={LIBUR_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
              disabled={role !== "operator" && role !== "pimpinan"}
            />
            <p className="text-sm text-muted-foreground">
              Hari kerja pesantren ini tidak termasuk {liburLabel} dan {NATIONAL_HOLIDAYS.length} libur nasional dari kalender
              Ditjen. Juknis menulis &ldquo;hari kerja&rdquo; tanpa menjelaskan hari kerja siapa, padahal banyak pesantren libur
              Jumat; karena itu libur pekanan diatur per pesantren.
            </p>
          </CardContent>
        </Card>
      </div>

      <FormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Ubah kontak pesantren"
        submitLabel="Simpan"
        onSubmit={() => {
          setProfile(draft);
          setEditOpen(false);
          toast.success("Kontak pesantren disimpan. Papan informasi kanal perlu dicetak ulang.");
        }}
      >
        <div className="grid gap-4">
          <TextField id="telepon" label="Telepon kantor" value={draft.telepon} onChange={(telepon) => setDraft((current) => ({ ...current, telepon }))} inputMode="tel" />
          <TextField
            id="nomor-pengaduan"
            label="Nomor pengaduan Satgas"
            value={draft.nomorPengaduan}
            onChange={(nomorPengaduan) => setDraft((current) => ({ ...current, nomorPengaduan }))}
            inputMode="tel"
            hint="Nomor yang dikelola Satgas dan diketahui santri serta orang tua."
            required
          />
        </div>
      </FormDialog>
    </RoleGate>
  );
}
