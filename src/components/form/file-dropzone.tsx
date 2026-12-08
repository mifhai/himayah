"use client";

import { useId, useRef, useState } from "react";
import { UploadCloudIcon } from "@/components/icons";
import { toast } from "sonner";
import { fileTypeLabels, validateFile } from "@/lib/uploads";
import { formatFileSize } from "@/lib/uploads";
import { cn } from "@/lib/utils";
import { IconBox } from "@/components/ui/icon-box";

interface FileDropzoneProps {
  id?: string;
  accept: string[];
  multiple?: boolean;
  maxSize: number;
  disabled?: boolean;
  label?: string;
  hint?: string;
  className?: string;
  /** Pengganti tampilan bawaan. Pemilih file dibuka lewat `<label htmlFor={id}>`. */
  children?: React.ReactNode;
  onFiles: (files: File[]) => void;
}

/** Area unggah dengan input file sungguhan dan dukungan seret-lepas. */
export function FileDropzone({
  id,
  accept,
  multiple = false,
  maxSize,
  disabled = false,
  label = "Pilih berkas atau seret ke sini",
  hint,
  className,
  children,
  onFiles,
}: FileDropzoneProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (list: FileList | null) => {
    if (!list || disabled) return;
    const accepted: File[] = [];
    for (const file of Array.from(list)) {
      const error = validateFile(file, { types: accept, maxSize });
      if (error) {
        toast.error(error);
        continue;
      }
      accepted.push(file);
      if (!multiple) break;
    }
    if (accepted.length > 0) onFiles(accepted);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      className={cn(
        "relative rounded-lg border border-dashed transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
        !children && "flex flex-col items-center justify-center gap-1.5 px-4 py-6 text-center",
        dragging
          ? "border-primary bg-primary/5"
          : children
            ? "border-transparent"
            : "border-border bg-muted/20 hover:border-primary/40 hover:bg-muted/40",
        disabled && "pointer-events-none opacity-60",
        className
      )}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept.join(",")}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {children ?? (
        <>
          <IconBox icon={UploadCloudIcon} />
          <label
            htmlFor={inputId}
            className="cursor-pointer text-sm font-medium text-foreground after:absolute after:inset-0"
          >
            {label}
          </label>
          <p className="text-2xs text-muted-foreground">
            {hint ?? `${fileTypeLabels(accept)} · maks. ${formatFileSize(maxSize)}`}
          </p>
        </>
      )}
    </div>
  );
}
