"use client";

import { useState } from "react";
import { toast } from "sonner";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import {
  updatePasal,
  updateTataTertib,
  useSafeguardR1,
  type PasalState,
  type PasalStatus,
} from "@/components/features/safeguard/safeguard-r1-store";
import { GuardedButton } from "@/components/features/safeguard/safeguard-r1-ui";
import { Field, FileUpload, TextAreaField, TextField, type UploadedFileMeta } from "@/components/form";
import {
  CheckCircleIcon,
  ClipboardIcon,
  FileTextIcon,
  PencilIcon,
  SearchIcon,
  ShieldCheckIcon,
  StampIcon,
  UndoIcon,
  UploadIcon,
  XCircleIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { Progress } from "@/components/ui/progress";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextLink } from "@/components/ui/text-link";
import { useSessionState } from "@/components/ui/use-session-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { DEMO_USERS } from "@/lib/himayah/demo/people";
import {
  ACUAN_PASAL_TATA_TERTIB,
  HASIL_PINDAI_ULANG,
  KATA_KUNCI_TATA_TERTIB,
  SAFEGUARD_TEXT_LIMITS,
  type TemuanTataTertib,
} from "@/lib/himayah/demo/safeguard-extra";
import { PENDISIPLINAN_POSITIF } from "@/lib/himayah/juknis";

const STATUS_BADGE: Record<PasalStatus, { label: string; tone: "warning" | "info" | "success" | "muted" }> = {
  ditandai: { label: "Ditandai", tone: "warning" },
  direvisi: { label: "Direvisi, menunggu pengesahan", tone: "info" },
  disahkan: { label: "Disahkan", tone: "success" },
  aman: { label: "Ditandai aman", tone: "muted" },
};

const UPLOAD_ACCEPT = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

type TabId = "pasal" | "kata-kunci" | "acuan";

export function TataTertibPage() {
  return (
    <RoleGate route="/safeguard/tata-tertib">
      <TataTertibContent />
    </RoleGate>
  );
}

function kategoriOf(pasal: PasalState): TemuanTataTertib | null {
  return pasal.temuan === "aman" ? null : pasal.temuan;
}

/** Kata kunci pertama dari kategori pasal yang muncul di bunyinya. */
function matchedKeyword(pasal: PasalState): string | null {
  const kategori = kategoriOf(pasal);
  if (!kategori) return null;
  const lower = pasal.bunyi.toLowerCase();
  return KATA_KUNCI_TATA_TERTIB[kategori].kataKunci.find((kata) => lower.includes(kata)) ?? null;
}

