"use client";

import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSessionState } from "@/components/ui/use-session-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { useWilayah } from "@/components/features/pantauan/model";
import { CakupanNote } from "@/components/features/pantauan/shared";
import { KalibrasiTab } from "@/components/features/pantauan/verifikasi-kalibrasi";
import { RaporPraTab } from "@/components/features/pantauan/verifikasi-rapor";
import { SampelTab } from "@/components/features/pantauan/verifikasi-sampel";
import { VisitasiTab } from "@/components/features/pantauan/verifikasi-visitasi";

const TABS = ["sampel", "rapor", "kalibrasi", "visitasi"] as const;
type TabId = (typeof TABS)[number];

/** Verifikasi (PR-4, PR-9, PR-10; keputusan 10 dan 13): sampel SAFEINDEKS, Rapor PRA, kalibrasi, dan visitasi. */
export function VerifikasiPage() {
  return (
    <RoleGate route="/pantauan/verifikasi">
      <VerifikasiContent />
    </RoleGate>
  );
}

function VerifikasiContent() {
  const { role } = useCurrentUser();
  const wilayah = useWilayah();
  const [tab, setTab] = useSessionState<TabId>(`admin/pantauan-verifikasi/${role}/tab`, "sampel");
  const aktif: TabId = TABS.includes(tab) ? tab : "sampel";

  return (
    <>
      <PageHeader
        title="Verifikasi"
        description={
          role === "ditjen"
            ? "Pantauan verifikasi sampel SAFEINDEKS oleh Kankemenag, penetapan level PRA lewat berita acara per siklus, kalibrasi verifikator, dan visitasi."
            : "Pemeriksaan sampel SAFEINDEKS, verifikasi level PRA oleh tim PRA Kankemenag, kalibrasi verifikator, dan visitasi ke pesantren."
        }
        titleBadge={<FeatureTag ids={["IX-1", "PR-4", "PR-9", "PR-10"]} />}
      />
      <CakupanNote wilayah={wilayah} />
      <Tabs value={aktif} onValueChange={(value) => setTab(value as TabId)}>
        <TabsList>
          <TabsTrigger value="sampel">Sampel SAFEINDEKS</TabsTrigger>
          <TabsTrigger value="rapor">Rapor PRA</TabsTrigger>
          <TabsTrigger value="kalibrasi">Kalibrasi</TabsTrigger>
          <TabsTrigger value="visitasi">Visitasi</TabsTrigger>
        </TabsList>
        <TabsContent value="sampel" className="space-y-4">
          <SampelTab wilayah={wilayah} />
        </TabsContent>
        <TabsContent value="rapor" className="space-y-4">
          <RaporPraTab wilayah={wilayah} />
        </TabsContent>
        <TabsContent value="kalibrasi" className="space-y-4">
          <KalibrasiTab wilayah={wilayah} />
        </TabsContent>
        <TabsContent value="visitasi" className="space-y-4">
          <VisitasiTab wilayah={wilayah} />
        </TabsContent>
      </Tabs>
    </>
  );
}
