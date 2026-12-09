"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircleIcon,
  ChecklistIcon,
  FileTextIcon,
  HistoryIcon,
  KeyIcon,
  PencilIcon,
  SettingsIcon,
  StampIcon,
  WarningIcon,
} from "@/components/icons";
import { RadioField, TextAreaField } from "@/components/form";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { sahkanInstrumen, ubahIndikator, useSafeindeksDemo } from "@/components/features/safeindeks/safeindeks-store";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { FormDialog } from "@/components/ui/form-dialog";
import { SectionHeader } from "@/components/ui/section-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { useSessionState } from "@/components/ui/use-session-state";
import {
  AMBANG_SKOR,
  INSTRUMEN_VERSI,
  LEVEL_PRA,
  safeindeksUntuk,
  type DimensiPraId,
  type IndikatorLevel,
  type LevelPra,
} from "@/lib/himayah/demo/pra";
import { DIMENSI_PRA, SAFEINDEKS_DIMENSI } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";

const TAB_KEY = "ditjen/instrumen-pra/dimensi";
const INDIKATOR_BATAS = 300;

const ATURAN_SKOR = AMBANG_SKOR.map((ambang, index) => {
  const next = AMBANG_SKOR[index + 1];
  return `${next ? `${ambang.dari}–${next.dari - 1}%` : `${ambang.dari}% ke atas`} level ${ambang.level}`;
}).join(", ");

const ATURAN_LEVEL: { teks: string; dasar: string }[] = [
  {
    teks: "Level 3 mensyaratkan seluruh pernyataan SAFEINDEKS dimensi Kebijakan (I.1–I.5) serta Prosedur dan Kelembagaan (III.1–III.5) bernilai Sudah.",
    dasar: "Keputusan 12",
  },
  {
    teks: "Level 4 mensyaratkan survei anonim santri dan laporan semesteran sudah berjalan, di prototipe ini dibaca sekurang-kurangnya satu siklus selesai.",
    dasar: "Keputusan 12",
  },
  {
    teks: "Level keseluruhan adalah rata-rata level sembilan dimensi dibulatkan ke bawah, lalu dibatasi kedua syarat di atas.",
    dasar: "Draf contoh",
  },
  {
    teks: "Penilaian setahun sekali; diverifikasi tim PRA Kankemenag dan ditetapkan Ditjen lewat berita acara per siklus, tanpa SK per pesantren.",
    dasar: "Keputusan 10, 11, 13",
  },
  {
    teks: "Piagam digital ber-kode QR tersedia mulai level 3, dan pesantren boleh memilih tidak memajangnya.",
    dasar: "Keputusan 13",
  },
];

interface PemetaanRow {
  id: string;
  dimensi: string;
  sumber: string;
  cara: string;
  otomatis: boolean;
}

function isDimensi(value: unknown): value is DimensiPraId {
  return DIMENSI_PRA.some((item) => item.id === value);
}

