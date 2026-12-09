# Tinjauan PRD HIMAYAH

9 Desember 2026

Dokumen ini meninjau PRD SIRAMA (1 Desember 2026) terhadap Keputusan Dirjen Pesantren Nomor 13 Tahun 2026 (juknis), yang ditetapkan 2 November 2026. Temuannya berasal dari dua sumber:

- membaca kedua dokumen,
- membangun prototipe seluruh modul di repo ini, karena banyak celah baru terlihat saat alurnya dijalankan.

Usulan yang sudah diterapkan di prototipe ditandai dengan rujukan halaman di bagian I.

## Ringkasan

Fondasi PRD sudah tepat:

- akses menurut kebutuhan penanganan,
- tidak ada tombol tolak laporan,
- alur mengikuti Tabel 5.2,
- bukti otomatis supaya pesantren tidak mengisi dua kali,
- jalur khusus bila terlapornya pimpinan.

Masalahnya ada di tiga kelompok.

**1. Kebocoran yang belum diatur.**

Aturan kerahasiaan PRD fokus pada isi kasus. Padahal keberadaan sebuah kasus bisa bocor lewat jalan lain:

- nomor kasus yang berurutan,
- angka laporan semesteran yang disetujui pimpinan,
- pemeriksaan komposisi Satgas,
- jejak akses,
- angka kecil di dasbor,
- isi notifikasi WhatsApp.

Kasus yang paling rawan justru kasus dengan terlapor pimpinan, yang hendak dilindungi PRD. Lihat bagian D.

**2. Selisih dengan juknis dan pertentangan di dalam PRD.** Ada lebih dari dua puluh butir, antara lain:

- daftar langkah awal Bab IX,
- 7 ranah pemulihan (PRD menulis 6),
- dua jenis laporan ke Kankemenag,
- arti "hari kerja",
- empat tenggat yang saling bertentangan di dalam juknis sendiri.

Lihat bagian B dan C.

**3. Urutan rilis.** Gerbang Rilis 1 meminta simulasi seluruh alur kasus, padahal asesmen dan kualifikasi (LP-14) baru ada di Rilis 2. Lihat bagian C.

### Tujuh hal yang paling mendesak

1. **Ganti nama SIRAMA menjadi HIMAYAH** di semua dokumen. Nama ini diambil dari judul juknis sendiri: "Sistem Perlindungan Santri/Himayatu Tholabah".
2. **Tutup kebocoran keberadaan kasus.** Pakai nomor kasus tidak berurutan atau register terpisah. Laporan semesteran tidak boleh menghitung kasus yang disembunyikan dari pimpinan. Hasil pemeriksaan "sedang diperiksa" dikirim ke Kankemenag, bukan ditampilkan ke pesantren.
3. **Samakan langkah awal dengan Bab IX juknis**: tata tertib, Satgas, kanal, kode etik, dan pelatihan.
4. **Pindahkan asesmen dan kualifikasi (LP-14) ke Rilis 1.**
5. **Pisahkan laporan kejadian kasus berat dari laporan perkembangan pidana,** dan sediakan pelacak status hukum.
6. **Tetapkan arti "hari kerja"** (libur pekanan per pesantren) dan putuskan empat pertentangan tenggat di juknis.
7. **Kunci status "mulai bertugas" sampai pakta ditandatangani.** Contohnya di prototipe: personel baru sudah bertugas sebelum menandatangani pakta.

## A. Penamaan

| Hal | Usulan |
| --- | --- |
| Nama sistem | **HIMAYAH** (Himayatu Tholabah), sesuai judul juknis. Ganti "SIRAMA" di PRD, KAK, dan RAB-HPS, termasuk keputusan kunci 1. |
| Modul | SAFEGUARD, SAFELAPOR, dan SAFEINDEKS tetap, karena istilahnya dari juknis. SAFENORMA, SAFEKADER, dan SAFEMITRA cukup menjadi nama bagian. |
| Satgas | "Satgas PPK" (Satuan Tugas Pencegahan dan Penanganan Kekerasan), sesuai juknis. |
| Nama rilis | "Bulan Pertama" mudah tertukar dengan "30 hari pertama pesantren" di Bab IX. Usul diganti menjadi Rilis 1, 2, dan 3. |

