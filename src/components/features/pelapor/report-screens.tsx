"use client";

import type { ReactNode } from "react";
import {
  BathroomIcon,
  BriefcaseIcon,
  ClassroomIcon,
  ClinicIcon,
  CommentIcon,
  DiningIcon,
  DormitoryIcon,
  EyeIcon,
  EyeOffIcon,
  FemalePersonnelIcon,
  FemaleStudentIcon,
  FieldIcon,
  GateIcon,
  HelpCircleIcon,
  HomeIcon,
  InfoIcon,
  LockIcon,
  MaleStudentIcon,
  MapPinIcon,
  MosqueIcon,
  OfficeIcon,
  PencilIcon,
  PersonnelIcon,
  PhoneIcon,
  SchoolIcon,
  ShieldCheckIcon,
  StudentIcon,
  UserCheckIcon,
  UserIcon,
  UsersIcon,
  WarningIcon,
  type IconComponent,
} from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { lowerFirst } from "@/lib/formatters";
import { isSatpen, pesantrenById } from "@/lib/himayah/demo/pesantren";
import { BENTUK_KEKERASAN } from "@/lib/himayah/juknis";
import {
  BAHAYA_PILIHAN,
  BENTUK_LAINNYA,
  JENIS_ANAK,
  KAMU_PILIHAN,
  KAPAN_PILIHAN,
  KORBAN_LAIN_PILIHAN,
  LAPORAN_DITERIMA_PETUGAS,
  MASIH_TERJADI_PILIHAN,
  ORANG_LAIN_PILIHAN,
  PELAPOR_LIMITS,
  PENERIMA_LAPORAN,
  PETUGAS_PILIHAN,
  SIAPA_PILIHAN,
  TEMPAT_PILIHAN,
  cariPesantren,
  type BahayaId,
  type KamuId,
  type PetugasPilihanId,
  type SiapaId,
  type TempatId,
} from "@/lib/himayah/pelapor";
import {
  CheckCards,
  KidInput,
  KidTextArea,
  QuestionGroup,
  RadioCards,
  RadioChips,
  ScreenQuestion,
  groupAria,
  screenAria,
} from "./kid-ui";
import { EmergencyContacts, type PublicMode } from "./public-frame";
import {
  ceritaWajib,
  pesantrenOf,
  tempatOf,
  toInisial,
  waktuOf,
  type BentukPilihan,
  type DraftErrors,
  type ReportDraft,
  type ScreenId,
} from "./report-model";

export interface ScreenProps {
  draft: ReportDraft;
  update: <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => void;
  errors: DraftErrors;
  mode: PublicMode;
}

// ---------- Ikon pilihan ----------

const BENTUK_ICON: Record<BentukPilihan, IconComponent> = {
  fisik: ClinicIcon,
  psikis: CommentIcon,
  perundungan: UsersIcon,
  seksual: LockIcon,
  penelantaran: DiningIcon,
  eksploitasi: BriefcaseIcon,
  diskriminasi: UserIcon,
  kebijakan: PhoneIcon,
  pembalasan: WarningIcon,
  lainnya: HelpCircleIcon,
};

const TEMPAT_ICON: Record<TempatId, IconComponent> = {
  asrama: DormitoryIcon,
  "kamar-mandi": BathroomIcon,
  kelas: ClassroomIcon,
  masjid: MosqueIcon,
  dapur: DiningIcon,
  lapangan: FieldIcon,
  kantor: OfficeIcon,
  luar: GateIcon,
  internet: PhoneIcon,
  lainnya: MapPinIcon,
};

const SIAPA_ICON: Record<SiapaId, IconComponent> = {
  ustadz: PersonnelIcon,
  musyrif: DormitoryIcon,
  pimpinan: MosqueIcon,
  "keluarga-pimpinan": HomeIcon,
  satgas: ShieldCheckIcon,
  "kakak-kelas": StudentIcon,
  teman: UsersIcon,
  "orang-lain": UserIcon,
  "tidak-tahu": HelpCircleIcon,
};

const KAMU_ICON: Record<KamuId, IconComponent> = {
  korban: UserIcon,
  teman: UsersIcon,
  saksi: EyeIcon,
  "orang-tua": HomeIcon,
  personel: BriefcaseIcon,
  lainnya: UserCheckIcon,
};

