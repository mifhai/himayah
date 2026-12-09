import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { clearSessionStates } from "@/lib/session-state";

/**
 * Keluar dari aplikasi lalu membuka halaman masuk. Autentikasi belum tersedia, jadi yang dilakukan baru
 * menghapus keadaan tampilan (`clearSessionStates`) dan data yang tersimpan di browser, supaya tidak
 * terbawa ke akun berikutnya. Begitu autentikasi ada, tutup sesinya di server di sini sebelum pindah halaman.
 */
export function useSignOut(): () => void {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useCallback(() => {
    clearSessionStates();
    queryClient.clear();
    // `replace`, supaya tombol Kembali tidak membuka dasbor lagi sesudah keluar.
    router.replace("/login");
  }, [router, queryClient]);
}
