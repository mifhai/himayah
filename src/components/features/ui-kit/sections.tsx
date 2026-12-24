"use client";

import { useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  BuildingIcon,
  CheckIcon,
  ClipboardIcon,
  DownloadIcon,
  ExternalLinkIcon,
  InboxIcon,
  InfoIcon,
  PencilIcon,
  PlusIcon,
  ResetIcon,
  ShieldCheckIcon,
  StampIcon,
  TrashIcon,
  UploadIcon,
  UsersIcon,
  WarningIcon,
  XCircleIcon,
} from "@/components/icons";
import { toast } from "sonner";
import {
  CharacterCount,
  CheckboxGroupField,
  ComboboxField,
  CurrencyField,
  DateField,
  DigitField,
  FileDropzone,
  MapPickerField,
  PhoneField,
  RadioField,
  RichTextField,
  SelectField,
  TextAreaField,
  TextField,
  YesNoField,
  type MapCoordinate,
} from "@/components/form";
import {
  PageHeader,
} from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { AppLogo } from "@/components/layout/app-logo";
import { TepiKubah } from "@/components/layout/tepi-kubah";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CommandDialog,
  CommandGroup,
  CommandItem,
  Kbd,
} from "@/components/ui/command-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CopyButton } from "@/components/ui/copy-button";
import { DataTable } from "@/components/ui/data-table";
import { Abbr, AbbrLabel } from "@/components/ui/abbr";
import { ActionMenu } from "@/components/ui/action-menu";
import { ExportButton } from "@/components/ui/export-button";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { EmptyState } from "@/components/ui/empty-state";
import {
  FILTER_ALL,
  FilterSelect,
  type FilterValue,
} from "@/components/ui/filter-select";
import { FilterToolbar } from "@/components/ui/filter-toolbar";
import {
  FormDialog,
  FormDialogTabs,
  FormTabRequiredMark,
} from "@/components/ui/form-dialog";
import { IconBox } from "@/components/ui/icon-box";
import { InfoRow } from "@/components/ui/info-row";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadMore } from "@/components/ui/load-more";
import { Pagination } from "@/components/ui/pagination";
import { Progress, SegmentedProgress } from "@/components/ui/progress";
import { QrCode } from "@/components/ui/qr-code";
import { RichTextContent } from "@/components/ui/rich-text-content";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SearchInput } from "@/components/ui/search-input";
import { SectionHeader } from "@/components/ui/section-header";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PayungPanel } from "@/components/ui/payung-panel";
import { PayungWaktu, type PayungNada } from "@/components/ui/payung-waktu";
import { ReminderList } from "@/components/ui/reminder-list";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { Switch } from "@/components/ui/switch";
import {
  Tabs,
  TabsBar,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { tabsListVariants, tabsTriggerVariants } from "@/components/ui/tabs-variants";
import { TextLink } from "@/components/ui/text-link";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { demoId } from "@/components/features/ui-kit/catalog";
import provinces from "@/data/static/provinces.json";
import { useFilters } from "@/hooks/use-filters";
import { usePagination } from "@/hooks/use-pagination";
import { TEXT_LIMITS } from "@/lib/text-limits";
import { cn } from "@/lib/utils";

/** Satu komponen beserta lokasi impornya. */
function Demo({
  name,
  source,
  wide = false,
  className,
  children,
}: {
  name: string;
  source: string;
  /** Selebar dua kolom, untuk contoh yang butuh ruang */
  wide?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={demoId(name)}
      className={cn(
        "min-w-0 scroll-mt-20 rounded-2xl bg-card lg:scroll-mt-8",
        wide && "xl:col-span-2"
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-foreground">{name}</h2>
        <code className="text-2xs text-muted-foreground">{source}</code>
      </div>
      <div className={cn("flex flex-wrap items-center gap-3 p-5", className)}>
        {children}
      </div>
    </div>
  );
}

function Stack({ children }: { children: React.ReactNode }) {
  return <div className="w-full space-y-3">{children}</div>;
}

const TONE_TOKENS = [
  {
    name: "info",
    swatches: ["bg-info-soft", "bg-info-border", "bg-info", "bg-info-strong"],
  },
  {
    name: "success",
    swatches: [
      "bg-success-soft",
      "bg-success-border",
      "bg-success",
      "bg-success-strong",
    ],
  },
  {
    name: "warning",
    swatches: [
      "bg-warning-soft",
      "bg-warning-border",
      "bg-warning",
      "bg-warning-strong",
    ],
  },
  {
    name: "severe",
    swatches: [
      "bg-severe-soft",
      "bg-severe-border",
      "bg-severe",
      "bg-severe-strong",
    ],
  },
  {
    name: "danger",
    swatches: [
      "bg-danger-soft",
      "bg-danger-border",
      "bg-danger",
      "bg-danger-strong",
    ],
  },
  {
    name: "done",
    swatches: ["bg-done-soft", "bg-done-border", "bg-done", "bg-done-strong"],
  },
  {
    name: "muted",
    swatches: ["bg-muted", "bg-border", "bg-muted-foreground", "bg-foreground"],
  },
];

const TONE_MEANINGS = [
  {
    variant: "info",
    example: "Terkirim",
    meaning: "Informasi atau sedang berjalan",
  },
  {
    variant: "success",
    example: "Terverifikasi",
    meaning: "Berhasil, aktif, atau lengkap",
  },
  {
    variant: "warning",
    example: "Rusak ringan",
    meaning: "Perlu perhatian",
  },
  {
    variant: "severe",
    example: "Rusak sedang",
    meaning: "Serius dan perlu segera ditangani",
  },
  {
    variant: "danger",
    example: "Rusak berat",
    meaning: "Gagal, ditolak, atau parah",
  },
  {
    variant: "done",
    example: "Alumni",
    meaning: "Sudah berakhir dan tidak berjalan lagi",
  },
  {
    variant: "muted",
    example: "Belum diisi",
    meaning: "Belum mulai, draf, atau tidak aktif",
  },
] as const;

const TEXT_SIZES = [
  { className: "text-2xs", label: "text-2xs · 12px, label tersempit" },
  { className: "text-xs", label: "text-xs · 13px, keterangan" },
  { className: "text-sm", label: "text-sm · 15px, isi" },
  { className: "text-base", label: "text-base · 16px, isi yang dibaca pelan" },
  { className: "judul text-xl", label: "judul text-xl · 20px, judul kartu" },
  { className: "judul text-2xl", label: "judul text-2xl · 24px, judul bagian dan dialog" },
  { className: "judul text-5xl", label: "judul text-5xl · 48px" },
];

const RADII = [
  { className: "rounded-sm", label: "sm · 8px" },
  { className: "rounded-md", label: "md · 12px" },
  { className: "rounded-lg", label: "lg · 14px" },
  { className: "rounded-xl", label: "xl · 16px" },
  { className: "rounded-2xl", label: "2xl · 20px" },
  { className: "rounded-3xl", label: "3xl · 28px" },
];

export function TokenSection() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Demo name="Logo" source="@/components/layout/app-logo" wide className="block">
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6 rounded-xl bg-muted p-6 sm:p-8">
            <AppLogo className="sm:h-14" />
            <AppLogo mark className="sm:h-14" />
          </div>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6 rounded-xl bg-kubah p-6 sm:p-8">
            <AppLogo tone="reversed" className="sm:h-14" />
            <AppLogo tone="reversed" mark className="sm:h-14" />
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          <code>mark</code> untuk ikonnya saja, <code>{'tone="reversed"'}</code> di latar gelap. Berkas
          untuk surat dan poster ada di <code>docs/logo</code>.
        </p>
      </Demo>
      <Demo name="Warna status" source="src/app/globals.css">
        <Stack>
          {TONE_TOKENS.map((tone) => (
            <div key={tone.name} className="flex items-center gap-3">
              <span className="w-16 text-xs text-muted-foreground">
                {tone.name}
              </span>
              <div className="flex flex-1 gap-1">
                {tone.swatches.map((swatch) => (
                  <span
                    key={swatch}
                    title={swatch}
                    className={cn(
                      "h-8 flex-1 rounded-sm border border-border/40",
                      swatch
                    )}
                  />
                ))}
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            Urutan: <code>-soft</code>, <code>-border</code>, warna dasar,{" "}
            <code>-strong</code>. Warna isi kuning untuk progress dan lingkaran
            memakai <code>warning-solid</code>. Baris <code>muted</code> memakai
            token abu-abu yang sudah ada.
          </p>
        </Stack>
      </Demo>
      <Demo name="Arti warna status" source="@/components/ui/badge">
        <Stack>
          {TONE_MEANINGS.map((tone) => (
            <div key={tone.variant} className="flex items-center gap-3">
              <span className="w-28 shrink-0">
                <Badge variant={tone.variant}>{tone.example}</Badge>
              </span>
              <span className="text-xs text-muted-foreground">
                {tone.meaning}
              </span>
            </div>
          ))}
        </Stack>
      </Demo>
      <Demo name="Ukuran teks" source="tailwind">
        <Stack>
          {TEXT_SIZES.map((size) => (
            <p key={size.className} className={size.className}>
              {size.label}
            </p>
          ))}
        </Stack>
      </Demo>
      <Demo name="Radius" source="src/app/globals.css">
        {RADII.map((radius) => (
          <div key={radius.className} className="space-y-1 text-center">
            <div className={cn("h-14 w-14 bg-primary/10", radius.className)} />
            <p className="text-2xs text-muted-foreground">{radius.label}</p>
          </div>
        ))}
        <p className="w-full text-xs text-muted-foreground">
          Isian memakai <code>md</code>, pesan <code>xl</code>, kartu dan tabel{" "}
          <code>2xl</code>, dialog dan lembar besar <code>3xl</code>. Tombol, lencana, dan
          pilihan berbentuk pil memakai <code>full</code>.
        </p>
      </Demo>
    </div>
  );
}

export function ButtonSection() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Demo name="Button: varian" source="@/components/ui/button">
        <Button>Utama</Button>
        <Button variant="secondary">Sekunder</Button>
        <Button variant="outline">Garis</Button>
        <Button variant="ghost">Polos</Button>
        <Button variant="destructive">Hapus</Button>
        <Button variant="link">Tautan</Button>
      </Demo>
      <Demo name="Button: ukuran" source="@/components/ui/button">
        <Button size="xs">xs</Button>
        <Button size="sm">sm</Button>
        <Button>default</Button>
        <Button size="lg">lg</Button>
        <Button size="xl">xl</Button>
        <Button size="icon" aria-label="Tambah">
          <PlusIcon size={16} />
        </Button>
        <Button size="icon-sm" variant="outline" aria-label="Tambah">
          <PlusIcon size={16} />
        </Button>
        <Button size="icon-xs" variant="outline" aria-label="Tambah">
          <PlusIcon size={14} />
        </Button>
      </Demo>
      <Demo name="Button: status" source="@/components/ui/button">
        <Button>
          <PlusIcon size={16} />
          Dengan ikon
        </Button>
        <Button disabled>Nonaktif</Button>
        <Button loading>
          <PlusIcon size={16} />
          Memuat
        </Button>
        <Button asChild variant="outline">
          <Link href="/ui-kit">Sebagai tautan</Link>
        </Button>
      </Demo>
      <Demo name="TextLink" source="@/components/ui/text-link">
        <p className="w-full text-sm text-muted-foreground">
          Tautan <TextLink href="#tombol">primary</TextLink> di dalam kalimat.
        </p>
        <TextLink href="#tombol" variant="plain">
          Nama di tabel
        </TextLink>
        <TextLink href="#tombol">
          Dengan ikon
          <ExternalLinkIcon size={12} />
        </TextLink>
        <TextLink onClick={() => toast.success("Aksi dijalankan")}>Sebagai tombol</TextLink>
      </Demo>
      <Demo name="CopyButton" source="@/components/ui/copy-button">
        <span className="inline-flex items-center gap-1 text-sm tabular-nums">
          510232031032
          <CopyButton value="510232031032" label="NSPP" />
        </span>
      </Demo>
      <Demo name="ExportButton" source="@/components/ui/export-button">
        <ExportButton onExport={() => toast.success("3 baris diekspor ke CSV.")} />
        <ExportButton
          onExport={() => undefined}
          disabledReason="Ekspor dibuka setelah penugasan Anda ditinjau."
        />
      </Demo>
      <Demo name="ActionMenu" source="@/components/ui/action-menu">
        <ActionMenu
          items={[
            { id: "impor", label: "Impor", icon: UploadIcon, onSelect: () => toast.info("Impor dipilih") },
            { id: "ekspor", label: "Ekspor", icon: DownloadIcon, onSelect: () => toast.info("Ekspor dipilih") },
            { id: "katalog", label: "Buka katalog", href: "/ui-kit" },
          ]}
        />
      </Demo>
      <Demo name="Abbr" source="@/components/ui/abbr">
        <span className="text-sm">
          <Abbr term="NSPP" /> 510232031032
        </span>
        <Badge variant="secondary" className="font-normal">
          <AbbrLabel label="MDT · Jenjang Ula" />
        </Badge>
      </Demo>
      <Demo name="Badge" source="@/components/ui/badge">
        <Badge>default</Badge>
        <Badge variant="secondary">secondary</Badge>
        <Badge variant="outline">outline</Badge>
        <Badge variant="muted">12</Badge>
        <Badge variant="info">info</Badge>
        <Badge variant="success">success</Badge>
        <Badge variant="warning">warning</Badge>
        <Badge variant="severe">severe</Badge>
        <Badge variant="danger">danger</Badge>
        <Badge variant="done">done</Badge>
        <Badge variant="warning" size="sm">
          size sm
        </Badge>
      </Demo>
    </div>
  );
}

const KIND_OPTIONS = [
  { value: "formal", label: "Formal" },
  { value: "non_formal", label: "Satpen" },
] as const satisfies { value: string; label: string }[];

type Kind = (typeof KIND_OPTIONS)[number]["value"];

export function FormSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("bukan-email");
  const [kind, setKind] = useState<Kind | "">("");
  const [date, setDate] = useState("");
  const [nik, setNik] = useState("");
  const [npsn, setNpsn] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [limitName, setLimitName] = useState("Pondok Pesantren Al");
  const [limitNote, setLimitNote] = useState("Atap bocor di sisi timur.");
  const [radio, setRadio] = useState<Kind | "">("formal");
  const [yesNo, setYesNo] = useState<"ya" | "tidak" | "">("");
  const [checks, setChecks] = useState<Kind[]>(["formal"]);
  const [switchOn, setSwitchOn] = useState(true);

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Demo name="Kontrol dasar" source="@/components/ui/*">
        <Stack>
          <div className="space-y-1.5">
            <Label htmlFor="ui-kit-input">Label</Label>
            <Input id="ui-kit-input" placeholder="Input" />
          </div>
          <Input disabled placeholder="Input nonaktif" />
          <Textarea placeholder="Textarea" rows={2} />
          <Select>
            <SelectTrigger aria-label="Contoh select">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Kelompok</SelectLabel>
                <SelectItem value="satu">Pilihan satu</SelectItem>
                <SelectItem value="dua">Pilihan dua</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <Checkbox id="ui-kit-checkbox" />
            <Label htmlFor="ui-kit-checkbox">Checkbox</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="ui-kit-checkbox-partial" checked="indeterminate" />
            <Label htmlFor="ui-kit-checkbox-partial">Checkbox sebagian terpilih</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="ui-kit-switch"
              checked={switchOn}
              onCheckedChange={setSwitchOn}
            />
            <Label htmlFor="ui-kit-switch">Switch</Label>
          </div>
        </Stack>
      </Demo>
      <Demo name="Field teks" source="@/components/form">
        <Stack>
          <TextField
            id="ui-kit-name"
            label="Wajib dengan hint"
            required
            value={name}
            onChange={setName}
            hint="Hint tampil di bawah kontrol."
          />
          <TextField
            id="ui-kit-email"
            label="Dengan galat"
            type="email"
            value={email}
            onChange={setEmail}
            error="Format email tidak valid."
          />
          <TextAreaField
            id="ui-kit-note"
            label="TextAreaField"
            value={note}
            onChange={setNote}
          />
        </Stack>
      </Demo>
      <Demo name="Field teks berbatas" source="@/components/form">
        <Stack>
          <TextField
            id="ui-kit-limit-name"
            label="TextField dengan maxLength"
            value={limitName}
            onChange={setLimitName}
            maxLength={20}
            hint="Penghitung tampil saat panjangnya 80 persen dari batas."
          />
          <TextAreaField
            id="ui-kit-limit-note"
            label="TextAreaField dengan maxLength"
            value={limitNote}
            onChange={setLimitNote}
            maxLength={TEXT_LIMITS["example.note"]}
          />
          <TextAreaField
            id="ui-kit-limit-over"
            label="Melewati batas"
            value={"Nilai lama yang lebih panjang daripada batas isian ini."}
            onChange={() => undefined}
            maxLength={40}
          />
          <div className="flex justify-end">
            <CharacterCount length={120} limit={1000} />
          </div>
        </Stack>
      </Demo>
      <Demo name="Field khusus" source="@/components/form">
        <Stack>
          <SelectField
            id="ui-kit-kind"
            label="SelectField"
            value={kind}
            onChange={setKind}
            options={KIND_OPTIONS}
          />
          <DateField
            id="ui-kit-date"
            label="DateField"
            value={date}
            onChange={setDate}
          />
          <DigitField
            id="ui-kit-nik"
            label="DigitField"
            kind="nik"
            value={nik}
            onChange={setNik}
          />
          <DigitField
            id="ui-kit-npsn"
            label="DigitField NPSN"
            kind="npsn"
            value={npsn}
            onChange={setNpsn}
            hint="Huruf kecil otomatis dibesarkan, mis. P9960123"
          />
          <PhoneField
            id="ui-kit-phone"
            label="PhoneField"
            value={phone}
            onChange={setPhone}
          />
          <CurrencyField
            id="ui-kit-amount"
            label="CurrencyField"
            value={amount}
            onChange={setAmount}
          />
        </Stack>
      </Demo>
      <Demo name="Field pilihan dan unggah" source="@/components/form">
        <Stack>
          <RadioField
            id="ui-kit-radio"
            label="RadioField"
            value={radio}
            onChange={setRadio}
            options={KIND_OPTIONS}
          />
          <YesNoField
            id="ui-kit-yes-no"
            label="YesNoField"
            value={yesNo}
            onChange={setYesNo}
          />
          <CheckboxGroupField
            id="ui-kit-checks"
            label="CheckboxGroupField"
            value={checks}
            onChange={setChecks}
            options={KIND_OPTIONS}
          />
          <FileDropzone
            accept={["application/pdf"]}
            maxSize={2 * 1024 * 1024}
            label="FileDropzone"
            onFiles={(files) => toast.info(`${files.length} berkas dipilih`)}
          />
        </Stack>
      </Demo>
    </div>
  );
}