## B. Selisih PRD dengan juknis

| No | PRD | Juknis | Usulan |
| --- | --- | --- | --- |
| 1 | Langkah awal: kebijakan, tata tertib, Satgas, kanal, kode etik (bagian 9 dan 10) | Bab IX a–e: tata tertib, Satgas, kanal, kode etik, **pelatihan**. Kebijakan tidak termasuk. | Metrik mengikuti a–e; kebijakan menjadi langkah persiapan. GD-8 minimal "catat pelatihan" masuk Rilis 1. |
| 2 | LP-18: pemulihan "6 ranah" | Tabel 7.1 memuat **7 ranah**, termasuk ekonomi. Bab VII A dan Lampiran 5 menyebut 6. | Pakai 7 ranah sesuai Tabel 7.1. |
| 3 | GD-1: kebijakan "11 unsur" | Butir 1–10 Bab IV A adalah unsur isi. Butir 11 adalah langkah penetapan a–g. | 10 unsur isi ditambah daftar periksa penetapan, termasuk tim dengan santri dan orang tua. |
| 4 | Bagian 7: orang tua diberi tahu di tahap 3 (2 × 24 jam), tanpa pengecualian | Bab VI A4 dan Lampiran 5: termasuk pelindungan segera (1 × 24 jam). Dikecualikan bila pemberitahuan membahayakan korban; yang diberi tahu lalu lembaga layanan. | Pakai 1 × 24 jam dan pengecualian dengan alasan tertulis, mis. pelaku keluarga korban. |
| 5 | Tidak diatur | Penonaktifan terlapor: Bab VI A5 (dalam 1 × 24 jam, pengamanan) berbeda dengan Tabel 5.2 tahap 7 ("setelah dinilai berdasar"). | Ditjen memutuskan. Prototipe memakai Bab VI A5. |
| 6 | Tidak diatur | Keputusan pimpinan: Tabel 5.2 menyebut 14 hari kerja, bisa diperpanjang sekali; Lampiran 5 menyebut 7 hari kerja. | Ditjen memutuskan. Prototipe memakai Tabel 5.2. |
| 7 | LP-13: satu laporan kasus berat 7 hari kerja | Ada dua kewajiban berbeda. Laporan kejadian: 7 hari kerja (Bab VIII C4). Laporan sesudah keputusan: 7 hari kerja. Untuk pidana: 7 hari sesudah tiap penetapan tersangka, terdakwa, terpidana, dan bebas (Tabel 5.2 tahap 11). | Dua jenis laporan ditambah pelacak status hukum yang memicu pengingat. |
| 8 | Tidak diatur | Pemeriksaan dan keputusan "dapat diperpanjang satu kali" | Perpanjangan sekali dengan alasan tertulis, hanya sebelum tenggat lewat, dan terlihat Kankemenag. |
| 9 | Tenggat "hari kerja" | Tidak menjelaskan hari kerja siapa | Libur pekanan per pesantren (banyak yang libur Jumat) ditambah kalender libur nasional di Ditjen. |
| 10 | Anggota Satgas: "kasus yang ditugaskan" | Bab V D1a: Satgas memuat perwakilan santri. Bab VIII C2: register hanya untuk Ketua Satgas dan pimpinan. | Perwakilan santri bekerja di pencegahan dan tidak membuka kasus. Anggota lain hanya membuka kasus yang ditugaskan, bukan register. |
| 11 | LP-4: pencatatan kotak pengaduan | Tabel 5.1: dibuka berkala oleh **dua** anggota Satgas | Wajib mencatat dua pembuka. Tetapkan frekuensi minimal (prototipe: 7 hari). |
| 12 | PR-4: "dimensi keamanan dari SAFEINDEKS" | Bab II E: 9 dimensi PRA tanpa dimensi "keamanan" | Petakan 6 dimensi SAFEINDEKS ke 6 dimensi PRA yang sepadan, atau pastikan ke KMA 91/2025. |
| 13 | 11 peran "mengikuti Bab I C" | Bab I C mendaftar 7 kelompok, termasuk pengawas dan pengurus santri | Tambahkan pengawas, petugas layanan Kankemenag (keputusan 2), petugas Telepontren (keputusan 3), dan verifikator (keputusan 10). |
| 14 | LP-14: kualifikasi Tabel 6.1 | "Hukuman fisik yang menimbulkan cedera" (etik berat) tumpang tindih dengan "penganiayaan yang menimbulkan luka" (pidana) | Pedoman Ditjen. Sementara itu, sistem mewajibkan alasan dan mencatat bahwa korban diberi tahu haknya melapor. |
| 15 | IX-1 | Lampiran 1 II.4 "rasio pengasuh memadai" tanpa angka acuan | Ditjen menetapkan rasio acuan. |
| 16 | Tidak diatur | Tidak ada aturan siapa yang menonaktifkan terlapor pimpinan. Tabel 6.3 juga tidak memuat sanksi bagi pimpinan. | Tetapkan peran yayasan dan Kankemenag. |
| 17 | Keputusan 4: direktori rujukan dikelola Kankemenag | Lampiran 6: daftar diisi dan diperbarui **Satgas** setahun sekali. Isinya juga berbeda dari Tabel 6.2 (dinas sosial/PPPA dan LPSK/KPAI). | Direktori wilayah dari Kankemenag, dilengkapi Satgas. Satukan daftar jenis layanan. |
| 18 | GD-6: satu fitur untuk kebijakan dan kanal | Bab IV H2 hanya menyebut saat penerimaan santri baru | Pisahkan. Kanal bisa dibagikan lebih dulu, kebijakan menunggu SK. Sediakan juga penyusulan untuk wali santri lama. |

