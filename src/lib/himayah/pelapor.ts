/**
 * Apakah kiriman dari halaman pelapor sungguh sampai ke petugas. Selama `false`, laporan hanya tersimpan di browser
 * pelapor, jadi semua halaman pelapor memasang peringatan dan tidak ada yang menulis "sudah terkirim".
 *
 * Nilainya baru boleh `true` sesudah laporan, pesan di `/lacak`, dan jawaban `/survei` tersimpan di server DAN ada
 * petugas piket yang membacanya setiap hari.
 */
export const LAPORAN_DITERIMA_PETUGAS: boolean = false;