const STATUS_OPTIONS = [
  { value: "aktif", label: "Aktif" },
  { value: "nonaktif", label: "Nonaktif" },
] as const;

type SampleStatus = (typeof STATUS_OPTIONS)[number]["value"];

export function FilterSection() {
  const { filters, setField, reset } = useFilters({
    query: "",
    status: FILTER_ALL as FilterValue<SampleStatus>,
    province: FILTER_ALL as string,
  });

  return (
    <div className="grid items-start gap-4">
    <Demo
      name="Filter halaman daftar"
      source="@/components/ui/filter-toolbar"
    >
      <Stack>
        <FilterToolbar
          actions={
            <Button variant="outline" onClick={reset}>
              Reset
            </Button>
          }
        >
          <SearchInput
            value={filters.query}
            onChange={(value) => setField("query", value)}
            placeholder="Cari lembaga…"
            label="Cari lembaga"
          />
          <FilterSelect
            value={filters.status}
            onChange={(value) => setField("status", value)}
            options={STATUS_OPTIONS}
            allLabel="Semua status"
            label="Saringan status"
          />
          <FilterSelect
            value={filters.province}
            onChange={(value) => setField("province", value)}
            options={PROVINCE_OPTIONS}
            allLabel="Semua provinsi"
            label="Provinsi"
            searchable
          />
        </FilterToolbar>
        <p className="text-xs text-muted-foreground">
          Filter berlaku: {filters.query || "tanpa kata kunci"} · {filters.status}
        </p>
        <p className="text-xs text-muted-foreground">
          Dengan prop search, filter dilipat ke tombol Filter di bawah layar lebar.
        </p>
        <FilterToolbar
          activeCount={filters.status === FILTER_ALL ? 0 : 1}
          search={
            <SearchInput
              value={filters.query}
              onChange={(value) => setField("query", value)}
              placeholder="Cari lembaga…"
              label="Cari lembaga"
            />
          }
        >
          <FilterSelect
            value={filters.status}
            onChange={(value) => setField("status", value)}
            options={STATUS_OPTIONS}
            allLabel="Semua status"
            label="Saringan status"
          />
        </FilterToolbar>
      </Stack>
    </Demo>
    <Demo
      name="Filter halaman daftar: filter lain"
      source="@/components/ui/filter-toolbar"
      className="block"
    >
      <Stack>
        <p className="text-xs text-muted-foreground">
          Filter yang jarang dipakai masuk lewat more dan terlipat di tombol Filter lain. Filter
          aktif yang kontrolnya terlipat tampil sebagai chip yang bisa dilepas.
        </p>
        <FilterToolbar
          activeCount={
            Number(filters.status !== FILTER_ALL) + Number(filters.province !== FILTER_ALL)
          }
          search={
            <SearchInput
              value={filters.query}
              onChange={(value) => setField("query", value)}
              placeholder="Cari lembaga…"
              label="Cari lembaga"
            />
          }
          more={
            <FilterSelect
              value={filters.province}
              onChange={(value) => setField("province", value)}
              options={PROVINCE_OPTIONS}
              allLabel="Semua provinsi"
              label="Provinsi"
              searchable
            />
          }
          chips={[
            ...(filters.status === FILTER_ALL
              ? []
              : [
                  {
                    key: "status",
                    label: `Status: ${STATUS_OPTIONS.find((option) => option.value === filters.status)?.label}`,
                    onRemove: () => setField("status", FILTER_ALL),
                  },
                ]),
            ...(filters.province === FILTER_ALL
              ? []
              : [
                  {
                    key: "province",
                    label: `Provinsi: ${PROVINCE_OPTIONS.find((option) => option.value === filters.province)?.label}`,
                    onRemove: () => setField("province", FILTER_ALL),
                    more: true,
                  },
                ]),
          ]}
          actions={
            <Button variant="outline" onClick={reset}>
              Reset
            </Button>
          }
        >
          <FilterSelect
            value={filters.status}
            onChange={(value) => setField("status", value)}
            options={STATUS_OPTIONS}
            allLabel="Semua status"
            label="Saringan status"
          />
        </FilterToolbar>
      </Stack>
    </Demo>
    </div>
  );
}