function Highlight({ text, keyword }: { text: string; keyword: string | null }) {
  if (!keyword) return <>{text}</>;
  const start = text.toLowerCase().indexOf(keyword);
  if (start < 0) return <>{text}</>;
  const end = start + keyword.length;
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded bg-warning-soft px-0.5 font-medium text-warning-strong">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

function TataTertibContent() {
  const user = useCurrentUser();
  const { tataTertib } = useSafeguardR1();
  const [tab, setTab] = useSessionState<TabId>("safeguard/tata-tertib/tab", "pasal");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [amanOpen, setAmanOpen] = useState(false);
  const [sahkanOpen, setSahkanOpen] = useState(false);
  const [targetId, setTargetId] = useState(tataTertib.pasal[0]?.id ?? "");

  const target = tataTertib.pasal.find((item) => item.id === targetId);
  const ditinjau = tataTertib.pasal.filter((item) => item.status !== "aman");
  const aman = tataTertib.pasal.filter((item) => item.status === "aman");
  const disahkan = ditinjau.filter((item) => item.status === "disahkan").length;
  const menunggu = ditinjau.filter((item) => item.status === "direvisi").length;
  const belumDiperiksa = ditinjau.filter((item) => item.status === "ditandai").length;
  const selesai = ditinjau.length > 0 && disahkan === ditinjau.length;
  const isPimpinan = user.role === "pimpinan";
  const sahkanBlocked = isPimpinan
    ? null
    : `Revisi tata tertib disahkan pimpinan pesantren (${DEMO_USERS.pimpinan.name}). Tim menyiapkan usulan revisi sampai siap disahkan.`;

  const steps: StepperStep[] = [
    { id: "unggah", label: "Berkas diunggah", shortLabel: "Unggah", hint: formatDateId(tataTertib.diunggah), state: "completed" },
    { id: "tandai", label: "Pasal ditandai kata kunci", shortLabel: "Tandai", hint: `${ditinjau.length + aman.length} dari ${tataTertib.jumlahPasal} pasal`, state: "completed" },
    {
      id: "periksa",
      label: "Tim memeriksa dan merevisi",
      shortLabel: "Periksa",
      hint: belumDiperiksa > 0 ? `${belumDiperiksa} belum diperiksa` : "Selesai",
      state: belumDiperiksa > 0 ? "in_progress" : "completed",
    },
    {
      id: "sahkan",
      label: "Pimpinan mengesahkan",
      shortLabel: "Sahkan",
      hint: `${disahkan} dari ${ditinjau.length} disahkan`,
      state: selesai ? "completed" : menunggu > 0 || disahkan > 0 ? "in_progress" : "pending",
    },
  ];
  const activeStep = belumDiperiksa > 0 ? "periksa" : "sahkan";

  const open = (id: string, which: "edit" | "aman" | "sahkan") => {
    setTargetId(id);
    if (which === "edit") setEditOpen(true);
    if (which === "aman") setAmanOpen(true);
    if (which === "sahkan") setSahkanOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tinjauan Tata Tertib"
        titleBadge={<FeatureTag ids={["GD-2"]} />}
        description={
          <>
            Menemukan pasal tata tertib yang membolehkan hukuman fisik atau perlakuan merendahkan, lalu menggantinya dengan
            pendisiplinan positif. Ini langkah awal pertama yang wajib, karena aturan tertulis selalu mengalahkan imbauan
            lisan. <JuknisRef>Bab IV E</JuknisRef> · <JuknisRef>Bab IX a</JuknisRef>
          </>
        }
        actions={
          <Button onClick={() => setUploadOpen(true)}>
            <UploadIcon size={16} />
            Unggah tata tertib baru
          </Button>
        }
      />

      <StatGrid>
        <StatCard label="Pasal Dipindai" value={tataTertib.jumlahPasal} icon={SearchIcon} helper={tataTertib.dokumen} />
        <StatCard label="Ditandai Kata Kunci" value={ditinjau.length} icon={ClipboardIcon} tone="warning" helper={aman.length ? `${aman.length} lainnya ditandai aman` : "Diperiksa tim satu per satu"} />
        <StatCard label="Menunggu Pengesahan" value={menunggu} icon={StampIcon} tone="info" helper="Revisi diterima tim" />
        <StatCard
          label="Disahkan"
          value={`${disahkan} dari ${ditinjau.length}`}
          icon={CheckCircleIcon}
          tone="success"
          helper={selesai ? "Langkah awal Bab IX a selesai" : "Langkah awal Bab IX a berjalan"}
        />
      </StatGrid>

      <Card>
        <CardHeading
          icon={FileTextIcon}
          title="Cara Kerja Tinjauan"
          description="Kata kunci hanya menyaring. Setiap pasal yang ditandai tetap dibaca dan diputuskan tim, lalu disahkan pimpinan."
          actions={<Badge variant={selesai ? "success" : "warning"}>{selesai ? "Selesai" : "Berjalan"}</Badge>}
        />
        <CardContent className="space-y-5">
          <Stepper steps={steps} active={activeStep} label="Tahap tinjauan tata tertib" />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium">
                {disahkan} dari {ditinjau.length} pasal ditandai sudah disahkan
              </span>
              <span className="text-xs text-muted-foreground">{ditinjau.length ? Math.round((disahkan / ditinjau.length) * 100) : 0}%</span>
            </div>
            <Progress
              value={ditinjau.length ? (disahkan / ditinjau.length) * 100 : 0}
              label="Pasal ditandai yang sudah disahkan"
              tone={selesai ? "success" : "warning"}
              segments={Math.max(ditinjau.length, 1)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <InfoRow boxed label="Dokumen" value={tataTertib.dokumen} />
            <InfoRow boxed label="Berkas" value={<span className="wrap-anywhere">{tataTertib.berkas}</span>} />
            <InfoRow
              boxed
              label="Diunggah"
              value={formatDateId(tataTertib.diunggah)}
              helper={
                tataTertib.riwayatBerkas.length
                  ? `Menggantikan ${tataTertib.riwayatBerkas.map((item) => item.berkas).join(", ")}`
                  : undefined
              }
            />
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabId)}>
        <TabsList>
          <TabsTrigger value="pasal">
            Pasal Ditandai <TabsCount count={ditinjau.length} />
          </TabsTrigger>
          <TabsTrigger value="kata-kunci">Kata Kunci</TabsTrigger>
          <TabsTrigger value="acuan">Pendisiplinan Positif</TabsTrigger>
        </TabsList>

        <TabsContent value="pasal" className="space-y-4">
          {selesai ? (
            <Alert
              tone="success"
              icon={CheckCircleIcon}
              title="Seluruh pasal yang ditandai sudah disahkan"
              description="Tata tertib bebas dari hukuman fisik dan perlakuan merendahkan menjadi bukti SAFEINDEKS butir I.3."
            />
          ) : null}
          {ditinjau.map((pasal) => (
            <PasalCard
              key={pasal.id}
              pasal={pasal}
              sahkanBlocked={sahkanBlocked}
              onAccept={() => {
                updatePasal(pasal.id, { status: "direvisi" }, { oleh: user.name, aksi: "Usulan revisi diterima tim" });
                toast.success(`Usulan revisi ${pasal.pasal} diterima.`, { description: "Menunggu pengesahan pimpinan." });
              }}
              onEdit={() => open(pasal.id, "edit")}
              onMarkSafe={() => open(pasal.id, "aman")}
              onRatify={() => open(pasal.id, "sahkan")}
            />
          ))}
          {aman.length > 0 ? (
            <Card>
              <CardHeading
                icon={ShieldCheckIcon}
                title="Ditandai Aman"
                description="Pasal yang memuat kata kunci tetapi diputuskan tim tidak membolehkan kekerasan. Alasannya tercatat."
              />
              <CardContent>
                <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
                  {aman.map((pasal) => (
                    <li key={pasal.id} className="flex flex-wrap items-start gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1 basis-60 space-y-1">
                        <p className="text-sm font-medium">{pasal.pasal}</p>
                        <p className="text-sm text-muted-foreground">{pasal.bunyi}</p>
                        <p className="text-xs">
                          <span className="font-medium">Alasan:</span> {pasal.alasanAman}
                        </p>
                      </div>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          updatePasal(pasal.id, { status: "ditandai", alasanAman: undefined }, { oleh: user.name, aksi: "Tanda aman dibatalkan" });
                          toast.success(`${pasal.pasal} kembali ke daftar ditandai.`);
                        }}
                      >
                        <UndoIcon size={14} />
                        Batalkan tanda aman
                      </Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="kata-kunci" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Setiap pasal di berkas yang diunggah dicocokkan dengan kata kunci berikut. Pasal yang cocok ditandai dan masuk
            daftar tinjauan; daftar kata kunci diatur Ditjen Pesantren supaya sama untuk semua pesantren.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {(Object.keys(KATA_KUNCI_TATA_TERTIB) as TemuanTataTertib[]).map((kategori) => {
              const item = KATA_KUNCI_TATA_TERTIB[kategori];
              const count = tataTertib.pasal.filter((pasal) => pasal.temuan === kategori).length;
              return (
                <Card key={kategori}>
                  <CardHeading
                    title={item.label}
                    description={`Acuan: ${item.acuan}`}
                    actions={<Badge variant={count ? "warning" : "muted"}>{count} pasal</Badge>}
                  />
                  <CardContent>
                    <ul className="flex flex-wrap gap-1.5" aria-label={`Kata kunci ${item.label}`}>
                      {item.kataKunci.map((kata) => (
                        <li key={kata}>
                          <Badge variant="muted">{kata}</Badge>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="acuan" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Penghapusan hukuman fisik hanya berhasil bila pengasuh menguasai penggantinya. Usulan revisi mengacu tabel ini.{" "}
            <JuknisRef>Tabel 4.3</JuknisRef>
          </p>
          <ul className="space-y-3">
            {PENDISIPLINAN_POSITIF.map((row) => (
              <li key={row.id}>
                <AcuanRow id={row.id} />
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={(dokumen, berkas) => {
          updateTataTertib({
            dokumen,
            berkas,
            diunggah: DEMO_NOW_ISO,
            riwayatBerkas: [
              { dokumen: tataTertib.dokumen, berkas: tataTertib.berkas, diunggah: tataTertib.diunggah },
              ...tataTertib.riwayatBerkas,
            ],
          });
          toast.success(`Berkas dipindai: ${HASIL_PINDAI_ULANG.jumlahPasal} pasal.`, {
            description:
              HASIL_PINDAI_ULANG.pasalBaru === 0
                ? "Tidak ada pasal baru yang memuat kata kunci. Tinjauan yang sedang berjalan tetap tersimpan."
                : `${HASIL_PINDAI_ULANG.pasalBaru} pasal baru ditandai.`,
          });
        }}
      />

      {target ? (
        <>
          <EditUsulanDialog
            key={`edit-${target.id}`}
            open={editOpen}
            onOpenChange={setEditOpen}
            pasal={target}
            onSave={(usulan) => {
              updatePasal(
                target.id,
                { usulan, status: target.status === "ditandai" ? "direvisi" : target.status },
                { oleh: user.name, aksi: "Usulan revisi diubah tim" }
              );
              setEditOpen(false);
              toast.success(`Usulan revisi ${target.pasal} disimpan.`, { description: "Menunggu pengesahan pimpinan." });
            }}
          />
          <MarkSafeDialog
            key={`aman-${target.id}`}
            open={amanOpen}
            onOpenChange={setAmanOpen}
            pasal={target}
            onConfirm={(alasan) => {
              updatePasal(target.id, { status: "aman", alasanAman: alasan }, { oleh: user.name, aksi: `Ditandai aman: ${alasan}` });
              setAmanOpen(false);
              toast.success(`${target.pasal} ditandai aman.`, { description: "Alasannya tercatat dan terlihat pimpinan." });
            }}
          />
          <ConfirmDialog
            open={sahkanOpen}
            onOpenChange={setSahkanOpen}
            title={`Sahkan revisi ${target.pasal}?`}
            description="Bunyi pasal diganti usulan revisi dan berlaku untuk seluruh santri. Pengurus dan pengasuh perlu diberi tahu perubahan ini."
            confirmLabel="Sahkan"
            onConfirm={() => {
              const remaining = ditinjau.filter((item) => item.id !== target.id && item.status !== "disahkan").length;
              updatePasal(target.id, { status: "disahkan" }, { oleh: user.name, aksi: "Revisi disahkan pimpinan" });
              setSahkanOpen(false);
              toast.success(`Revisi ${target.pasal} disahkan.`, {
                description:
                  remaining === 0
                    ? "Seluruh pasal yang ditandai sudah disahkan. Langkah awal Bab IX butir a selesai."
                    : `Masih ${remaining} pasal yang belum disahkan.`,
              });
            }}
          >
            <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-3 text-sm">
              <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Bunyi baru</p>
              <p>{target.usulan}</p>
            </div>
          </ConfirmDialog>
        </>
      ) : null}
    </div>
  );
}

function AcuanRow({ id, compact = false }: { id: string; compact?: boolean }) {
  const row = PENDISIPLINAN_POSITIF.find((item) => item.id === id);
  if (!row) return null;
  return (
    <div className="space-y-2 rounded-xl border border-border/60 bg-card p-3 text-sm">
      <p className="font-medium">{row.situasi}</p>
      <div className={compact ? "space-y-2" : "grid gap-3 md:grid-cols-2"}>
        <div className="flex gap-2">
          <XCircleIcon size={16} className="mt-0.5 shrink-0 text-danger" />
          <p>
            <span className="sr-only">Praktik lama yang dilarang: </span>
            {row.dilarang}
          </p>
        </div>
        <div className="flex gap-2">
          <CheckCircleIcon size={16} className="mt-0.5 shrink-0 text-success" />
          <p>
            <span className="sr-only">Alternatif pendisiplinan positif: </span>
            {row.alternatif}
          </p>
        </div>
      </div>
    </div>
  );
}

function PasalCard({
  pasal,
  sahkanBlocked,
  onAccept,
  onEdit,
  onMarkSafe,
  onRatify,
}: {
  pasal: PasalState;
  sahkanBlocked: string | null;
  onAccept: () => void;
  onEdit: () => void;
  onMarkSafe: () => void;
  onRatify: () => void;
}) {
  const kategori = kategoriOf(pasal);
  const kategoriInfo = kategori ? KATA_KUNCI_TATA_TERTIB[kategori] : null;
  const keyword = matchedKeyword(pasal);
  const status = STATUS_BADGE[pasal.status];
  const last = pasal.riwayat.at(-1);
  const acuanId = ACUAN_PASAL_TATA_TERTIB[pasal.id];

  return (
    <Card>
      <CardHeading
        title={pasal.pasal}
        description={
          kategoriInfo ? (
            <>
              {kategoriInfo.label}
              {keyword ? <> · kata kunci &ldquo;{keyword}&rdquo;</> : null} · acuan {kategoriInfo.acuan}
            </>
          ) : null
        }
        actions={<Badge variant={status.tone}>{status.label}</Badge>}
      />
      <CardContent className="space-y-3">
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="space-y-1">
            <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Bunyi Asli</p>
            <blockquote className="rounded-lg border-l-4 border-danger-border bg-danger-soft/40 px-3 py-2 text-sm">
              <Highlight text={pasal.bunyi} keyword={keyword} />
            </blockquote>
          </div>
          <div className="space-y-1">
            <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
              {pasal.status === "disahkan" ? "Bunyi Baru (Disahkan)" : "Usulan Revisi"}
            </p>
            <p className="rounded-lg border-l-4 border-success-border bg-success-soft/40 px-3 py-2 text-sm">
              {pasal.usulan ?? "Belum ada usulan."}
            </p>
          </div>
        </div>
        {acuanId ? (
          <details className="group rounded-lg text-sm">
            <summary className="cursor-pointer text-xs font-medium text-primary-700 underline-offset-4 hover:underline">
              Lihat acuan Tabel 4.3
            </summary>
            <div className="mt-2">
              <AcuanRow id={acuanId} />
            </div>
          </details>
        ) : null}
        {last ? (
          <p className="text-xs text-muted-foreground">
            Terakhir: {last.aksi} · {last.oleh} · {formatDateId(last.at)}
          </p>
        ) : null}
        {pasal.status !== "disahkan" ? (
          <div className="flex flex-wrap gap-2">
            {pasal.status === "ditandai" ? (
              <Button size="sm" onClick={onAccept}>
                <CheckCircleIcon size={16} />
                Terima usulan
              </Button>
            ) : (
              <GuardedButton size="sm" blockedReason={sahkanBlocked} onClick={onRatify}>
                <StampIcon size={16} />
                Sahkan revisi
              </GuardedButton>
            )}
            <Button size="sm" variant="outline" onClick={onEdit}>
              <PencilIcon size={16} />
              Ubah usulan
            </Button>
            {pasal.status === "ditandai" ? (
              <Button size="sm" variant="ghost" onClick={onMarkSafe}>
                <ShieldCheckIcon size={16} />
                Tandai aman
              </Button>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function EditUsulanDialog({
  open,
  onOpenChange,
  pasal,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pasal: PasalState;
  onSave: (usulan: string) => void;
}) {
  const initial = pasal.usulan ?? "";
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string>();
  // Dialog yang dibuka lagi mulai dari usulan tersimpan, bukan ketikan yang dibuang.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValue(initial);
      setError(undefined);
    }
  }
  const acuanId = ACUAN_PASAL_TATA_TERTIB[pasal.id];
  const acuan = PENDISIPLINAN_POSITIF.find((item) => item.id === acuanId);

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Ubah usulan ${pasal.pasal}`}
      description="Tulis bunyi pengganti yang memakai pendisiplinan positif. Usulan disahkan pimpinan sebelum berlaku."
      submitLabel="Simpan usulan"
      dirty={value !== initial}
      onSubmit={() => {
        const text = value.trim();
        if (!text) {
          setError("Usulan revisi wajib diisi");
          return;
        }
        if (text.length > SAFEGUARD_TEXT_LIMITS["tata_tertib.usulan"]) return;
        onSave(text);
      }}
      className="sm:max-w-2xl"
    >
      <div className="space-y-1">
        <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Bunyi Asli</p>
        <p className="rounded-lg border-l-4 border-danger-border bg-danger-soft/40 px-3 py-2 text-sm">{pasal.bunyi}</p>
      </div>
      {acuan ? (
        <div className="space-y-1.5">
          <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">Acuan Tabel 4.3</p>
          <AcuanRow id={acuan.id} compact />
          <TextLink
            className="text-xs"
            onClick={() => {
              setValue((current) => (current.trim() ? `${current.trim()} ${acuan.alternatif}` : acuan.alternatif));
              setError(undefined);
            }}
          >
            Tambahkan alternatif dari Tabel 4.3 ke usulan
          </TextLink>
        </div>
      ) : null}
      <TextAreaField
        id="usulan-revisi"
        label="Usulan revisi"
        required
        value={value}
        onChange={(next) => {
          setValue(next);
          if (error) setError(undefined);
        }}
        error={error}
        rows={5}
        maxLength={SAFEGUARD_TEXT_LIMITS["tata_tertib.usulan"]}
      />
    </FormDialog>
  );
}

function MarkSafeDialog({
  open,
  onOpenChange,
  pasal,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pasal: PasalState;
  onConfirm: (alasan: string) => void;
}) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState<string>();
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setAlasan("");
      setError(undefined);
    }
  }
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Tandai ${pasal.pasal} aman?`}
      description="Pasal keluar dari daftar tinjauan karena kata kuncinya tidak berarti hukuman fisik atau perlakuan merendahkan. Alasannya tercatat dan terlihat pimpinan."
      confirmLabel="Tandai aman"
      onConfirm={() => {
        const text = alasan.trim();
        if (!text) {
          setError("Alasan wajib diisi");
          return;
        }
        if (text.length > SAFEGUARD_TEXT_LIMITS["tata_tertib.alasan_aman"]) return;
        onConfirm(text);
      }}
    >
      <p className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-sm">{pasal.bunyi}</p>
      <TextAreaField
        id="alasan-aman"
        label="Alasan"
        required
        value={alasan}
        onChange={(next) => {
          setAlasan(next);
          if (error) setError(undefined);
        }}
        error={error}
        rows={3}
        maxLength={SAFEGUARD_TEXT_LIMITS["tata_tertib.alasan_aman"]}
        hint="Mis. kata “berdiri” di pasal ini berarti berdiri menyambut guru, bukan hukuman."
      />
    </ConfirmDialog>
  );
}

function UploadDialog({
  open,
  onOpenChange,
  onUploaded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: (dokumen: string, berkas: string) => void;
}) {
  const [dokumen, setDokumen] = useState("Tata Tertib Santri 2026/2027");
  const [file, setFile] = useState<UploadedFileMeta | null>(null);
  const [errors, setErrors] = useState<{ dokumen?: string; file?: string }>({});
  const [busy, setBusy] = useState(false);

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setFile(null);
          setErrors({});
        }
      }}
      title="Unggah tata tertib baru"
      description="HIMAYAH memindai setiap pasal dengan kata kunci di tab Kata Kunci. Pasal yang cocok masuk daftar tinjauan."
      submitLabel="Unggah dan pindai"
      busy={busy}
      onSubmit={() => {
        const next: typeof errors = {};
        if (!dokumen.trim()) next.dokumen = "Nama dokumen wajib diisi";
        if (!file) next.file = "Pilih berkas tata tertib";
        setErrors(next);
        if (Object.keys(next).length > 0 || !file) return;
        setBusy(true);
        window.setTimeout(() => {
          setBusy(false);
          onUploaded(dokumen.trim(), file.fileName);
          onOpenChange(false);
          setFile(null);
        }, 1200);
      }}
    >
      <TextField
        id="nama-dokumen"
        label="Nama dokumen"
        required
        value={dokumen}
        onChange={setDokumen}
        error={errors.dokumen}
        maxLength={SAFEGUARD_TEXT_LIMITS["tata_tertib.nama_dokumen"]}
      />
      <Field
        id="berkas-tata-tertib"
        label="Berkas tata tertib"
        required
        error={errors.file}
        hint="Sertakan juga buku panduan santri bila aturannya terpisah; juknis meminta keduanya ditinjau."
      >
        <FileUpload
          id="berkas-tata-tertib"
          value={file}
          onChange={(next) => {
            setFile(next ? { ...next, uploadedAt: DEMO_NOW_ISO } : null);
            if (next) setErrors((current) => ({ ...current, file: undefined }));
          }}
          accept={UPLOAD_ACCEPT}
          maxSize={5 * 1024 * 1024}
          label="Pilih berkas tata tertib atau seret ke sini"
        />
      </Field>
      <Alert
        tone="muted"
        size="sm"
        description="Tinjauan yang sedang berjalan tetap tersimpan. Pasal baru yang memuat kata kunci ditambahkan ke daftar."
      />
    </FormDialog>
  );
}
