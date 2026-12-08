"use client";

import { useRef, useState } from "react";
import { CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { hasTypedText } from "@/components/ui/typed-text";

interface DetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}

/**
 * Panel samping untuk rincian. Bila isinya memuat catatan yang sudah diketik (mis. catatan untuk
 * operator sebelum menolak), menutupnya lewat klik di luar, Esc, atau tombol Tutup bertanya dulu,
 * seperti `FormDialog`. Pemakainya tetap bisa menutup langsung lewat `open` sesudah aksinya selesai.
 */
export function DetailDrawer({
  open,
  onOpenChange,
  title,
  children,
}: DetailDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState(false);
  // Laci yang dibuka lagi tidak membawa pertanyaan dari pembukaan sebelumnya.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    setAsking(false);
  }

  const requestChange = (next: boolean) => {
    if (next) {
      onOpenChange(true);
      return;
    }
    // Selagi ditanya, klik di dialog pertanyaannya tidak dihitung sebagai menutup laci.
    if (asking) return;
    if (hasTypedText(bodyRef.current)) setAsking(true);
    else onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={requestChange}>
      <SheetContent>
        <SheetHeader className="flex-row items-start justify-between gap-3 space-y-0">
          <SheetTitle className="min-w-0">{title}</SheetTitle>
          <SheetClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="-my-1 -mr-2.5 shrink-0"
              aria-label="Tutup"
            >
              <CloseIcon size={18} />
            </Button>
          </SheetClose>
        </SheetHeader>
        <div ref={bodyRef} className="mt-6 min-h-0 flex-1 space-y-4 overflow-y-auto">
          {children}
        </div>
        <ConfirmDialog
          open={asking}
          onOpenChange={setAsking}
          title="Buang catatan?"
          description="Catatan yang sudah diketik belum dikirim dan akan hilang."
          confirmLabel="Buang catatan"
          cancelLabel="Lanjut mengisi"
          variant="destructive"
          onConfirm={() => {
            setAsking(false);
            onOpenChange(false);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
