"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircleIcon,
  FlagIcon,
  LockIcon,
  PencilIcon,
  ShieldCheckIcon,
  StarIcon,
  WarningIcon,
} from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { RtlFormDialog, draftToRtl, rtlToDraft, type RtlDraft } from "@/components/features/safeindeks/rtl-form-dialog";
import { SaranAiDialog, terapkanSaran } from "@/components/features/safeindeks/saran-ai-dialog";
import { ringkasRtl, simpanRtl, sumberLabel, useSafeindeksDemo } from "@/components/features/safeindeks/safeindeks-store";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { TextLink } from "@/components/ui/text-link";
import { DEMO_NOW_ISO, formatDueIn } from "@/lib/himayah/clock";
import { personelById } from "@/lib/himayah/demo/people";
import {
  RTL_STATUS_LABEL,
  RTL_STATUS_TONE,
  rtlKekurangan,
  rtlLengkap,
  type RencanaTindakLanjut,
  type RtlSumber,
} from "@/lib/himayah/demo/rtl";
import { formatDateId } from "@/lib/formatters";

type Saringan = "lengkap" | "belum-lengkap";
type SumberJenis = RtlSumber["jenis"];

const SUMBER_OPTIONS: { value: SumberJenis; label: string }[] = [
  { value: "safeindeks", label: "Penilaian mandiri" },
  { value: "pascakasus", label: "Tinjauan pascakasus" },
  { value: "survei", label: "Survei santri" },
];

/** Akhir hari tenggat dalam WIB, supaya tenggat hari ini belum dihitung lewat. */
const akhirHari = (tanggal: string) => `${tanggal}T23:59:59+07:00`;

function SumberCell({ sumber }: { sumber: RtlSumber }) {
  if (sumber.jenis === "safeindeks") {
    return (
      <span className="text-sm">
        <TextLink href="/safeindeks" variant="plain">
          SAFEINDEKS
        </TextLink>
        <span className="block text-xs text-muted-foreground">Pernyataan {sumber.pernyataan.join(", ")}</span>
      </span>
    );
  }
  if (sumber.jenis === "survei") {
    return (
      <span className="text-sm">
        <TextLink href="/safeindeks/survei" variant="plain">
          Survei santri
        </TextLink>
        <span className="block text-xs text-muted-foreground">Semester {sumber.semester}</span>
      </span>
    );
  }
  return (
    <span className="text-sm">
      Tinjauan pascakasus
      <span className="block text-xs tabular-nums text-muted-foreground">{sumber.nomorKasus}</span>
    </span>
  );
}

/** Kegiatan perbaikan dan kebutuhan sumber daya selebar tabel, karena teksnya terlalu panjang untuk kolom. */
function KegiatanNote({ rtl }: { rtl: RencanaTindakLanjut }) {
  return (
    <div className="space-y-1 rounded-lg bg-muted/40 px-3 py-2 text-xs">
      <p>
        <span className="font-medium text-foreground">Kegiatan perbaikan:</span>{" "}
        {rtl.kegiatan ? rtl.kegiatan : <span className="text-muted-foreground">belum diisi</span>}
        {rtl.dariDrafAi ? (
          <Badge size="sm" variant="warning" className="ml-1.5">
            Dari draf AI, sudah ditinjau tim
          </Badge>
        ) : null}
      </p>
      {rtl.sumberDaya ? (
        <p>
          <span className="font-medium text-foreground">Kebutuhan sumber daya:</span> {rtl.sumberDaya}
        </p>
      ) : null}
    </div>
  );
}

interface EditState {
  rtl: RencanaTindakLanjut;
  initial: RtlDraft;
  /** Isian awal berasal dari saran AI yang belum ditinjau */
  dariAi?: boolean;
}

