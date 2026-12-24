"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SelectField, TextAreaField, TextField } from "@/components/form";
import { CheckCircleIcon, CircleIcon, InfoIcon, LockIcon, PlusIcon } from "@/components/icons";
import { AccountAvatar } from "@/components/layout/account-avatar";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FormDialog } from "@/components/ui/form-dialog";
import type { CurrentUser } from "@/lib/auth/current-user";
import { formatDateId } from "@/lib/formatters";
import { DEMO_NOW_ISO } from "@/lib/himayah/clock";
import { bisaDitunjuk } from "@/lib/himayah/demo/lembaga";
import { ubahKasus, useDirektori } from "@/lib/himayah/demo-store";
import { statusKasus, type Akses, type AnggotaTim, type Kasus } from "@/lib/himayah/kasus";
import { LEMBAGA_KIND_ANDIL, lembagaAktif } from "@/lib/himayah/lembaga";
import { LIMITS } from "./kasus-logic";
import { Muted } from "./kasus-shared";

type TimDialog =
  | { jenis: "undang" }
  | { jenis: "tunjuk"; anggota: AnggotaTim }
  | { jenis: "tugas"; anggota: AnggotaTim }
  | { jenis: "nama"; anggota: AnggotaTim }
  | { jenis: "selesai"; anggota: AnggotaTim; tugasId: string }
  | { jenis: "pj" }
  | { jenis: "pendamping" };

interface Props {
  kasus: Kasus;
  akses: Akses;
  user: CurrentUser;
}

const gantiAnggota = (id: string, patch: (item: AnggotaTim) => AnggotaTim) => (kasus: Kasus) => ({
  tim: kasus.tim.map((item) => (item.id === id ? patch(item) : item)),
});

/** Satu orang di kasus: perannya, namanya, dan lembaganya. */
function Orang({ peran, akunId, aksi }: { peran: string; akunId: string | undefined; aksi?: React.ReactNode }) {
  const { akunById, lembagaById } = useDirektori();
  const akun = akunById(akunId);
  return (
    <div className="flex items-center gap-3">
      <AccountAvatar avatar="" initials={akun?.initials ?? "?"} size={40} />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{peran}</p>
        <p className="text-sm leading-snug font-semibold">{akun?.nama ?? "Belum ditunjuk"}</p>
        {akun ? <Muted>{lembagaById(akun.lembagaId)?.singkat}</Muted> : null}
      </div>
      {aksi}
    </div>
  );
}

/**
 * Orang-orang di dalam kasus (PRD bagian 5, fitur 7): satu penanggung jawab, satu pendamping korban, dan satgas lain
 * yang diundang beserta tugasnya. Yang bisa mengundang dan membuka nama hanya penanggung jawab.
 */