const ICON_TONES = [
  "primary",
  "muted",
  "info",
  "success",
  "warning",
  "severe",
  "danger",
  "done",
] as const;

const ICON_SIZES = ["sm", "md", "lg", "xl"] as const;

const SAMPLE_BREADCRUMBS = [
  { label: "Dasbor", href: "/ui-kit" },
  { label: "Judul halaman" },
];

/** Kartu angka sebagai tombol saring: angka kartu sama dengan jumlah baris saringannya. */
function StatFilterDemo() {
  const [shown, setShown] = useState<"aktif" | "perlu" | null>(null);
  const toggle = (next: "aktif" | "perlu") => setShown((current) => (current === next ? null : next));
  return (
    <Stack>
      <StatGrid columns={3}>
        <StatCard
          label="Santri Aktif"
          value={1250}
          icon={UsersIcon}
          onClick={() => toggle("aktif")}
          active={shown === "aktif"}
        />
        <StatCard
          label="Perlu Dilengkapi"
          value={12}
          icon={WarningIcon}
          tone="warning"
          helper="Santri aktif"
          onClick={() => toggle("perlu")}
          active={shown === "perlu"}
        />
        <StatCard label="Tanpa orang" value={0} icon={UsersIcon} tone="muted" />
      </StatGrid>
      <p className="text-xs text-muted-foreground">
        {shown ? `Daftar disaring: ${shown === "aktif" ? "santri aktif" : "perlu dilengkapi"}.` : "Daftar menampilkan semua."}{" "}
        Kartu bernilai nol tidak diberi onClick.
      </p>
    </Stack>
  );
}

