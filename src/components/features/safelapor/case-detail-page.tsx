"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LockIcon, UsersIcon, WarningIcon } from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InfoRow } from "@/components/ui/info-row";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextLink } from "@/components/ui/text-link";
import { useSessionState } from "@/components/ui/use-session-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { BENTUK_KEKERASAN } from "@/lib/himayah/juknis";
import {
  CASE_STATUS_LABEL,
  CASE_STATUS_TONE,
  CHANNEL_LABEL,
  computeStages,
  isSevere,
  obligationsOf,
} from "@/lib/himayah/cases";
import { logAccess, useCoiDeclared, useVisibleCases } from "@/lib/himayah/demo-store";
import { PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { formatDateId, formatNameList } from "@/lib/formatters";
import { AssignDialog } from "./assign-dialog";
import { CaseFlow } from "./case-flow";
import {
  caseTabKey,
  extrasOf,
  kualifikasiOf,
  memberName,
  permissionsOf,
  useHydrated,
  type CaseTabId,
  type CaseTabProps,
} from "./case-logic";
import { CaseNotFound, CaseSkeleton } from "./case-shared";
import { CoiGate } from "./coi-gate";
import { TabAsesmen } from "./tab-asesmen";
import { TabPelaporan } from "./tab-pelaporan";
import { TabPelindungan } from "./tab-pelindungan";
import { TabPemeriksaan } from "./tab-pemeriksaan";
import { TabPemulihan } from "./tab-pemulihan";
import { TabJejak, TabPesan } from "./tab-pesan";
import { TabRingkasan } from "./tab-ringkasan";
import { TabRujukan } from "./tab-rujukan";

const TAB_IDS: CaseTabId[] = ["ringkasan", "pelindungan", "asesmen", "rujukan", "pemeriksaan", "pemulihan", "pelaporan", "pesan", "jejak"];

export function CaseDetailPage({ id }: { id: string }) {
  return (
    <RoleGate route="/safelapor/kasus">
      <CaseDetail id={id} />
    </RoleGate>
  );
}

/**
 * Detail kasus (LP-10 s.d. LP-19, FD-5). Kasus yang tidak boleh dibuka peran ini ditulis sama dengan
 * kasus yang tidak ada. Anggota Satgas menyatakan konflik kepentingan sebelum isi tampil, dan setiap
 * pembukaan dicatat di Jejak Akses.
 */
function CaseDetail({ id }: { id: string }) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const visible = useVisibleCases();
  const record = useMemo(() => visible.find((item) => item.id === id), [visible, id]);
  const declared = useCoiDeclared(id, user.satgasMemberId);
  const needsCoi = user.role === "anggota_satgas" && !!record && !declared;
  const [storedTab, setTab] = useSessionState<CaseTabId>(caseTabKey(id), "ringkasan");
  const tab = TAB_IDS.includes(storedTab) ? storedTab : "ringkasan";
  const [identityOpen, setIdentityOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // Satu catatan "Membuka kasus" per kunjungan, sesudah peran pengguna terbaca di browser.
  const caseId = record?.id;
  const logged = useRef<string | null>(null);
  useEffect(() => {
    if (!hydrated || !caseId || needsCoi) return;
    const key = `${caseId}:${user.role}`;
    if (logged.current === key) return;
    logged.current = key;
    logAccess({ actorName: user.name, actorRole: user.role, caseId, action: "buka-kasus" });
  }, [hydrated, caseId, needsCoi, user.name, user.role]);

  // Identitas yang dibuka berlaku untuk satu kasus dan satu peran saja; kasus atau peran lain mulai tersamar.
  const identityScope = `${id}:${user.role}`;
  const [seenScope, setSeenScope] = useState(identityScope);
  if (seenScope !== identityScope) {
    setSeenScope(identityScope);
    setIdentityOpen(false);
  }

  const registerLabel = user.role === "anggota_satgas" ? "Kasus Saya" : "Register Kasus";

  if (!hydrated) return <CaseSkeleton />;
  if (!record) {
    return (
      <>
        <PageHeader title="Detail Kasus" breadcrumbs={[{ label: registerLabel, href: "/safelapor" }, { label: "Detail kasus" }]} />
        <CaseNotFound />
      </>
    );
  }

  const breadcrumbs = [{ label: registerLabel, href: "/safelapor" }, { label: record.id }];
  if (needsCoi && user.satgasMemberId) {
    return (
      <>
        <PageHeader title={`Kasus ${record.id}`} breadcrumbs={breadcrumbs} />
        <CoiGate record={record} memberId={user.satgasMemberId} />
      </>
    );
  }

  const stages = computeStages(record, PESANTREN_CALENDAR);
  const extras = extrasOf(record);
  const perms = permissionsOf(user.role, record);
  const kualifikasi = kualifikasiOf(record.kualifikasi);
  const visibleIds = new Set(visible.map((item) => item.id));
  const related = (record.terkait ?? []).filter((item) => visibleIds.has(item));
  const unsent = obligationsOf(record, PESANTREN_CALENDAR).filter((item) => !item.sentAt).length;
  const penerima = record.channel === "personel" && !identityOpen ? "Personel pesantren (identitas disamarkan)" : record.receivedBy;
  // Tombol di alur dan tab lain membuka tab tujuan lalu menggulir ke sana.
  const openTab = (next: CaseTabId) => {
    setTab(next);
    requestAnimationFrame(() => document.getElementById("tab-kasus")?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  const tabProps: CaseTabProps = { record, extras, stages, perms, user, onOpenTab: openTab };

  return (
    <>
      <PageHeader
        title={`Kasus ${record.id}`}
        breadcrumbs={breadcrumbs}
        titleBadge={<FeatureTag ids={["LP-10", "LP-11", "LP-12", "LP-13", "LP-14", "LP-15", "LP-16", "LP-17", "LP-18", "LP-19", "FD-5"]} />}
        actions={
          perms.tugaskan && record.status !== "selesai" ? (
            <Button type="button" variant={record.ditugaskan.length ? "outline" : "default"} onClick={() => setAssigning(true)}>
              <UsersIcon size={16} />
              {record.ditugaskan.length ? "Ubah penugasan" : "Tugaskan"}
            </Button>
          ) : null
        }
      />

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
          <InfoRow
            label="Status"
            value={
              <span className="flex flex-wrap gap-1.5">
                <Badge variant={CASE_STATUS_TONE[record.status]}>{CASE_STATUS_LABEL[record.status]}</Badge>
                {isSevere(record) ? <Badge variant="danger">Kasus berat</Badge> : null}
                {record.imported ? <Badge variant="muted">Dari register kertas</Badge> : null}
              </span>
            }
          />
          <InfoRow label="Kualifikasi" value={kualifikasi ? kualifikasi.title : <span className="text-muted-foreground">Belum diasesmen</span>} />
          <InfoRow
            label="Diterima"
            value={formatDateId(record.receivedAt, true)}
            helper={
              penerima.toLowerCase().startsWith(CHANNEL_LABEL[record.channel].toLowerCase())
                ? penerima
                : `${CHANNEL_LABEL[record.channel]} · ${penerima}`
            }
          />
          <InfoRow
            label="Petugas"
            value={record.ditugaskan.length ? formatNameList(record.ditugaskan.map(memberName), 4) : <Badge variant="warning">Belum ditugaskan</Badge>}
          />
          <InfoRow
            label="Bentuk"
            value={
              record.bentuk.length
                ? record.bentuk.map((item) => BENTUK_KEKERASAN.find((entry) => entry.id === item)?.title ?? item).join(", ")
                : "Dipastikan saat asesmen"
            }
          />
          {perms.kodeLacak ? (
            <InfoRow label="Kode Lacak" value={<span className="font-mono tracking-wide">{record.kodeLacak}</span>} copyValue={record.kodeLacak} helper="Hanya untuk pelapor; status tampil tanpa rincian penanganan." />
          ) : null}
          {related.length ? (
            <InfoRow
              label="Kasus Terkait"
              value={
                <span className="flex flex-wrap gap-2">
                  {related.map((item) => (
                    <TextLink key={item} href={`/safelapor/kasus/${item}`}>
                      {item}
                    </TextLink>
                  ))}
                </span>
              }
              helper="Terlapor yang sama atau pembalasan terhadap pelapor."
            />
          ) : null}
        </CardContent>
      </Card>

      {record.disembunyikanDariPimpinan ? (
        <Alert tone="severe" icon={LockIcon} title="Terlapor pimpinan pesantren">
          <p className="opacity-90">
            Kasus ini tersembunyi dari pimpinan dan ditangani bersama petugas Kankemenag Kabupaten Bogor (PRD bagian 8). Laporan
            tahap 3 disampaikan kepada Kankemenag dan ketua yayasan; penonaktifan dan keputusan sanksi diambil yayasan bersama
            Kankemenag, lalu dicatat Ketua Satgas.
          </p>
        </Alert>
      ) : null}
      {record.terlapor.kedudukan === "anggota_satgas" ? (
        <Alert tone="warning" icon={WarningIcon} title="Terlapor anggota Satgas" description="Anggota itu otomatis dikeluarkan dari kasus ini dan tidak melihat isinya (LP-12)." />
      ) : null}
      {record.dikeluarkan.length ? (
        <Alert tone="info" icon={UsersIcon} title="Anggota yang dikeluarkan dari kasus ini">
          <ul className="space-y-0.5 opacity-90">
            {record.dikeluarkan.map((item) => (
              <li key={item.memberId}>
                {memberName(item.memberId)}: {item.alasan.charAt(0).toLowerCase()}
                {item.alasan.slice(1)} ({formatDateId(item.at)})
              </li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <CaseFlow record={record} stages={stages} perms={perms} user={user} onOpenTab={openTab} />

      <Tabs id="tab-kasus" className="scroll-mt-20" value={tab} onValueChange={(value) => setTab(value as CaseTabId)}>
        <TabsList>
          <TabsTrigger value="ringkasan">Ringkasan</TabsTrigger>
          <TabsTrigger value="pelindungan">Pelindungan Segera</TabsTrigger>
          <TabsTrigger value="asesmen">Asesmen</TabsTrigger>
          <TabsTrigger value="rujukan">
            Rujukan
            {record.rujukan.length ? <TabsCount count={record.rujukan.length} /> : null}
          </TabsTrigger>
          <TabsTrigger value="pemeriksaan">Pemeriksaan dan Keputusan</TabsTrigger>
          <TabsTrigger value="pemulihan">Pemulihan</TabsTrigger>
          <TabsTrigger value="pelaporan">
            Pelaporan
            {unsent ? <TabsCount count={unsent} /> : null}
          </TabsTrigger>
          <TabsTrigger value="pesan">
            Pesan Pelapor
            {record.pesan.length ? <TabsCount count={record.pesan.length} /> : null}
          </TabsTrigger>
          <TabsTrigger value="jejak">Jejak Akses</TabsTrigger>
        </TabsList>
        <TabsContent value="ringkasan">
          <TabRingkasan {...tabProps} identityOpen={identityOpen} onIdentityChange={setIdentityOpen} />
        </TabsContent>
        <TabsContent value="pelindungan">
          <TabPelindungan {...tabProps} />
        </TabsContent>
        <TabsContent value="asesmen">
          <TabAsesmen {...tabProps} />
        </TabsContent>
        <TabsContent value="rujukan">
          <TabRujukan {...tabProps} />
        </TabsContent>
        <TabsContent value="pemeriksaan">
          <TabPemeriksaan {...tabProps} />
        </TabsContent>
        <TabsContent value="pemulihan">
          <TabPemulihan {...tabProps} />
        </TabsContent>
        <TabsContent value="pelaporan">
          <TabPelaporan {...tabProps} />
        </TabsContent>
        <TabsContent value="pesan">
          <TabPesan {...tabProps} />
        </TabsContent>
        <TabsContent value="jejak">
          <TabJejak {...tabProps} />
        </TabsContent>
      </Tabs>

      <AssignDialog record={record} open={assigning} onOpenChange={setAssigning} />
    </>
  );
}
