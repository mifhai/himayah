"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { CommentIcon, EyeIcon, EyeOffIcon, HeartIcon, InfoIcon, LockIcon, SendIcon, ClipboardIcon } from "@/components/icons";
import { ConfidentialNotice, JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { InfoRow } from "@/components/ui/info-row";
import { PELAPOR_LABEL, TERLAPOR_LABEL, forwardedLate } from "@/lib/himayah/cases";
import { logAccess } from "@/lib/himayah/demo-store";
import { personelById } from "@/lib/himayah/demo/people";
import { BENTUK_KEKERASAN } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { LIMITS, commitCase, formatJamMenit, withKronologi, type CaseTabProps } from "./case-logic";

const YA_TIDAK: Record<"ya" | "tidak" | "tidak_diketahui", string> = {
  ya: "Ya",
  tidak: "Tidak",
  tidak_diketahui: "Tidak diketahui",
};

const KEBUTUHAN_LABEL: Record<string, string> = {
  medis: "Medis",
  keamanan: "Keamanan",
  psikologis: "Psikologis",
};

/** Nilai identitas yang disamarkan sampai dibuka dengan alasan. */
function Masked({ open, children }: { open: boolean; children: ReactNode }) {
  if (open) return <>{children}</>;
  return (
    <span className="tracking-[0.3em] text-muted-foreground">
      <span aria-hidden>••••</span>
      <span className="sr-only">disamarkan</span>
    </span>
  );
}

export function TabRingkasan({
  record,
  extras,
  perms,
  user,
  identityOpen,
  onIdentityChange,
}: CaseTabProps & { identityOpen: boolean; onIdentityChange: (open: boolean) => void }) {
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [kehendakOpen, setKehendakOpen] = useState(false);
  const [kehendak, setKehendak] = useState("");
  const [kehendakError, setKehendakError] = useState<string>();
  const forward = record.personelForward;
  const intake = extras.intake;

  const reveal = () => {
    logAccess({ actorName: user.name, actorRole: user.role, caseId: record.id, action: "buka-identitas", reason: reason.trim() });
    onIdentityChange(true);
    setAsking(false);
    setReason("");
    toast.success("Identitas dibuka untuk sesi ini.", { description: "Pembukaan tercatat di Jejak Akses beserta alasannya." });
  };

  const saveKehendak = () => {
    if (!kehendak.trim()) {
      setKehendakError("Tulis kehendak korban dengan kata-katanya sendiri.");
      return;
    }
    commitCase(
      record,
      { kehendakKorban: kehendak.trim(), ...withKronologi(record, { kegiatan: "Kehendak korban dicatat", pelaksana: user.name, hasil: kehendak.trim() }) },
      { actor: user, reason: "Kehendak korban dicatat" }
    );
    toast.success("Kehendak korban dicatat.");
    setKehendakOpen(false);
  };

  const forwardGap = forward ? Date.parse(record.receivedAt) - Date.parse(forward.diketahuiAt) : 0;
  const forwardLate = forwardedLate(record);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeading
          icon={LockIcon}
          title="Identitas Korban, Pelapor, dan Terlapor"
          description="Disamarkan sampai dibuka dengan alasan. Di dokumen dan daftar, identitas diganti inisial atau nomor kasus."
          actions={
            identityOpen ? (
              <Button type="button" variant="outline" size="sm" onClick={() => onIdentityChange(false)}>
                <EyeOffIcon size={16} />
                Samarkan lagi
              </Button>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={() => setAsking(true)}>
                <EyeIcon size={16} />
                Buka identitas
              </Button>
            )
          }
        />
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-3">
            <p className="text-sm font-semibold">Korban</p>
            <InfoRow label="Inisial" value={<Masked open={identityOpen}>{record.korban.inisial}</Masked>} />
            <InfoRow label="Usia" value={<Masked open={identityOpen}>{record.korban.usia ? `${record.korban.usia} tahun` : "—"}</Masked>} />
            <InfoRow label="Jenis Kelamin" value={record.korban.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"} />
            <InfoRow label="Kelas dan Asrama" value={<Masked open={identityOpen}>{[record.korban.kelas, record.korban.asrama].filter(Boolean).join(" · ") || "—"}</Masked>} />
          </div>
          <div className="space-y-3">
            <p className="text-sm font-semibold">Pelapor</p>
            <InfoRow label="Kedudukan" value={PELAPOR_LABEL[record.pelapor.kedudukan]} />
            <InfoRow
              label="Nama"
              value={record.anonim ? <Badge variant="muted">Anonim</Badge> : <Masked open={identityOpen}>{record.pelapor.nama ?? "—"}</Masked>}
              helper={record.anonim ? "Laporan anonim tetap ditindaklanjuti dengan penelusuran yang berhati-hati (Bab V A5)." : undefined}
            />
            <InfoRow label="Kontak" value={record.anonim ? "—" : <Masked open={identityOpen}>{record.pelapor.kontak ?? "Lewat kode lacak"}</Masked>} />
            {record.petugasDiinginkan ? (
              <InfoRow label="Ingin Dihubungi" value={`Petugas ${record.petugasDiinginkan === "P" ? "perempuan" : "laki-laki"}`} />
            ) : null}
          </div>
          <div className="space-y-3">
            <p className="text-sm font-semibold">Terlapor</p>
            <InfoRow label="Inisial" value={<Masked open={identityOpen}>{record.terlapor.inisial}</Masked>} />
            <InfoRow label="Kedudukan" value={TERLAPOR_LABEL[record.terlapor.kedudukan]} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeading icon={CommentIcon} title="Uraian Peristiwa" description="Dengan kata-kata pelapor sendiri, tanpa ditafsirkan atau diringkas (Lampiran 3)." />
        <CardContent className="space-y-4">
          <blockquote className="whitespace-pre-line rounded-lg border-l-4 border-primary/40 bg-muted/40 px-4 py-3 text-sm leading-relaxed">
            {record.uraian}
          </blockquote>
          <Alert
            tone="info"
            size="sm"
            icon={InfoIcon}
            title="Dicatat sekali"
            description="Jangan meminta korban mengulang cerita kepada pihak lain. Keterangan tambahan dicatat di kronologi, dan uraian ini tidak disalin ke dokumen lain."
          >
            <JuknisRef>Bab VI D9; Bab II C9</JuknisRef>
          </Alert>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoRow label="Tempat" value={record.tempat ?? "—"} />
            <InfoRow label="Waktu Kejadian" value={record.waktuKejadian ?? "—"} />
            <InfoRow label="Masih Berlangsung atau Berulang" value={YA_TIDAK[record.masihBerlangsung]} />
            <InfoRow label="Dugaan Korban Lain" value={YA_TIDAK[record.korbanLain]} />
            <InfoRow
              label="Kebutuhan Mendesak"
              value={record.kebutuhanMendesak?.length ? record.kebutuhanMendesak.map((item) => KEBUTUHAN_LABEL[item] ?? item).join(", ") : "—"}
            />
            <InfoRow
              label="Dugaan Bentuk Kekerasan"
              value={
                record.bentuk.length ? (
                  <span className="flex flex-wrap gap-1">
                    {record.bentuk.map((id) => (
                      <Badge key={id} variant={id === "pembalasan" || id === "seksual" ? "danger" : "muted"}>
                        {BENTUK_KEKERASAN.find((item) => item.id === id)?.title ?? id}
                      </Badge>
                    ))}
                  </span>
                ) : (
                  "Dipastikan saat asesmen"
                )
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeading
          icon={HeartIcon}
          title="Kehendak Korban"
          description="Dicatat untuk setiap keputusan yang menyangkut dirinya, mis. pemindahan kamar atau pendamping (PRD bagian 5)."
          actions={
            perms.satgas ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setKehendak(record.kehendakKorban ?? "");
                  setKehendakError(undefined);
                  setKehendakOpen(true);
                }}
              >
                {record.kehendakKorban ? "Ubah" : "Catat kehendak korban"}
              </Button>
            ) : null
          }
        />
        <CardContent>
          <p className="text-sm">{record.kehendakKorban ?? <span className="text-muted-foreground">Belum dicatat.</span>}</p>
        </CardContent>
      </Card>

      {forward ? (
        <Card>
          <CardHeading
            icon={SendIcon}
            title="Penerusan oleh Personel"
            description="Personel wajib meneruskan laporan kepada Satgas paling lama 1 × 24 jam sesudah mengetahui (Tabel 4.1, Lampiran 2)."
            actions={forwardLate ? <Badge variant="danger">Terlambat</Badge> : <Badge variant="success">Tepat waktu</Badge>}
          />
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoRow label="Personel" value={<Masked open={identityOpen}>{personelById(forward.personelId)?.nama ?? "—"}</Masked>} />
            <InfoRow label="Mengetahui" value={formatDateId(forward.diketahuiAt, true)} />
            <InfoRow label="Diteruskan ke Satgas" value={formatDateId(record.receivedAt, true)} />
            <InfoRow label="Selang Waktu" value={formatJamMenit(forwardGap)} helper={forwardLate ? "Lebih dari 1 × 24 jam: dicatat sebagai pelanggaran kewajiban melapor." : undefined} />
          </CardContent>
        </Card>
      ) : null}

      {intake ? (
        <Card>
          <CardHeading icon={ClipboardIcon} title="Formulir Laporan Awal" description="Butir Lampiran 3 yang tidak tampil di register." />
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <InfoRow label="Kondisi Fisik Saat Melapor" value={intake.kondisiFisik || "—"} />
            <InfoRow label="Kondisi Emosional Saat Melapor" value={intake.kondisiEmosional || "—"} />
            <InfoRow label="Tindakan Segera yang Sudah Dilakukan" value={intake.tindakanSegera || "—"} />
            <InfoRow label="Barang Bukti yang Diamankan" value={intake.barangBukti || "—"} helper="Dicatat dengan kata-kata, tanpa foto atau video korban (Bab VIII D5)." />
            {intake.kotak ? <InfoRow label="Kotak Pengaduan" value={`${intake.kotak.lokasi}, dibuka ${intake.kotak.dibukaOleh.join(" dan ")}`} /> : null}
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={asking}
        onOpenChange={(open) => {
          setAsking(open);
          if (!open) setReason("");
        }}
        title="Buka identitas?"
        description={`Identitas pada ${record.id} hanya dibuka bila diperlukan untuk penanganan, mis. menyiapkan rujukan atau keputusan.`}
        confirmLabel="Buka identitas"
        disabled={!reason.trim()}
        onConfirm={reveal}
      >
        <ConfidentialNotice />
        <TextAreaField
          id="alasan-buka-identitas"
          label="Alasan membuka"
          value={reason}
          onChange={setReason}
          required
          hint="Alasan tercatat di Jejak Akses dan bisa diperiksa Kankemenag."
          maxLength={LIMITS.alasan}
        />
      </ConfirmDialog>

      <FormDialog open={kehendakOpen} onOpenChange={setKehendakOpen} title="Kehendak korban" description="Tulis dengan kata-kata korban sendiri." onSubmit={saveKehendak}>
        <TextAreaField
          id="kehendak-korban"
          label="Kehendak korban"
          value={kehendak}
          onChange={(value) => {
            setKehendak(value);
            setKehendakError(undefined);
          }}
          required
          error={kehendakError}
          hint="Mis. tidak ingin sekelas dengan terlapor, ingin didampingi ustadzah tertentu."
          maxLength={LIMITS.catatan}
        />
      </FormDialog>
    </div>
  );
}
