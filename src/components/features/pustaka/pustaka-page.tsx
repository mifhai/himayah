"use client";

import { useState } from "react";
import {
  BookOpenIcon,
  ClipboardIcon,
  CommentIcon,
  ComputerIcon,
  EyeIcon,
  FileCheckIcon,
  FileTextIcon,
  HeartIcon,
  HelpCircleIcon,
  InfoIcon,
  LockIcon,
  MicIcon,
  PhoneIcon,
  PrinterIcon,
  SearchIcon,
  ShieldCheckIcon,
  UsersIcon,
  WarningIcon,
  XCircleIcon,
  type IconComponent,
} from "@/components/icons";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { KONTAK_CETAK, MateriBody } from "@/components/features/pustaka/materi-body";
import { cetakSekarang, PrintSheet } from "@/components/features/pustaka/print-sheet";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";
import { SectionHeader } from "@/components/ui/section-header";
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextLink } from "@/components/ui/text-link";
import { useSessionState } from "@/components/ui/use-session-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import {
  KELOMPOK_USIA,
  MATERI_PUSTAKA,
  PUSTAKA_TAB_LABEL,
  PUSTAKA_TABS,
  type KelompokUsiaId,
  type MateriMeta,
  type PustakaTab,
  type TopikSantriId,
} from "@/lib/himayah/demo/pustaka";
import { canOpen, type Role } from "@/lib/himayah/roles";
import { formatNumber } from "@/lib/formatters";

const ICON_MATERI: Record<string, IconComponent> = {
  "pendisiplinan-positif": HeartIcon,
  "tanda-perubahan": EyeIcon,
  grooming: WarningIcon,
  "lima-langkah": CommentIcon,
  "kode-etik": FileCheckIcon,
  "mitos-fakta": HelpCircleIcon,
  "pelindungan-segera": ShieldCheckIcon,
  kualifikasi: ClipboardIcon,
  "larangan-penanganan": XCircleIcon,
  "pelindungan-pelapor": LockIcon,
  "komunikasi-publik": MicIcon,
  pemulihan: HeartIcon,
  "ot-kebijakan": FileTextIcon,
  "ot-tanda-perubahan": EyeIcon,
  "ot-kanal": PhoneIcon,
  "ot-berbicara": CommentIcon,
};

const ICON_TOPIK: Record<TopikSantriId, IconComponent> = {
  "hak-tubuh": ShieldCheckIcon,
  "berkata-tidak": XCircleIcon,
  "tiga-orang": UsersIcon,
  digital: ComputerIcon,
  melapor: PhoneIcon,
};

const KETERANGAN_TAB: Record<PustakaTab, string> = {
  personel: "Pegangan sehari-hari seluruh orang dewasa di pesantren, termasuk tenaga pendukung dan pihak ketiga.",
  satgas: "Pegangan Satgas PPK dan pimpinan saat menangani laporan, termasuk panduan juru bicara.",
  santri: "Materi singkat sesuai usia untuk disampaikan pengasuh atau ustadz; bisa dicetak per materi atau per kelompok usia.",
  "orang-tua": "Materi untuk wali santri; bisa dicetak dan dibagikan di pertemuan wali atau saat penerimaan santri baru.",
};

type CetakTarget = { kind: "materi"; id: string } | { kind: "usia"; usia: KelompokUsiaId } | { kind: "orang-tua" } | null;

function tabAwal(role: Role): PustakaTab {
  return role === "ketua_satgas" || role === "anggota_satgas" ? "satgas" : "personel";
}

function cocok(materi: MateriMeta, kata: string): boolean {
  if (!kata) return true;
  return `${materi.title} ${materi.kataKunci ?? ""}`.toLowerCase().includes(kata);
}

function iconMateri(materi: MateriMeta): IconComponent {
  if (materi.topik) return ICON_TOPIK[materi.topik];
  return ICON_MATERI[materi.id] ?? BookOpenIcon;
}