Catatan untuk revisi juknis berikutnya:

- Bab IX menulis "empat langkah" tetapi mendaftar lima.
- Telepontren tercantum sebagai kanal internal sekaligus eksternal (Tabel 5.1).
- Langkah 7 rekrutmen aman (pelatihan Satgas) janggal ada di alur rekrutmen.
- Bab VIII C3 tidak memberi tenggat laporan semesteran, padahal PRD memakai metrik "tepat waktu".

## C. Konsistensi di dalam PRD

1. **Bagian 3** menyebut satu-satunya jalur kasus ke Kemenag adalah laporan kasus berat. Padahal ada tiga: laporan langsung (LP-8), kasus dengan terlapor pimpinan atau Ketua Satgas (bagian 8), dan laporan kasus berat.
2. **Isi laporan kasus berat.** Bagian 3 hanya membolehkan nomor kasus atau inisial, sedangkan bagian 8 membolehkan "ringkasan tersamar" ke Kankemenag. Usul: nomor kasus, kualifikasi, tindakan, rujukan, dan status hukum. Inisial korban tidak dikirim ke Kanwil dan Ditjen, karena Bab VI E melarang inisial yang mudah dikenali.
3. **Bagian 4** memberi Kankemenag "data agregat", sementara keputusan 2 meminta petugas Kankemenag menangani laporan langsung beserta identitas. Pisahkan peran "Kankemenag (pembina)" dari "Petugas layanan Kankemenag".
4. **Bagian 8** memberi Kanwil dan Ditjen data agregat saja, padahal keputusan 13 meminta Ditjen menetapkan level per pesantren. Usul:
   - level dan status per pesantren boleh dilihat semua peran wilayah;
   - skor SAFEINDEKS dan rekap kasus per pesantren hanya untuk Kankemenag.
