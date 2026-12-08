"use client";

/* eslint-disable @next/next/no-img-element -- pratinjau data URL lokal */

import { CloseIcon, ImagePlusIcon } from "@/components/icons";
import { toast } from "sonner";
import { FileDropzone } from "@/components/form/file-dropzone";
import { formatFileSize, type UploadedPhoto } from "@/lib/uploads";
import { cn } from "@/lib/utils";

export const PHOTO_ACCEPT = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_SIZE = 2 * 1024 * 1024;
const THUMB_SIZE = 320;

/**
 * Perkecil gambar ke thumbnail (default JPEG ≈320px) untuk pratinjau.
 * WebP dipakai untuk logo agar transparansi tetap ada (browser lama jatuh ke PNG).
 */
export async function makeThumbnail(
  file: File,
  max = THUMB_SIZE,
  type: "image/jpeg" | "image/webp" = "image/jpeg",
  quality = 0.8
): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL(type, quality);
}

export async function toUploadedPhoto(file: File): Promise<UploadedPhoto> {
  return {
    id: `photo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    fileName: file.name,
    size: file.size,
    mimeType: file.type || "image/jpeg",
    uploadedAt: new Date().toISOString(),
    thumbnail: await makeThumbnail(file),
  };
}

/** Kisi thumbnail foto, opsional dengan tombol hapus. */
export function PhotoGrid({
  photos,
  onRemove,
  size = "md",
  className,
}: {
  photos: UploadedPhoto[];
  onRemove?: (photo: UploadedPhoto) => void;
  size?: "sm" | "md";
  className?: string;
}) {
  if (photos.length === 0) return null;
  return (
    <div
      className={cn(
        "grid gap-2",
        size === "sm" ? "grid-cols-4 sm:grid-cols-6" : "grid-cols-3 sm:grid-cols-4",
        className
      )}
    >
      {photos.map((photo) => (
        <figure
          key={photo.id}
          className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
          title={`${photo.fileName} · ${formatFileSize(photo.size)}`}
        >
          <img
            src={photo.thumbnail}
            alt={photo.fileName}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          {onRemove ? (
            <button
              type="button"
              onClick={() => onRemove(photo)}
              aria-label={`Hapus foto ${photo.fileName}`}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity hover:bg-black/80 focus-visible:opacity-100 group-hover:opacity-100"
            >
              <CloseIcon size={14} />
            </button>
          ) : null}
        </figure>
      ))}
    </div>
  );
}

/**
 * Unggah beberapa foto (JPG/PNG/WebP, maks 2 MB per foto) dengan pratinjau.
 * Nilai yang disimpan: metadata + thumbnail kecil.
 */
export function PhotoUpload({
  id,
  value,
  onChange,
  max = 6,
  disabled,
  className,
}: {
  id?: string;
  value: UploadedPhoto[];
  onChange: (value: UploadedPhoto[]) => void;
  max?: number;
  disabled?: boolean;
  className?: string;
}) {
  const remaining = max - value.length;

  const handleFiles = async (files: File[]) => {
    const take = files.slice(0, Math.max(0, remaining));
    if (files.length > take.length) {
      toast.message(`Maksimal ${max} foto per fasilitas.`);
    }
    try {
      const photos = await Promise.all(take.map(toUploadedPhoto));
      onChange([...value, ...photos]);
    } catch {
      toast.error("Gagal membaca foto. Coba berkas lain.");
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <PhotoGrid
        photos={value}
        onRemove={disabled ? undefined : (photo) => onChange(value.filter((p) => p.id !== photo.id))}
      />
      {!disabled && remaining > 0 ? (
        <FileDropzone
          id={id}
          accept={PHOTO_ACCEPT}
          maxSize={PHOTO_MAX_SIZE}
          multiple
          label={value.length === 0 ? "Tambah foto fasilitas" : "Tambah foto lagi"}
          hint={`JPG, PNG, WebP · maks. ${formatFileSize(PHOTO_MAX_SIZE)} per foto · sisa ${remaining} dari ${max}`}
          className="py-4"
          onFiles={(files) => void handleFiles(files)}
        />
      ) : null}
      {disabled && value.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada foto.</p>
      ) : null}
      <span className="sr-only">
        <ImagePlusIcon size={16} />
      </span>
    </div>
  );
}
