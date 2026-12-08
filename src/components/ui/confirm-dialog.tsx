"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { hasTypedText } from "@/components/ui/typed-text";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
  loading?: boolean;
  disabled?: boolean;
  onConfirm: () => void;
  children?: React.ReactNode;
}

/**
 * Dialog konfirmasi generik berbasis Radix (pengganti AlertDialog). Bila isinya memuat isian yang
 * sudah diketik, mis. alasan penolakan, klik di luar dan Esc tidak menutupnya, supaya teksnya tidak
 * hilang karena salah klik; tombol Batal dan silang tetap menutup.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Batal",
  variant = "default",
  loading = false,
  disabled = false,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const keepTypedText = (event: Event) => {
    if (hasTypedText(contentRef.current)) event.preventDefault();
  };
  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent
        ref={contentRef}
        onInteractOutside={keepTypedText}
        onEscapeKeyDown={keepTypedText}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant}
            onClick={onConfirm}
            loading={loading}
            disabled={disabled}
          >
            {loading ? "Memproses…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
