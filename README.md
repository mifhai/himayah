# HIMAYAH

Frontend HIMAYAH (Direktorat Jenderal Pesantren). Fondasi UI kit dan kerangka dashboard diambil dari `simtren-fe`, tanpa modul fitur Simtren.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` untuk halaman depan publik; tombol Masuk di sana menuju halaman masuk `/login`. Selama autentikasi belum tersedia, form di sana hanya memeriksa bentuk isian lalu membuka `/dashboard`. Katalog komponen ada di `/ui-kit`.

## Mode prototipe

Semua modul masih memakai data contoh satu pesantren pilot (PP Darul Hikmah, rekaan) dan "saat ini" yang tetap: Rabu, 9 Desember 2026, 09.00 WIB (`src/lib/himayah/clock.ts`), supaya tenggat dan hitung mundur selalu sama saat didemokan.

- **Peran.** Masuk dengan salah satu akun contoh: emailnya di `DEMO_USERS` dan kata sandinya di `DEMO_PASSWORDS` (`src/lib/himayah/demo/people.ts`). Perannya mengikuti akun itu, dan sesudah masuk bisa diganti kapan saja lewat tombol **Prototipe** di kepala halaman dasbor. Menu dan isi halaman mengikuti peran (`ROUTE_ROLES` di `src/lib/himayah/roles.ts`).
- **Halaman pelapor tanpa akun.** `/lapor` (formulir santri), `/lapor/tablet` (tablet bersama), `/lacak` (cek status dengan kode lacak), dan `/survei` (survei anonim). Laporan yang dikirim di `/lapor` langsung masuk register Satgas.
- **Keadaan demo** (laporan baru, perubahan kasus, jejak akses) disimpan di `localStorage` (`src/lib/himayah/demo-store.ts`). Kembalikan ke awal lewat **Prototipe → Atur ulang data contoh**.
- **Acuan isi.** Daftar dari juknis (KDJ Pesantren No. 13/2026) ada di `src/lib/himayah/juknis.ts`; tiap halaman menandai fitur PRD yang diwujudkannya dengan lencana seperti "GD-1 · Rilis 1".
- **Tinjauan PRD** dan rekomendasinya: `docs/tinjauan-prd.md`.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/components/ui` | Komponen dasar (button, card, dialog, data table, tabs, dst). Baca `README.md` di folder ini. |
| `src/components/form` | Kontrol form berlabel (field, tanggal, unggah berkas, peta, rich text). |
| `src/components/icons` | Set ikon. |
| `src/components/charts` | Grafik ECharts dan peta Indonesia. |
| `src/components/layout` | Kerangka dashboard: sidebar, header, menu akun, page header, halaman status. |
| `src/components/features/ui-kit` | Halaman katalog `/ui-kit`. |
| `src/components/features/halaman-depan` | Halaman depan publik di `/`. Teksnya di `isi.ts` dan bersumber dari `juknis.ts`, warnanya token `--depan-*` dan `--payung-*` di `globals.css`, adegan payungnya di folder `payung` (lihat Halaman depan di bawah). |
| `src/components/features/landing` | Sisa halaman depan yang lama, masih dipakai halaman masuk dan halaman pelapor: logo, simbol partikel, huruf Instrument Serif, dan tombol jeda gerak. |
| `src/components/features/login` | Halaman masuk di `/login`, memakai warna, logo, dan simbol partikel dari `features/landing`; isiannya dari form kit. |
| `src/components/features/<modul>` | Halaman per modul: `beranda`, `safeguard`, `pembinaan`, `pustaka`, `safelapor`, `pelapor` (halaman publik), `safeindeks`, `rapor-pra`, `pantauan` (Kemenag), `pengaturan`. Komponen bersama HIMAYAH (penjaga peran, lencana fitur PRD, tenggat) di `features/himayah`. |
| `src/app/(dashboard)` | Rute di dalam kerangka dashboard. |
| `src/app/{lapor,lacak,survei}` | Halaman publik pelapor, di luar dashboard. |
| `src/lib/himayah` | Domain HIMAYAH: peran, acuan juknis, model kasus dan tenggat, hari kerja, data contoh (`demo/`), penyimpanan prototipe. |
| `src/lib/constants/navigation.ts` | Daftar menu samping; tiap butir tampil hanya bagi peran yang boleh membuka rutenya. |
| `src/lib/auth/current-user.ts` | Akun di header (akun contoh per peran sampai autentikasi tersedia). |