const BAHAYA_ICON: Record<BahayaId, IconComponent> = {
  luka: ClinicIcon,
  ancaman: WarningIcon,
};

const PETUGAS_ICON: Record<PetugasPilihanId, IconComponent> = {
  P: FemalePersonnelIcon,
  L: PersonnelIcon,
  bebas: UsersIcon,
};

const BENTUK_ITEMS = [
  ...BENTUK_KEKERASAN.map((item) => ({ value: item.id as BentukPilihan, label: item.labelAnak, icon: BENTUK_ICON[item.id] })),
  { value: BENTUK_LAINNYA.id as BentukPilihan, label: BENTUK_LAINNYA.labelAnak, icon: BENTUK_ICON.lainnya },
];

// ---------- Judul layar ----------

export function screenCopy(screen: ScreenId, draft: ReportDraft): { title: string; lead?: string } {
  switch (screen) {
    case "aman":
      return { title: "Kamu aman di\u00a0sini", lead: "Terima kasih sudah berani bercerita. Ini bukan salahmu." };
    case "bentuk":
      return { title: "Apa yang terjadi?", lead: "Pilih satu atau lebih. Pilih yang paling mirip dengan yang terjadi." };
    case "cerita":
      return { title: "Ceritakan dengan kata-katamu sendiri", lead: "Boleh singkat. Tulis yang kamu ingat saja." };
    case "waktu":
      return { title: "Kapan dan di mana?", lead: "Kalau ingat. Kalau tidak, lewati saja." };
    case "masih":
      return { title: "Apakah masih terjadi?" };
    case "siapa":
      return { title: "Siapa yang melakukannya?", lead: "Pilih yang paling mirip. Kamu tidak harus menyebut namanya." };
    case "kamu":
      return { title: "Kamu siapa?", lead: "Supaya petugas tahu cara menolong." };
    case "pesantren":
      return { title: "Di pesantren atau tempat mengaji mana?", lead: "Supaya petugas tahu harus menolong ke mana. Pengurusnya tidak akan diberi tahu siapa yang melapor." };
    case "korban":
      return { title: draft.kamu === "korban" ? "Tentang kamu" : "Tentang yang mengalami" };
    case "nama":
      return { title: "Mau menulis namamu?", lead: "Tidak harus. Tanpa nama, laporanmu tetap diterima dan ditangani." };
    case "periksa":
      return { title: "Periksa dulu, lalu kirim", lead: "Kalau ada yang salah, tekan Ubah." };
  }
}

// ---------- Langkah 1 ----------

const JAMINAN: { title: string; text: string }[] = [
  { title: "Tanpa nama juga boleh.", text: "Kamu tidak harus menulis namamu." },
  { title: "Tidak perlu izin siapa pun.", text: "Kamu tidak perlu bertanya dulu ke pengasuh, ustadz, atau pengurus." },
  { title: "Kamu dilindungi.", text: "Siapa pun yang melapor tidak boleh dimarahi, dihukum, dipindahkan, atau dikeluarkan karena melapor." },
  { title: `Langsung ke ${PENERIMA_LAPORAN}.`, text: "Pesantren atau tempat mengajimu tidak menerima laporan ini. Yang membacanya hanya petugas yang menolongmu." },
];

/**
 * Bab V A1–A3 dan E, dengan kalimat lima langkah aman Bab III F. Selama laporannya belum dibaca petugas, yang diajak
 * lebih dulu adalah menghubungi nomor resmi, dan formulirnya hanya bisa dicoba. `mulai` tombol ke layar berikutnya.
 */
