"use client";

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
  HeartIcon,
  HelpCircleIcon,
  HomeIcon,
  InfoIcon,
  LandmarkIcon,
  LockIcon,
  LogoutIcon,
  MaleStudentIcon,
  MapPinIcon,
  MosqueIcon,
  OfficeIcon,
  PencilIcon,
  PersonnelIcon,
  PhoneIcon,
  ShieldCheckIcon,
  StudentIcon,
  UserCheckIcon,
  UserIcon,
  UsersIcon,
  WarningIcon,
  type IconComponent,
} from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { IconBox } from "@/components/ui/icon-box";
import {
  BENTUK_LAINNYA,
  KAMU_PILIHAN,
  KAPAN_PILIHAN,
  KORBAN_LAIN_PILIHAN,
  MASIH_TERJADI_PILIHAN,
  ORANG_LAIN_PILIHAN,
  PELAPOR_LIMITS,
  PETUGAS_PILIHAN,
  SATGAS_PILIHAN,
  SIAPA_PILIHAN,
  TEMPAT_PILIHAN,
  type KamuId,
  type PesantrenPublik,
  type PetugasPilihanId,
  type SiapaId,
  type TempatId,
} from "@/lib/himayah/demo/pelapor";
import { BENTUK_KEKERASAN } from "@/lib/himayah/juknis";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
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
  korbanInisialOf,
  routingOf,
  satgasPilihanOf,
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
  pesantren: PesantrenPublik;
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
  lainnya: UserCheckIcon,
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

/** Nama tanpa gelar akademik, mis. "Ustadzah Nur Aini, S.Pd.I." menjadi "Ustadzah Nur Aini". */
function namaPendek(nama: string): string {
  return nama.split(",")[0] ?? nama;
}

// ---------- Judul layar ----------

export function screenCopy(screen: ScreenId, draft: ReportDraft): { title: string; lead?: string } {
  switch (screen) {
    case "aman":
      return { title: "Kamu aman di sini", lead: "Terima kasih sudah berani bercerita. Ini bukan salahmu." };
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
    case "tujuan":
      return {
        title: "Laporanmu dikirim ke mana?",
        lead: "Biasanya laporan diterima Satgas PPK, petugas pelindungan santri di pesantrenmu. Kamu juga boleh mengirimnya langsung ke Kantor Kemenag.",
      };
    case "kamu":
      return { title: "Kamu siapa?", lead: "Supaya petugas tahu cara menolong." };
    case "korban":
      return { title: draft.kamu === "korban" ? "Tentang kamu" : "Tentang yang mengalami" };
    case "nama":
      return { title: "Mau menulis namamu?", lead: "Tidak harus. Tanpa nama, laporanmu tetap diterima dan ditangani." };
    case "periksa":
      return { title: "Periksa dulu, lalu kirim", lead: "Kalau ada yang salah, tekan Ubah." };
  }
}

// ---------- Langkah 1 ----------

const JAMINAN: { icon: IconComponent; title: string; text: string }[] = [
  { icon: EyeOffIcon, title: "Tanpa nama juga boleh.", text: "Kamu tidak harus menulis namamu." },
  {
    icon: ShieldCheckIcon,
    title: "Tidak perlu izin siapa pun.",
    text: "Kamu tidak perlu bertanya dulu ke pengasuh, ustadz, atau pengurus.",
  },
  {
    icon: HeartIcon,
    title: "Kamu dilindungi.",
    text: "Siapa pun yang melapor tidak boleh dimarahi, dihukum, dipindahkan, atau dikeluarkan karena melapor.",
  },
  ...(LAPORAN_DITERIMA_PETUGAS
    ? [{ icon: LockIcon, title: "Ceritamu dijaga.", text: "Ceritamu hanya dibaca petugas yang bertugas menolongmu." }]
    : []),
];