export function SurfaceSection() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Demo name="Card" source="@/components/ui/card" className="block">
        <Card>
          <CardHeader>
            <CardTitle>CardTitle</CardTitle>
            <CardDescription>CardDescription</CardDescription>
          </CardHeader>
          <CardContent className="text-sm">CardContent</CardContent>
        </Card>
      </Demo>
      <Demo name="CardHeading" source="@/components/ui/card" className="block">
        <Card>
          <CardHeading
            icon={ClipboardIcon}
            title="Judul kartu"
            description="Ikon, keterangan, dan aksi bersifat opsional."
            actions={
              <Button size="sm" variant="outline">
                Aksi
              </Button>
            }
          />
          <CardContent className="text-sm">Isi kartu</CardContent>
        </Card>
      </Demo>
      <Demo name="StatCard, StatGrid" source="@/components/ui/stat-card" wide className="block">
        <StatGrid columns={3}>
          <StatCard label="Hanya angka" value={1250} />
          <StatCard
            label="Dengan ikon"
            value={1250}
            icon={BuildingIcon}
            helper="Keterangan pendek"
          />
          <StatCard
            label="Warna status"
            value={12}
            icon={WarningIcon}
            tone="warning"
          />
          <StatCard
            label="Dengan rincian"
            value={1250}
            icon={UsersIcon}
            breakdown={[
              { label: "Putra", value: 700 },
              { label: "Putri", value: 550 },
            ]}
          />
          <StatCard
            label="Nilai teks panjang"
            value="BAP/2026/01"
            valueSize="sm"
          />
          <StatCard
            label="Memuat"
            value={0}
            icon={UsersIcon}
            loading
            breakdown={[
              { label: "Putra", value: 0 },
              { label: "Putri", value: 0 },
            ]}
          />
        </StatGrid>
      </Demo>
      <Demo name="StatCard: saring" source="@/components/ui/stat-card" wide className="block">
        <StatFilterDemo />
      </Demo>
      <Demo name="IconBox" source="@/components/ui/icon-box">
        {ICON_TONES.map((tone) => (
          <IconBox key={tone} icon={ShieldCheckIcon} tone={tone} />
        ))}
        <span className="w-full" />
        {ICON_SIZES.map((size) => (
          <IconBox key={size} icon={ShieldCheckIcon} size={size} />
        ))}
      </Demo>
      <Demo name="InfoRow" source="@/components/ui/info-row" className="block">
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoRow label="Biasa" value="Kota Bandung" />
          <InfoRow label="Dengan hint" value="2026" helper="Tahun berdiri" />
          <InfoRow boxed label="Berkotak" value="Kota Bandung" />
          <InfoRow boxed label="Berkotak" value="2026" helper="Tahun berdiri" />
          <InfoRow label="NSPP" value="510232031032" copyValue="510232031032" />
        </div>
      </Demo>
      <Demo
        name="SectionHeader"
        source="@/components/ui/section-header"
        className="block"
      >
        <SectionHeader
          title="Judul bagian"
          description="Dipakai di luar kartu."
          count={12}
          actions={
            <Button size="sm">
              <PlusIcon size={16} />
              Tambah
            </Button>
          }
        />
      </Demo>
      <Demo
        name="PageHeader"
        source="@/components/layout/page-header"
        className="block"
      >
        <PageHeader title="Judul halaman" breadcrumbs={SAMPLE_BREADCRUMBS} />
      </Demo>
      <Demo name="Bidang kubah" source="@/components/layout/tepi-kubah" wide className="block">
        <div className="rounded-t-2xl bg-kubah p-6 text-kubah-teks">
          <p className="judul text-2xl">Kepala halaman</p>
          <p className="mt-2 text-sm text-kubah-lembut">Bidang gelap `bg-kubah` untuk kepala halaman pelapor dan kasus.</p>
          <Button variant="kubah" className="mt-4">
            Tombol kubah
          </Button>
        </div>
        <TepiKubah />
      </Demo>
    </div>
  );
}

