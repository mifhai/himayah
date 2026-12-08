/** Foto terunggah: metadata + thumbnail kecil (data URL) agar bertahan setelah muat ulang. */
export interface UploadedPhoto {
  id: string;
  fileName: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  /** JPEG kecil (≈320px) dalam data URL; isi asli tidak dipersist (mode demo) */
  thumbnail: string;
}

/** Metadata berkas yang dipersist (isi file tidak disimpan — mode demo). */
export interface UploadedFileMeta {
  fileName: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "").replace(".", ",")} MB`;
}

const MIME_LABELS: Record<string, string> = {
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
};

/** Nama format yang mudah dibaca, mis. PDF atau DOCX. */
export function fileTypeLabels(types: string[]): string {
  return types.map((type) => MIME_LABELS[type] ?? type.split("/")[1]?.toUpperCase() ?? type).join(", ");
}

export function validateFile(
  file: File,
  options: { types: string[]; maxSize: number }
): string | null {
  if (options.types.length > 0 && !options.types.includes(file.type)) {
    return `Format ${file.name} tidak didukung. Gunakan ${fileTypeLabels(options.types)}.`;
  }
  if (file.size > options.maxSize) {
    return `${file.name} melebihi batas ${formatFileSize(options.maxSize)}.`;
  }
  return null;
}

/** Unduhan mock: buat file teks kecil agar tombol "Unduh" terasa nyata. */
export function downloadMockFile(fileName: string, lines: string[]) {
  if (typeof window === "undefined") return;
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