5. **"Keputusan 5"** di bagian 10 ambigu, karena bagian 1 berisi keputusan kunci 1–5 dan bagian 11 berisi keputusan 1–14. Beri kode berbeda.
6. **Gerbang Rilis 1** meminta simulasi seluruh alur, tetapi LP-14 sampai LP-19 di Rilis 2. LP-10 dan LP-13 juga butuh kualifikasi dari LP-14. Pindahkan LP-14, LP-15, dan versi dasar LP-16 sampai LP-18 ke Rilis 1. GD-5 (pengingat tinjauan kebijakan) juga murah dibuat bersama penetapan SK.
7. **Metrik "korban memperoleh pemulihan 100%"** baru terukur sesudah LP-18.
8. **Target "≥ 50% jawaban SAFEINDEKS otomatis"** bergantung pada modul Rilis 2–3. Di Rilis 1 hanya sekitar 11 dari 30 (37%). Pakai target bertahap.

## D. Kebocoran yang perlu ditutup (P0)

Semua butir ini muncul saat alur dijalankan di prototipe. Kasus yang paling rawan adalah kasus dengan terlapor pimpinan.

1. **Nomor kasus berurutan.** Register pimpinan melompat dari K-2026-011 ke K-2026-013, dan lompatan itu menunjukkan ada kasus yang disembunyikan darinya. Usul: nomor kasus tidak berurutan, atau register dan penomoran terpisah untuk laporan langsung ke Kankemenag dan kasus dengan terlapor pimpinan.
2. **Laporan semesteran.** Laporan ini disetujui pimpinan. Bila kasus yang disembunyikan ikut dihitung, selisih angkanya membocorkan kasus itu. Usul: kasus tersembunyi tidak dihitung di laporan pesantren; Kankemenag merekapnya sendiri. Prototipe sudah begini.
3. **Pemeriksaan komposisi Satgas.** Bila hasil "tidak ada anggota yang sedang diperiksa" langsung tampil, pesantren bisa menambah calon satu per satu untuk menebak siapa yang diperiksa. Usul: hasil gagal tidak ditampilkan ke pesantren tetapi diteruskan ke Kankemenag. Status "sedang diperiksa" juga tidak boleh tampil di daftar personel, dan tidak dipakai menyaring pilihan apa pun yang terlihat pesantren, seperti daftar pembimbing.
4. **Laporan "kirim langsung ke Kankemenag"** (LP-8) tidak masuk register pesantren sama sekali, termasuk register Ketua Satgas. Jejak aksesnya juga dicatat terpisah, supaya pesantren tidak tahu laporan itu ada.
5. **Angka kecil di dasbor wilayah.**
   - Hitungan kasus per kategori di bawah 5 pada tingkat kab/kota ditulis "<5".
   - Satu sel lain ikut disamarkan, karena bila hanya satu sel disamarkan dan totalnya tampil, angkanya bisa dihitung balik.
6. **Notifikasi di luar aplikasi.** Email dan WhatsApp hanya berbunyi "Ada tugas baru di HIMAYAH" dengan tautan masuk, tanpa nomor kasus. Ponsel di pesantren sering dipakai bersama.
7. **Pemisahan tugas akun.**
   - Operator tidak bisa memberi peran Satgas atau mengatur ulang verifikasi dua langkah Satgas dan pimpinan; keduanya lewat SK Satgas dan Kankemenag.
   - Perubahan susunan Satgas selagi ada kasus berjalan diberitahukan ke Kankemenag.
8. **Register tidak bisa dihapus.**
   - Koreksi ditambahkan sebagai catatan baru, tanpa menimpa isi lama.
   - Duplikat digabung dengan alasan yang terlihat Kankemenag.
   - Tidak ada tombol tolak atau hapus.
9. **Formulir publik tanpa unggahan apa pun** (Bab VIII D5). Ini juga mencegah materi kekerasan seksual anak tersimpan di server. Bukti seperti tangkapan layar diunggah Satgas di berkas kasus.
10. **Halaman pelapor di perangkat bersama.**
    - Judul tab dan riwayat browser tidak menyebut "lapor".
    - Tombol keluar cepat menuju situs netral.
    - Kode lacak tidak pernah masuk alamat halaman.

