"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { InboxIcon, MosqueIcon, PlusIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { KartuPesantrenRingkas } from "@/components/features/pesantren/kartu-pesantren";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { Stepper, type StepState } from "@/components/ui/stepper";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSessionState } from "@/components/ui/use-session-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { catatJejak, useBebasHubungan, useDirektori, useSemuaKasus } from "@/lib/himayah/demo-store";
import { PELINDUNGAN_SEGERA } from "@/lib/himayah/juknis";
import {
  PERAN_KASUS_LABEL,
  STATUS_LABEL,
  SUMBER_LABEL,
  aksesKasus,
  statusKasus,
  tahapAktif,
  tahapKasus,
  teksAkses,
  teksEskalasi,
  teksTenggat,
  type TahapId,
  type TahapStatus,
} from "@/lib/himayah/kasus";
import { pelindunganSelesai, type TabKasus } from "@/lib/himayah/tugas";
import { DialogAlur, type AlurDialog } from "./dialog-alur";
import { HubunganGate } from "./hubungan-gate";
import { kunciTabKasus, tempatKasus, useHydrated } from "./kasus-logic";
import { JalurBadge, KasusSkeleton, KasusTidakAda } from "./kasus-shared";
import { PanelKeputusan } from "./panel-keputusan";
import { PanelKronologi } from "./panel-kronologi";
import { PanelPelindungan } from "./panel-pelindungan";
import { PanelPesan } from "./panel-pesan";
import { PanelRingkasan } from "./panel-ringkasan";
import { PanelRujukan } from "./panel-rujukan";
import { TimCard } from "./tim-card";

/** Tab tempat tiap tahap dikerjakan, untuk membukanya dari garis alur. */
const TAB_TAHAP: Record<TahapId, TabKasus> = { terima: "ringkasan", lindungi: "pelindungan", nilai: "keputusan", tangani: "keputusan", pulihkan: "keputusan" };

function stepState(tahap: TahapStatus): StepState {
  if (tahap.state === "selesai") return "completed";
  if (tahap.state === "menunggu") return "pending";
  return tahap.overdue || tahap.dueSoon ? "attention" : "in_progress";
}

export function KasusDetailPage({ id }: { id: string }) {
  return (
    <RoleGate route="/kasus">
      <KasusDetail key={id} id={id} />
    </RoleGate>
  );
}

/**
 * Berkas satu kasus (PRD bagian 5, fitur 5 sampai 9). Isinya mengikuti hak lihat (`aksesKasus`): penanggung jawab dan
 * pendamping korban melihat semuanya, satgas yang diundang hanya ringkasan dan tugasnya, pencatat hanya tahapnya.
 */
