"use client";

import { toast } from "sonner";
import { DownloadIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useExportPermission } from "@/components/ui/export-permission";

export interface ExportButtonProps {
  onExport: () => void;
  /**
   * Alasan ekspor dilarang, mis. penugasan yang belum ditinjau. Tombolnya tetap bisa difokus dan
   * diklik, lalu menampilkan alasan ini: tombol nonaktif tidak menampilkan `title` dan tidak
   * terbaca di layar sentuh.
   */
  disabledReason?: string;
  label?: string;
}

/**
 * Tombol Ekspor. Hanya dipasang bila memang ada yang diekspor; tidak ada ekspor pura-pura. Tidak
 * tampil bagi akun yang tidak boleh mengekspor (`useExportPermission`).
 */
export function ExportButton({
  onExport,
  disabledReason,
  label = "Ekspor",
}: ExportButtonProps) {
  // Akun yang tidak boleh mengekspor tidak melihat tombolnya sama sekali (SA-5).
  const can = useExportPermission();
  if (!can) return null;
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-disabled={disabledReason ? true : undefined}
      title={disabledReason}
      onClick={() => {
        if (disabledReason) toast.info(disabledReason);
        else onExport();
      }}
    >
      <DownloadIcon size={16} />
      {label}
    </Button>
  );
}