## E. Rekomendasi produk (P1)

**Pelapor dan kode lacak**

1. **Pesan dua arah anonim lewat kode lacak**, supaya laporan anonim bisa ditelusuri tanpa membuka identitas pelapor. Pesan Satgas tidak pernah memuat nama.
2. **Kode lacak** berupa nama bunga ditambah empat angka (mis. MELATI-2741), sehingga mudah diingat anak tanpa ponsel. Kode harus unik, percobaan dibatasi server, dan kode kedaluwarsa setelah kasus ditutup.
3. **Pemeriksaan status dari tablet bersama** masuk lingkup LP-3. Untuk kotak pengaduan, sediakan slip kode lacak yang bisa dicetak.
4. **Pilihan jenis kelamin petugas** yang menghubungi pelapor, sejalan dengan petugas laki-laki dan perempuan di Tabel 5.1.
5. **Tablet bersama:**
   - ditempatkan di lokasi netral;
   - memakai mode kiosk perangkat dan papan ketik tanpa riwayat;
   - tanpa kamera;
   - sesi bersih otomatis. Lama jeda (prototipe: 90 detik) perlu diuji dengan anak.

**Penanganan kasus**

6. **Penautan laporan ke kasus dan peringatan pola** bila terlapor yang sama muncul di lebih dari satu kasus. Saat Ketua menugaskan anggota yang inisialnya cocok dengan terlapor, sistem memberi peringatan.
7. **Definisi metrik utama.** "Ditindaklanjuti dalam 1 × 24 jam" berarti pelindungan segera dimulai paling lama 24 jam sesudah laporan diterima.
   - Jam mulai per kanal: formulir saat dikirim; kotak saat dibuka; laporan personel saat personel mengetahui.
   - Laporan yang belum lewat 24 jam dikeluarkan dari penyebut.
8. **Teks "celah sistem" pada tinjauan pascakasus** (LP-19) ditulis terpisah dari isi kasus, supaya fitur AI (IX-6) bisa membacanya tanpa pernah membaca kasus.

**SAFEGUARD**

9. **Pakta menyebut versi kebijakan.**
   - Personel menandatangani ulang sesudah kebijakan ber-SK (Bab VII C7).
   - Personel diberi akses baca ke kebijakan.
   - Pakta digital tidak menyimpan NIK.
10. **Rekrutmen aman dicatat per langkah, bukan jumlah langkah.**
    - Interval pembaruan SKCK diisi di kebijakan.
    - Pemeriksaan referensi lintas pesantren lewat Kankemenag dijawab ya atau tidak, dengan persetujuan calon dan dasar hukum menurut UU PDP. Ini mencegah larangan Bab VI D6: pelaku diberhentikan diam-diam lalu bekerja di lembaga lain.
11. **Daftar kata kunci tinjauan tata tertib** ditetapkan Ditjen secara nasional, karena kata seperti "berdiri" bisa salah tangkap. Buku panduan santri ikut dipindai.
12. **Data induk dan personel dari EMIS Pesantren**, ditambah masuk tunggal (SSO) bila tersedia.
13. **Tanda tangan pakta dan konfirmasi orang tua** cukup lewat tautan dan kode OTP, tanpa akun.
14. **Juru bicara resmi** (Bab VI E) dicatat di kebijakan atau di halaman Satgas.

**SAFEINDEKS dan Rapor PRA**

15. **Kemenag hanya melihat penilaian yang sudah dikirim**, bukan draf, supaya pengisian tetap jujur. Jawaban otomatis yang diubah tim ditandai untuk verifikator.
16. **Satu RTL boleh mencakup beberapa pernyataan** yang celahnya sama. Dengan 21 jawaban Belum atau Sebagian, satu RTL per pernyataan terlalu berat.
17. **Survei anonim.**
    - Hasil tampil hanya bila ada minimal 10 jawaban per kelompok.
    - Token kertas sekali pakai mencegah pengisian berulang tanpa mengorbankan anonimitas.
    - Selisih antara survei dan laporan dipakai sebagai sinyal penjangkauan (Bab VII C), bukan peringkat. Contohnya di data contoh: sekitar 19 santri (9%) menyatakan pernah mengalami kekerasan, sedangkan laporan yang masuk 8.
