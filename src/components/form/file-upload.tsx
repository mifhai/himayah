"use client";

import { CloseIcon, FileTextIcon, ImageIcon } from "@/components/icons";
import { FileDropzone } from "@/components/form/file-dropzone";
import { Button } from "@/components/ui/button";
import { IconBox } from "@/components/ui/icon-box";
import { TextLink } from "@/components/ui/text-link";
import { formatFileSize } from "@/lib/uploads";
import { downloadMockFile, type UploadedFileMeta } from "@/lib/uploads";
import { cn } from "@/lib/utils";

export type { UploadedFileMeta };

export const DEFAULT_UPLOAD_ACCEPT = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];
export const DEFAULT_UPLOAD_MAX_SIZE = 2 * 1024 * 1024;

export function isUploadedFileMeta(value: unknown): value is UploadedFileMeta {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as UploadedFileMeta).fileName === "string" &&
    typeof (value as UploadedFileMeta).size === "number"
  );
}

export function toUploadedFileMeta(file: File): UploadedFileMeta {
  return {
    fileName: file.name,
    size: file.size,
    mimeType: file.type,
    uploadedAt: new Date().toISOString(),
  };
}

const DATE = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Kartu berkas terunggah: nama, ukuran, waktu, tombol unduh (mock) dan hapus. */
export function UploadedFileChip({
  file,
  onRemove,
  className,
}: {
  file: UploadedFileMeta;
  onRemove?: () => void;
  className?: string;
}) {
  const Icon = file.mimeType.startsWith("image/") ? ImageIcon : FileTextIcon;
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5",
        className
      )}
    >
      <IconBox icon={Icon} />
      <div className="min-w-0 flex-1">
        <TextLink
          variant="plain"
          className="block max-w-full truncate text-left text-sm"
          title="Unduh (Mode prototipe: berkas contoh)"
          onClick={() =>
            downloadMockFile(file.fileName, [
              file.fileName,
              `Ukuran: ${formatFileSize(file.size)}`,
              "(Dokumen contoh — Mode prototipe HIMAYAH)",
            ])
          }
        >
          {file.fileName}
        </TextLink>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(file.size)} · diunggah {DATE.format(new Date(file.uploadedAt))}
        </p>
      </div>
      {onRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground hover:text-destructive"
          onClick={onRemove}
          aria-label={`Hapus ${file.fileName}`}
        >
          <CloseIcon size={16} />
        </Button>
      ) : null}
    </div>
  );
}

/**
 * Unggah satu berkas: dropzone saat kosong, kartu berkas saat terisi.
 * Nilai yang disimpan hanya metadata (nama, ukuran, tipe, waktu).
 */
export function FileUpload({
  id,
  value,
  onChange,
  accept = DEFAULT_UPLOAD_ACCEPT,
  maxSize = DEFAULT_UPLOAD_MAX_SIZE,
  disabled,
  label,
  className,
}: {
  id?: string;
  value: UploadedFileMeta | null;
  onChange: (value: UploadedFileMeta | null) => void;
  accept?: string[];
  maxSize?: number;
  disabled?: boolean;
  label?: string;
  className?: string;
}) {
  if (value) {
    return (
      <UploadedFileChip
        file={value}
        onRemove={disabled ? undefined : () => onChange(null)}
        className={className}
      />
    );
  }
  if (disabled) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        Tidak ada berkas diunggah.
      </p>
    );
  }
  return (
    <FileDropzone
      id={id}
      accept={accept}
      maxSize={maxSize}
      label={label}
      className={cn("py-5", className)}
      onFiles={(files) => {
        const file = files[0];
        if (file) onChange(toUploadedFileMeta(file));
      }}
    />
  );
}
