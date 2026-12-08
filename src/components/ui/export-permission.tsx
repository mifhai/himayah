"use client";

import { createContext, useContext } from "react";

const ExportPermissionContext = createContext(true);

/**
 * Izin ekspor akun yang sedang masuk, dipasang sekali di kerangka aplikasi. `DataTable`,
 * `ExportButton`, dan tombol ekspor lain membacanya lewat `useExportPermission()` dan tidak tampil bila
 * akun tidak boleh mengekspor (mis. Super Admin, SA-5 audit produk).
 */
export function ExportPermissionProvider({ can, children }: { can: boolean; children: React.ReactNode }) {
  return <ExportPermissionContext.Provider value={can}>{children}</ExportPermissionContext.Provider>;
}

export function useExportPermission(): boolean {
  return useContext(ExportPermissionContext);
}
