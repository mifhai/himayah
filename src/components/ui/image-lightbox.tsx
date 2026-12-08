"use client";

/* eslint-disable @next/next/no-img-element -- foto bisa berupa thumbnail data URL */

import { useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";

const CONTROL_CLASS = "absolute text-white hover:bg-white/15";

export interface LightboxImage {
  src: string;
  alt: string;
}

export interface ImageLightboxProps {
  images: LightboxImage[];
  /** Urutan foto yang dibuka, `null` bila tertutup */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/** Penampil foto ukuran besar. Panah kiri dan kanan berpindah foto, Esc menutup. */
export function ImageLightbox({ images, index, onIndexChange }: ImageLightboxProps) {
  const openerRef = useRef<HTMLElement | null>(null);
  const image = index === null ? undefined : images[index];
  const position = (index ?? 0) + 1;
  const hasMultiple = images.length > 1;

  const close = () => onIndexChange(null);
  const move = (step: number) => {
    if (index !== null) onIndexChange((index + step + images.length) % images.length);
  };

  return (
    <Dialog open={image !== undefined} onOpenChange={(open) => !open && close()}>
      <DialogPortal>
        <DialogOverlay className="bg-black/85" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 focus:outline-none sm:p-14"
          onOpenAutoFocus={() => {
            openerRef.current = document.activeElement as HTMLElement | null;
          }}
          onCloseAutoFocus={() => openerRef.current?.focus()}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          onKeyDown={(event) => {
            if (!hasMultiple) return;
            if (event.key === "ArrowLeft") move(-1);
            if (event.key === "ArrowRight") move(1);
          }}
        >
          <DialogPrimitive.Title className="sr-only">
            {image?.alt ?? "Foto"}
          </DialogPrimitive.Title>

          {image ? (
            <figure className="flex max-h-full min-w-0 flex-col items-center gap-2">
              <img
                src={image.src}
                alt={image.alt}
                className="max-h-[calc(100vh-8rem)] max-w-full rounded-lg object-contain"
              />
              <figcaption className="text-center text-xs text-white/80">
                {image.alt}
                {hasMultiple ? ` · ${position} dari ${images.length}` : ""}
              </figcaption>
            </figure>
          ) : null}

          <DialogPrimitive.Close asChild>
            <Button
              variant="ghost"
              size="icon"
              className={`${CONTROL_CLASS} right-3 top-3`}
              aria-label="Tutup foto"
            >
              <CloseIcon size={20} />
            </Button>
          </DialogPrimitive.Close>

          {hasMultiple ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`${CONTROL_CLASS} left-2 top-1/2 -translate-y-1/2`}
                aria-label="Foto sebelumnya"
                onClick={() => move(-1)}
              >
                <ChevronLeftIcon size={20} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`${CONTROL_CLASS} right-2 top-1/2 -translate-y-1/2`}
                aria-label="Foto berikutnya"
                onClick={() => move(1)}
              >
                <ChevronRightIcon size={20} />
              </Button>
            </>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
