"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckboxGroupField } from "@/components/form";
import { ArrowRightIcon, InfoIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextLink } from "@/components/ui/text-link";
import { SATGAS } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import {
  CATATAN_PENYAMPAI,
  CATATAN_PENYAMPAI_USIA,
  CONTOH_PERNYATAAN_PUBLIK,
  MATERI_ORANG_TUA,
  MATERI_SANTRI,
  MITOS_FAKTA,
  PENGANTAR_MATERI,
  PENUTUP_MATERI,
  PERIKSA_SEBELUM_BICARA,
  TANDA_AWAL_GROOMING,
  TIGA_PESAN_PUBLIK,
  type MateriMeta,
  type MateriOrangTuaId,
} from "@/lib/himayah/demo/pustaka";
import { KANAL_PESANTREN, KEBIJAKAN } from "@/lib/himayah/demo/safeguard";
import {
  KODE_ETIK,
  KOMUNIKASI_PUBLIK,
  KONTAK_NASIONAL,
  KUALIFIKASI,
  LARANGAN_PENANGANAN,
  LIMA_LANGKAH_AMAN,
  PELINDUNGAN_PELAPOR,
  PELINDUNGAN_SEGERA,
  PENDISIPLINAN_POSITIF,
  RANAH_PEMULIHAN,
  TAHAP_GROOMING,
  TANDA_PERUBAHAN,
} from "@/lib/himayah/juknis";
import { canOpen, type Role } from "@/lib/himayah/roles";
import { cn } from "@/lib/utils";

const PETUGAS = SATGAS.anggota.filter((anggota) => "penerimaLaporan" in anggota && anggota.penerimaLaporan).map((anggota) => anggota.nama);

/** Nilai token di teks materi; diambil dari data kanal pesantren supaya materi cetak selalu mutakhir. */
const TOKEN: Record<string, string> = {
  nomor: DEMO_PESANTREN.nomorPengaduan,
  petugas: PETUGAS.join(" dan "),
  kotak: KANAL_PESANTREN.kotak.map((kotak) => kotak.lokasi.toLowerCase()).join(" atau di "),
  tablet: KANAL_PESANTREN.tablet.lokasi.toLowerCase(),
  telepontren: KONTAK_NASIONAL.telepontren.kontak,
  kankemenag: DEMO_WILAYAH.kankemenag,
  pesantren: DEMO_PESANTREN.nama,
};

export function isiToken(teks: string): string {
  return teks.replace(/\{(\w+)\}/g, (asli, kunci: string) => TOKEN[kunci] ?? asli);
}

/** Kontak di kaki lembar cetak materi santri dan orang tua. */
export const KONTAK_CETAK = `Satgas PPK ${DEMO_PESANTREN.nomorPengaduan} (${PETUGAS.join(" dan ")}) · ${KONTAK_NASIONAL.sapa.title} · ${KONTAK_NASIONAL.telepontren.title} ${KONTAK_NASIONAL.telepontren.kontak} · ${KONTAK_NASIONAL.polisi.title} ${KONTAK_NASIONAL.polisi.kontak}`;

function Pengantar({ id }: { id: string }) {
  const teks = PENGANTAR_MATERI[id];
  return teks ? <p className="text-sm text-muted-foreground">{teks}</p> : null;
}

function Penutup({ id }: { id: string }) {
  const teks = PENUTUP_MATERI[id];
  return teks ? <p className="text-sm font-medium">{teks}</p> : null;
}

