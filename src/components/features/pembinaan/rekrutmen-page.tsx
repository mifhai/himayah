"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarRangeIcon, IdCardIcon, InfoIcon, PlusIcon, SendIcon, UsersIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { CalonDetail, type AksiCalon } from "@/components/features/pembinaan/rekrutmen-detail";
import {
  BerkasDialog,
  JedaDialog,
  KankemenagDialog,
  MulaiBertugasDialog,
  PaktaDialog,
  RujukanDialog,
  TambahCalonDialog,
  WawancaraDialog,
} from "@/components/features/pembinaan/rekrutmen-dialogs";
import {
  akhirPercobaan,
  langkahCalon,
  langkahTerpenuhi,
  MASA_PERCOBAAN_BULAN,
  sudahBertugas,
  tanggalPengingatSkck,
} from "@/components/features/pembinaan/rekrutmen-model";
import { HARI_INI, selisihHari, sisaHariTeks, tambahBulan } from "@/components/features/pembinaan/tanggal";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tabsCountVariants } from "@/components/ui/tabs-variants";
import { TextLink } from "@/components/ui/text-link";
import {
  BERKAS_WAJIB,
  CALON_PERSONEL,
  PENGINGAT_SKCK_HARI,
  PENGINGAT_SKCK_TERKIRIM,
  type CalonPersonel,
  type LangkahRekrutmenId,
} from "@/lib/himayah/demo/pembinaan";
import { PERSONEL } from "@/lib/himayah/demo/people";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { LANGKAH_REKRUTMEN } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";

const LANGKAH_PENDEK: Record<LangkahRekrutmenId, string> = {
  pengumuman: "pengumuman",
  berkas: "berkas",
  wawancara: "wawancara",
  rujukan: "rujukan",
  jeda: "penelusuran jeda",
  pakta: "pakta",
  pelatihan: "pelatihan",
  percobaan: "masa percobaan",
  orientasi: "orientasi",
  pembaruan: "pembaruan",
};

type DialogAksi = AksiCalon | { kind: "tambah" };

interface DialogState {
  /** Berganti tiap kali dialog dibuka, supaya isiannya mulai kosong */
  key: number;
  open: boolean;
  aksi: DialogAksi;
  calonId?: string;
}

interface BarisSkck {
  id: string;
  nama: string;
  jabatan: string;
  berlakuSampai: string;
}

/** Personel dengan SKCK tercatat: dari daftar personel dan dari personel baru di alur rekrutmen. */
function barisSkck(daftar: CalonPersonel[]): BarisSkck[] {
  const dariPersonel = PERSONEL.filter((person) => person.skckBerlakuSampai).map((person) => ({
    id: person.id,
    nama: person.nama,
    jabatan: person.jabatan,
    berlakuSampai: person.skckBerlakuSampai!,
  }));
  const dariCalon = daftar
    .filter((calon) => calon.mulaiBertugas && calon.berkas.skck.berlakuSampai)
    .filter((calon) => !dariPersonel.some((item) => item.id === calon.personelId))
    .map((calon) => ({ id: calon.personelId ?? calon.id, nama: calon.nama, jabatan: calon.jabatan, berlakuSampai: calon.berkas.skck.berlakuSampai! }));
  return [...dariPersonel, ...dariCalon].sort((a, b) => a.berlakuSampai.localeCompare(b.berlakuSampai));
}

