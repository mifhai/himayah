"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

const COPIED_MS = 1500;

/** Label dipakai di tengah kalimat ("Salin kunci"), jadi di awal kalimat huruf pertamanya dibesarkan. */
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export interface CopyButtonProps {
  value: string;
  /** Nama nilai untuk pembaca layar dan pesan galat, mis. "NSPP" atau "kode pemulihan" */
  label: string;
  className?: string;
}

/** Tombol ikon untuk menyalin nilai, mis. nomor izin atau nomor dokumen. */
export function CopyButton({ value, label, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      // Kalimatnya selalu berawal huruf besar, juga bila labelnya huruf kecil ("kunci").
      toast.error(`Gagal menyalin ${label}.`);
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      className={className}
      title={copied ? "Tersalin" : `Salin ${label}`}
      aria-label={copied ? `${capitalize(label)} tersalin` : `Salin ${label}`}
      onClick={(event) => {
        event.stopPropagation();
        void copy();
      }}
    >
      {copied ? <CheckIcon size={14} className="text-primary" /> : <CopyIcon size={14} />}
    </Button>
  );
}