function DaftarBernomor({ items }: { items: { title: string; detail?: string }[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, index) => (
        <li key={item.title} className="flex gap-3">
          <span
            aria-hidden
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700"
          >
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium">{item.title}</p>
            {item.detail ? <p className="text-sm text-muted-foreground">{item.detail}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function TautanLanjut({ role, href, route, children }: { role: Role; href: string; route: Parameters<typeof canOpen>[1]; children: React.ReactNode }) {
  if (!canOpen(role, route)) return null;
  return (
    <Button asChild size="sm" variant="outline">
      <Link href={href}>
        {children}
        <ArrowRightIcon size={16} />
      </Link>
    </Button>
  );
}

function KomunikasiPublik() {
  const [periksa, setPeriksa] = useState<string[]>([]);
  const contoh = isiToken(CONTOH_PERNYATAAN_PUBLIK);
  return (
    <div className="space-y-5">
      <Pengantar id="komunikasi-publik" />
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Tujuh Ketentuan</h3>
        <DaftarBernomor items={KOMUNIKASI_PUBLIK.map((title) => ({ title }))} />
      </section>
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Tiga Pesan yang Ditegaskan</h3>
        <div className="flex flex-wrap gap-2">
          {TIGA_PESAN_PUBLIK.map((pesan) => (
            <Badge key={pesan} variant="info">
              {pesan}
            </Badge>
          ))}
        </div>
      </section>
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Contoh Pernyataan Singkat</h3>
          <CopyButton value={contoh} label="contoh pernyataan" />
        </div>
        <blockquote className="rounded-xl border border-border/60 bg-muted/30 px-4 py-3 text-sm leading-relaxed">{contoh}</blockquote>
        <p className="text-xs text-muted-foreground">Bagian dalam kurung siku diisi sesuai keadaan. Jangan menambah kronologi atau ciri korban.</p>
      </section>
      <CheckboxGroupField
        id="periksa-juru-bicara"
        label="Daftar periksa sebelum memberi keterangan"
        value={periksa}
        onChange={setPeriksa}
        options={PERIKSA_SEBELUM_BICARA.map((teks, index) => ({ value: String(index), label: isiToken(teks) }))}
        hint={`${periksa.length} dari ${PERIKSA_SEBELUM_BICARA.length} sudah dipastikan. Daftar ini tidak disimpan.`}
      />
    </div>
  );
}

function MateriSantriBody({ materi, cetak, role }: { materi: MateriMeta; cetak: boolean; role: Role }) {
  if (!materi.usia || !materi.topik) return null;
  const isi = MATERI_SANTRI[materi.usia][materi.topik];
  return (
    <div className="space-y-4">
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
        {isi.poin.map((poin) => (
          <li key={poin}>{isiToken(poin)}</li>
        ))}
      </ul>
      {isi.isianTigaOrang ? (
        <div className="space-y-3 rounded-xl border border-dashed border-border px-4 py-3">
          <p className="text-sm font-medium">Tiga Orang Dewasa yang Kupercaya</p>
          {[1, 2, 3].map((nomor) => (
            <div key={nomor} className="flex items-end gap-2 text-sm">
              <span>{nomor}.</span>
              <span className="h-6 flex-1 border-b border-dashed border-border" />
              {nomor === 3 ? <span className="text-xs text-muted-foreground">di luar pesantren</span> : null}
            </div>
          ))}
        </div>
      ) : null}
      {isi.latihan ? (
        <div className="space-y-1 rounded-xl border border-border/60 bg-muted/30 px-4 py-3 text-sm">
          <p className="font-medium">Ayo Berlatih</p>
          <p>{isi.latihan}</p>
        </div>
      ) : null}
      {cetak ? null : (
        <Alert tone="muted" size="sm" icon={InfoIcon} title="Catatan untuk penyampai (tidak ikut dicetak)">
          <ul className="list-disc space-y-1 pl-4">
            {[...CATATAN_PENYAMPAI, CATATAN_PENYAMPAI_USIA[materi.usia]].map((catatan) => (
              <li key={catatan}>{catatan}</li>
            ))}
            <li>
              Catat sesinya sebagai pelatihan kelompok Santri, paling sedikit satu kali per semester (Tabel 4.4)
              {canOpen(role, "/safeguard/pelatihan") ? (
                <>
                  {" "}
                  di <TextLink href="/safeguard/pelatihan">Pelatihan</TextLink>
                </>
              ) : null}
              .
            </li>
          </ul>
        </Alert>
      )}
    </div>
  );
}

function MateriOrangTuaBody({ materi, cetak }: { materi: MateriMeta; cetak: boolean }) {
  const isi = MATERI_ORANG_TUA[materi.id as MateriOrangTuaId];
  if (!isi) return null;
  return (
    <div className="space-y-4 text-sm leading-relaxed">
      <p>{isiToken(isi.pembuka)}</p>
      {materi.id === "ot-kebijakan" && KEBIJAKAN.status !== "ditetapkan" ? (
        <p className={cn("text-xs", cetak ? null : "rounded-lg border border-warning-border bg-warning-soft px-3 py-2 text-warning-strong")}>
          Kebijakan {DEMO_PESANTREN.nama} masih {KEBIJAKAN.versi} dan sedang ditetapkan. Ringkasan resmi dan nomor SK-nya dibagikan sesudah ditetapkan.
        </p>
      ) : null}
      {isi.bagian.map((bagian) => {
        const List = bagian.bernomor ? "ol" : "ul";
        return (
          <section key={bagian.judul} className="space-y-1.5">
            <h3 className="font-semibold">{bagian.judul}</h3>
            <List className={cn("space-y-1 pl-5", bagian.bernomor ? "list-decimal" : "list-disc")}>
              {bagian.poin.map((poin) => (
                <li key={poin}>{isiToken(poin)}</li>
              ))}
            </List>
          </section>
        );
      })}
      {isi.penutup ? <p className="font-medium">{isiToken(isi.penutup)}</p> : null}
    </div>
  );
}

/**
 * Isi satu materi pustaka. `cetak` dipakai di lembar cetak: catatan untuk penyampai, tautan, dan kontrol
 * yang hanya berguna di layar tidak ikut.
 */
export function MateriBody({ materi, role, cetak = false }: { materi: MateriMeta; role: Role; cetak?: boolean }) {
  if (materi.tab === "santri") return <MateriSantriBody materi={materi} cetak={cetak} role={role} />;
  if (materi.tab === "orang-tua") return <MateriOrangTuaBody materi={materi} cetak={cetak} />;

  switch (materi.id) {
    case "pendisiplinan-positif":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <ul className="space-y-3">
            {PENDISIPLINAN_POSITIF.map((item) => (
              <li key={item.id} className="space-y-1.5 rounded-xl border border-border/60 px-4 py-3 text-sm">
                <p className="font-semibold">{item.situasi}</p>
                <p>
                  <span className="font-medium text-danger">Dilarang: </span>
                  {item.dilarang}
                </p>
                <p>
                  <span className="font-medium text-success">Lakukan: </span>
                  {item.alternatif}
                </p>
              </li>
            ))}
          </ul>
          <Penutup id={materi.id} />
          <TautanLanjut role={role} href="/safeguard/tata-tertib" route="/safeguard/tata-tertib">
            Buka Tata Tertib
          </TautanLanjut>
        </div>
      );
    case "tanda-perubahan":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <DaftarBernomor items={TANDA_PERUBAHAN} />
          <Penutup id={materi.id} />
          <TautanLanjut role={role} href="/safelapor/catat" route="/safelapor/catat">
            {role === "personel" ? "Teruskan laporan" : "Catat laporan"}
          </TautanLanjut>
        </div>
      );
    case "grooming":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <DaftarBernomor items={TAHAP_GROOMING} />
          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold">Tanda Awal yang Perlu Ditindaklanjuti</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {TANDA_AWAL_GROOMING.map((tanda) => (
                <li key={tanda}>{tanda}</li>
              ))}
            </ul>
          </section>
          <Penutup id={materi.id} />
        </div>
      );
    case "lima-langkah":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <DaftarBernomor items={LIMA_LANGKAH_AMAN} />
          <TautanLanjut role={role} href="/safelapor/catat" route="/safelapor/catat">
            {role === "personel" ? "Teruskan laporan" : "Catat laporan"}
          </TautanLanjut>
        </div>
      );
    case "kode-etik":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <ul className="space-y-3">
            {KODE_ETIK.map((item) => (
              <li key={item.id} className="space-y-1.5 rounded-xl border border-border/60 px-4 py-3 text-sm">
                <p className="font-semibold">{item.aspek}</p>
                <p>
                  <span className="font-medium text-success">Wajib: </span>
                  {item.wajib}
                </p>
                <p>
                  <span className="font-medium text-danger">Dilarang: </span>
                  {item.dilarang}
                </p>
              </li>
            ))}
          </ul>
          <TautanLanjut role={role} href="/safeguard/kode-etik" route="/safeguard/kode-etik">
            {role === "personel" || role === "anggota_satgas" ? "Buka Pakta Saya" : "Buka Kode Etik"}
          </TautanLanjut>
        </div>
      );
    case "mitos-fakta":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <ul className="space-y-3">
            {MITOS_FAKTA.map((item) => (
              <li key={item.mitos} className="space-y-1.5 rounded-xl border border-border/60 px-4 py-3 text-sm">
                <p>
                  <Badge variant="danger" className="mr-2">
                    Mitos
                  </Badge>
                  {item.mitos}
                </p>
                <p>
                  <Badge variant="success" className="mr-2">
                    Fakta
                  </Badge>
                  {item.fakta}
                </p>
              </li>
            ))}
          </ul>
        </div>
      );
    case "pelindungan-segera":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <DaftarBernomor items={PELINDUNGAN_SEGERA} />
          <Penutup id={materi.id} />
        </div>
      );
    case "kualifikasi":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <ul className="space-y-3">
            {KUALIFIKASI.map((item) => (
              <li key={item.id} className="space-y-1.5 rounded-xl border border-border/60 px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{item.title}</p>
                  {item.berat ? <Badge variant="danger">Berat</Badge> : <Badge variant="muted">Tidak berat</Badge>}
                </div>
                <p className="text-muted-foreground">Contoh: {item.contoh}</p>
                <p>Jalur: {item.jalur}</p>
              </li>
            ))}
          </ul>
        </div>
      );
    case "larangan-penanganan":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <DaftarBernomor items={LARANGAN_PENANGANAN.map((title) => ({ title }))} />
        </div>
      );
    case "pelindungan-pelapor":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <DaftarBernomor items={PELINDUNGAN_PELAPOR} />
        </div>
      );
    case "komunikasi-publik":
      return <KomunikasiPublik />;
    case "pemulihan":
      return (
        <div className="space-y-4">
          <Pengantar id={materi.id} />
          <ul className="space-y-3">
            {RANAH_PEMULIHAN.map((item) => (
              <li key={item.id} className="space-y-1 rounded-xl border border-border/60 px-4 py-3 text-sm">
                <p className="font-semibold">{item.title}</p>
                <p>{item.layanan}</p>
                <p className="text-xs text-muted-foreground">Penanggung jawab: {item.penanggungJawab}</p>
              </li>
            ))}
          </ul>
        </div>
      );
    default:
      return null;
  }
}
