"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ClockIcon, CommentIcon, EyeIcon, EyeOffIcon, FileTextIcon, LockIcon, SendIcon, UsersIcon } from "@/components/icons";
import { ConfidentialNotice, JuknisRef } from "@/components/features/himayah/confidential-notice";
import { DeadlineBadge, DueBadge } from "@/components/features/himayah/deadline-badge";
import { RadioField, TextAreaField } from "@/components/form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { InfoRow } from "@/components/ui/info-row";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { useCurrentUser } from "@/lib/auth/current-user";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import {
  CASE_STATUS_LABEL,
  CASE_STATUS_TONE,
  CHANNEL_LABEL,
  PELAPOR_LABEL,
  TERLAPOR_LABEL,
  computeStages,
  currentStage,
  obligationsOf,
  type CaseRecord,
  type StageDeadline,
} from "@/lib/himayah/cases";
import { ACCESS_ACTION_LABEL, logAccess, updateCase, useAccessLog, type AccessLogEntry } from "@/lib/himayah/demo-store";
import { SATGAS } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { BENTUK_KEKERASAN, KUALIFIKASI, type KualifikasiId } from "@/lib/himayah/juknis";
import { addWorkdays } from "@/lib/himayah/workdays";
import { formatDateId } from "@/lib/formatters";
import type { LaporanLangsung } from "@/components/features/pantauan/data-hooks";
import { awalKecil } from "@/components/features/pantauan/model";
import { idBaru, updatePantauan, usePantauan, type CatatanPetugas } from "@/components/features/pantauan/pantauan-store";

const BATAS_CATATAN = 1000;
const BATAS_ALASAN = 300;

/** Pihak di pesantren yang diajak berkoordinasi, tanpa membuka identitas pelapor. */
export function mitraKoordinasi(item: LaporanLangsung): { kepada: string; catatan: string } {
  const nama = item.pesantren?.nama ?? "pesantren";
  const terlapor = item.record.terlapor.kedudukan;
  if (terlapor === "pimpinan") {
    // Data Satgas contoh hanya ada untuk PP Darul Hikmah.
    const ketua = item.record.pesantrenId === DEMO_PESANTREN.id ? SATGAS.anggota.find((member) => member.jabatan === "ketua") : undefined;
    return {
      kepada: `Ketua Satgas ${nama}${ketua ? ` (${ketua.nama})` : ""}`,
      catatan: "Terlapor pimpinan: kasus tersembunyi dari pimpinan. Anggota Satgas yang berkeluarga dengan terlapor sudah dikeluarkan otomatis.",
    };
  }
  if (terlapor === "ketua_satgas") {
    return { kepada: `Pimpinan ${nama}`, catatan: "Ketua Satgas adalah terlapor, jadi kasus dipegang pimpinan pesantren bersama petugas Kankemenag." };
  }
  if (!item.pesantren?.satgas) {
    return { kepada: `Pimpinan ${nama}`, catatan: "Pesantren belum membentuk Satgas; koordinasi lewat pimpinan pesantren tanpa membuka identitas pelapor." };
  }
  if (item.record.channel === "kankemenag") {
    return {
      kepada: `Ketua Satgas ${nama}`,
      catatan: "Pelapor memilih langsung ke Kankemenag. Libatkan Satgas hanya bila perlu, tanpa membuka identitas pelapor dan tanpa nomor register.",
    };
  }
  return { kepada: `Ketua Satgas ${nama}`, catatan: "Koordinasi penanganan tanpa membuka identitas pelapor." };
}

function terapkan(item: LaporanLangsung, patch: Partial<CaseRecord>) {
  if (item.lokal) {
    updatePantauan((current) => ({
      ...current,
      kasusLokal: { ...current.kasusLokal, [item.record.id]: { ...current.kasusLokal[item.record.id], ...patch } },
    }));
  } else {
    updateCase(item.record.id, patch);
  }
}