/** Bab V A1–A3 dan E, dengan kalimat lima langkah aman Bab III F. */
export function AmanScreen({ mode, pesantren }: Pick<ScreenProps, "mode" | "pesantren">) {
  const tablet = mode === "tablet";
  return (
    <>
      <ul className="grid gap-3">
        {JAMINAN.map((item) => (
          <li key={item.title} className="flex items-start gap-3.5 rounded-2xl bg-muted/60 p-4">
            <IconBox icon={item.icon} size="lg" />
            <p className="text-base leading-relaxed text-foreground">
              <strong className="font-semibold">{item.title}</strong> {item.text}
            </p>
          </li>
        ))}
      </ul>

      <EmergencyContacts mode={mode} />

      <p className="text-base leading-relaxed text-foreground">
        Lebih suka bercerita langsung? Temui {pesantren.petugas.map(namaPendek).join(" atau ")}, atau hubungi nomor
        pengaduan pesantren{" "}
        {tablet ? (
          <strong className="font-semibold tabular-nums">{pesantren.nomorPengaduan}</strong>
        ) : (
          <a
            href={`tel:${pesantren.nomorPengaduan.replace(/\D/g, "")}`}
            className="rounded-sm font-semibold tabular-nums text-primary underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {pesantren.nomorPengaduan}
          </a>
        )}
        .
      </p>

      <p className="flex items-start gap-3 rounded-2xl border border-border p-4 text-base leading-relaxed text-foreground">
        <LogoutIcon size={22} className="mt-0.5 shrink-0 text-muted-foreground" />
        <span>
          Tekan <strong className="font-semibold">{tablet ? "Selesai dan bersihkan" : "Keluar cepat"}</strong> di atas
          kapan saja. Isianmu langsung dihapus.
        </span>
      </p>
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
      {draft.masihTerjadi === "ya" ? (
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

export function SiapaScreen({ draft, update, errors, mode, pesantren }: ScreenProps) {
  const member = satgasPilihanOf(draft);
  const showInisial = draft.siapa !== "" && draft.siapa !== "tidak-tahu" && !member;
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

      {draft.siapa === "pimpinan" ? (
        <Alert
          tone="info"
          icon={ShieldCheckIcon}
          title={`Laporanmu otomatis juga dikirim ke ${pesantren.kantorKemenag}.`}
          description="Pimpinan pesantren tidak bisa membuka laporanmu."
        />
      ) : null}

      {draft.siapa === "satgas" ? (
        <>
          <Alert
            tone="info"
            icon={ShieldCheckIcon}
            title={`Laporanmu otomatis juga dikirim ke ${pesantren.kantorKemenag}.`}
            description="Kalau kamu memilih namanya di bawah, orang itu otomatis tidak bisa membuka laporanmu."
          />
          <QuestionGroup id="anggotaSatgas" label="Kalau kamu tahu, pilih namanya" optional>
            <RadioCards
              name="anggotaSatgas"
              layout="grid"
              items={SATGAS_PILIHAN.map((item) => ({
                value: item.id,
                label: namaPendek(item.nama),
                description: item.ketua ? "Ketua Satgas PPK" : undefined,
              }))}
              value={draft.anggotaSatgas}
              onChange={(value) => update("anggotaSatgas", value)}
              onClear={() => update("anggotaSatgas", "")}
              {...groupAria("anggotaSatgas", {})}
            />
          </QuestionGroup>
        </>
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

/** Keterangan pilihan Satgas pesantren, tergantung siapa yang dilaporkan. */
function satgasNote(draft: ReportDraft, pesantren: PesantrenPublik): string {
  const { otomatis } = routingOf(draft);
  if (otomatis === "pimpinan") return `${pesantren.kantorKemenag} ikut menerima. Pimpinan pesantren tidak bisa membukanya.`;
  if (otomatis === "satgas") {
    return satgasPilihanOf(draft)
      ? `${pesantren.kantorKemenag} ikut menerima. Orang yang kamu laporkan tidak bisa membukanya.`
      : `${pesantren.kantorKemenag} ikut menerima laporanmu.`;
  }
  return "Petugas di pesantrenmu yang bertugas melindungi santri.";
}

export function TujuanScreen({ draft, update, pesantren }: ScreenProps) {
  return (
    <ScreenQuestion id="tujuan">
      <RadioCards
        name="tujuan"
        items={[
          {
            value: "satgas",
            label: `Satgas PPK ${pesantren.namaPendek}`,
            description: satgasNote(draft, pesantren),
            icon: ShieldCheckIcon,
          },
          {
            value: "kankemenag",
            label: `Langsung ke ${pesantren.kantorKemenag}`,
            description:
              "Pilih ini kalau kamu tidak percaya pada Satgas PPK di pesantrenmu. Petugas Kantor Kemenag yang akan menangani laporanmu.",
            icon: LandmarkIcon,
          },
        ]}
        value={draft.tujuan}
        onChange={(value) => update("tujuan", value)}
        {...screenAria("tujuan")}
      />
    </ScreenQuestion>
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
          id="inisialKorban"
          label="Huruf depan namanya"
          optional
          hint="Kalau tahu. Contoh: D.N."
          value={draft.inisialKorban}
          onChange={(value) => update("inisialKorban", value)}
          maxLength={PELAPOR_LIMITS.inisial}
          error={errors.inisialKorban}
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
        <p className="text-base leading-relaxed text-muted-foreground">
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
  const member = satgasPilihanOf(draft);
  if (member) return `${siapa}: ${namaPendek(member.nama)}`;
  const detail = draft.siapa === "orang-lain" ? labelOf(ORANG_LAIN_PILIHAN, draft.orangLain) : undefined;
  const inisial = draft.siapa === "tidak-tahu" ? "" : toInisial(draft.inisialTerlapor);
  return [detail ? `${siapa}: ${detail.toLowerCase()}` : siapa, inisial ? `(${inisial})` : ""].filter(Boolean).join(" ");
}

function tujuanSummary(draft: ReportDraft, pesantren: PesantrenPublik): string {
  const routing = routingOf(draft);
  if (routing.langsung) return `Langsung ke ${pesantren.kantorKemenag}`;
  if (routing.otomatis) return `Satgas PPK ${pesantren.namaPendek}, juga ${pesantren.kantorKemenag}`;
  return `Satgas PPK ${pesantren.namaPendek}`;
}

function korbanSummary(draft: ReportDraft): string {
  const inisial = korbanInisialOf(draft);
  return [
    draft.jenisKelamin === "L" ? "Putra" : draft.jenisKelamin === "P" ? "Putri" : "Belum dipilih",
    draft.kamu === "korban" ? "" : inisial,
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

function summaryRows(draft: ReportDraft, pesantren: PesantrenPublik): SummaryRow[] {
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
      key: "korbanLain",
      screen: "masih",
      label: "Ada santri lain yang juga mengalami?",
      value: labelOf(KORBAN_LAIN_PILIHAN, draft.korbanLain) ?? "Tidak diisi",
    },
    { key: "siapa", screen: "siapa", label: "Yang melakukannya", value: siapaSummary(draft) },
    { key: "tujuan", screen: "tujuan", label: "Laporan dikirim ke", value: tujuanSummary(draft, pesantren) },
    { key: "kamu", screen: "kamu", label: "Kamu", value: labelOf(KAMU_PILIHAN, draft.kamu) ?? "Belum dipilih" },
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

export function PeriksaScreen({ draft, pesantren, onEdit }: Pick<ScreenProps, "draft" | "pesantren"> & { onEdit: (screen: ScreenId) => void }) {
  return (
    <>
      <dl className="divide-y divide-border rounded-2xl border border-border">
        {summaryRows(draft, pesantren).map((row) => (
          <div key={row.key} className="flex items-start justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <dt className="text-sm font-medium text-muted-foreground">{row.label}</dt>
              <dd className="mt-0.5 whitespace-pre-line text-base leading-relaxed wrap-break-word text-foreground">
                {row.value}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => onEdit(row.screen)}
              aria-label={`Ubah ${row.label.toLowerCase().replace(/\?$/, "")}`}
              className="-mr-1 inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-base font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Ubah
            </button>
          </div>
        ))}
      </dl>
      <Alert
        tone="info"
        icon={InfoIcon}
        title="Formulir ini tidak menerima foto atau video."
        description="Tulisanmu sudah cukup."
      />
    </>
  );
}
