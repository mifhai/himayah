/**
 * Notifikasi contoh per peran (FD-4). Di aplikasi notifikasi boleh menyebut nomor kasus; di email dan
 * WhatsApp isinya hanya ajakan membuka HIMAYAH tanpa nomor atau rincian kasus, karena ponsel sering
 * dipakai bersama (rekomendasi tinjauan PRD).
 */
import { demoAt } from "@/lib/himayah/clock";
import type { Role } from "@/lib/himayah/roles";

export type NotificationTone = "info" | "warning" | "severe" | "danger" | "success";

export interface DemoNotification {
  id: string;
  at: string;
  title: string;
  detail?: string;
  href?: string;
  tone: NotificationTone;
  unread: boolean;
  /** Kanal pengiriman. Email dan WhatsApp hanya berisi ajakan membuka aplikasi */
  channels: ("aplikasi" | "email" | "whatsapp")[];
}

export const NOTIFICATIONS: Record<Role, DemoNotification[]> = {
  ketua_satgas: [
    { id: "n-k1", at: demoAt(0, "05:41"), title: "Laporan baru K-2026-014 belum ditugaskan", detail: "Pelindungan segera harus dimulai paling lama 1 × 24 jam sejak diterima.", href: "/safelapor/kasus/K-2026-014", tone: "severe", unread: true, channels: ["aplikasi", "whatsapp"] },
    { id: "n-k2", at: demoAt(0, "08:00"), title: "Pemeriksaan K-2026-008 lewat tenggat", detail: "Sudah lewat lebih dari 3 hari dan dieskalasi ke Kankemenag.", href: "/safelapor/kasus/K-2026-008", tone: "danger", unread: true, channels: ["aplikasi", "email"] },
    { id: "n-k3", at: demoAt(-1, "21:16"), title: "Laporan K-2026-013 diteruskan personel", detail: "Diteruskan 1 jam 45 menit sesudah personel mengetahui.", href: "/safelapor/kasus/K-2026-013", tone: "info", unread: true, channels: ["aplikasi", "whatsapp"] },
    { id: "n-k4", at: demoAt(-4, "15:00"), title: "Laporan perkembangan pidana K-2026-010 jatuh tempo 12 Desember", detail: "Penetapan tersangka 5 Desember wajib dilaporkan ke Kankemenag dan Kanwil dalam 7 hari.", href: "/safelapor/kasus/K-2026-010", tone: "warning", unread: false, channels: ["aplikasi", "email"] },
    { id: "n-k5", at: demoAt(-2, "07:00"), title: "Kotak pengaduan perpustakaan putri belum dibuka 9 hari", detail: "Kotak dibuka berkala oleh dua anggota Satgas.", href: "/safelapor/kanal", tone: "warning", unread: false, channels: ["aplikasi"] },
  ],
  anggota_satgas: [
    { id: "n-a1", at: demoAt(-1, "21:16"), title: "Anda ditugaskan pada K-2026-013", detail: "Pelindungan segera berakhir malam ini pukul 21.15.", href: "/safelapor/kasus/K-2026-013", tone: "severe", unread: true, channels: ["aplikasi", "whatsapp"] },
    { id: "n-a2", at: demoAt(-6, "11:00"), title: "Pemeriksaan K-2026-011 dimulai", detail: "Batasnya 14 hari kerja pesantren.", href: "/safelapor/kasus/K-2026-011", tone: "info", unread: false, channels: ["aplikasi"] },
    { id: "n-a3", at: demoAt(-1, "07:00"), title: "SKCK Anda berakhir 20 Desember 2026", detail: "Perbarui lewat operator sebelum masa berlakunya habis.", tone: "warning", unread: true, channels: ["aplikasi", "email"] },
  ],
  pimpinan: [
    { id: "n-p1", at: demoAt(0, "08:00"), title: "Pemeriksaan K-2026-008 lewat tenggat", detail: "Sudah diteruskan ke Kankemenag sebagai eskalasi.", href: "/safelapor/kasus/K-2026-008", tone: "danger", unread: true, channels: ["aplikasi", "email"] },
    { id: "n-p2", at: demoAt(-2, "15:05"), title: "Keputusan K-2026-010 menunggu Anda", detail: "Hasil pemeriksaan sudah masuk; batas keputusan 23 Desember.", href: "/safelapor/kasus/K-2026-010", tone: "warning", unread: true, channels: ["aplikasi", "email"] },
    { id: "n-p3", at: demoAt(-1, "08:00"), title: "Langkah awal: hari ke-29 dari 30", detail: "Tata tertib, kode etik, dan pelatihan belum selesai.", href: "/dashboard", tone: "warning", unread: false, channels: ["aplikasi"] },
    { id: "n-p4", at: demoAt(-4, "09:00"), title: "Draf kebijakan siap ditetapkan", detail: "Delapan dari sepuluh unsur sudah terisi.", href: "/safeguard/kebijakan", tone: "info", unread: false, channels: ["aplikasi"] },
  ],
  operator: [
    { id: "n-o1", at: demoAt(-1, "07:00"), title: "7 personel belum menandatangani kode etik", detail: "Termasuk tiga pihak ketiga dan satu personel baru.", href: "/safeguard/kode-etik", tone: "warning", unread: true, channels: ["aplikasi"] },
    { id: "n-o2", at: demoAt(-8, "08:00"), title: "Ustadz Rizki Pratama mulai bertugas sebelum menandatangani pakta", detail: "Rekrutmen aman langkah 6 harus selesai sebelum bertugas.", href: "/safeguard/rekrutmen", tone: "severe", unread: true, channels: ["aplikasi", "email"] },
    { id: "n-o3", at: demoAt(-1, "07:00"), title: "SKCK Ustadz Hasan Basri berakhir 20 Desember", href: "/safeguard/personel", tone: "warning", unread: false, channels: ["aplikasi"] },
    { id: "n-o4", at: demoAt(-2, "10:00"), title: "Penilaian mandiri 2026: 19 dari 30 pernyataan dikonfirmasi", href: "/safeindeks", tone: "info", unread: false, channels: ["aplikasi"] },
  ],
  personel: [
    { id: "n-s1", at: demoAt(-1, "21:20"), title: "Laporan yang Anda teruskan sudah diterima Satgas", detail: "Terima kasih. Rincian penanganan bersifat rahasia.", tone: "success", unread: true, channels: ["aplikasi"] },
    { id: "n-s2", at: demoAt(-3, "09:00"), title: "Orientasi juknis untuk seluruh personel, 14 Desember", detail: "Aula utama, pukul 08.00.", href: "/pustaka", tone: "info", unread: false, channels: ["aplikasi", "whatsapp"] },
  ],
  kankemenag: [
    { id: "n-m1", at: demoAt(-2, "16:21"), title: "Laporan langsung baru dari PP Darul Hikmah", detail: "Terlapor pimpinan; ditangani petugas yang ditunjuk.", href: "/pantauan/laporan-langsung", tone: "severe", unread: true, channels: ["aplikasi", "email"] },
    { id: "n-m2", at: demoAt(0, "08:00"), title: "Eskalasi tenggat dari PP Darul Hikmah", detail: "Pemeriksaan satu kasus lewat lebih dari 3 hari.", href: "/dashboard", tone: "danger", unread: true, channels: ["aplikasi", "email"] },
    { id: "n-m3", at: demoAt(-12, "10:01"), title: "Laporan kejadian kasus berat diterima", detail: "PP Darul Hikmah, K-2026-010.", href: "/pantauan/kasus-berat", tone: "warning", unread: false, channels: ["aplikasi"] },
    { id: "n-m4", at: demoAt(-3, "09:00"), title: "Sampel verifikasi SAFEINDEKS 2026 ditetapkan", detail: "Minimal 20% pesantren per tahun.", href: "/pantauan/verifikasi", tone: "info", unread: false, channels: ["aplikasi"] },
  ],
  kanwil: [
    { id: "n-w1", at: demoAt(-12, "10:02"), title: "Laporan kejadian kasus berat dari Kabupaten Bogor", detail: "K-2026-010, dugaan tindak pidana.", href: "/pantauan/kasus-berat", tone: "warning", unread: true, channels: ["aplikasi", "email"] },
    { id: "n-w2", at: demoAt(-1, "08:00"), title: "5 pesantren pilot lewat 30 hari tanpa menuntaskan langkah awal", detail: "6 pesantren lain masih dalam 30 hari pertama.", href: "/pantauan/pesantren", tone: "warning", unread: false, channels: ["aplikasi"] },
  ],
  ditjen: [
    { id: "n-d1", at: demoAt(-3, "09:00"), title: "Instrumen PRA versi 1 menunggu pengesahan", detail: "Rapor PRA baru dibuka setelah instrumen disahkan (keputusan 5).", href: "/pengaturan/instrumen", tone: "warning", unread: true, channels: ["aplikasi"] },
    { id: "n-d2", at: demoAt(-7, "09:00"), title: "Libur nasional 2027 belum dimasukkan ke kalender hari kerja", href: "/pengaturan/kalender", tone: "info", unread: true, channels: ["aplikasi"] },
  ],
};