function MateriCard({ materi, onBuka }: { materi: MateriMeta; onBuka: (materi: MateriMeta) => void }) {
  return (
    <Card className="flex flex-col">
      <CardHeading icon={iconMateri(materi)} title={materi.title} description={materi.ringkas} />
      <CardContent className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">Juknis {materi.sumber}</span>
        <div className="flex items-center gap-2">
          {materi.cetak ? <Badge variant="muted">Bisa dicetak</Badge> : null}
          <Button size="sm" variant="outline" onClick={() => onBuka(materi)} aria-label={`Buka materi ${materi.title}`}>
            Buka
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function GridMateri({ items, onBuka }: { items: MateriMeta[]; onBuka: (materi: MateriMeta) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((materi) => (
        <MateriCard key={materi.id} materi={materi} onBuka={onBuka} />
      ))}
    </div>
  );
}

function subjudulMateri(materi: MateriMeta): string {
  const usia = materi.usia ? KELOMPOK_USIA.find((item) => item.id === materi.usia)?.label : undefined;
  return [PUSTAKA_TAB_LABEL[materi.tab], usia, `Juknis ${materi.sumber}`].filter(Boolean).join(" · ");
}

function LembarCetak({ target, role }: { target: NonNullable<CetakTarget>; role: Role }) {
  if (target.kind === "materi") {
    const materi = MATERI_PUSTAKA.find((item) => item.id === target.id);
    if (!materi) return null;
    return (
      <PrintSheet title={materi.title} subtitle={subjudulMateri(materi)} footer={KONTAK_CETAK}>
        <MateriBody materi={materi} role={role} cetak />
      </PrintSheet>
    );
  }
  const daftar =
    target.kind === "usia"
      ? MATERI_PUSTAKA.filter((item) => item.tab === "santri" && item.usia === target.usia)
      : MATERI_PUSTAKA.filter((item) => item.tab === "orang-tua");
  const label = target.kind === "usia" ? KELOMPOK_USIA.find((item) => item.id === target.usia)?.label : undefined;
  return (
    <PrintSheet
      title={target.kind === "usia" ? `Materi Santri ${label}` : "Materi untuk Orang Tua dan Wali"}
      subtitle={`${daftar.length} materi · ${DEMO_PESANTREN.nama}`}
      footer={KONTAK_CETAK}
    >
      {daftar.map((materi) => (
        <section key={materi.id} className="space-y-2 break-inside-avoid pt-2">
          <h2 className="text-base font-bold">{materi.title}</h2>
          <MateriBody materi={materi} role={role} cetak />
        </section>
      ))}
    </PrintSheet>
  );
}

function PustakaIsi() {
  const { role } = useCurrentUser();
  const [tabDipilih, setTabDipilih] = useSessionState<PustakaTab | null>("himayah/pustaka/tab", null);
  const [cari, setCari] = useState("");
  // Id tetap disimpan sesudah laci ditutup, supaya isinya tidak hilang selama animasi tutup.
  const [laci, setLaci] = useState<{ id: string; open: boolean } | null>(null);
  const [cetak, setCetak] = useState<CetakTarget>(null);

  const tab = tabDipilih ?? tabAwal(role);
  const kata = cari.trim().toLowerCase();
  const hasil = MATERI_PUSTAKA.filter((materi) => cocok(materi, kata));
  const perTab = Object.fromEntries(PUSTAKA_TABS.map((id) => [id, hasil.filter((materi) => materi.tab === id)])) as Record<PustakaTab, MateriMeta[]>;
  const tabLain = PUSTAKA_TABS.filter((id) => id !== tab && perTab[id].length > 0);
  const terbuka = MATERI_PUSTAKA.find((materi) => materi.id === laci?.id);
  const usiaJumlah = (label: string) => DEMO_PESANTREN.usia.find((item) => item.label === label)?.jumlah;
  const diAtas18 = DEMO_PESANTREN.usia.find((item) => item.label.startsWith("Di atas"))?.jumlah ?? 0;

  const buka = (materi: MateriMeta) => setLaci({ id: materi.id, open: true });
  const cetakTarget = (target: NonNullable<CetakTarget>) => cetakSekarang(() => setCetak(target));

  const kosong = (id: PustakaTab) => (
    <Card>
      <EmptyState
        icon={SearchIcon}
        title={`Tidak ada materi "${cari.trim()}" di tab ini`}
        className="p-8"
        action={
          <div className="flex flex-wrap justify-center gap-2">
            {tabLain.map((lain) => (
              <Button key={lain} size="sm" variant="outline" onClick={() => setTabDipilih(lain)}>
                {perTab[lain].length} di {PUSTAKA_TAB_LABEL[lain]}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => setCari("")}>
              Hapus pencarian
            </Button>
          </div>
        }
      >
        {tabLain.length ? "Materi yang cocok ada di tab lain." : `Coba kata lain, mis. judul materi ${PUSTAKA_TAB_LABEL[id].toLowerCase()}.`}
      </EmptyState>
    </Card>
  );

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="Pustaka Panduan"
          description="Panduan ringkas dari juknis untuk personel, Satgas, santri, dan orang tua. Materi santri dan orang tua bisa dicetak."
          titleBadge={<FeatureTag ids={["GD-9", "GD-11", "LP-21"]} />}
        />

        <SearchInput value={cari} onChange={setCari} label="Cari judul materi" placeholder="Cari judul materi, mis. grooming atau juru bicara…" className="max-w-xl" />

        <Tabs value={tab} onValueChange={(next) => setTabDipilih(next as PustakaTab)}>
          <TabsList aria-label="Kelompok pembaca">
            {PUSTAKA_TABS.map((id) => (
              <TabsTrigger key={id} value={id}>
                {PUSTAKA_TAB_LABEL[id]}
                <TabsCount count={perTab[id].length} />
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="personel" className="space-y-4">
            <p className="text-sm text-muted-foreground">{KETERANGAN_TAB.personel}</p>
            {perTab.personel.length ? <GridMateri items={perTab.personel} onBuka={buka} /> : kosong("personel")}
          </TabsContent>

          <TabsContent value="satgas" className="space-y-4">
            <p className="text-sm text-muted-foreground">{KETERANGAN_TAB.satgas}</p>
            {perTab.satgas.length ? <GridMateri items={perTab.satgas} onBuka={buka} /> : kosong("satgas")}
          </TabsContent>

          <TabsContent value="santri" className="space-y-6">
            <Alert tone="info" icon={InfoIcon} title="Disampaikan terintegrasi dalam pembelajaran">
              <p>
                {KETERANGAN_TAB.santri} Paling sedikit satu kali per semester dan dibedakan menurut usia (juknis Tabel 4.4). Santri tidak punya
                akun HIMAYAH. {diAtas18 ? `${formatNumber(diAtas18)} santri di atas 18 tahun memakai materi 16–18 tahun.` : ""}
              </p>
            </Alert>
            {perTab.santri.length === 0
              ? kosong("santri")
              : KELOMPOK_USIA.map((usia) => {
                  const items = perTab.santri.filter((materi) => materi.usia === usia.id);
                  if (items.length === 0) return null;
                  const jumlah = usiaJumlah(usia.label);
                  return (
                    <section key={usia.id} className="space-y-3" aria-label={`Materi santri ${usia.label}`}>
                      <SectionHeader
                        title={`Usia ${usia.label.replace("tahun", "Tahun")}`}
                        description={jumlah ? `${formatNumber(jumlah)} santri di pesantren ini` : undefined}
                        count={items.length}
                        actions={
                          <Button size="sm" variant="outline" onClick={() => cetakTarget({ kind: "usia", usia: usia.id })}>
                            <PrinterIcon size={16} />
                            Cetak lembar {usia.label}
                          </Button>
                        }
                      />
                      <GridMateri items={items} onBuka={buka} />
                    </section>
                  );
                })}
          </TabsContent>

          <TabsContent value="orang-tua" className="space-y-4">
            <Alert
              tone="info"
              icon={InfoIcon}
              title="Orang tua tidak punya akun HIMAYAH"
              action={
                <Button size="sm" variant="outline" onClick={() => cetakTarget({ kind: "orang-tua" })}>
                  <PrinterIcon size={16} />
                  Cetak semua
                </Button>
              }
            >
              <p>
                {KETERANGAN_TAB["orang-tua"]}
                {canOpen(role, "/safeguard/orang-tua") ? (
                  <>
                    {" "}
                    Penerimaan kebijakan dan pertemuan wali dicatat di <TextLink href="/safeguard/orang-tua">Orang Tua</TextLink>.
                  </>
                ) : null}
              </p>
            </Alert>
            {perTab["orang-tua"].length ? <GridMateri items={perTab["orang-tua"]} onBuka={buka} /> : kosong("orang-tua")}
          </TabsContent>
        </Tabs>
      </div>

      <DetailDrawer
        open={!!laci?.open && !!terbuka}
        onOpenChange={(open) => {
          if (!open) setLaci((prev) => (prev ? { ...prev, open: false } : prev));
        }}
        title={terbuka?.title ?? "Materi"}
      >
        {terbuka ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">{subjudulMateri(terbuka)}</p>
              {terbuka.cetak ? (
                <Button size="sm" variant="outline" onClick={() => cetakTarget({ kind: "materi", id: terbuka.id })}>
                  <PrinterIcon size={16} />
                  Cetak
                </Button>
              ) : null}
            </div>
            <p className="text-sm font-medium">{terbuka.ringkas}</p>
            <MateriBody materi={terbuka} role={role} />
          </div>
        ) : null}
      </DetailDrawer>

      {cetak ? <LembarCetak target={cetak} role={role} /> : null}
    </>
  );
}

/** Halaman Pustaka Panduan (GD-9, GD-11, LP-21): terbuka untuk semua peran. */
export function PustakaPage() {
  return (
    <RoleGate route="/pustaka">
      <PustakaIsi />
    </RoleGate>
  );
}
