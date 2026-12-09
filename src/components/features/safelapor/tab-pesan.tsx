"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form";
import { CommentIcon, EyeIcon, HistoryIcon, SendIcon } from "@/components/icons";
import { JuknisRef } from "@/components/features/himayah/confidential-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Stepper } from "@/components/ui/stepper";
import { PUBLIC_STEPS, publicStepOf } from "@/lib/himayah/cases";
import { ACCESS_ACTION_LABEL, addCaseMessage, useAccessLog, type AccessAction, type AccessLogEntry } from "@/lib/himayah/demo-store";
import { ROLE_LABEL } from "@/lib/himayah/roles";
import { formatDateId } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { LIMITS, type CaseTabProps } from "./case-logic";

/**
 * Pesan dua arah dengan pelapor lewat kode lacak (LP-5; rekomendasi tinjauan PRD). Pelapor melihat status
 * umum dan pesan ini, tidak pernah rincian penanganan (juknis Bab V A8).
 */
export function TabPesan({ record, perms }: CaseTabProps) {
  const [teks, setTeks] = useState("");
  const [error, setError] = useState<string>();
  const step = publicStepOf(record);

  const send = () => {
    if (!teks.trim()) {
      setError("Tulis pesan untuk pelapor.");
      return;
    }
    addCaseMessage(record, "satgas", teks.trim());
    setTeks("");
    toast.success("Pesan terkirim ke pelapor.", { description: "Pelapor membacanya saat membuka status dengan kode lacak." });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeading
          icon={EyeIcon}
          title="Yang Dilihat Pelapor"
          description="Status umum tanpa rincian penanganan, dibuka dengan kode lacak di halaman Cek Status tanpa akun."
        />
        <CardContent className="overflow-x-auto">
          <Stepper
            label="Status laporan yang dilihat pelapor"
            active={step}
            steps={PUBLIC_STEPS.map((item) => ({ id: item.id, label: item.label }))}
            className="min-w-[28rem]"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeading
          icon={CommentIcon}
          title="Pesan dengan Pelapor"
          description={record.anonim ? "Pelapor anonim: pesan ini satu-satunya jalan menghubunginya." : "Lewat kode lacak, tanpa membuka nomor telepon pelapor."}
        />
        <CardContent className="space-y-4">
          {record.pesan.length === 0 ? (
            <EmptyState framed icon={CommentIcon}>
              Belum ada pesan.
            </EmptyState>
          ) : (
            <ol className="space-y-3">
              {record.pesan.map((message, index) => {
                const fromSatgas = message.dari === "satgas";
                return (
                  <li key={`${message.at}-${index}`} className={cn("flex", fromSatgas ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[85%] space-y-1 rounded-2xl px-4 py-2.5 text-sm",
                        fromSatgas ? "rounded-br-sm bg-primary-50 text-foreground" : "rounded-bl-sm bg-muted text-foreground"
                      )}
                    >
                      <p className="text-xs font-medium text-muted-foreground">
                        {fromSatgas ? "Satgas PPK" : "Pelapor"} · {formatDateId(message.at, true)}
                      </p>
                      <p className="whitespace-pre-line">{message.teks}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          {perms.pesan ? (
            <div className="space-y-2">
              <TextAreaField
                id="pesan-pelapor"
                label="Pesan untuk pelapor"
                value={teks}
                onChange={(value) => {
                  setTeks(value);
                  setError(undefined);
                }}
                error={error}
                hint="Jangan menulis nama terlapor, rincian penanganan, atau hal yang bisa membuka identitas pelapor."
                maxLength={LIMITS.pesan}
              />
              <div className="flex justify-end">
                <Button type="button" onClick={send}>
                  <SendIcon size={16} />
                  Kirim pesan
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Pesan dikirim anggota Satgas yang menangani.</p>
          )}
          <p className="text-xs text-muted-foreground">
            Pelapor diberi tahu bahwa laporannya diterima dan sedang ditangani, sekalipun rincian penanganan rahasia.{" "}
            <JuknisRef>Bab V A8</JuknisRef>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

const ACTION_TONE: Record<AccessAction, "info" | "severe" | "warning" | "muted" | "success"> = {
  "buka-kasus": "info",
  "buka-identitas": "severe",
  cetak: "warning",
  ubah: "muted",
  "kirim-laporan": "success",
};

/** Jejak akses kasus ini (FD-5; juknis Bab VIII D2): siapa membuka atau mengubah, kapan, dan alasannya. */
export function TabJejak({ record }: CaseTabProps) {
  const log = useAccessLog();
  const entries = useMemo(() => log.filter((entry) => entry.caseId === record.id), [log, record.id]);
  const columns = useMemo<ColumnDef<AccessLogEntry, unknown>[]>(
    () => [
      { id: "at", accessorFn: (row) => row.at, header: "Waktu", cell: ({ row }) => <span className="tabular-nums">{formatDateId(row.original.at, true)}</span> },
      {
        id: "actor",
        accessorFn: (row) => row.actorName,
        header: "Pengguna",
        cell: ({ row }) => (
          <span>
            <span className="font-medium">{row.original.actorName}</span>
            <span className="block text-xs text-muted-foreground">{ROLE_LABEL[row.original.actorRole]}</span>
          </span>
        ),
      },
      {
        id: "action",
        accessorFn: (row) => ACCESS_ACTION_LABEL[row.action],
        header: "Aksi",
        cell: ({ row }) => <Badge variant={ACTION_TONE[row.original.action]}>{ACCESS_ACTION_LABEL[row.original.action]}</Badge>,
      },
      {
        id: "reason",
        accessorFn: (row) => row.reason ?? "",
        header: "Alasan",
        enableSorting: false,
        cell: ({ row }) => row.original.reason ?? <span className="text-muted-foreground">—</span>,
      },
    ],
    []
  );

  return (
    <div className="space-y-3">
      <Card>
        <CardHeading
          icon={HistoryIcon}
          title="Jejak Akses"
          description="Setiap pembukaan, pencetakan, perubahan, dan pengiriman laporan kasus ini dicatat. Kankemenag dapat memeriksa log ini tanpa melihat isi kasus (PRD bagian 8)."
        />
      </Card>
      <DataTable
        label={`Jejak akses ${record.id}`}
        columns={columns}
        data={entries}
        defaultSorting={[{ id: "at", desc: true }]}
        searchPlaceholder="Cari pengguna atau alasan…"
        emptyText="Belum ada akses tercatat."
      />
    </div>
  );
}