const PROGRESS_TONES = [
  "info",
  "success",
  "warning",
  "severe",
  "danger",
  "done",
  "muted",
] as const;

export function FeedbackSection() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Demo name="Alert: warna" source="@/components/ui/alert">
        <Stack>
          <Alert tone="info" icon={InfoIcon}>
            Pesan informasi.
          </Alert>
          <Alert tone="success" icon={ShieldCheckIcon}>
            Pesan berhasil.
          </Alert>
          <Alert tone="warning" icon={WarningIcon}>
            Pesan peringatan.
          </Alert>
          <Alert tone="severe" icon={WarningIcon}>
            Pesan masalah serius.
          </Alert>
          <Alert tone="danger" icon={XCircleIcon}>
            Pesan bahaya.
          </Alert>
          <Alert tone="done" icon={CheckIcon}>
            Pesan proses berakhir.
          </Alert>
          <Alert tone="muted" icon={InfoIcon}>
            Pesan netral.
          </Alert>
        </Stack>
      </Demo>
      <Demo name="Alert: susunan" source="@/components/ui/alert">
        <Stack>
          <Alert tone="info" size="sm" icon={InfoIcon}>
            Ukuran sm untuk catatan di dalam tab.
          </Alert>
          <Alert
            tone="warning"
            icon={WarningIcon}
            title="Judul peringatan"
            description="Keterangan tampil lebih pudar dari judul."
            action={
              <Button size="sm" variant="outline">
                Tindak lanjut
              </Button>
            }
          />
          <Alert tone="danger" title="Isi bebas lewat children">
            <ul className="list-disc space-y-0.5 pl-5">
              <li>Daftar penyebab pertama</li>
              <li>Daftar penyebab kedua</li>
            </ul>
          </Alert>
        </Stack>
      </Demo>
      <Demo name="EmptyState" source="@/components/ui/empty-state" className="block">
        <Stack>
          <EmptyState>Teks tunggal untuk daftar kosong.</EmptyState>
          <EmptyState framed>Dengan bingkai untuk area mandiri.</EmptyState>
          <EmptyState
            framed
            icon={InboxIcon}
            title="Belum ada data"
            action={<Button size="sm">Tambah data</Button>}
          >
            Dengan ikon, judul, dan aksi.
          </EmptyState>
        </Stack>
      </Demo>
      <Demo name="Skeleton dan toast" source="@/components/ui/skeleton">
        <Stack>
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.success("Data tersimpan")}
            >
              Toast berhasil
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.error("Gagal menyimpan")}
            >
              Toast galat
            </Button>
          </div>
        </Stack>
      </Demo>
      <Demo name="ReminderList" source="@/components/ui/reminder-list" className="block">
        <ReminderList
          noun="tugas"
          ordered
          collapsedCount={1}
          reminders={[
            {
              id: "pertama",
              icon: InfoIcon,
              title: "Tugas pertama",
              detail: "Yang paling dulu dikerjakan selalu tampil.",
              action: (
                <Button size="sm" variant="outline">
                  Buka
                </Button>
              ),
            },
            { id: "kedua", icon: WarningIcon, title: "Tugas kedua", detail: "Dibuka dengan satu tombol." },
            { id: "ketiga", icon: WarningIcon, title: "Tugas ketiga" },
          ]}
        />
      </Demo>
      <Demo name="ReminderList: temuan" source="@/components/ui/reminder-list" className="block">
        <ReminderList
          noun="temuan"
          reminders={[
            { id: "satu", icon: WarningIcon, title: "Temuan pertama", detail: "Sampai tiga baris tampil utuh." },
            { id: "dua", icon: WarningIcon, title: "Temuan kedua" },
          ]}
        />
      </Demo>
      <Demo name="Progress" source="@/components/ui/progress">
        <Stack>
          <Progress value={64} label="Contoh ukuran md" />
          <Progress value={64} size="sm" label="Contoh ukuran sm" />
          <Progress value={64} segments={7} label="Contoh bersegmen" />
          <SegmentedProgress
            label="Contoh per butir"
            tone="success"
            pendingTone="warning"
            segments={[
              { id: "a", label: "Profil", done: true, detail: "Identitas lengkap" },
              { id: "b", label: "Santri", done: true, detail: "120 santri tercatat" },
              { id: "c", label: "Sarpras", done: false, detail: "Belum ada foto bangunan" },
            ]}
          />
          {PROGRESS_TONES.map((tone) => (
            <Progress key={tone} value={64} tone={tone} label={`Contoh warna ${tone}`} />
          ))}
        </Stack>
      </Demo>
      <Demo name="QrCode" source="@/components/ui/qr-code">
        <QrCode value="https://himayah.example/verifikasi/7Q4M-2KD9-XWRT-3HNC" label="Contoh kode QR" />
      </Demo>
    </div>
  );
}

interface SampleRow {
  id: number;
  name: string;
  kind: string;
  student: number;
  status: "Aktif" | "Nonaktif";
}

const SAMPLE_ROWS: SampleRow[] = [
  { id: 1, name: "Lembaga Contoh A", kind: "Pesantren", student: 420, status: "Aktif" },
  { id: 2, name: "Lembaga Contoh B", kind: "LPQ", student: 85, status: "Aktif" },
  { id: 3, name: "Lembaga Contoh C", kind: "MDT", student: 130, status: "Nonaktif" },
];

const SAMPLE_COLUMNS: ColumnDef<SampleRow, unknown>[] = [
  { accessorKey: "name", header: "Nama" },
  { accessorKey: "kind", header: "Jenis" },
  {
    accessorKey: "student",
    header: "Santri",
    meta: { headerAlign: "right", cellAlign: "right" },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.status === "Aktif" ? "success" : "muted"}>
        {row.original.status}
      </Badge>
    ),
  },
];