/** Instrumen PRA berversi untuk Ditjen Pesantren (PR-3; juknis Bab II E; keputusan 5, 10–13 PRD). */
export function InstrumenPage() {
  const demo = useSafeindeksDemo();
  const disahkan = demo.instrumen.status === "disahkan";
  const [storedTab, setTab] = useSessionState<DimensiPraId>(TAB_KEY, "kebijakan");
  const tab = isDimensi(storedTab) ? storedTab : "kebijakan";
  const [sahkanOpen, setSahkanOpen] = useState(false);
  const [editFor, setEditFor] = useState<DimensiPraId | null>(null);
  const [draft, setDraft] = useState<{ teks: string[]; kunci: string }>({ teks: [], kunci: "3" });
  const [errors, setErrors] = useState<Record<number, string>>({});

  const jumlahKunci = Object.values(demo.instrumen.isi).flat().filter((item) => item.kunci).length;

  const versiItems: TimelineItem[] = INSTRUMEN_VERSI.map((versi): TimelineItem => {
    const status = versi.versi === "1" && disahkan ? "disahkan" : versi.status;
    return {
      id: versi.versi,
      icon: status === "disahkan" ? StampIcon : status === "menunggu" ? WarningIcon : HistoryIcon,
      tone: status === "disahkan" ? "success" : status === "menunggu" ? "warning" : "muted",
      title: (
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">Versi {versi.versi}</span>
          <Badge variant={status === "disahkan" ? "success" : status === "menunggu" ? "warning" : "muted"}>
            {status === "disahkan" ? "Disahkan" : status === "menunggu" ? "Menunggu pengesahan" : "Arsip"}
          </Badge>
        </span>
      ),
      meta:
        status === "disahkan" && demo.instrumen.disahkanAt
          ? `Diajukan ${formatDateId(versi.tanggal)} · disahkan ${formatDateId(demo.instrumen.disahkanAt)}`
          : formatDateId(versi.tanggal),
      note: versi.catatan,
    };
  }).reverse();

  const pemetaan: PemetaanRow[] = DIMENSI_PRA.map((dimensi) => {
    const sid = safeindeksUntuk(dimensi.id);
    const ref = SAFEINDEKS_DIMENSI.find((item) => item.id === sid);
    return {
      id: dimensi.id,
      dimensi: dimensi.title,
      sumber: ref ? `SAFEINDEKS ${ref.romawi}. ${ref.title}` : "Isian pesantren",
      cara: ref ? `Dari skor dimensi: ${ATURAN_SKOR}` : "Perkiraan level dan bukti dari pesantren, diverifikasi tim PRA Kankemenag",
      otomatis: !!ref,
    };
  });

  const pemetaanColumns = useMemo<ColumnDef<PemetaanRow>[]>(
    () => [
      { accessorKey: "dimensi", header: "Dimensi PRA", cell: ({ row }) => <span className="font-medium">{row.original.dimensi}</span> },
      {
        accessorKey: "sumber",
        header: "Diisi Dari",
        cell: ({ row }) => (
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge variant={row.original.otomatis ? "info" : "muted"}>{row.original.otomatis ? "Otomatis" : "Pesantren"}</Badge>
            <span className="text-sm">{row.original.sumber}</span>
          </span>
        ),
      },
      {
        accessorKey: "cara",
        header: "Cara Menghitung",
        enableSorting: false,
        cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.cara}</span>,
      },
    ],
    []
  );

  function openEdit(dimensi: DimensiPraId) {
    if (disahkan) {
      toast.info("Versi 1 sudah disahkan dan dikunci.", { description: "Perubahan indikator dibuat sebagai draf versi 2." });
      return;
    }
    const isi = demo.instrumen.isi[dimensi];
    setDraft({
      teks: LEVEL_PRA.map((level) => isi.find((item) => item.level === level)?.teks ?? ""),
      kunci: String(isi.find((item) => item.kunci)?.level ?? 3),
    });
    setErrors({});
    setEditFor(dimensi);
  }

  function saveEdit() {
    if (!editFor) return;
    const found: Record<number, string> = {};
    draft.teks.forEach((teks, index) => {
      if (!teks.trim()) found[index] = `Indikator level ${index + 1} wajib diisi.`;
      else if (teks.trim().length > INDIKATOR_BATAS) found[index] = `Indikator paling panjang ${INDIKATOR_BATAS} karakter`;
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    const indikator: IndikatorLevel[] = LEVEL_PRA.map((level, index) => ({
      level,
      teks: draft.teks[index]?.trim() ?? "",
      ...(String(level) === draft.kunci ? { kunci: true } : {}),
    }));
    ubahIndikator(editFor, indikator);
    const title = DIMENSI_PRA.find((item) => item.id === editFor)?.title ?? "";
    setEditFor(null);
    toast.success(`Indikator ${title.toLowerCase()} diperbarui di draf versi 1.`);
  }

  const editTitle = editFor ? DIMENSI_PRA.find((item) => item.id === editFor)?.title ?? "" : "";

  return (
    <RoleGate route="/pengaturan/instrumen">
      <PageHeader
        title="Instrumen PRA"
        description="Instrumen berversi untuk sembilan dimensi Pesantren Ramah Anak dan lima level; Rapor PRA pesantren terbuka sesudah versi 1 disahkan."
        titleBadge={<FeatureTag ids={["PR-3"]} />}
        actions={
          disahkan ? (
            <Badge variant="success">Versi 1 disahkan {formatDateId(demo.instrumen.disahkanAt)}</Badge>
          ) : (
            <Button size="sm" onClick={() => setSahkanOpen(true)}>
              <StampIcon size={16} />
              Sahkan versi 1
            </Button>
          )
        }
      />

      {disahkan ? (
        <Alert
          tone="success"
          icon={CheckCircleIcon}
          title="Instrumen versi 1 berlaku"
          description="Rapor PRA di pesantren pilot terbuka untuk penilaian. Isi versi 1 dikunci; perubahan berikutnya dibuat sebagai versi 2 dan berlaku pada siklus sesudahnya."
        />
      ) : (
        <Alert
          tone="warning"
          icon={WarningIcon}
          title="Draf contoh, isi disahkan Ditjen"
          description="Indikator di halaman ini contoh untuk prototipe. Isi resminya mengikuti KMA 91/2025 dan disahkan Ditjen Pesantren; sembilan dimensi dan lima level sudah tetap. Selama versi 1 belum disahkan, Rapor PRA pesantren hanya menampilkan level awal dan simulasi (keputusan 5 PRD)."
        />
      )}

      <StatGrid>
        <StatCard
          label="Versi Instrumen"
          value="1"
          icon={FileTextIcon}
          tone={disahkan ? "success" : "warning"}
          helper={disahkan ? `Disahkan ${formatDateId(demo.instrumen.disahkanAt)}` : "Menunggu pengesahan"}
        />
        <StatCard label="Dimensi" value={DIMENSI_PRA.length} icon={ChecklistIcon} helper="Juknis Bab II E" />
        <StatCard label="Level" value={LEVEL_PRA.length} icon={SettingsIcon} helper="Level 1 sampai 5" />
        <StatCard label="Indikator Kunci" value={jumlahKunci} icon={KeyIcon} helper="Wajib terpenuhi untuk mengakui levelnya" />
      </StatGrid>

      <div className="space-y-4">
        <Tabs value={tab} onValueChange={(value) => isDimensi(value) && setTab(value)}>
          <TabsList>
            {DIMENSI_PRA.map((dimensi) => (
              <TabsTrigger key={dimensi.id} value={dimensi.id}>
                {dimensi.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {DIMENSI_PRA.map((dimensi) => {
            const id = dimensi.id as DimensiPraId;
            const sid = safeindeksUntuk(id);
            const ref = SAFEINDEKS_DIMENSI.find((item) => item.id === sid);
            return (
              <TabsContent key={dimensi.id} value={dimensi.id}>
                <Card>
                  <CardHeading
                    icon={ChecklistIcon}
                    title={dimensi.title}
                    description={
                      ref
                        ? `Diisi otomatis dari SAFEINDEKS dimensi ${ref.romawi}. ${ref.title}`
                        : "Diisi pesantren dari data lain, diverifikasi tim PRA Kankemenag"
                    }
                    actions={
                      <div className="flex flex-wrap items-center gap-2">
                        {!disahkan ? <Badge variant="warning">Draf contoh, isi disahkan Ditjen</Badge> : null}
                        <Button size="xs" variant="outline" onClick={() => openEdit(id)}>
                          <PencilIcon size={14} />
                          Ubah
                        </Button>
                      </div>
                    }
                  />
                  <CardContent>
                    <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
                      {demo.instrumen.isi[id].map((indikator) => (
                        <li key={indikator.level} className="flex flex-wrap items-start gap-x-4 gap-y-1.5 px-4 py-3">
                          <span className="w-16 shrink-0 text-sm font-semibold tabular-nums">Level {indikator.level}</span>
                          <span className="min-w-0 flex-1 basis-64 text-sm">{indikator.teks}</span>
                          {indikator.kunci ? <Badge variant="warning">Indikator kunci</Badge> : null}
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>

      <div className="space-y-3">
        <SectionHeader
          title="Pemetaan SAFEINDEKS ke Dimensi PRA"
          description={
            <>
              PRD menyebut dimensi keamanan diambil dari SAFEINDEKS, tetapi juknis Bab II E tidak memuat dimensi itu. Enam
              dimensi SAFEINDEKS dipetakan ke dimensi PRA yang isinya sama. <JuknisRef>Bab II E, Lampiran 1</JuknisRef>
            </>
          }
        />
        <DataTable label="Pemetaan SAFEINDEKS ke dimensi PRA" columns={pemetaanColumns} data={pemetaan} hideToolbar paginated={false} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeading icon={KeyIcon} title="Aturan Level" description="Berlaku untuk semua dimensi" />
          <CardContent>
            <ul className="space-y-3">
              {ATURAN_LEVEL.map((aturan) => (
                <li key={aturan.teks} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 text-sm">
                  <span className="min-w-0 flex-1 basis-64">{aturan.teks}</span>
                  <Badge variant={aturan.dasar === "Draf contoh" ? "warning" : "muted"}>{aturan.dasar}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeading icon={HistoryIcon} title="Riwayat Versi" description="Versi lama tetap tersimpan untuk siklus yang memakainya" />
          <CardContent>
            <Timeline items={versiItems} />
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={sahkanOpen}
        onOpenChange={setSahkanOpen}
        title="Sahkan instrumen PRA versi 1?"
        description="Isi sembilan dimensi dan indikator kuncinya dikunci, lalu Rapor PRA di seluruh pesantren pilot terbuka untuk penilaian dan verifikasi tim PRA Kankemenag. Perubahan sesudahnya dibuat sebagai versi 2. Pengesahan ini tidak menetapkan level pesantren mana pun; level ditetapkan lewat berita acara per siklus."
        confirmLabel="Sahkan"
        onConfirm={() => {
          sahkanInstrumen();
          setSahkanOpen(false);
          toast.success("Instrumen PRA versi 1 disahkan.", { description: "Rapor PRA pesantren pilot kini terbuka untuk penilaian." });
        }}
      />

      <FormDialog
        open={editFor !== null}
        onOpenChange={(open) => !open && setEditFor(null)}
        title={`Ubah indikator ${editTitle.toLowerCase()}`}
        description="Satu indikator per level. Indikator kunci wajib terpenuhi untuk mengakui levelnya."
        onSubmit={saveEdit}
        noValidate
        className="sm:max-w-2xl"
      >
        {LEVEL_PRA.map((level: LevelPra, index) => (
          <TextAreaField
            key={level}
            id={`indikator-level-${level}`}
            label={`Indikator level ${level}`}
            value={draft.teks[index] ?? ""}
            onChange={(value) => {
              setDraft((current) => ({ ...current, teks: current.teks.map((teks, position) => (position === index ? value : teks)) }));
              setErrors((current) => ({ ...current, [index]: "" }));
            }}
            maxLength={INDIKATOR_BATAS}
            error={errors[index] || undefined}
            required
            rows={2}
          />
        ))}
        <RadioField
          id="indikator-kunci"
          label="Indikator kunci"
          value={draft.kunci}
          onChange={(kunci) => setDraft((current) => ({ ...current, kunci }))}
          options={LEVEL_PRA.map((level) => ({ value: String(level), label: `Level ${level}` }))}
        />
      </FormDialog>
    </RoleGate>
  );
}