function KasusDetail({ id }: { id: string }) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const semua = useSemuaKasus();
  const { nama, lembagaById, akunById } = useDirektori();
  const kasus = semua.find((item) => item.id === id);
  const akses = kasus ? aksesKasus(kasus, user) : null;
  const bebas = useBebasHubungan(id, user.id);
  const ditunjuk = akses?.peran === "penanggung-jawab" || akses?.peran === "pendamping" || akses?.peran === "tim";
  const perluMenyatakan = ditunjuk && !bebas;
  const [tab, setTab] = useSessionState<TabKasus>(kunciTabKasus(id), "ringkasan");
  const [dialog, setDialog] = useState<AlurDialog | null>(null);
  // Nama yang ditampilkan hanya berlaku untuk akun ini; berganti akun menyembunyikannya lagi.
  const [namaUntuk, setNamaUntuk] = useState<string | null>(null);

  // Satu catatan "Membuka kasus" per kunjungan, sesudah pernyataan hubungan.
  const tercatat = useRef<string | null>(null);
  const bolehDicatat = hydrated && !!akses && !perluMenyatakan;
  useEffect(() => {
    if (!bolehDicatat || tercatat.current === user.id) return;
    tercatat.current = user.id;
    catatJejak({ akunId: user.id, kasusId: id, aksi: "buka" });
  }, [bolehDicatat, id, user.id]);

  if (!hydrated) return <KasusSkeleton />;
  const breadcrumbs = [{ label: "Kasus", href: "/kasus" }, { label: id }];
  if (!kasus || !akses) {
    return (
      <>
        <PageHeader title="Detail Kasus" breadcrumbs={breadcrumbs.slice(0, 1)} />
        <KasusTidakAda />
      </>
    );
  }
  if (perluMenyatakan) {
    return (
      <>
        <PageHeader title={`Kasus ${id}`} breadcrumbs={breadcrumbs} />
        <HubunganGate kasus={kasus} akses={akses} akunId={user.id} />
      </>
    );
  }

  const status = statusKasus(kasus);
  const tahap = tahapKasus(kasus);
  const aktif = tahapAktif(tahap);
  const lewat = tahap.find((item) => item.overdue);
  const tempat = tempatKasus(kasus);
  const gabungan = semua.filter((item) => item.digabungKe === kasus.id);
  const tabs: TabKasus[] = akses.isi ? ["ringkasan", "pelindungan", "rujukan", "keputusan", ...(akses.pelapor ? (["pesan"] as const) : []), "kronologi"] : ["ringkasan", "kronologi"];
  const tabAktif = tabs.includes(tab) ? tab : "ringkasan";
  const jumlahPesan = [kasus, ...gabungan].reduce((sum, item) => sum + item.pesan.length, 0);
  const pencatat = akses.peran === "pencatat";

  return (
    <>
      <PageHeader
        title={`Kasus ${id}`}
        breadcrumbs={breadcrumbs}
        titleBadge={
          <>
            <JalurBadge jalur={kasus.jalur} />
            <Badge variant={STATUS_LABEL[status].tone}>{STATUS_LABEL[status].label}</Badge>
            <FeatureTag ids={[5, 6, 7, 8, 9]} />
          </>
        }
        actions={
          status !== "selesai" && (akses.kerjakan || akses.peran === "tim") ? (
            <Button type="button" variant="outline" onClick={() => setDialog("catatan")}>
              <PlusIcon size={16} />
              Tambah catatan
            </Button>
          ) : null
        }
      />

      <Card>
        <CardContent className="space-y-6 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoRow label="Pesantren" value={tempat.nama} helper={tempat.wilayah} />
            {/* Asal laporan bisa menunjuk pelapornya, mis. Satgas PPK pesantren, jadi hanya bagi yang membaca isinya. */}
            <InfoRow label="Diterima" value={formatDateId(kasus.diterimaAt, true)} helper={akses.isi ? SUMBER_LABEL[kasus.sumber] : undefined} />
            <InfoRow label="Penanggung Jawab" value={nama(kasus.penanggungJawab)} helper={lembagaById(akunById(kasus.penanggungJawab)?.lembagaId)?.singkat} />
            <InfoRow label="Peran Anda" value={PERAN_KASUS_LABEL[akses.peran]} />
          </div>
          <Stepper
            label="Tahap kasus"
            active={aktif?.id ?? "pulihkan"}
            onSelect={akses.isi ? (tujuan) => setTab(TAB_TAHAP[tujuan]) : undefined}
            steps={tahap.map((item) => ({
              id: item.id,
              label: item.judul,
              shortLabel: item.singkat,
              hint: item.state === "selesai" ? formatDateId(item.doneAt) : teksTenggat(item),
              state: stepState(item),
            }))}
          />
          {lewat ? (
            <Alert tone="danger" size="sm" title={`${lewat.langkah} ${teksTenggat(lewat)}`} description={teksEskalasi(lewat) ?? undefined} />
          ) : null}
        </CardContent>
      </Card>

      {akses.peran === "penerima" ? (
        <Alert
          tone="warning"
          icon={InboxIcon}
          title="Belum punya penanggung jawab"
          action={
            <Button asChild size="sm">
              <Link href="/laporan">Buka Laporan Masuk</Link>
            </Button>
          }
        />
      ) : null}

      {pencatat ? (
        <Alert tone="muted" icon={InboxIcon} description={teksAkses(akses)} />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <Tabs value={tabAktif} onValueChange={(value) => setTab(value as TabKasus)} className="min-w-0">
            <TabsList>
              <TabsTrigger value="ringkasan">Ringkasan</TabsTrigger>
              {akses.isi ? (
                <>
                  <TabsTrigger value="pelindungan">
                    Pelindungan
                    {kasus.lindungiSelesaiAt ? null : <TabsCount count={PELINDUNGAN_SEGERA.length - pelindunganSelesai(kasus)} />}
                  </TabsTrigger>
                  <TabsTrigger value="rujukan">
                    Rujukan
                    {kasus.rujukan.length ? <TabsCount count={kasus.rujukan.length} /> : null}
                  </TabsTrigger>
                  <TabsTrigger value="keputusan">Keputusan</TabsTrigger>
                </>
              ) : null}
              {akses.pelapor ? (
                <TabsTrigger value="pesan">
                  Pesan Pelapor
                  {jumlahPesan ? <TabsCount count={jumlahPesan} /> : null}
                </TabsTrigger>
              ) : null}
              <TabsTrigger value="kronologi">Kronologi</TabsTrigger>
            </TabsList>
            <TabsContent value="ringkasan">
              <PanelRingkasan
                kasus={kasus}
                gabungan={gabungan}
                akses={akses}
                user={user}
                namaTampil={akses.korban && namaUntuk === user.id}
                onNama={(tampil) => {
                  setNamaUntuk(tampil ? user.id : null);
                  if (tampil) toast.success("Nama ditampilkan.", { description: "Tercatat di Jejak Akses." });
                }}
              />
            </TabsContent>
            {akses.isi ? (
              <>
                <TabsContent value="pelindungan">
                  <PanelPelindungan kasus={kasus} akses={akses} user={user} />
                </TabsContent>
                <TabsContent value="rujukan">
                  <PanelRujukan kasus={kasus} akses={akses} user={user} />
                </TabsContent>
                <TabsContent value="keputusan">
                  <PanelKeputusan kasus={kasus} akses={akses} onDialog={setDialog} />
                </TabsContent>
              </>
            ) : null}
            {akses.pelapor ? (
              <TabsContent value="pesan">
                <PanelPesan kasus={kasus} gabungan={gabungan} user={user} terbuka={status !== "selesai"} />
              </TabsContent>
            ) : null}
            <TabsContent value="kronologi">
              <PanelKronologi kasus={kasus} akses={akses} />
            </TabsContent>
          </Tabs>

          <div className="space-y-6">
            <TimCard kasus={kasus} akses={akses} user={user} />
            {tempat.pesantren ? (
              <KartuPesantrenRingkas pesantren={tempat.pesantren} kasus={kasus} />
            ) : (
              <Alert tone="warning" size="sm" icon={MosqueIcon} title={tempat.nama} description="Belum terdaftar di SIMTREN, jadi kontak dan datanya dicari petugas." />
            )}
          </div>
        </div>
      )}

      <DialogAlur dialog={dialog} hanyaTim={!akses.isi} kasus={kasus} user={user} onClose={() => setDialog(null)} />
    </>
  );
}