export function AmanScreen({ mode, mulai }: Pick<ScreenProps, "mode"> & { mulai: ReactNode }) {
  const keluar = mode === "tablet" ? "Selesai dan bersihkan" : "Keluar cepat";
  const nomor = LAPORAN_DITERIMA_PETUGAS ? (
    <EmergencyContacts
      mode={mode}
      title="Butuh pertolongan sekarang?"
      text={mode === "tablet" ? "Ingat nomor ini. Kamu bisa menghubunginya dari telepon mana saja." : "Tekan nomornya untuk menghubungi."}
    />
  ) : (
    <EmergencyContacts
      mode={mode}
      title="Butuh pertolongan sungguhan?"
      text={`Formulir ini masih percobaan, jadi laporannya belum dibaca petugas. ${mode === "tablet" ? "Ingat salah satu nomor ini, lalu hubungi dari telepon mana saja." : "Hubungi salah satu nomor ini sekarang."}`}
    />
  );
  return (
    <>
      {LAPORAN_DITERIMA_PETUGAS ? mulai : nomor}
      <section aria-labelledby="jaminan">
        <h3 id="jaminan" className="judul text-2xl">
          {LAPORAN_DITERIMA_PETUGAS ? "Yang perlu kamu tahu" : "Kalau formulir ini nanti dibuka"}
        </h3>
        <ul className="mt-4 divide-y-2 divide-foreground/12 border-y-2 border-foreground/12">
          {JAMINAN.map((item) => (
            <li key={item.title} className="py-4 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
              <strong className="font-semibold text-foreground">{item.title}</strong> {item.text}
            </li>
          ))}
          <li className="py-4 text-base leading-relaxed text-pretty text-depan-tinta-lembut">
            <strong className="font-semibold text-foreground">Bisa berhenti kapan saja.</strong> Tekan {keluar} di atas, dan isianmu langsung dihapus.
          </li>
        </ul>
      </section>
      {LAPORAN_DITERIMA_PETUGAS ? nomor : mulai}
    </>
  );
}

// ---------- Langkah 2 ----------

export function BentukScreen({ draft, update, errors }: ScreenProps) {
  return (
    <ScreenQuestion id="bentuk" error={errors.bentuk}>
      <CheckCards
        name="bentuk"
        items={BENTUK_ITEMS}
        value={draft.bentuk}
        onChange={(value) => update("bentuk", value)}
        layout="grid"
        {...screenAria("bentuk", errors.bentuk)}
      />
    </ScreenQuestion>
  );
}

export function CeritaScreen({ draft, update, errors, mode }: ScreenProps) {
  return (
    <KidTextArea
      id="cerita"
      label="Ceritamu"
      optional={!ceritaWajib(draft)}
      hint="Kamu tidak perlu menulis semuanya. Petugas tidak akan memintamu mengulang cerita dari awal."
      value={draft.cerita}
      onChange={(value) => update("cerita", value)}
      maxLength={PELAPOR_LIMITS.cerita}
      error={errors.cerita}
      placeholder="Tulis di sini…"
      rows={8}
      shared={mode === "tablet"}
    />
  );
}