const PAGINATION_SAMPLE = Array.from({ length: 137 }, (_, index) => index);

const STEPPER_SAMPLE: StepperStep[] = [
  { id: "isi", label: "Isi Data" },
  { id: "periksa", label: "Periksa Data" },
  { id: "kirim", label: "Kirim Data" },
];

const STEPPER_STATES: StepperStep[] = [
  { id: "completed", label: "Selesai", hint: "completed", state: "completed" },
  { id: "attention", label: "Perlu perhatian", hint: "attention", state: "attention" },
  { id: "in_progress", label: "Sudah dimulai", hint: "in_progress", state: "in_progress" },
  { id: "active", label: "Sedang dibuka", hint: "active" },
  { id: "pending", label: "Belum dimulai", hint: "pending", state: "pending" },
];

const PILL_LINKS = [
  { id: "ketentuan", label: "Ketentuan Layanan" },
  { id: "privasi", label: "Kebijakan Privasi" },
];

const TIMELINE_SAMPLE: TimelineItem[] = [
  {
    id: "terbit",
    icon: StampIcon,
    tone: "primary",
    title: "Menerbitkan BAP Ganjil 2026/2027",
    meta: "Ust. Ahmad · Pesantren · 24 Sep 2026, 13.55",
  },
  {
    id: "ubah",
    icon: PencilIcon,
    tone: "info",
    title: "Mengubah Kontak lembaga",
    meta: "Ustz. Siti · Pesantren · 12 Sep 2026, 09.20",
    action: <TextLink onClick={() => undefined}>Lihat rincian</TextLink>,
  },
  {
    id: "revisi",
    icon: ResetIcon,
    tone: "warning",
    title: "Meminta revisi Pendataan SPPG",
    meta: "Admin Pusat · Pusat · 2 Sep 2026, 10.45",
    note: "Jumlah penerima belum sesuai dokumen.",
  },
];

/** Pilihan disimpan pemanggil, misalnya untuk aksi massal di atas tabel. */
function SelectableTableDemo() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{selected.size} baris dipilih</p>
      <DataTable
        columns={SAMPLE_COLUMNS}
        data={SAMPLE_ROWS}
        hideToolbar
        selection={{
          getRowId: (row) => String(row.id),
          selected,
          onChange: setSelected,
          getRowLabel: (row) => row.name,
          canSelect: (row) => row.status === "Aktif",
        }}
      />
    </div>
  );
}