/** Rencana tindak lanjut (IX-3, IX-6; Lampiran 7, Bab VIII B, Bab VII C). */
export function RtlPage() {
  const demo = useSafeindeksDemo();
  const ringkas = ringkasRtl(demo.rtl);
  const belumLengkap = ringkas.total - ringkas.lengkap;
  const [saringan, setSaringan] = useState<Saringan | null>(null);
  const [sumber, setSumber] = useState<FilterValue<SumberJenis>>(FILTER_ALL);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [saranFor, setSaranFor] = useState<RencanaTindakLanjut | null>(null);

  const rows = demo.rtl.filter((item) => {
    if (saringan === "lengkap" && !rtlLengkap(item)) return false;
    if (saringan === "belum-lengkap" && rtlLengkap(item)) return false;
    if (sumber !== FILTER_ALL && item.sumber.jenis !== sumber) return false;
    return true;
  });
  const filtered = saringan !== null || sumber !== FILTER_ALL;

  const columns = useMemo<ColumnDef<RencanaTindakLanjut>[]>(
    () => [
      {
        accessorKey: "id",
        header: "No.",
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-semibold tabular-nums">
            {row.original.id}
            {row.original.otomatis ? (
              <Badge size="sm" variant="muted" className="ml-1.5 font-normal">
                Baru
              </Badge>
            ) : null}
          </span>
        ),
      },
      {
        accessorKey: "temuan",
        header: "Temuan / Celah",
        enableSorting: false,
        cell: ({ row }) => <p className="min-w-48 text-sm xl:min-w-72">{row.original.temuan}</p>,
      },
      {
        id: "pj",
        header: "Penanggung Jawab",
        accessorFn: (item) => (item.penanggungJawabId ? personelById(item.penanggungJawabId)?.nama ?? "" : ""),
        cell: ({ row }) => {
          const person = row.original.penanggungJawabId ? personelById(row.original.penanggungJawabId) : undefined;
          if (!person) return <span className="text-sm text-muted-foreground">Belum ditentukan</span>;
          return (
            <span className="text-sm">
              {person.nama}
              <span className="block text-xs text-muted-foreground">{person.jabatan}</span>
            </span>
          );
        },
      },
      {
        id: "tenggat",
        header: "Tenggat",
        accessorFn: (item) => item.tenggat ?? "9999-12-31",
        cell: ({ row }) => {
          const item = row.original;
          if (!item.tenggat) return <span className="text-sm text-muted-foreground">Belum ditentukan</span>;
          const lewat = item.status !== "selesai" && Date.parse(akhirHari(item.tenggat)) < Date.parse(DEMO_NOW_ISO);
          return (
            <span className="whitespace-nowrap text-sm">
              {formatDateId(item.tenggat)}
              {item.status === "selesai" ? null : lewat ? (
                <Badge size="sm" variant="danger" className="mt-0.5 flex w-fit">
                  {formatDueIn(akhirHari(item.tenggat))}
                </Badge>
              ) : (
                <span className="block text-xs text-muted-foreground">{formatDueIn(akhirHari(item.tenggat))}</span>
              )}
            </span>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        accessorFn: (item) => item.status,
        cell: ({ row }) => {
          const item = row.original;
          const kurang = rtlKekurangan(item);
          return (
            <div className="flex flex-col items-start gap-1">
              <Badge variant={RTL_STATUS_TONE[item.status]}>{RTL_STATUS_LABEL[item.status]}</Badge>
              {kurang.length ? (
                <Badge variant="warning" title={`Belum ada ${kurang.join(", ")}`}>
                  Belum lengkap
                </Badge>
              ) : (
                <Badge variant="success">Lengkap</Badge>
              )}
              {kurang.length ? <span className="text-xs text-muted-foreground">Kurang: {kurang.join(", ")}</span> : null}
            </div>
          );
        },
      },
      {
        id: "sumber",
        header: "Sumber",
        accessorFn: (item) => sumberLabel(item.sumber),
        cell: ({ row }) => <SumberCell sumber={row.original.sumber} />,
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex flex-wrap justify-end gap-1.5">
              {!rtlLengkap(item) ? (
                <Button size="xs" variant="outline" onClick={() => setSaranFor(item)}>
                  <StarIcon size={14} />
                  Saran AI
                </Button>
              ) : null}
              <Button size="xs" variant="outline" onClick={() => setEditing({ rtl: item, initial: rtlToDraft(item) })}>
                <PencilIcon size={14} />
                Ubah
              </Button>
            </div>
          );
        },
      },
    ],
    []
  );

  function toggleSaringan(next: Saringan) {
    setSumber(FILTER_ALL);
    setSaringan((current) => (current === next ? null : next));
  }

  function save(draft: RtlDraft) {
    if (!editing) return;
    const next: RencanaTindakLanjut = {
      ...editing.rtl,
      ...draftToRtl(draft),
      dariDrafAi: editing.rtl.dariDrafAi || (editing.dariAi && !editing.rtl.kegiatan?.trim() && !!draft.kegiatan.trim()),
    };
    simpanRtl(next);
    setEditing(null);
    const kurang = rtlKekurangan(next);
    if (kurang.length) toast.success(`${next.id} disimpan.`, { description: `Masih kurang: ${kurang.join(", ")}.` });
    else toast.success(`${next.id} disimpan dan sudah lengkap.`);
  }

  return (
    <RoleGate route="/safeindeks/rtl">
      <PageHeader
        title="Rencana Tindak Lanjut"
        description="Perbaikan atas temuan penilaian mandiri, tinjauan pascakasus, dan survei santri, dalam format Lampiran 7 juknis."
        titleBadge={<FeatureTag ids={["IX-3", "IX-6"]} />}
      />

      <StatGrid>
        <StatCard label="Total RTL" value={ringkas.total} icon={FlagIcon} helper="Dari tiga sumber" />
        <StatCard
          label="Lengkap"
          value={ringkas.lengkap}
          icon={CheckCircleIcon}
          tone="success"
          helper="Kegiatan, penanggung jawab, dan tenggat terisi"
          onClick={ringkas.lengkap ? () => toggleSaringan("lengkap") : undefined}
          active={saringan === "lengkap"}
        />
        <StatCard
          label="Belum Lengkap"
          value={belumLengkap}
          icon={WarningIcon}
          tone={belumLengkap ? "warning" : "success"}
          helper="Bisa dibantu Saran AI"
          onClick={belumLengkap ? () => toggleSaringan("belum-lengkap") : undefined}
          active={saringan === "belum-lengkap"}
        />
        <StatCard
          label="Selesai"
          value={ringkas.selesai}
          icon={ShieldCheckIcon}
          tone="done"
          helper={`${ringkas.berjalan} berjalan · ${ringkas.belum} belum dimulai`}
        />
      </StatGrid>

      <Alert
        tone="info"
        icon={FlagIcon}
        title="Jawaban Belum dan Sebagian otomatis menjadi RTL"
        description={
          <>
            Satu temuan boleh mencakup beberapa pernyataan yang celahnya sama. RTL lengkap bila kegiatan, penanggung jawab, dan
            tenggatnya terisi, sesuai pernyataan VI.4. Kemajuan RTL dipantau tiap semester dan masuk laporan semesteran tanpa
            nomor kasus. <JuknisRef>Lampiran 1, Lampiran 7, Bab VII C</JuknisRef>
          </>
        }
      />

      <DataTable
        label="Daftar rencana tindak lanjut"
        columns={columns}
        data={rows}
        searchPlaceholder="Cari temuan atau penanggung jawab"
        renderRowNote={(item) => <KegiatanNote rtl={item} />}
        paginated={false}
        stateKey="pesantren/pp-darul-hikmah/safeindeks/rtl"
        emptyText="Belum ada RTL."
        onResetFilters={
          filtered
            ? () => {
                setSaringan(null);
                setSumber(FILTER_ALL);
              }
            : undefined
        }
        filters={
          <FilterSelect
            value={sumber}
            onChange={(value) => {
              setSaringan(null);
              setSumber(value);
            }}
            options={SUMBER_OPTIONS}
            allLabel="Semua sumber"
            label="Sumber RTL"
          />
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeading icon={StarIcon} title="Asisten RTL" description="Saran AI dengan tinjauan manusia (IX-6)" />
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              <li>Saran hanya contoh kegiatan dan selalu berlabel draf. Tim memilih memakai, mengubah, atau mengabaikannya.</li>
              <li>Saran tidak menimpa isian tim dan tidak memilih orang: penanggung jawab tetap diputuskan tim.</li>
              <li>
                Asisten hanya membaca data kelembagaan: jawaban dan bukti SAFEINDEKS, data SAFEGUARD, hasil survei agregat, dan
                juknis.
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeading icon={LockIcon} title="Tanpa Isi Kasus" description="Juknis Bab VIII D" />
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              RTL dari tinjauan pascakasus hanya menyebut nomor kasus dan celah sistemnya. Isi kasus, identitas korban, pelapor,
              dan terlapor tidak pernah ditulis di RTL dan tidak pernah dikirim ke AI.
            </p>
            <p>Di laporan semesteran, RTL dari tinjauan pascakasus ditulis tanpa nomor kasus.</p>
          </CardContent>
        </Card>
      </div>

      <RtlFormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={`Ubah ${editing?.rtl.id ?? "RTL"}`}
        description="Kolom mengikuti format Lampiran 7. RTL lengkap bila kegiatan, penanggung jawab, dan tenggat terisi."
        initial={editing?.initial ?? rtlToDraft({})}
        sumber={editing ? sumberLabel(editing.rtl.sumber) : ""}
        note={
          editing?.dariAi
            ? "Bagian yang tadinya kosong diisi dari draf AI. Tinjau dan ubah sebelum disimpan; penanggung jawab dipilih tim."
            : undefined
        }
        onSave={save}
      />

      <SaranAiDialog
        rtl={saranFor}
        open={saranFor !== null}
        onOpenChange={(open) => !open && setSaranFor(null)}
        onPakai={(item, saran) => {
          const next = terapkanSaran(item, saran);
          simpanRtl(next);
          setSaranFor(null);
          const kurang = rtlKekurangan(next);
          toast.success(`Saran dipakai untuk ${item.id}.`, {
            description: kurang.length
              ? `Masih kurang: ${kurang.join(", ")}. Pilih lewat Ubah.`
              : "RTL sudah lengkap.",
          });
        }}
        onUbah={(item, saran) => {
          setSaranFor(null);
          setEditing({ rtl: item, initial: rtlToDraft(terapkanSaran(item, saran)), dariAi: true });
        }}
      />
    </RoleGate>
  );
}