18. **Tren indikator (PR-7)** dihitung per kohort pesantren yang sama, supaya persen tidak turun hanya karena ada pesantren baru.
19. **Satuan dan pembulatan sampel verifikasi 20%** ditetapkan. Dibulatkan ke atas per kab/kota membuat kab/kota dengan satu atau dua pesantren tersampel 50–100%.

**Lain-lain**

20. **Fitur AI** (IX-6, PR-11) hanya membaca data kelembagaan atau agregat, dan dijalankan sesuai keputusan 1 (PDN) atau lewat penyedia dengan perjanjian pemrosesan data.
21. **Halaman ringan** untuk pesantren berinternet lemah, ditambah formulir kertas Lampiran 3 (LP-4).
22. **Materi dan survei untuk santri di atas 18 tahun.** Tiga kelompok usia di Tabel 4.4 tidak mencakup mereka.

## F. Keputusan tambahan yang perlu dari Ditjen

Daftar ini melengkapi empat tindakan di akhir PRD.

- [ ] Tenggat pemberitahuan orang tua dan pengecualiannya (B-4).
- [ ] Waktu penonaktifan terlapor, dan siapa yang menonaktifkan bila terlapornya pimpinan (B-5, B-16).
- [ ] Tenggat keputusan pimpinan: 7 atau 14 hari kerja (B-6).
- [ ] Batas etik berat dengan dugaan pidana untuk cedera fisik (B-14).
- [ ] Rasio pengasuh acuan (B-15).
- [ ] Pemetaan dimensi SAFEINDEKS ke PRA (B-12), cara menggabungkan level 9 dimensi, dan arti "sudah berjalan" untuk syarat level 4 (keputusan 12).
- [ ] Tenggat dan periode data laporan semesteran.
- [ ] Kalender libur nasional tahunan (B-9). Untuk laporan langsung yang hanya ditangani Kankemenag: pakai kalender kantor atau kalender pesantren?
- [ ] Siapa yang mengirim laporan kasus berat bila kasusnya hanya ada di register Kankemenag.
- [ ] Frekuensi verifikasi papan informasi dan pembukaan kotak pengaduan.
- [ ] Kapasitas dan cara mengukur jarak untuk Pesantren Sahabat (PR-8).

## G. Risiko anggaran dan jadwal

54 fitur dalam 12 minggu dengan 11,75 orang-bulan berarti rata-rata sekitar 6,5 orang-hari per fitur. Angka itu sudah termasuk enkripsi per kasus, verifikasi dua langkah, integrasi WhatsApp, dan uji keamanan. Usulan:

- uji penetrasi independen di luar kontrak pengembang;
- biaya operasional dianggarkan terpisah: WhatsApp Business API, OTP, dan hosting di PDN;
- Rilis 3 dijadikan opsi bila waktu tidak cukup.

## H. Pembaruan PRD yang disarankan

- [ ] Ganti nama SIRAMA menjadi HIMAYAH.
- [ ] Tambahkan bagian D (kebocoran) ke bagian 5 dan 8 PRD.
- [ ] Samakan langkah awal dengan Bab IX (B-1).
- [ ] Pindahkan LP-14, LP-15, dan GD-5 ke Rilis 1 (C-6).
- [ ] Ubah LP-18 menjadi 7 ranah (B-2) dan GD-1 menjadi 10 unsur ditambah langkah penetapan (B-3).
- [ ] Pecah LP-13 dan tambahkan pelacak status hukum (B-7).
- [ ] Pisahkan GD-6 menjadi konfirmasi kanal dan konfirmasi kebijakan (B-18).
- [ ] Tambahkan peran petugas layanan Kankemenag, petugas Telepontren, verifikator, dan pengawas (B-13).
- [ ] Perbaiki pernyataan "satu-satunya jalur" dan samakan isi laporan kasus berat (C-1, C-2).