function PengingatSkckCard({
  daftar,
  terkirim,
  onKirim,
}: {
  daftar: CalonPersonel[];
  terkirim: Record<string, string>;
  onKirim: (baris: BarisSkck) => void;
}) {
  const baris = barisSkck(daftar);
  const personelLamaTanpaSkck = PERSONEL.filter((person) => person.rekrutmen.status === "personel-lama" && !person.skckBerlakuSampai).length;

  return (
    <Card>
      <CardHeading
        icon={IdCardIcon}
        title="Pengingat Pembaruan SKCK"
        description={
          <>
            Seluruh personel; pengingat dikirim {PENGINGAT_SKCK_HARI} hari sebelum berakhir · <JuknisRef>Bab IV C10</JuknisRef>
          </>
        }
      />
      <CardContent className="space-y-3">
        <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
          {baris.map((item) => {
            const sisa = selisihHari(HARI_INI, item.berlakuSampai);
            const dekat = sisa <= PENGINGAT_SKCK_HARI;
            const kirimTanggal = terkirim[item.id];
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-sm font-medium">{item.nama}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.jabatan} · berlaku sampai {formatDateId(item.berlakuSampai)} ({sisaHariTeks(item.berlakuSampai)})
                  </p>
                </div>
                {sisa < 0 ? (
                  <Badge variant="danger">Kedaluwarsa</Badge>
                ) : dekat ? (
                  <Badge variant="warning">Segera berakhir</Badge>
                ) : (
                  <Badge variant="muted">Pengingat otomatis {formatDateId(tanggalPengingatSkck(item.berlakuSampai))}</Badge>
                )}
                {dekat ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {kirimTanggal ? <span className="text-xs text-muted-foreground">Pengingat terkirim {formatDateId(kirimTanggal)}</span> : null}
                    <Button size="xs" variant="outline" onClick={() => onKirim(item)}>
                      <SendIcon size={14} />
                      {kirimTanggal ? "Kirim ulang" : "Kirim pengingat"}
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
        <Alert tone="muted" size="sm" icon={InfoIcon} title={`${personelLamaTanpaSkck} personel lama belum punya SKCK tercatat`}>
          <p>
            Personel lama tidak melalui sepuluh langkah, tetapi pernyataan diri dan SKCK tetap diperbarui berkala sesuai kebijakan pesantren.
            Tetapkan jadwalnya di <TextLink href="/safeguard/kebijakan">Kebijakan</TextLink>, lalu minta SKCK lewat daftar Personel.
          </p>
        </Alert>
      </CardContent>
    </Card>
  );
}

function RekrutmenIsi() {
  const [daftar, setDaftar] = useState<CalonPersonel[]>(CALON_PERSONEL);
  const [aktif, setAktif] = useState<string>(CALON_PERSONEL[0]!.id);
  const [dialog, setDialog] = useState<DialogState>({ key: 0, open: false, aksi: { kind: "tambah" } });
  const [terkirim, setTerkirim] = useState<Record<string, string>>(PENGINGAT_SKCK_TERKIRIM);
  const [kirimSkck, setKirimSkck] = useState<BarisSkck | null>(null);

  const buka = (aksi: DialogAksi, calonId?: string) => setDialog((prev) => ({ key: prev.key + 1, open: true, aksi, calonId }));
  const tutup = (open: boolean) => {
    if (!open) setDialog((prev) => ({ ...prev, open: false }));
  };
  const ubah = (id: string, patch: Partial<CalonPersonel>) =>
    setDaftar((current) => current.map((calon) => (calon.id === id ? { ...calon, ...patch } : calon)));
  const simpan = (id: string, patch: Partial<CalonPersonel>, pesan: string) => {
    ubah(id, patch);
    setDialog((prev) => ({ ...prev, open: false }));
    toast.success(pesan);
  };

  const target = daftar.find((calon) => calon.id === dialog.calonId);
  const berkasId = dialog.aksi.kind === "berkas" ? dialog.aksi.berkasId : undefined;
  const rujukanId = dialog.aksi.kind === "rujukan" ? dialog.aksi.rujukanId : undefined;
  const masaPercobaan = daftar.filter(sudahBertugas);
  const calonSaja = daftar.length - masaPercobaan.length;
  const terlewat = daftar
    .map((calon) => ({ calon, langkah: langkahCalon(calon).filter((item) => item.status === "terlewat") }))
    .filter((item) => item.langkah.length > 0);
  const jumlahTerlewat = terlewat.reduce((sum, item) => sum + item.langkah.length, 0);
  const tanpaPakta = terlewat.filter((item) => item.langkah.some((step) => step.id === "pakta"));
  const berakhirBerikutnya = masaPercobaan
    .map((calon) => ({ calon, akhir: akhirPercobaan(calon)! }))
    .sort((a, b) => a.akhir.localeCompare(b.akhir))[0];
  const skckDekat = barisSkck(daftar).filter((item) => selisihHari(HARI_INI, item.berlakuSampai) <= PENGINGAT_SKCK_HARI);

  return (
    <>
      <PageHeader
        title="Rekrutmen Aman"
        description="Sepuluh langkah penyaringan calon dan personel baru, termasuk pembaruan Surat Keterangan Catatan Kepolisian (SKCK)."
        titleBadge={<FeatureTag ids={["GD-7"]} />}
        actions={
          <Button onClick={() => buka({ kind: "tambah" })}>
            <PlusIcon size={16} />
            Tambah calon
          </Button>
        }
      />

      {tanpaPakta.map(({ calon, langkah }) => {
        const hari = calon.mulaiBertugas ? selisihHari(calon.mulaiBertugas, HARI_INI) : 0;
        const orientasiTerlewat = langkah.some((step) => step.id === "orientasi");
        return (
          <Alert
            key={calon.id}
            tone="danger"
            icon={WarningIcon}
            title={`${calon.nama} bertugas sejak ${formatDateId(calon.mulaiBertugas)} tanpa pakta komitmen`}
            description={`Langkah 6 wajib selesai sebelum mulai bertugas, disertai penjelasan lisan atas isinya (juknis Bab IV C6). Sudah ${hari} hari bertugas${orientasiTerlewat ? ", dan orientasi hari pertama juga terlewat" : ""}.`}
            action={
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setAktif(calon.id);
                  buka({ kind: "pakta" }, calon.id);
                }}
              >
                Catat tanda tangan
              </Button>
            }
          />
        );
      })}

      <StatGrid>
        <StatCard
          label="Calon dan Personel Baru"
          value={daftar.length}
          icon={UsersIcon}
          helper={`${masaPercobaan.length} masa percobaan, ${calonSaja} calon`}
        />
        <StatCard
          label="Langkah Terlewat"
          value={jumlahTerlewat}
          icon={WarningIcon}
          tone={jumlahTerlewat ? "danger" : "success"}
          helper={
            jumlahTerlewat
              ? terlewat
                  .map((item) => {
                    const langkah = item.langkah.map((step) => LANGKAH_PENDEK[step.id]).join(" dan ");
                    return `${langkah.charAt(0).toUpperCase()}${langkah.slice(1)}: ${item.calon.nama}`;
                  })
                  .join("; ")
              : "Semua langkah berjalan sesuai urutan"
          }
        />
        <StatCard
          label="Masa Percobaan Berakhir"
          value={berakhirBerikutnya ? formatDateId(berakhirBerikutnya.akhir) : "—"}
          valueSize="sm"
          icon={CalendarRangeIcon}
          helper={berakhirBerikutnya ? `${berakhirBerikutnya.calon.nama} · ${sisaHariTeks(berakhirBerikutnya.akhir)}` : `Paling sedikit ${MASA_PERCOBAAN_BULAN} bulan`}
        />
        <StatCard
          label="SKCK Segera Berakhir"
          value={skckDekat.length}
          icon={IdCardIcon}
          tone={skckDekat.length ? "warning" : "success"}
          helper={skckDekat.length ? skckDekat.map((item) => `${item.nama}, ${formatDateId(item.berlakuSampai)}`).join("; ") : `Tidak ada dalam ${PENGINGAT_SKCK_HARI} hari`}
        />
      </StatGrid>

      <Alert tone="info" icon={InfoIcon} title="Kepercayaan pribadi tidak menggantikan prosedur">
        <p>
          Kedekatan keluarga, rekomendasi lisan dari tokoh yang dihormati, atau status alumni tidak boleh menggantikan prosedur rekrutmen aman.
          Pengecualian atas dasar kepercayaan pribadi justru celah yang paling sering dimanfaatkan (juknis Bab IV C).
        </p>
      </Alert>

      <section className="space-y-3" aria-label="Calon dan personel baru">
        <SectionHeader
          title="Calon dan Personel Baru"
          description="Pilih nama untuk membuka sepuluh langkahnya. Langkah dihitung dari bukti yang dicatat, bukan dicentang."
          count={daftar.length}
        />
        <Tabs value={aktif} onValueChange={setAktif}>
          <TabsList variant="pill" aria-label="Calon dan personel baru">
            {daftar.map((calon) => (
              <TabsTrigger key={calon.id} value={calon.id}>
                {calon.nama}
                <span className={tabsCountVariants({ variant: "pill" })}>
                  {langkahTerpenuhi(calon)}/{LANGKAH_REKRUTMEN.length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          {daftar.map((calon) => (
            <TabsContent key={calon.id} value={calon.id}>
              <CalonDetail
                calon={calon}
                onAksi={(aksi) => buka(aksi, calon.id)}
                onUpdate={(patch, pesan) => {
                  ubah(calon.id, patch);
                  toast.success(pesan);
                }}
              />
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <PengingatSkckCard daftar={daftar} terkirim={terkirim} onKirim={setKirimSkck} />

      {/* Dialog tetap terpasang sesudah ditutup supaya animasi tutupnya berjalan; `key` mengosongkan isiannya tiap dibuka. */}
      {dialog.aksi.kind === "tambah" ? (
        <TambahCalonDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          nomor={dialog.key}
          onSave={(calon) => {
            setDaftar((current) => [...current, calon]);
            setAktif(calon.id);
            setDialog((prev) => ({ ...prev, open: false }));
            toast.success(`${calon.nama} ditambahkan sebagai calon.`);
          }}
        />
      ) : null}
      {target && dialog.aksi.kind === "pakta" ? (
        <PaktaDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          calon={target}
          onSave={(pakta) => simpan(target.id, { pakta }, `Pakta komitmen ${target.nama} tercatat. Langkah 6 selesai.`)}
        />
      ) : null}
      {target && berkasId ? (
        <BerkasDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          calon={target}
          berkasId={berkasId}
          onSave={(berkas) => {
            const meta = BERKAS_WAJIB.find((item) => item.id === berkasId);
            simpan(
              target.id,
              { berkas: { ...target.berkas, [berkasId]: berkas } },
              berkasId === "skck" && berkas.berlakuSampai
                ? `SKCK diterima, berlaku sampai ${formatDateId(berkas.berlakuSampai)}.`
                : `${meta?.title ?? "Berkas"} diterima.`
            );
          }}
        />
      ) : null}
      {target && dialog.aksi.kind === "wawancara" ? (
        <WawancaraDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          calon={target}
          onSave={(wawancara) => simpan(target.id, { wawancara }, "Hasil wawancara tersimpan. Langkah 3 selesai.")}
        />
      ) : null}
      {target && dialog.aksi.kind === "rujukan" ? (
        <RujukanDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          calon={target}
          rujukan={rujukanId ? target.rujukan.find((item) => item.id === rujukanId) : undefined}
          onSave={(rujukan) => {
            const ada = target.rujukan.some((item) => item.id === rujukan.id);
            simpan(
              target.id,
              { rujukan: ada ? target.rujukan.map((item) => (item.id === rujukan.id ? rujukan : item)) : [...target.rujukan, rujukan] },
              "Hasil pemeriksaan rujukan tersimpan."
            );
          }}
        />
      ) : null}
      {target && dialog.aksi.kind === "jeda" ? (
        <JedaDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          calon={target}
          onSave={(hasil) => simpan(target.id, hasil, "Penelusuran riwayat pekerjaan tersimpan. Langkah 5 selesai.")}
        />
      ) : null}
      {target && dialog.aksi.kind === "kankemenag" ? (
        <KankemenagDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          calon={target}
          onSave={() =>
            simpan(target.id, { cekKankemenag: { status: "diminta", diminta: HARI_INI } }, `Permintaan cek dikirim ke ${DEMO_WILAYAH.kankemenag}.`)
          }
        />
      ) : null}
      {target && dialog.aksi.kind === "mulai" ? (
        <MulaiBertugasDialog
          key={dialog.key}
          open={dialog.open}
          onOpenChange={tutup}
          calon={target}
          onSave={({ mulaiBertugas, pembimbingId }) =>
            simpan(
              target.id,
              { mulaiBertugas, pembimbingId },
              `${target.nama} mulai bertugas ${formatDateId(mulaiBertugas)}. Masa percobaan sampai ${formatDateId(tambahBulan(mulaiBertugas, MASA_PERCOBAAN_BULAN))}.`
            )
          }
        />
      ) : null}
      <ConfirmDialog
        open={!!kirimSkck}
        onOpenChange={(open) => {
          if (!open) setKirimSkck(null);
        }}
        title="Kirim pengingat SKCK?"
        description={
          kirimSkck
            ? `Pengingat dikirim ke ${kirimSkck.nama} lewat aplikasi dan email: SKCK berakhir ${formatDateId(kirimSkck.berlakuSampai)}. Pesannya tidak memuat data lain.`
            : undefined
        }
        confirmLabel="Kirim pengingat"
        onConfirm={() => {
          if (!kirimSkck) return;
          setTerkirim((current) => ({ ...current, [kirimSkck.id]: HARI_INI }));
          toast.success(`Pengingat SKCK dikirim ke ${kirimSkck.nama}.`);
          setKirimSkck(null);
        }}
      />
    </>
  );
}

/** Halaman Rekrutmen Aman (GD-7): sepuluh langkah juknis Bab IV C per calon dan personel baru. */
export function RekrutmenPage() {
  return (
    <RoleGate route="/safeguard/rekrutmen">
      <RekrutmenIsi />
    </RoleGate>
  );
}