## Halaman depan

Gagasannya satu: payung. Santri melihatnya dari dalam, orang tua mencondongkannya ke anak, pesantren membukanya lewat lima langkah, dan Satgas membacanya sebagai jam 24 rusuk.

- **Warna payungnya sengaja hijau.** Payung merah, hitam, kuning polos, dan pelangi sudah menjadi lambang gerakan lain, jadi jangan dipakai untuk payung utama.
- **Orang-orangannya sengaja tanpa raut wajah**, dan halaman ini tidak memakai foto anak.

- **Adegan 3D** (`features/halaman-depan/payung`) digambar langsung dengan WebGL2 tanpa pustaka, dan dimuat sesudah teksnya tampil. Pemandangan tiap bagian ada di `views.ts`; `stage.ts` menghubungkannya dengan gulir dan tombol. Tidak ada model atau gambar yang diunduh.
- **Tanpa WebGL2 atau JavaScript**, yang tampil gambar diam di `public/images/halaman-depan`, dipotret dari adegan yang sama. Bila adegannya diubah, gambar ini dan gambar berbagi (`berbagi-v1.jpg`) perlu dipotret ulang dengan nomor versi baru.
- **Gerak dikurangi**: hujan diam dan pemandangan berganti tanpa peralihan, mengikuti pengaturan perangkat atau tombol jeda.
- **Huruf judul** `himayah-judul.woff2` dibuat dari Inter oleh `scripts/huruf-judul.mjs`: "a" satu tingkat, titik bulat, sudut lunak. Hanya memuat huruf Latin dasar.
- **Nomor pertolongan** diambil dari `KONTAK_NASIONAL`. Selama `LAPORAN_DITERIMA_PETUGAS` masih `false`, halaman ini hanya mengarahkan ke nomor itu dan menyebut `/lapor` sebagai percobaan.

## Menambah modul

1. Daftarkan rute dan peran yang boleh membukanya di `ROUTE_ROLES` (`src/lib/himayah/roles.ts`).
2. Buat rute di `src/app/(dashboard)/<modul>/page.tsx` yang mengekspor `metadata.title`, dan bungkus isinya dengan `RoleGate`.
3. Daftarkan menunya di `NAV_ENTRIES` (`src/lib/constants/navigation.ts`) dengan `route` yang sama.

## Deploy

Di server, aplikasi ini berjalan di PM2 (`ecosystem.config.cjs`, nama `himayah`, port 3002) dan dibuka lewat nginx di `https://pesantren.kemenag.go.id/himayah`, berdampingan dengan portal pesantren (`/`, port 3000) dan Rumah Kitab (`/rumahkitab`, port 3001).

Sekali di awal, di `/var/www/himayah`:

```bash
echo "NEXT_PUBLIC_BASE_PATH=/himayah" > .env.production
npm ci && npm run build
pm2 start ecosystem.config.cjs && pm2 save
```

Sesudahnya cukup `npm run deploy`: tarik kode, build, lalu reload PM2.

`NEXT_PUBLIC_BASE_PATH` menjadi `basePath` Next. `next/link` dan router menambahkan awalan itu sendiri; alamat berkas di `public/` (gambar, `fetch`, `url()` CSS) harus lewat `withBasePath` dari `src/lib/base-path.ts`, atau `IMAGES` yang sudah memakainya. Di lokal variabel ini kosong, jadi `npm run dev` tetap di `http://localhost:3000`.