## I. Yang sudah ada di prototipe

Prototipe memakai data contoh satu pesantren pilot (PP Darul Hikmah, rekaan) dan "saat ini" yang tetap: Rabu, 9 Desember 2026, 09.00 WIB.

- **Ganti peran.** Peran diganti lewat tombol **Prototipe** di kepala halaman atau dari halaman masuk.
- **Laporan dari formulir publik.** Laporan yang dikirim lewat `/lapor` langsung masuk register Satgas.

| Usulan | Letak di prototipe |
| --- | --- |
| Lima langkah awal Bab IX dan hitung mundur 30 hari | Beranda pesantren |
| Pemisahan tugas akun, verifikasi dua langkah | Pengaturan → Akun dan Peran |
| Notifikasi tanpa rincian kasus | Notifikasi |
| Hari kerja per pesantren dan kalender libur nasional | Profil Pesantren; Kalender Hari Kerja (Ditjen) |
| Jejak akses tanpa isi; kasus tersembunyi dan laporan langsung tidak muncul di log pesantren | Jejak Akses |
| Kasus terlapor pimpinan: tersembunyi dari pimpinan, keluarga terlapor dikeluarkan otomatis | Register Kasus dan detail K-2026-012; Laporan Langsung (Kankemenag) |
| Laporan "langsung ke Kankemenag" tidak masuk register pesantren | `/lapor` → Laporan Langsung |
| Tenggat, perpanjangan satu kali, eskalasi Ketua Satgas → pimpinan → Kankemenag | Detail kasus K-2026-008 dan K-2026-009 |
| Sembilan larangan wajib dibaca sebelum keputusan; batas etik berat dan pidana | Detail kasus, tab Pemeriksaan dan Keputusan, tab Asesmen |
| Dua jenis laporan ke Kankemenag dan pelacak status hukum | Detail kasus K-2026-010 |
| Tujuh ranah pemulihan dengan pendamping pilihan korban | Detail kasus K-2026-010 |
| Kode lacak bunga dan empat angka, pesan dua arah, batas percobaan, keluar cepat | `/lapor`, `/lapor/tablet`, `/lacak` |
| Perwakilan santri di Satgas tanpa akses kasus; pemeriksaan komposisi tanpa nama | Satgas PPK |
| Status "mulai bertugas" ditahan sampai pakta ditandatangani | Rekrutmen Aman |
| Laporan semesteran tanpa kasus tersembunyi | SAFEINDEKS → Laporan Semesteran |
| Survei tampil hanya bila minimal 10 jawaban per kelompok | SAFEINDEKS → Survei Santri; `/survei` |
| Penyamaran kelompok kecil, tafsir juknis di samping angka laporan | Dasbor Kemenag; detail pesantren pilot |
| Pemetaan SAFEINDEKS ke dimensi PRA dan jalan naik level | Rapor PRA; Instrumen PRA (Ditjen) |
| Penanda fitur PRD per halaman (mis. "GD-1 · Rilis 1") | Lencana di samping judul tiap halaman |

Yang belum ada di prototipe:

- **Perubahan demo di beberapa modul hanya disimpan di memori halaman.** Modulnya: SAFEGUARD, SAFEINDEKS, Pantauan Kemenag, Rekrutmen, Pelatihan, dan Orang Tua. Isinya kembali ke data contoh saat halaman dimuat ulang. Laporan dan kasus disimpan di browser sampai **Prototipe → Atur ulang data contoh**.
- **Bukti SAFEINDEKS masih teks tetap.** Teks bukti di SAFEINDEKS belum dihitung ulang dari perubahan di halaman SAFEGUARD. Beranda sudah ikut berubah.
- Belum dibuat:
  - halaman publik tanda tangan pihak ketiga;
  - verifikasi Kankemenag sesudah Rapor PRA diajukan;
  - integrasi API Telepontren (LP-20).