export function WaktuScreen({ draft, update, errors, mode }: ScreenProps) {
  const shared = mode === "tablet";
  return (
    <>
      <div className="space-y-5">
        <QuestionGroup id="kapan" label="Kapan terjadinya?" optional>
          <RadioChips
            name="kapan"
            items={KAPAN_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
            value={draft.kapan}
            onChange={(value) => update("kapan", value)}
            onClear={() => update("kapan", "")}
            {...groupAria("kapan", {})}
          />
        </QuestionGroup>
        <KidInput
          id="kapanRinci"
          compact
          label="Tulis lebih jelas"
          optional
          placeholder="Contoh: malam Jumat, sesudah isya"
          value={draft.kapanRinci}
          onChange={(value) => update("kapanRinci", value)}
          maxLength={PELAPOR_LIMITS.rincian}
          error={errors.kapanRinci}
          shared={shared}
        />
      </div>
      <div className="space-y-5">
        <QuestionGroup id="tempat" label="Di mana?" optional>
          <RadioCards
            name="tempat"
            layout="tiles"
            items={TEMPAT_PILIHAN.map((item) => ({ value: item.id, label: item.label, icon: TEMPAT_ICON[item.id] }))}
            value={draft.tempat}
            onChange={(value) => update("tempat", value)}
            onClear={() => update("tempat", "")}
            {...groupAria("tempat", {})}
          />
        </QuestionGroup>
        <KidInput
          id="tempatRinci"
          compact
          label="Tulis tempatnya lebih jelas"
          optional
          placeholder="Contoh: kamar 12 asrama putra"
          value={draft.tempatRinci}
          onChange={(value) => update("tempatRinci", value)}
          maxLength={PELAPOR_LIMITS.rincian}
          error={errors.tempatRinci}
          shared={shared}
        />
      </div>
    </>
  );
}

export function MasihScreen({ draft, update, errors, mode }: ScreenProps) {
  return (
    <>
      <ScreenQuestion id="masihTerjadi" error={errors.masihTerjadi}>
        <RadioCards
          name="masihTerjadi"
          items={MASIH_TERJADI_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
          value={draft.masihTerjadi}
          onChange={(value) => update("masihTerjadi", value)}
          {...screenAria("masihTerjadi", errors.masihTerjadi)}
        />
      </ScreenQuestion>
      {draft.masihTerjadi === "ya" || draft.bahaya.length > 0 ? (
        <Alert
          tone="warning"
          icon={WarningIcon}
          title="Kalau kamu dalam bahaya sekarang, jangan menunggu."
          description={
            mode === "tablet"
              ? "Minta tolong orang dewasa yang kamu percaya di dekatmu. Laporanmu tetap bisa dikirim sesudahnya."
              : "Cari orang dewasa yang kamu percaya, atau telepon SAPA 129 (gratis) atau polisi 110."
          }
        />
      ) : null}
      <QuestionGroup id="bahaya" label="Apakah ada yang terluka atau diancam?" optional>
        <CheckCards
          name="bahaya"
          layout="grid"
          items={BAHAYA_PILIHAN.map((item) => ({ value: item.id, label: item.label, icon: BAHAYA_ICON[item.id] }))}
          value={draft.bahaya}
          onChange={(value) => update("bahaya", value)}
          {...groupAria("bahaya", {})}
        />
      </QuestionGroup>
      <QuestionGroup id="korbanLain" label="Apakah ada santri lain yang juga mengalaminya?" optional>
        <RadioChips
          name="korbanLain"
          items={KORBAN_LAIN_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
          value={draft.korbanLain}
          onChange={(value) => update("korbanLain", value)}
          onClear={() => update("korbanLain", "")}
          {...groupAria("korbanLain", {})}
        />
      </QuestionGroup>
    </>
  );
}

// ---------- Langkah 3 ----------

export function SiapaScreen({ draft, update, errors, mode }: ScreenProps) {
  const berkuasa = draft.siapa === "pimpinan" || draft.siapa === "keluarga-pimpinan" || draft.siapa === "satgas";
  const showInisial = draft.siapa !== "" && draft.siapa !== "tidak-tahu";
  return (
    <>
      <ScreenQuestion id="siapa" error={errors.siapa}>
        <RadioCards
          name="siapa"
          layout="grid"
          items={SIAPA_PILIHAN.map((item) => ({ value: item.id, label: item.label, icon: SIAPA_ICON[item.id] }))}
          value={draft.siapa}
          onChange={(value) => update("siapa", value)}
          {...screenAria("siapa", errors.siapa)}
        />
      </ScreenQuestion>

      {berkuasa ? (
        <Alert
          tone="info"
          icon={ShieldCheckIcon}
          title="Orang itu tidak bisa membaca laporanmu."
          description={`Laporanmu masuk ke ${PENERIMA_LAPORAN}. Pesantren atau tempat mengajimu baru dihubungi sesudah yang mengalami aman.`}
        />
      ) : null}

      {draft.siapa === "orang-lain" ? (
        <QuestionGroup id="orangLain" label="Orang itu siapa?" optional>
          <RadioChips
            name="orangLain"
            items={ORANG_LAIN_PILIHAN.map((item) => ({ value: item.id, label: item.label }))}
            value={draft.orangLain}
            onChange={(value) => update("orangLain", value)}
            onClear={() => update("orangLain", "")}
            {...groupAria("orangLain", {})}
          />
        </QuestionGroup>
      ) : null}

      {showInisial ? (
        <KidInput
          id="inisialTerlapor"
          compact
          label="Huruf depan namanya"
          optional
          hint="Contoh: A.R. Tidak perlu nama lengkap."
          value={draft.inisialTerlapor}
          onChange={(value) => update("inisialTerlapor", value)}
          maxLength={PELAPOR_LIMITS.inisial}
          error={errors.inisialTerlapor}
          shared={mode === "tablet"}
        />
      ) : null}
    </>
  );
}

// ---------- Langkah 4 ----------

export function KamuScreen({ draft, update, errors }: ScreenProps) {
  return (
    <ScreenQuestion id="kamu" error={errors.kamu}>
      <RadioCards
        name="kamu"
        items={KAMU_PILIHAN.map((item) => ({ value: item.id, label: item.label, icon: KAMU_ICON[item.id] }))}
        value={draft.kamu}
        onChange={(value) => update("kamu", value)}
        {...screenAria("kamu", errors.kamu)}
      />
    </ScreenQuestion>
  );
}

/**
 * Nama pesantren, madrasah diniyah, TPQ, atau satpen lain diketik lalu dipilih dari daftar SIMTREN. Yang tidak ada di
 * daftar tetap diterima dengan tulisan pelapor, supaya santri di lembaga yang belum terdaftar tidak terhenti di sini.
 */
export function PesantrenScreen({ draft, update, errors, mode }: ScreenProps) {
  const shared = mode === "tablet";
  const dipilih = pesantrenById(draft.pesantrenId);
  const { pilihan, lebih } = dipilih ? { pilihan: [dipilih], lebih: false } : cariPesantren(draft.pesantrenNama);
  const tidakAda = !dipilih && draft.pesantrenNama.trim().length >= 3;
  return (
    <>
      <KidInput
        id="pesantrenNama"
        label="Nama pesantren, madrasah diniyah, atau TPQ"
        hint={
          lebih
            ? "Masih banyak yang cocok. Tambahkan nama kecamatan atau kotanya."
            : pilihan.length && !dipilih
              ? "Pilih yang benar di bawah."
              : "Tulis beberapa huruf namanya."
        }
        placeholder="Contoh: Darul Hikmah"
        value={draft.pesantrenNama}
        onChange={(value) => {
          update("pesantrenNama", value);
          update("pesantrenId", "");
        }}
        maxLength={PELAPOR_LIMITS.pesantren}
        error={errors.pesantrenNama}
        shared={shared}
      />
      {pilihan.length ? (
        <QuestionGroup id="pesantrenId" label={dipilih ? "Yang kamu pilih" : "Yang mana?"}>
          <RadioCards
            name="pesantrenId"
            items={pilihan.map((item) => ({
              value: item.id,
              label: item.nama,
              description: `${JENIS_ANAK[item.jenis]}, ${item.kecamatan}, ${item.kabko}`,
              icon: isSatpen(item) ? SchoolIcon : MosqueIcon,
            }))}
            value={draft.pesantrenId}
            onChange={(value) => {
              const pesantren = pesantrenById(value);
              if (!pesantren) return;
              update("pesantrenId", pesantren.id);
              update("pesantrenNama", pesantren.nama);
            }}
            onClear={() => update("pesantrenId", "")}
            {...groupAria("pesantrenId", {})}
          />
        </QuestionGroup>
      ) : null}
      {tidakAda ? (
        <KidInput
          id="pesantrenKota"
          compact
          label="Tidak ada di daftar? Tulis kota atau kabupatennya"
          optional
          hint="Laporanmu tetap diterima."
          placeholder="Contoh: Bogor"
          value={draft.pesantrenKota}
          onChange={(value) => update("pesantrenKota", value)}
          maxLength={PELAPOR_LIMITS.pesantren}
          error={errors.pesantrenKota}
          shared={shared}
        />
      ) : null}
    </>
  );
}

export function KorbanScreen({ draft, update, errors, mode }: ScreenProps) {
  const self = draft.kamu === "korban";
  const shared = mode === "tablet";
  return (
    <>
      <QuestionGroup
        id="jenisKelamin"
        label={self ? "Kamu santri putra atau putri?" : "Santri yang mengalami putra atau putri?"}
        error={errors.jenisKelamin}
      >
        <RadioCards
          name="jenisKelamin"
          layout="tiles"
          items={[
            { value: "L", label: "Putra", icon: MaleStudentIcon },
            { value: "P", label: "Putri", icon: FemaleStudentIcon },
          ]}
          value={draft.jenisKelamin}
          onChange={(value) => update("jenisKelamin", value)}
          {...groupAria("jenisKelamin", { error: errors.jenisKelamin })}
        />
      </QuestionGroup>

      {self ? null : (
        <KidInput
          id="namaKorban"
          label="Namanya"
          optional
          hint="Kalau tahu, supaya petugas bisa menemukannya. Nama panggilan atau huruf depannya saja juga boleh."
          value={draft.namaKorban}
          onChange={(value) => update("namaKorban", value)}
          maxLength={PELAPOR_LIMITS.nama}
          error={errors.namaKorban}
          shared={shared}
        />
      )}

      <div className="space-y-4">
        <div className="grid gap-5 sm:grid-cols-2">
          <KidInput
            id="kelas"
            compact
            label={self ? "Kelasmu" : "Kelasnya"}
            optional
            placeholder="Contoh: kelas 7"
            value={draft.kelas}
            onChange={(value) => update("kelas", value)}
            maxLength={PELAPOR_LIMITS.kelas}
            error={errors.kelas}
            shared={shared}
          />
          <KidInput
            id="asrama"
            compact
            label={self ? "Asrama atau kamarmu" : "Asrama atau kamarnya"}
            optional
            placeholder="Contoh: asrama Al-Fatih"
            value={draft.asrama}
            onChange={(value) => update("asrama", value)}
            maxLength={PELAPOR_LIMITS.asrama}
            error={errors.asrama}
            shared={shared}
          />
        </div>
        <p className="text-base leading-relaxed text-pretty text-depan-tinta-lembut">
          {self
            ? "Kalau diisi, petugas lebih mudah menemukan dan melindungimu. Kalau dikosongkan, laporanmu tetap diterima."
            : "Kalau tahu, tulis saja. Ini membantu petugas menemukan dan melindunginya."}
        </p>
      </div>
    </>
  );
}

export function NamaScreen({ draft, update, errors, mode }: ScreenProps) {
  const shared = mode === "tablet";
  return (
    <>
      <ScreenQuestion id="tulisNama">
        <RadioCards
          name="tulisNama"
          layout="grid"
          items={[
            {
              value: "tidak",
              label: "Tanpa nama",
              description: "Kamu tetap bisa membaca kabar laporanmu dengan kode lacak.",
              icon: EyeOffIcon,
            },
            { value: "ya", label: "Tulis namaku", description: "Petugas bisa menghubungimu langsung.", icon: PencilIcon },
          ]}
          value={draft.tulisNama}
          onChange={(value) => update("tulisNama", value)}
          {...screenAria("tulisNama")}
        />
      </ScreenQuestion>

      {draft.tulisNama === "ya" ? (
        <div className="space-y-5">
          <KidInput
            id="nama"
            label="Namamu"
            optional
            value={draft.nama}
            onChange={(value) => update("nama", value)}
            maxLength={PELAPOR_LIMITS.nama}
            error={errors.nama}
            shared={shared}
          />
          <KidInput
            id="kontak"
            label="Nomor HP atau WhatsApp"
            optional
            hint="Kalau kamu tidak punya HP, kosongkan saja."
            inputMode="tel"
            value={draft.kontak}
            onChange={(value) => update("kontak", value)}
            maxLength={PELAPOR_LIMITS.kontak}
            error={errors.kontak}
            shared={shared}
          />
        </div>
      ) : null}

      <QuestionGroup id="petugas" label="Kalau petugas menemuimu, kamu lebih nyaman dengan siapa?" optional>
        <RadioCards
          name="petugas"
          layout="tiles"
          items={PETUGAS_PILIHAN.map((item) => ({ value: item.id, label: item.label, icon: PETUGAS_ICON[item.id] }))}
          value={draft.petugas}
          onChange={(value) => update("petugas", value)}
          onClear={() => update("petugas", "")}
          {...groupAria("petugas", {})}
        />
      </QuestionGroup>
    </>
  );
}

// ---------- Langkah 5 ----------

function labelOf<T extends string>(items: readonly { id: T; label: string }[], id: T | ""): string | undefined {
  return items.find((item) => item.id === id)?.label;
}

function siapaSummary(draft: ReportDraft): string {
  const siapa = labelOf(SIAPA_PILIHAN, draft.siapa) ?? "Belum dipilih";
  const detail = draft.siapa === "orang-lain" ? labelOf(ORANG_LAIN_PILIHAN, draft.orangLain) : undefined;
  const inisial = draft.siapa === "tidak-tahu" ? "" : toInisial(draft.inisialTerlapor);
  return [detail ? `${siapa}: ${lowerFirst(detail)}` : siapa, inisial ? `(${inisial})` : ""].filter(Boolean).join(" ");
}

function korbanSummary(draft: ReportDraft): string {
  return [
    draft.jenisKelamin === "L" ? "Putra" : draft.jenisKelamin === "P" ? "Putri" : "Belum dipilih",
    draft.kamu === "korban" ? "" : draft.namaKorban.trim(),
    draft.kelas.trim(),
    draft.asrama.trim(),
  ]
    .filter(Boolean)
    .join(" · ");
}

interface SummaryRow {
  key: string;
  screen: ScreenId;
  label: string;
  value: string;
}

function summaryRows(draft: ReportDraft): SummaryRow[] {
  const bentuk = BENTUK_ITEMS.filter((item) => draft.bentuk.includes(item.value)).map((item) => item.label);
  const named = draft.tulisNama === "ya" && draft.nama.trim();
  const rows: SummaryRow[] = [
    { key: "bentuk", screen: "bentuk", label: "Yang terjadi", value: bentuk.join("; ") || "Belum dipilih" },
    { key: "cerita", screen: "cerita", label: "Ceritamu", value: draft.cerita.trim() || "Tidak ditulis" },
    { key: "kapan", screen: "waktu", label: "Kapan", value: waktuOf(draft) ?? "Tidak diisi" },
    { key: "tempat", screen: "waktu", label: "Di mana", value: tempatOf(draft) ?? "Tidak diisi" },
    {
      key: "masih",
      screen: "masih",
      label: "Masih terjadi?",
      value: labelOf(MASIH_TERJADI_PILIHAN, draft.masihTerjadi) ?? "Belum dipilih",
    },
    {
      key: "bahaya",
      screen: "masih",
      label: "Ada yang terluka atau diancam?",
      value: BAHAYA_PILIHAN.filter((item) => draft.bahaya.includes(item.id)).map((item) => item.label).join("; ") || "Tidak diisi",
    },
    {
      key: "korbanLain",
      screen: "masih",
      label: "Ada santri lain yang juga mengalami?",
      value: labelOf(KORBAN_LAIN_PILIHAN, draft.korbanLain) ?? "Tidak diisi",
    },
    { key: "siapa", screen: "siapa", label: "Yang melakukannya", value: siapaSummary(draft) },
    { key: "kamu", screen: "kamu", label: "Kamu", value: labelOf(KAMU_PILIHAN, draft.kamu) ?? "Belum dipilih" },
    { key: "pesantren", screen: "pesantren", label: "Pesantren atau tempat mengaji", value: pesantrenOf(draft) || "Belum diisi" },
    {
      key: "korban",
      screen: "korban",
      label: draft.kamu === "korban" ? "Tentang kamu" : "Yang mengalami",
      value: korbanSummary(draft),
    },
    { key: "nama", screen: "nama", label: "Namamu", value: named ? draft.nama.trim() : "Tanpa nama" },
  ];
  if (named && draft.kontak.trim()) {
    rows.push({ key: "kontak", screen: "nama", label: "Nomor yang bisa dihubungi", value: draft.kontak.trim() });
  }
  rows.push({
    key: "petugas",
    screen: "nama",
    label: "Petugas yang menemuimu",
    value: labelOf(PETUGAS_PILIHAN, draft.petugas) ?? "Tidak dipilih",
  });
  return rows;
}

export function PeriksaScreen({ draft, onEdit }: Pick<ScreenProps, "draft"> & { onEdit: (screen: ScreenId) => void }) {
  return (
    <>
      <dl className="divide-y divide-border rounded-3xl bg-card px-5 sm:px-6">
        {summaryRows(draft).map((row) => (
          <div key={row.key} className="flex items-start justify-between gap-4 py-4">
            <div className="min-w-0">
              <dt className="text-sm text-muted-foreground">{row.label}</dt>
              <dd className="mt-0.5 whitespace-pre-line text-base leading-relaxed font-medium wrap-break-word text-foreground">
                {row.value}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => onEdit(row.screen)}
              aria-label={`Ubah ${row.label.toLowerCase().replace(/\?$/, "")}`}
              className="-mr-2 inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-base font-semibold text-primary transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Ubah
            </button>
          </div>
        ))}
      </dl>
      <Alert
        tone="info"
        icon={InfoIcon}
        title={`Laporanmu dikirim ke ${PENERIMA_LAPORAN}, bukan ke pesantren atau tempat mengajimu.`}
        description="Formulir ini tidak menerima foto atau video. Tulisanmu sudah cukup."
      />
    </>
  );
}