/**
 * Mencatat jejak akses. Kasus yang juga ada di register pesantren dicatat di jejak akses bersama; kasus yang
 * hanya ada di register Kankemenag dicatat terpisah, supaya pesantren tidak tahu laporannya ada.
 */
export function catatAkses(item: LaporanLangsung, entry: Omit<AccessLogEntry, "id" | "at" | "caseId">) {
  if (item.milikKankemenag) {
    updatePantauan((current) => ({
      ...current,
      aksesLokal: [{ ...entry, caseId: item.record.id, id: idBaru("akses"), at: DEMO_NOW_ISO }, ...current.aksesLokal],
    }));
  } else {
    logAccess({ ...entry, caseId: item.record.id });
  }
}

const TAHAP_STATE_TONE: Record<StageDeadline["state"], "success" | "muted" | "info" | "warning"> = {
  selesai: "success",
  dilewati: "muted",
  berjalan: "info",
  menunggu: "muted",
};

export function LaporanLangsungDrawer({ item, onClose }: { item: LaporanLangsung | null; onClose: () => void }) {
  return (
    <DetailDrawer open={!!item} onOpenChange={(open) => (open ? undefined : onClose())} title={item ? `Laporan ${item.nomor}` : "Laporan langsung"}>
      {item ? <IsiLaporan key={item.record.id} item={item} /> : null}
    </DetailDrawer>
  );
}