export function TimCard({ kasus, akses, user }: Props) {
  const { nama, lembagaById, akunById } = useDirektori();
  const [dialog, setDialog] = useState<TimDialog | null>(null);
  const terbuka = statusKasus(kasus) === "berjalan";
  const kelola = akses.kelola && terbuka;
  const tutup = () => setDialog(null);
  // Jalur berat: satgas lain diundang sesudah korban aman (PRD bagian 4). Butir pelindungan lainnya tidak ditunggu,
  // karena mereka justru membantu, mis. meminta pimpinan menonaktifkan terlapor.
  const menungguAman = kasus.jalur === "berat" && !kasus.pelindungan.aman?.at;

  return (
    <Card>
      <CardHeading title="Tim Kasus" />
      <CardContent className="space-y-4">
        <Orang
          peran="Penanggung jawab"
          akunId={kasus.penanggungJawab}
          aksi={
            akses.peran === "koordinator-kemenag" && terbuka ? (
              <Button type="button" size="xs" variant="outline" onClick={() => setDialog({ jenis: "pj" })}>
                Ganti
              </Button>
            ) : null
          }
        />
        {kasus.jalur === "berat" ? (
          <Orang
            peran="Pendamping korban"
            akunId={kasus.pendamping}
            aksi={
              kelola ? (
                <Button type="button" size="xs" variant={kasus.pendamping ? "outline" : "default"} onClick={() => setDialog({ jenis: "pendamping" })}>
                  {kasus.pendamping ? "Ganti" : "Tunjuk"}
                </Button>
              ) : null
            }
          />
        ) : null}

        {kasus.tim.map((anggota) => {
          const lembaga = lembagaById(anggota.lembagaId);
          const milikSaya = anggota.akunId === user.id;
          const koordinatornya = user.role === "koordinator" && user.lembagaId === anggota.lembagaId;
          return (
            <div key={anggota.id} className="space-y-3 border-t border-border pt-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm leading-snug font-semibold">{lembaga?.singkat ?? "Lembaga"}</p>
                  <Muted>{anggota.akunId ? nama(anggota.akunId) : `Diundang ${formatDateId(anggota.diundangAt)}, belum menunjuk petugas`}</Muted>
                </div>
                {koordinatornya && !anggota.akunId && terbuka ? (
                  <Button type="button" size="xs" onClick={() => setDialog({ jenis: "tunjuk", anggota })}>
                    Tunjuk petugas
                  </Button>
                ) : null}
              </div>
              <ul className="space-y-2.5">
                {anggota.tugas.map((tugas) => (
                  <li key={tugas.id} className="flex items-start gap-2 text-sm">
                    {tugas.selesaiAt ? <CheckCircleIcon size={20} className="shrink-0 text-success" /> : <CircleIcon size={20} className="shrink-0 text-muted-foreground" />}
                    <div className="min-w-0 flex-1">
                      <p>
                        {tugas.teks}
                        <span className="sr-only">{tugas.selesaiAt ? ", selesai" : ", belum selesai"}</span>
                      </p>
                      {tugas.catatan ? <Muted>{tugas.catatan}</Muted> : null}
                      {milikSaya && !tugas.selesaiAt && terbuka ? (
                        <Button type="button" size="xs" variant="outline" className="mt-1.5" onClick={() => setDialog({ jenis: "selesai", anggota, tugasId: tugas.id })}>
                          Tandai selesai
                        </Button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
              {anggota.bukaNama ? (
                <Badge variant="severe">Nama korban dibuka</Badge>
              ) : null}
              {kelola ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button type="button" size="xs" variant="outline" onClick={() => setDialog({ jenis: "tugas", anggota })}>
                    Tambah tugas
                  </Button>
                  {anggota.akunId && !anggota.bukaNama ? (
                    <Button type="button" size="xs" variant="outline" onClick={() => setDialog({ jenis: "nama", anggota })}>
                      <LockIcon size={14} />
                      Buka nama korban
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}

        {kelola ? (
          menungguAman ? (
            <Alert tone="info" size="sm" icon={InfoIcon} description="Satgas lain bisa diundang sesudah korban dicatat aman dan terpisah dari terlapor di tab Pelindungan." />
          ) : (
            <Button type="button" variant="outline" className="w-full" onClick={() => setDialog({ jenis: "undang" })}>
              <PlusIcon size={18} />
              Undang satgas lain
            </Button>
          )
        ) : null}

        {(akses.kelola || akses.peran === "koordinator-kemenag") && kasus.keluar.length ? (
          <div className="border-t border-border pt-3">
            <Muted>
              Keluar karena punya hubungan:{" "}
              {kasus.keluar.map((item) => `${akunById(item.akunId)?.nama ?? "Petugas"} (${item.alasan.replace(/\.$/, "").toLowerCase()})`).join("; ")}.
            </Muted>
          </div>
        ) : null}
      </CardContent>

      {dialog?.jenis === "undang" ? <UndangDialog kasus={kasus} user={user} onClose={tutup} /> : null}
      {dialog?.jenis === "tunjuk" ? <TunjukDialog kasus={kasus} user={user} anggota={dialog.anggota} onClose={tutup} /> : null}
      {dialog?.jenis === "tugas" ? <TugasDialog kasus={kasus} user={user} anggota={dialog.anggota} onClose={tutup} /> : null}
      {dialog?.jenis === "nama" ? <BukaNamaDialog kasus={kasus} user={user} anggota={dialog.anggota} onClose={tutup} /> : null}
      {dialog?.jenis === "selesai" ? <SelesaiDialog kasus={kasus} user={user} anggota={dialog.anggota} tugasId={dialog.tugasId} onClose={tutup} /> : null}
      {dialog?.jenis === "pj" || dialog?.jenis === "pendamping" ? <GantiDialog kasus={kasus} user={user} peran={dialog.jenis} onClose={tutup} /> : null}
    </Card>
  );
}

interface DialogProps {
  kasus: Kasus;
  user: CurrentUser;
  onClose: () => void;
}

/** Mengundang lembaga, bukan orang: koordinator lembaga itu yang menunjuk petugasnya. */
function UndangDialog({ kasus, user, onClose }: DialogProps) {
  const { lembaga, lembagaById, akunById } = useDirektori();
  const [lembagaId, setLembagaId] = useState("");
  const [tugas, setTugas] = useState("");
  const [errors, setErrors] = useState<{ lembagaId?: string; tugas?: string }>({});
  // Lembaga penanggung jawab dan pendamping korban sudah bekerja di kasus ini.
  const sudahAda = new Set([user.lembagaId, akunById(kasus.pendamping)?.lembagaId, ...kasus.tim.map((item) => item.lembagaId)]);
  const pilihan = lembaga.filter((item) => item.kind !== "pemantau" && !sudahAda.has(item.id));
  const dipilih = lembagaById(lembagaId);
  const belumAktif = pilihan.filter((item) => !lembagaAktif(item));

  const submit = () => {
    const next: typeof errors = {};
    if (!lembagaId) next.lembagaId = "Pilih lembaga yang diundang.";
    if (!tugas.trim()) next.tugas = "Tulis tugasnya, supaya jelas mengapa diundang.";
    setErrors(next);
    if (Object.keys(next).length || !dipilih) return;
    ubahKasus(
      kasus.id,
      (item) => ({
        tim: [...item.tim, { id: `t-${item.tim.length + 1}-${item.id}`, lembagaId, diundangAt: DEMO_NOW_ISO, tugas: [{ id: `tg-${Date.now()}`, teks: tugas.trim() }] }],
      }),
      { akunId: user.id, teks: `${dipilih.singkat} diundang: ${tugas.trim()}`, untuk: "tim", catatan: `Mengundang ${dipilih.singkat}` }
    );
    toast.success(`${dipilih.singkat} diundang.`, { description: "Koordinatornya menunjuk petugas. Yang terlihat olehnya hanya ringkasan tanpa nama." });
    onClose();
  };

  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Undang satgas lain" submitLabel="Undang" onSubmit={submit}>
      <SelectField
        id="undang-lembaga"
        label="Lembaga"
        value={lembagaId}
        onChange={(value) => {
          setLembagaId(value);
          setErrors((current) => ({ ...current, lembagaId: undefined }));
        }}
        options={pilihan.filter(lembagaAktif).map((item) => ({ value: item.id, label: `${item.nama} · ${item.cakupan}` }))}
        required
        error={errors.lembagaId}
        hint={belumAktif.length ? `Belum bisa diundang karena perjanjiannya belum berlaku: ${belumAktif.map((item) => item.singkat).join(", ")}.` : undefined}
      />
      {dipilih ? <Alert tone="info" size="sm" icon={InfoIcon} title="Yang akan terlihat" description={LEMBAGA_KIND_ANDIL[dipilih.kind].terlihat} /> : null}
      <TextAreaField
        id="undang-tugas"
        label="Tugas"
        value={tugas}
        onChange={(value) => {
          setTugas(value);
          setErrors((current) => ({ ...current, tugas: undefined }));
        }}
        required
        error={errors.tugas}
        rows={2}
        maxLength={LIMITS.alasan}
        hint="Mis. minta pimpinan menonaktifkan terlapor. Tanpa nama korban."
      />
    </FormDialog>
  );
}

function TunjukDialog({ kasus, user, anggota, onClose }: DialogProps & { anggota: AnggotaTim }) {
  const { akun, lembagaById, nama } = useDirektori();
  const [akunId, setAkunId] = useState("");
  const [error, setError] = useState<string>();
  const pilihan = akun.filter((item) => item.lembagaId === anggota.lembagaId && bisaDitunjuk(item, lembagaById(item.lembagaId)) && !kasus.keluar.some((keluar) => keluar.akunId === item.id));
  const submit = () => {
    if (!akunId) {
      setError("Pilih petugas.");
      return;
    }
    ubahKasus(kasus.id, gantiAnggota(anggota.id, (item) => ({ ...item, akunId })), { akunId: user.id, teks: `${nama(akunId)} ditunjuk mewakili ${lembagaById(anggota.lembagaId)?.singkat}.`, untuk: "tim" });
    toast.success(`${nama(akunId)} ditunjuk.`);
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Tunjuk petugas" submitLabel="Tunjuk" onSubmit={submit} description="Pilih yang tidak punya hubungan dengan pesantrennya.">
      <SelectField
        id="tunjuk-akun"
        label="Petugas"
        value={akunId}
        onChange={(value) => {
          setAkunId(value);
          setError(undefined);
        }}
        options={pilihan.map((item) => ({ value: item.id, label: `${item.nama} · ${item.jabatan}` }))}
        required
        error={error}
      />
    </FormDialog>
  );
}

function TugasDialog({ kasus, user, anggota, onClose }: DialogProps & { anggota: AnggotaTim }) {
  const [teks, setTeks] = useState("");
  const [error, setError] = useState<string>();
  const submit = () => {
    if (!teks.trim()) {
      setError("Tulis tugasnya.");
      return;
    }
    ubahKasus(kasus.id, gantiAnggota(anggota.id, (item) => ({ ...item, tugas: [...item.tugas, { id: `tg-${Date.now()}`, teks: teks.trim() }] })), { akunId: user.id, catatan: "Menambah tugas satgas lain" });
    toast.success("Tugas ditambahkan.");
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Tambah tugas" onSubmit={submit}>
      <TextField
        id="tugas-teks"
        label="Tugas"
        value={teks}
        onChange={(value) => {
          setTeks(value);
          setError(undefined);
        }}
        required
        error={error}
        maxLength={LIMITS.singkat}
        hint="Tanpa nama korban."
      />
    </FormDialog>
  );
}

function SelesaiDialog({ kasus, user, anggota, tugasId, onClose }: DialogProps & { anggota: AnggotaTim; tugasId: string }) {
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState<string>();
  const tugas = anggota.tugas.find((item) => item.id === tugasId);
  const submit = () => {
    if (!catatan.trim()) {
      setError("Tulis hasilnya secara singkat.");
      return;
    }
    ubahKasus(
      kasus.id,
      gantiAnggota(anggota.id, (item) => ({
        ...item,
        tugas: item.tugas.map((entry) => (entry.id === tugasId ? { ...entry, selesaiAt: DEMO_NOW_ISO, catatan: catatan.trim() } : entry)),
      })),
      { akunId: user.id, teks: `Tugas selesai: ${tugas?.teks}. ${catatan.trim()}`, untuk: "tim" }
    );
    toast.success("Tugas selesai. Penanggung jawab diberi tahu.");
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title="Tandai selesai" description={tugas?.teks} onSubmit={submit}>
      <TextAreaField
        id="selesai-catatan"
        label="Hasil"
        value={catatan}
        onChange={(value) => {
          setCatatan(value);
          setError(undefined);
        }}
        required
        error={error}
        rows={3}
        maxLength={LIMITS.catatan}
        hint="Tanpa nama korban atau pelapor."
      />
    </FormDialog>
  );
}

function BukaNamaDialog({ kasus, user, anggota, onClose }: DialogProps & { anggota: AnggotaTim }) {
  const { nama } = useDirektori();
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState<string>();
  const submit = () => {
    if (!alasan.trim()) {
      setError("Alasan wajib diisi.");
      return;
    }
    ubahKasus(kasus.id, gantiAnggota(anggota.id, (item) => ({ ...item, bukaNama: { at: DEMO_NOW_ISO, alasan: alasan.trim() } })), {
      akunId: user.id,
      teks: `Nama korban dibuka untuk ${nama(anggota.akunId)}: ${alasan.trim()}`,
      untuk: "inti",
      aksi: "buka-nama-tim",
      catatan: alasan.trim(),
    });
    toast.success(`Nama korban dibuka untuk ${nama(anggota.akunId)}.`, { description: "Nama pelapor tetap tertutup. Tercatat di Jejak Akses." });
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title={`Buka nama korban untuk ${nama(anggota.akunId)}?`} submitLabel="Buka nama" onSubmit={submit}>
      <Alert tone="severe" icon={LockIcon} description="Pastikan korban atau walinya sudah setuju. Nama pelapor dan ceritanya tetap tidak terlihat." />
      <TextAreaField
        id="buka-nama-alasan"
        label="Mengapa nama korban diperlukan"
        value={alasan}
        onChange={(value) => {
          setAlasan(value);
          setError(undefined);
        }}
        required
        error={error}
        rows={2}
        maxLength={LIMITS.alasan}
      />
    </FormDialog>
  );
}

/** Mengganti penanggung jawab (oleh koordinator Kemenag) atau pendamping korban (oleh penanggung jawab). */
function GantiDialog({ kasus, user, peran, onClose }: DialogProps & { peran: "pj" | "pendamping" }) {
  const { akun, lembagaById, nama } = useDirektori();
  const [akunId, setAkunId] = useState("");
  const [error, setError] = useState<string>();
  const pj = peran === "pj";
  const sekarang = pj ? kasus.penanggungJawab : kasus.pendamping;
  const pilihan = akun.filter((item) => {
    const lembaga = lembagaById(item.lembagaId);
    if (!lembaga || item.id === sekarang || !bisaDitunjuk(item, lembaga) || kasus.keluar.some((keluar) => keluar.akunId === item.id)) return false;
    return pj ? lembaga.kind === "kemenag" && item.role === "anggota" : lembaga.kind === "pppa";
  });
  const submit = () => {
    if (!akunId) {
      setError("Pilih pengganti.");
      return;
    }
    ubahKasus(kasus.id, () => (pj ? { penanggungJawab: akunId } : { pendamping: akunId }), {
      akunId: user.id,
      teks: `${pj ? "Penanggung jawab" : "Pendamping korban"} sekarang ${nama(akunId)}.`,
      untuk: "tim",
    });
    toast.success(`${nama(akunId)} ditunjuk.`, { description: pj ? "Penanggung jawab sebelumnya tidak bisa membuka kasus ini lagi." : "Sampaikan kepada korban sebelum pendamping baru menghubunginya." });
    onClose();
  };
  return (
    <FormDialog open onOpenChange={(open) => !open && onClose()} title={pj ? "Ganti penanggung jawab" : sekarang ? "Ganti pendamping korban" : "Tunjuk pendamping korban"} submitLabel="Tunjuk" onSubmit={submit}>
      <SelectField
        id="ganti-akun"
        label={pj ? "Penanggung jawab baru" : "Pendamping korban"}
        value={akunId}
        onChange={(value) => {
          setAkunId(value);
          setError(undefined);
        }}
        options={pilihan.map((item) => ({ value: item.id, label: `${item.nama} · ${lembagaById(item.lembagaId)?.singkat}` }))}
        required
        error={error}
      />
    </FormDialog>
  );
}