export function DataSection() {
  const { pagination } = usePagination(PAGINATION_SAMPLE);
  const [activeStep, setActiveStep] = useState("periksa");
  const [activeLink, setActiveLink] = useState("ketentuan");

  return (
    <div className="grid gap-4">
      <Demo name="DataTable" source="@/components/ui/data-table" className="block">
        <DataTable
          columns={SAMPLE_COLUMNS}
          data={SAMPLE_ROWS}
          searchPlaceholder="Cari lembaga…"
          exportCsv={{
            fileName: "lembaga-contoh",
            columns: [
              { header: "Nama", value: (row) => row.name },
              { header: "Jenis", value: (row) => row.kind },
              { header: "Santri", value: (row) => row.student },
              { header: "Status", value: (row) => row.status },
            ],
          }}
        />
      </Demo>
      <Demo name="DataTable: catatan baris" source="@/components/ui/data-table" className="block">
        <DataTable
          columns={SAMPLE_COLUMNS}
          data={SAMPLE_ROWS}
          hideToolbar
          renderRowNote={(row) =>
            row.status === "Nonaktif" ? (
              <p className="text-xs text-destructive">
                Pesan panjang tampil selebar tabel di bawah barisnya, bukan di dalam satu kolom.
              </p>
            ) : null
          }
        />
      </Demo>
      <Demo name="DataTable: pilih baris" source="@/components/ui/data-table" className="block">
        <SelectableTableDemo />
      </Demo>
      <Demo name="DataTable: memuat" source="@/components/ui/data-table" className="block">
        <DataTable
          columns={SAMPLE_COLUMNS}
          data={[]}
          loading
          hideToolbar
        />
      </Demo>
      <Demo name="Pagination" source="@/components/ui/pagination" className="block">
        <Pagination {...pagination} />
      </Demo>
      <Demo name="LoadMore" source="@/components/ui/load-more" className="block">
        <div className="grid gap-4">
          <LoadMore shown={50} total={128} noun="santri" hasMore onLoadMore={() => undefined} />
          <LoadMore shown={100} noun="santri" hasMore loading onLoadMore={() => undefined} />
          <LoadMore shown={128} total={128} noun="santri" hasMore={false} onLoadMore={() => undefined} />
        </div>
      </Demo>
      <Demo name="Tabs" source="@/components/ui/tabs" className="block">
        <Tabs defaultValue="satu">
          <TabsList>
            <TabsTrigger value="satu">
              Tab satu
              <TabsCount count={3} />
            </TabsTrigger>
            <TabsTrigger value="dua">Tab dua</TabsTrigger>
          </TabsList>
          <TabsContent value="satu" className="text-sm">
            Isi tab satu.
          </TabsContent>
          <TabsContent value="dua" className="text-sm">
            Isi tab dua.
          </TabsContent>
        </Tabs>
      </Demo>
      <Demo name="Tabs: garis bawah" source="@/components/ui/tabs" className="block">
        <Tabs defaultValue="identitas">
          <TabsList divider>
            <TabsTrigger value="identitas">Identitas</TabsTrigger>
            <TabsTrigger value="alamat">Alamat</TabsTrigger>
          </TabsList>
          <TabsContent value="identitas" className="text-sm">
            Tab di dalam form memakai garis selebar daftar.
          </TabsContent>
          <TabsContent value="alamat" className="text-sm">
            Isi tab alamat.
          </TabsContent>
        </Tabs>
      </Demo>
      <Demo name="Tabs: pil" source="@/components/ui/tabs" className="block">
        <Tabs defaultValue="santri">
          <TabsList variant="pill">
            <TabsTrigger value="santri">
              Santri
              <TabsCount count={12} />
            </TabsTrigger>
            <TabsTrigger value="alumni">
              Alumni
              <TabsCount count={4} />
            </TabsTrigger>
          </TabsList>
          <TabsContent value="santri" className="text-sm">
            Isi kamar santri.
          </TabsContent>
          <TabsContent value="alumni" className="text-sm">
            Isi kamar alumni.
          </TabsContent>
        </Tabs>
      </Demo>
      <Demo name="Tabs: pil dengan tombol" source="@/components/ui/tabs" className="block">
        <div className="rounded-lg bg-background p-4">
          <Tabs defaultValue="ula">
            <TabsBar
              actions={
                <Button size="sm">
                  <PlusIcon size={16} />
                  Tambah
                </Button>
              }
            >
              <TabsList variant="pill">
                <TabsTrigger value="ula">
                  Ula
                  <TabsCount count={6} />
                </TabsTrigger>
                <TabsTrigger value="wustha">
                  Wustha
                  <TabsCount count={4} />
                </TabsTrigger>
              </TabsList>
            </TabsBar>
            <TabsContent value="ula" className="text-sm">
              Isi kamar Ula.
            </TabsContent>
            <TabsContent value="wustha" className="text-sm">
              Isi kamar Wustha.
            </TabsContent>
          </Tabs>
        </div>
      </Demo>
      <Demo name="Tabs: pil sebagai tautan" source="@/components/ui/tabs-variants" className="block">
          <nav aria-label="Contoh tautan antarhalaman" className={tabsListVariants({ variant: "pill" })}>
            {PILL_LINKS.map((link) => (
              <a
                key={link.id}
                href="#tabs-pil-sebagai-tautan"
                aria-current={link.id === activeLink ? "page" : undefined}
                data-state={link.id === activeLink ? "active" : "inactive"}
                className={tabsTriggerVariants({ variant: "pill" })}
                onClick={(event) => {
                  event.preventDefault();
                  setActiveLink(link.id);
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>
      </Demo>
      <Demo name="Stepper: bisa diklik" source="@/components/ui/stepper" className="block">
        <Stepper
          label="Contoh tahapan"
          steps={STEPPER_SAMPLE}
          active={activeStep}
          onSelect={setActiveStep}
        />
      </Demo>
      <Demo name="Stepper: status langkah" source="@/components/ui/stepper" className="block">
        <Stepper label="Contoh status langkah" steps={STEPPER_STATES} active="active" />
      </Demo>
      <Demo name="Stepper: tepi bidang gelap" source="@/components/ui/stepper" className="block">
        <div className="h-10 rounded-t-2xl bg-kubah" />
        <Stepper label="Contoh tepi bidang gelap" variant="kubah" steps={STEPPER_STATES} active="active" className="-mt-px" />
      </Demo>
      <Demo name="PayungWaktu" source="@/components/ui/payung-waktu">
        {PAYUNG_NADA.map((item) => (
          <div key={item.nada} className="flex w-full items-center gap-4 sm:w-[calc(50%-0.375rem)]">
            <PayungWaktu nada={item.nada} sisa={item.sisa} />
            <span className="text-sm">
              <code>{item.nada}</code> <span className="text-muted-foreground">{item.arti}</span>
            </span>
          </div>
        ))}
      </Demo>
      <Demo name="PayungPanel" source="@/components/ui/payung-panel">
        <PayungPanel isi={[1, 1, 0, 1, 1, 0]} nada="segera" ukuran="lg" />
        <PayungPanel isi={[0.8, 0.6, 0.8, 0.6, 0.6, 0.4]} jenjang={5} ukuran="lg" />
        <p className="min-w-40 flex-1 text-sm text-muted-foreground">Satu panel untuk satu butir. Yang belum terpenuhi berlubang.</p>
      </Demo>
      <Demo name="Timeline" source="@/components/ui/timeline" className="block">
        <Timeline items={TIMELINE_SAMPLE} />
      </Demo>
    </div>
  );
}

const PAYUNG_NADA: { nada: PayungNada; sisa?: number; arti: string }[] = [
  { nada: "tenang", sisa: 0.7, arti: "masih longgar" },
  { nada: "segera", sisa: 0.18, arti: "hampir habis" },
  { nada: "lewat", arti: "melewati batas" },
  { nada: "selesai", arti: "sudah dikerjakan" },
  { nada: "kosong", arti: "belum dimulai" },
  { nada: "berlubang", sisa: 0.88, arti: "ketepatan di bawah target" },
];

const RICH_TEXT_SAMPLE =
  '<h2>Pengumuman pendataan</h2><p>Lembaga <strong>wajib</strong> melengkapi data sebelum akhir semester. Baca <a href="https://himayah.example">panduan pengisian</a>.</p><ul><li>Profil lembaga</li><li>Data santri dan ustadz</li></ul><blockquote><p>Data harus sesuai dokumen.</p></blockquote><figure class="table"><table><thead><tr><th>Tahap</th><th>Tanggal</th></tr></thead><tbody><tr><td>Pengisian</td><td>1 Juli</td></tr><tr><td>Validasi</td><td>15 Juli</td></tr></tbody></table></figure>';

const PROVINCE_OPTIONS = provinces.map((province) => ({
  value: province.code,
  label: province.name,
}));

const MAP_SAMPLE: MapCoordinate = { lat: -6.917464, lng: 107.619125 };

export function SpecialSection() {
  const [content, setContent] = useState(RICH_TEXT_SAMPLE);
  const [province, setProvince] = useState("");
  const [selectedProvinces, setSelectedProvinces] = useState(["11", "14"]);
  const [clearableProvince, setClearableProvince] = useState("32");
  const [location, setLocation] = useState<MapCoordinate | null>(MAP_SAMPLE);
  const [emptyLocation, setEmptyLocation] = useState<MapCoordinate | null>(null);

  return (
    <div className="grid gap-4">
      <Demo name="ComboboxField" source="@/components/form" className="block">
        <Stack>
          <ComboboxField
            id="ui-kit-combobox"
            label="Provinsi"
            hint="Ketik untuk mencari."
            placeholder="Pilih provinsi"
            searchPlaceholder="Cari provinsi…"
            emptyText="Provinsi tidak ditemukan."
            value={province}
            onChange={setProvince}
            options={PROVINCE_OPTIONS}
          />
          <ComboboxField
            id="ui-kit-combobox-multiple"
            label="Pilih lebih dari satu"
            hint="Panel tetap terbuka saat memilih."
            placeholder="Pilih provinsi"
            searchPlaceholder="Cari provinsi…"
            multiple
            value={selectedProvinces}
            onChange={setSelectedProvinces}
            options={PROVINCE_OPTIONS}
          />
          <ComboboxField
            id="ui-kit-combobox-multiple-disabled"
            label="Pilih lebih dari satu, nonaktif"
            multiple
            value={["11", "19"]}
            onChange={() => undefined}
            options={PROVINCE_OPTIONS}
            disabled
          />
          <ComboboxField
            id="ui-kit-combobox-error"
            label="Dengan error"
            required
            error="Provinsi wajib dipilih."
            placeholder="Pilih provinsi"
            value=""
            onChange={() => undefined}
            options={PROVINCE_OPTIONS}
          />
          <ComboboxField
            id="ui-kit-combobox-clearable"
            label="Bisa dikosongkan"
            hint="Tombol silang muncul setelah ada pilihan."
            placeholder="Pilih provinsi"
            value={clearableProvince}
            onChange={setClearableProvince}
            onClear={() => setClearableProvince("")}
            options={PROVINCE_OPTIONS}
          />
          <ComboboxField
            id="ui-kit-combobox-disabled"
            label="Nonaktif"
            value="19"
            onChange={() => undefined}
            options={PROVINCE_OPTIONS}
            disabled
          />
        </Stack>
      </Demo>
      <Demo name="MapPickerField" source="@/components/form" className="block">
        <MapPickerField
          id="ui-kit-map"
          label="Lokasi lembaga"
          hint="Cari lokasi, tempel koordinat, pakai lokasi saya, klik peta, atau geser pin."
          value={location}
          onChange={setLocation}
        />
      </Demo>
      <Demo name="MapPickerField: kosong" source="@/components/form" className="block">
        <MapPickerField
          id="ui-kit-map-empty"
          label="Lokasi lembaga"
          value={emptyLocation}
          onChange={setEmptyLocation}
        />
      </Demo>
      <Demo name="MapPickerField: mode baca" source="@/components/form" className="block">
        <MapPickerField
          id="ui-kit-map-readonly"
          label="Lokasi lembaga"
          value={MAP_SAMPLE}
          onChange={() => undefined}
          disabled
        />
      </Demo>
      <Demo name="RichTextField" source="@/components/form" className="block">
        <RichTextField
          id="ui-kit-rich-text"
          label="Isi pengumuman"
          hint="Nilainya berupa HTML."
          placeholder="Tulis pengumuman…"
          value={content}
          onChange={setContent}
        />
      </Demo>
      <Demo name="RichTextContent" source="@/components/ui/rich-text-content" className="block">
        <RichTextContent html={content} />
      </Demo>
      <Demo name="RichTextField: mode baca" source="@/components/form" className="block">
        <RichTextField
          id="ui-kit-rich-text-readonly"
          label="Isi pengumuman"
          value={RICH_TEXT_SAMPLE}
          onChange={() => undefined}
          disabled
        />
      </Demo>
      <Demo name="RichTextField: error" source="@/components/form" className="block">
        <RichTextField
          id="ui-kit-rich-text-error"
          label="Isi pengumuman"
          required
          error="Isi pengumuman wajib diisi."
          placeholder="Tulis pengumuman…"
          value=""
          onChange={() => undefined}
        />
      </Demo>
    </div>
  );
}

const COMMAND_SAMPLE = [
  { id: "pesantren", title: "Pesantren", subtitle: "Halaman daftar", icon: BuildingIcon },
  { id: "santri", title: "Santri", subtitle: "Halaman rekap", icon: UsersIcon },
  { id: "validasi", title: "Validasi Data", icon: ShieldCheckIcon },
];

const LIGHTBOX_SAMPLE = [
  {
    src: "https://picsum.photos/seed/pesantren-photo-1-0/1600/900",
    alt: "Contoh foto pertama",
  },
  {
    src: "https://picsum.photos/seed/pesantren-photo-2-0/1600/900",
    alt: "Contoh foto kedua",
  },
];

export function OverlaySection() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState("");
  const [entry, setEntry] = useState(0);

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Demo name="Dialog" source="@/components/ui/form-dialog">
        <Button variant="outline" onClick={() => setFormOpen(true)}>
          FormDialog
        </Button>
        <Button variant="outline" onClick={() => setConfirmOpen(true)}>
          ConfirmDialog
        </Button>
        <Button variant="outline" onClick={() => setDeleteOpen(true)}>
          <TrashIcon size={16} />
          Konfirmasi hapus
        </Button>
      </Demo>
      <Demo name="Panel dan petunjuk" source="@/components/ui/detail-drawer">
        <Button variant="outline" onClick={() => setDrawerOpen(true)}>
          DetailDrawer
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Popover</Button>
          </PopoverTrigger>
          <PopoverContent className="text-sm">Isi popover.</PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline">Tooltip</Button>
          </TooltipTrigger>
          <TooltipContent>Isi tooltip</TooltipContent>
        </Tooltip>
      </Demo>
      <Demo name="ImageLightbox" source="@/components/ui/image-lightbox">
        <Button variant="outline" onClick={() => setLightboxIndex(0)}>
          Buka foto
        </Button>
        <ImageLightbox
          images={LIGHTBOX_SAMPLE}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
        />
      </Demo>
      <Demo name="CommandDialog" source="@/components/ui/command-dialog">
        <Button variant="outline" onClick={() => setCommandOpen(true)}>
          Buka pencarian
        </Button>
        <Kbd>Ctrl K</Kbd>
        <CommandDialog
          open={commandOpen}
          onOpenChange={setCommandOpen}
          label="Contoh pencarian"
          query={commandQuery}
          onQueryChange={setCommandQuery}
        >
          <CommandGroup heading="Menu">
            {COMMAND_SAMPLE.filter((item) =>
              item.title.toLowerCase().includes(commandQuery.trim().toLowerCase())
            ).map((item) => (
              <CommandItem
                key={item.id}
                value={item.id}
                title={item.title}
                subtitle={item.subtitle}
                icon={item.icon}
                onSelect={() => setCommandOpen(false)}
              />
            ))}
          </CommandGroup>
        </CommandDialog>
      </Demo>

      <FormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Tambah data"
        description="Judul dan tombol tetap di tempat. Ubah isian lalu tutup: dialog bertanya dulu."
        onSubmit={() => setFormOpen(false)}
        onSubmitAndNew={() => {
          toast.success(`${name || "Data"} tersimpan`);
          setName("");
          setEntry((count) => count + 1);
        }}
        entryKey={entry}
        secondaryAction={
          <Button type="button" variant="ghost" onClick={() => setFormOpen(false)}>
            Aksi sekunder
          </Button>
        }
      >
        <Tabs defaultValue="utama">
          <FormDialogTabs>
            <TabsTrigger value="utama">
              Data utama
              <FormTabRequiredMark />
            </TabsTrigger>
            <TabsTrigger value="keterangan">Keterangan</TabsTrigger>
          </FormDialogTabs>
          <TabsContent value="utama" className="space-y-4">
            <TextField
              id="ui-kit-dialog-name"
              label="Nama"
              value={name}
              onChange={setName}
            />
          </TabsContent>
          <TabsContent value="keterangan" className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Baris tab memakai FormDialogTabs, jadi tetap terlihat saat isi form digulir. Tab yang
              memuat isian wajib diberi FormTabRequiredMark. Simpan &amp; tambah lagi mengosongkan
              form untuk entri berikutnya tanpa menutup dialog.
            </p>
          </TabsContent>
        </Tabs>
      </FormDialog>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Terbitkan dokumen?"
        description="Konfirmasi sebelum aksi penting."
        confirmLabel="Terbitkan"
        onConfirm={() => setConfirmOpen(false)}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Hapus data?"
        description="Varian destructive untuk aksi yang tidak bisa dibatalkan."
        confirmLabel="Hapus"
        variant="destructive"
        onConfirm={() => setDeleteOpen(false)}
      />
      <DetailDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="Detail data"
      >
        <InfoRow label="Nama" value="Lembaga Contoh A" />
        <InfoRow label="Jenis" value="Pesantren" />
      </DetailDrawer>
    </div>
  );
}