function IsiLaporan({ item }: { item: LaporanLangsung }) {
  const { name, role } = useCurrentUser();
  const record = item.record;
  const [identitas, setIdentitas] = useState(false);
  const [mintaAlasan, setMintaAlasan] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [konfirmasi, setKonfirmasi] = useState<{ jenis: "mulai" | "selesai" | "perpanjang"; stage: StageDeadline } | null>(null);
  const [catatanTahap, setCatatanTahap] = useState("");
  const [kualifikasi, setKualifikasi] = useState<KualifikasiId | "">("");
  const [kirimKanwil, setKirimKanwil] = useState(false);
  const [koordinasi, setKoordinasi] = useState("");
  const [catatan, setCatatan] = useState("");
  const store = usePantauan();
  const sharedLog = useAccessLog();

  const stages = computeStages(record, item.kalender.calendar);
  const current = currentStage(stages);
  const obligations = obligationsOf(record, item.kalender.calendar);
  const mitra = mitraKoordinasi(item);
  const riwayat = store.catatan[record.id] ?? [];
  const akses = (item.milikKankemenag ? store.aksesLokal : sharedLog).filter((entry) => entry.caseId === record.id).slice(0, 5);

  const bukaIdentitas = () => {
    catatAkses(item, { actorName: name, actorRole: role, action: "buka-identitas", reason: alasan.trim() });
    setIdentitas(true);
    setMintaAlasan(false);
    setAlasan("");
    toast.success("Identitas dibuka dan tercatat di jejak akses.");
  };

  const jalankanTahap = () => {
    if (!konfirmasi) return;
    const { jenis, stage } = konfirmasi;
    const id = stage.def.id;
    const progress = record.stages[id] ?? {};
    const patch: Partial<CaseRecord> = {};
    if (jenis === "mulai") {
      patch.stages = { ...record.stages, [id]: { ...progress, startedAt: DEMO_NOW_ISO, note: catatanTahap.trim() || progress.note } };
      if (record.status === "baru") patch.status = "ditangani";
    }
    if (jenis === "selesai") {
      if (id === "asesmen" && !kualifikasi) {
        toast.error("Pilih kualifikasi peristiwa dulu.");
        return;
      }
      patch.stages = {
        ...record.stages,
        [id]: { ...progress, startedAt: progress.startedAt ?? DEMO_NOW_ISO, completedAt: DEMO_NOW_ISO, note: catatanTahap.trim() || progress.note },
      };
      if (id === "asesmen" && kualifikasi) patch.kualifikasi = kualifikasi;
      if (record.status === "baru") patch.status = "ditangani";
      if (id === "keputusan") patch.status = "pemulihan";
      if (id === "pelaporan") {
        patch.status = "selesai";
        patch.closedAt = DEMO_NOW_ISO;
      }
    }
    if (jenis === "perpanjang") {
      const rule = stage.def.rule;
      const start = rule.kind === "hari-kerja" ? record.stages[rule.after]?.completedAt : undefined;
      if (!start || rule.kind !== "hari-kerja" || !catatanTahap.trim()) {
        toast.error("Tulis alasan perpanjangan dulu.");
        return;
      }
      patch.stages = {
        ...record.stages,
        [id]: { ...progress, extendedTo: addWorkdays(start, rule.days * 2, item.kalender.calendar), extensionReason: catatanTahap.trim() },
      };
    }
    terapkan(item, patch);
    catatAkses(item, { actorName: name, actorRole: role, action: "ubah" });
    toast.success(
      jenis === "mulai"
        ? `${stage.def.title} dimulai.`
        : jenis === "selesai"
          ? `${stage.def.title} ditandai selesai.`
          : `Batas ${awalKecil(stage.def.title)} diperpanjang satu kali.`
    );
    setKonfirmasi(null);
    setCatatanTahap("");
    setKualifikasi("");
  };

  const tambahCatatan = (jenis: CatatanPetugas["jenis"], teks: string) => {
    const entry: CatatanPetugas = { id: idBaru("catatan"), at: DEMO_NOW_ISO, oleh: name, jenis, teks: teks.trim(), kepada: jenis === "koordinasi" ? mitra.kepada : undefined };
    updatePantauan((state) => ({ ...state, catatan: { ...state.catatan, [record.id]: [entry, ...(state.catatan[record.id] ?? [])] } }));
  };

  const kirimLaporanKanwil = () => {
    terapkan(item, { laporanBerat: { ...record.laporanBerat, kejadianSentAt: DEMO_NOW_ISO } });
    catatAkses(item, { actorName: name, actorRole: role, action: "kirim-laporan", reason: "Laporan kejadian kasus berat ke Kanwil" });
    setKirimKanwil(false);
    toast.success(`Laporan kejadian ${item.nomor} dikirim ke ${DEMO_WILAYAH.kanwil}.`, { description: "Isinya hanya nomor kasus, inisial, kualifikasi, tindakan, dan rujukan." });
  };

  const timeline: TimelineItem[] = riwayat.map((entry) => ({
    id: entry.id,
    icon: entry.jenis === "koordinasi" ? SendIcon : CommentIcon,
    tone: entry.jenis === "koordinasi" ? "info" : "muted",
    title: entry.jenis === "koordinasi" ? `Koordinasi ke ${entry.kepada ?? "pesantren"}` : "Catatan petugas",
    meta: `${entry.oleh} · ${formatDateId(entry.at, true)}`,
    note: entry.teks,
  }));

  return (
    <div className="space-y-6">
      <ConfidentialNotice />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={CASE_STATUS_TONE[record.status]}>{CASE_STATUS_LABEL[record.status]}</Badge>
          <Badge variant="severe">{item.jalur}</Badge>
          {item.nomorPesantren ? <Badge variant="muted">Nomor kasus pesantren {item.nomorPesantren}</Badge> : <Badge variant="muted">Hanya di register Kankemenag</Badge>}
          {record.petugasDiinginkan ? <Badge variant="info">Pelapor ingin dihubungi petugas {record.petugasDiinginkan === "P" ? "perempuan" : "laki-laki"}</Badge> : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <InfoRow label="Pesantren" value={item.pesantren?.nama ?? "—"} helper={item.pesantren ? `Kec. ${item.pesantren.kecamatan}, ${item.pesantren.kabko}` : undefined} />
          <InfoRow label="Diterima" value={formatDateId(record.receivedAt, true)} helper={record.receivedBy === CHANNEL_LABEL[record.channel] ? record.receivedBy : `${CHANNEL_LABEL[record.channel]} · ${record.receivedBy}`} />
          <InfoRow label="Bentuk" value={record.bentuk.map((id) => BENTUK_KEKERASAN.find((item) => item.id === id)?.title ?? id).join(", ")} />
          <InfoRow label="Kualifikasi" value={record.kualifikasi ? (KUALIFIKASI.find((k) => k.id === record.kualifikasi)?.title ?? record.kualifikasi) : "Belum diasesmen"} />
        </div>
        <InfoRow label="Ringkasan Tersamar" value={record.ringkasan} boxed />
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Identitas dan Uraian</h3>
          {identitas ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setIdentitas(false)}>
              <EyeOffIcon size={16} />
              Tutup identitas
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={() => setMintaAlasan(true)}>
              <EyeIcon size={16} />
              Buka identitas
            </Button>
          )}
        </div>
        {identitas ? (
          <div className="space-y-3 rounded-xl border border-severe-border bg-severe-soft/40 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow
                label="Pelapor"
                value={record.anonim ? "Anonim" : (record.pelapor.nama ?? PELAPOR_LABEL[record.pelapor.kedudukan])}
                helper={`${PELAPOR_LABEL[record.pelapor.kedudukan]}${record.pelapor.kontak ? ` · ${record.pelapor.kontak}` : ""}`}
              />
              <InfoRow
                label="Korban"
                value={record.korban.inisial}
                helper={[record.korban.usia ? `${record.korban.usia} tahun` : null, record.korban.jenisKelamin === "L" ? "laki-laki" : "perempuan", record.korban.kelas, record.korban.asrama]
                  .filter(Boolean)
                  .join(" · ")}
              />
              <InfoRow label="Terlapor" value={record.terlapor.inisial} helper={TERLAPOR_LABEL[record.terlapor.kedudukan]} />
              <InfoRow label="Tempat dan Waktu" value={record.tempat ?? "—"} helper={record.waktuKejadian} />
            </div>
            <InfoRow label="Uraian dengan Kata-kata Pelapor" value={<span className="font-normal">{record.uraian}</span>} />
            {record.kehendakKorban ? <InfoRow label="Kehendak Korban" value={record.kehendakKorban} /> : null}
          </div>
        ) : (
          <Alert
            tone="muted"
            icon={LockIcon}
            size="sm"
            description="Identitas pelapor, korban, dan terlapor serta uraiannya hanya untuk petugas yang menangani kasus ini. Buka dengan alasan; setiap pembukaan tercatat."
          />
        )}
      </section>

      <section className="space-y-3">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold">Alur dan Tenggat</h3>
          <p className="text-xs text-muted-foreground">
            Tenggat sama dengan Satgas (keputusan 2) · {item.kalender.label} · <JuknisRef>Tabel 5.2</JuknisRef>
          </p>
        </div>
        <ol className="divide-y divide-border/60 rounded-xl border border-border/60">
          {stages.map((stage, index) => {
            const isCurrent = current?.def.id === stage.def.id;
            const bisaPerpanjang = stage.def.rule.kind === "hari-kerja" && stage.def.rule.extendable && !stage.extended && stage.state === "berjalan" && !!stage.dueAt;
            return (
              <li key={stage.def.id} className={isCurrent ? "space-y-2 bg-primary-50/50 px-3 py-2.5" : "space-y-2 px-3 py-2.5"}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {index + 1}. {stage.def.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {stage.def.actor} · {stage.def.tenggat}
                      {stage.doneAt ? ` · selesai ${formatDateId(stage.doneAt, true)}` : stage.dueAt && stage.state !== "dilewati" ? ` · batas ${formatDateId(stage.dueAt, true)}` : ""}
                      {stage.progressNote ? ` · ${stage.progressNote}` : ""}
                    </p>
                  </div>
                  {stage.state === "berjalan" || stage.state === "menunggu" ? (
                    <DeadlineBadge stage={stage} />
                  ) : (
                    <Badge variant={TAHAP_STATE_TONE[stage.state]}>{stage.state === "selesai" ? "Selesai" : "Tidak diperlukan"}</Badge>
                  )}
                </div>
                {isCurrent ? (
                  <div className="flex flex-wrap gap-2">
                    {stage.def.id === "pelindungan" && !record.stages.pelindungan?.startedAt ? (
                      <Button type="button" size="sm" onClick={() => setKonfirmasi({ jenis: "mulai", stage })}>
                        <ClockIcon size={16} />
                        Mulai pelindungan segera
                      </Button>
                    ) : null}
                    <Button type="button" size="sm" variant="outline" onClick={() => setKonfirmasi({ jenis: "selesai", stage })}>
                      Tandai selesai
                    </Button>
                    {bisaPerpanjang ? (
                      <Button type="button" size="sm" variant="ghost" onClick={() => setKonfirmasi({ jenis: "perpanjang", stage })}>
                        Perpanjang sekali
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      {obligations.length ? (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Laporan Wajib ke Kanwil</h3>
          <ul className="space-y-2">
            {obligations.map((obligation) => (
              <li key={obligation.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{obligation.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {obligation.dasar} · batas {formatDateId(obligation.dueAt, true)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <DueBadge dueAt={obligation.dueAt} doneAt={obligation.sentAt} />
                  {item.milikKankemenag && obligation.id === "kejadian" && !obligation.sentAt ? (
                    <Button type="button" size="sm" onClick={() => setKirimKanwil(true)}>
                      Kirim ke Kanwil
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          {item.milikKankemenag ? (
            <p className="text-xs text-muted-foreground">Kasus ini hanya ada di register Kankemenag, jadi laporannya dikirim petugas Kankemenag.</p>
          ) : (
            <p className="text-xs text-muted-foreground">Kasus ini juga ada di register pesantren; laporannya dikirim dari pesantren.</p>
          )}
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="space-y-0.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <UsersIcon size={16} className="text-muted-foreground" />
            Koordinasi dengan Pesantren
          </h3>
          <p className="text-xs text-muted-foreground">
            Dengan {mitra.kepada}. {mitra.catatan}
          </p>
        </div>
        <TextAreaField
          id={`koordinasi-${record.id}`}
          label="Catatan koordinasi"
          value={koordinasi}
          onChange={setKoordinasi}
          maxLength={BATAS_CATATAN}
          rows={3}
          hint="Terkirim ke HIMAYAH penerima; notifikasi WhatsApp hanya berisi ajakan membuka aplikasi, tanpa nomor atau rincian kasus."
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            if (!koordinasi.trim()) {
              toast.error("Tulis catatan koordinasi dulu.");
              return;
            }
            tambahCatatan("koordinasi", koordinasi);
            setKoordinasi("");
            toast.success(`Catatan koordinasi terkirim ke ${mitra.kepada}.`);
          }}
        >
          <SendIcon size={16} />
          Kirim catatan koordinasi
        </Button>
      </section>

      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <FileTextIcon size={16} className="text-muted-foreground" />
          Catatan Petugas
        </h3>
        <TextAreaField id={`catatan-${record.id}`} label="Catatan baru" value={catatan} onChange={setCatatan} maxLength={BATAS_CATATAN} rows={3} hint="Hanya terbaca petugas laporan langsung yang menangani kasus ini." />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            if (!catatan.trim()) {
              toast.error("Tulis catatan dulu.");
              return;
            }
            tambahCatatan("catatan", catatan);
            setCatatan("");
            toast.success("Catatan disimpan.");
          }}
        >
          Simpan catatan
        </Button>
        {timeline.length ? <Timeline items={timeline} /> : <p className="text-xs text-muted-foreground">Belum ada catatan atau koordinasi.</p>}
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Jejak Akses Kasus Ini</h3>
        {akses.length ? (
          <ul className="space-y-1 text-xs text-muted-foreground">
            {akses.map((entry) => (
              <li key={entry.id}>
                {formatDateId(entry.at, true)} · {entry.actorName} · {ACCESS_ACTION_LABEL[entry.action]}
                {entry.reason ? ` · alasan: ${entry.reason}` : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">Belum ada pembukaan tercatat.</p>
        )}
      </section>

      <ConfirmDialog
        open={mintaAlasan}
        onOpenChange={(open) => {
          setMintaAlasan(open);
          if (!open) setAlasan("");
        }}
        title="Buka identitas?"
        description={`Identitas pelapor, korban, dan terlapor ${item.nomor} akan tampil dan pembukaannya tercatat dengan alasan Anda. Membuka data di luar kewenangan adalah pelanggaran berat (juknis Bab VIII D6).`}
        confirmLabel="Buka identitas"
        disabled={!alasan.trim()}
        onConfirm={bukaIdentitas}
      >
        <TextAreaField id={`alasan-${record.id}`} label="Alasan membuka" value={alasan} onChange={setAlasan} required maxLength={BATAS_ALASAN} rows={2} placeholder="Mis. menghubungi orang tua korban untuk pelindungan segera" />
      </ConfirmDialog>

      <ConfirmDialog
        open={!!konfirmasi}
        onOpenChange={(open) => {
          if (open) return;
          setKonfirmasi(null);
          setCatatanTahap("");
          setKualifikasi("");
        }}
        title={
          konfirmasi?.jenis === "mulai"
            ? "Mulai pelindungan segera?"
            : konfirmasi?.jenis === "perpanjang"
              ? `Perpanjang ${awalKecil(konfirmasi.stage.def.title)}?`
              : `Tandai ${konfirmasi ? awalKecil(konfirmasi.stage.def.title) : "langkah"} selesai?`
        }
        description={
          konfirmasi?.jenis === "mulai"
            ? "Waktu mulai menjadi dasar metrik laporan ditindaklanjuti dalam 1 × 24 jam."
            : konfirmasi?.jenis === "perpanjang"
              ? "Batas hari kerja hanya bisa diperpanjang satu kali (Tabel 5.2). Alasan perpanjangan wajib dicatat."
              : "Waktu selesai tercatat dan tenggat langkah berikutnya mulai dihitung."
        }
        confirmLabel={konfirmasi?.jenis === "mulai" ? "Mulai" : konfirmasi?.jenis === "perpanjang" ? "Perpanjang" : "Tandai selesai"}
        disabled={(konfirmasi?.jenis === "perpanjang" && !catatanTahap.trim()) || (konfirmasi?.jenis === "selesai" && konfirmasi.stage.def.id === "asesmen" && !kualifikasi)}
        onConfirm={jalankanTahap}
      >
        <div className="space-y-4">
          {konfirmasi?.jenis === "selesai" && konfirmasi.stage.def.id === "asesmen" ? (
            <RadioField
              id={`kualifikasi-${record.id}`}
              label="Kualifikasi peristiwa"
              value={kualifikasi}
              onChange={setKualifikasi}
              required
              layout="stack"
              options={KUALIFIKASI.map((option) => ({ value: option.id, label: option.title, description: option.berat ? "Kasus berat: laporan kejadian ke Kanwil dalam 7 hari kerja" : undefined }))}
            />
          ) : null}
          <TextAreaField
            id={`catatan-tahap-${record.id}`}
            label={konfirmasi?.jenis === "perpanjang" ? "Alasan perpanjangan" : "Catatan (opsional)"}
            value={catatanTahap}
            onChange={setCatatanTahap}
            required={konfirmasi?.jenis === "perpanjang"}
            maxLength={BATAS_ALASAN}
            rows={2}
          />
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={kirimKanwil}
        onOpenChange={setKirimKanwil}
        title="Kirim laporan kejadian ke Kanwil?"
        description={`Laporan ${item.nomor} dikirim ke ${DEMO_WILAYAH.kanwil} berisi nomor kasus, inisial, kualifikasi, tindakan, dan rujukan; tanpa uraian peristiwa.`}
        confirmLabel="Kirim"
        onConfirm={kirimLaporanKanwil}
      />
    </div>
  );
}
