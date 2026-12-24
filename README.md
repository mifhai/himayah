# HIMAYAH

Frontend HIMAYAH (Direktorat Jenderal Pesantren): tempat melaporkan kekerasan di pesantren, dan tempat satgas Kemenag, KemenPPPA, dan ormas menanganinya bersama. Operator lembaga tidak masuk ke sini; penilaian Ramah Anak diisi di SIMTREN. Lingkup dan alasannya ada di [`docs/prd-himayah-satgas.md`](docs/prd-himayah-satgas.md).

Fondasi UI kit dan kerangka dashboard diambil dari `simtren-fe`, tanpa modul fitur Simtren.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` untuk landing page publik. Melapor di `/lapor`, mengecek laporan di `/lacak`, dan satgas masuk di `/login`. Katalog komponen ada di `/ui-kit`.

## Mode prototipe

Semua isinya data contoh dengan "saat ini" yang tetap: Rabu, 9 Desember 2026, 09.00 WIB (`src/lib/himayah/clock.ts`), supaya tenggat dan hitung mundur selalu sama saat didemokan.

- **Laporannya belum dibaca siapa pun.** Laporan dari `/lapor` hanya tersimpan di browser pelapor. Selama itu, semua halaman pelapor dan landing page menampilkan peringatan beserta nomor darurat. Peringatannya hilang lewat `LAPORAN_DITERIMA_PETUGAS` di `src/lib/himayah/pelapor.ts`; ubah hanya sesudah laporan tersimpan di server dan ada petugas piket yang membacanya setiap hari.
- **Akun.** Masuk dengan salah satu akun contoh: daftarnya di `AKUN_DEMO`, emailnya di `AKUN`, dan kata sandinya di `DEMO_PASSWORDS` (`src/lib/himayah/demo/lembaga.ts`). Sesudah masuk, akunnya bisa diganti lewat tombol **Prototipe** di kepala halaman, supaya satu kasus bisa dilihat dari tiap satgas.
- **Mencoba alurnya.** Kirim laporan di `/lapor`, tugaskan sebagai koordinator Satgas Safesantri, kerjakan sebagai Kanwil Jawa Barat, undang Satgas RMI PBNU, lalu cek statusnya di `/lacak` dengan kode lacaknya. `/lapor/tablet` adalah mode tablet bersama.
- **Keadaan demo** disimpan di `localStorage` (`src/lib/himayah/demo-store.ts`). Kembalikan ke awal lewat **Prototipe → Atur ulang data contoh**.
- **Acuan isi.** Daftar dari juknis (KDJ Pesantren No. 13/2026) ada di `src/lib/himayah/juknis.ts`. Tiap halaman menandai fitur PRD yang diwujudkannya dengan lencana seperti "Fitur 4".

## Siapa melihat apa

Perannya empat (`src/lib/himayah/roles.ts`): koordinator, anggota, pemantau, dan admin Ditjen. Menjadi anggota satgas tidak membuka kasus apa pun; yang membukanya penunjukan atau undangan per kasus. Batasnya dihitung di satu tempat, `aksesKasus` di `src/lib/himayah/kasus.ts`:

| Peran di kasus | Isi kasus | Nama korban | Nama pelapor |
| --- | --- | --- | --- |
| Penanggung jawab (Kemenag) | Ya | Ya | Ya |
| Pendamping korban (UPTD PPA) | Ya | Ya | Hanya bila korban yang melapor |
| Satgas yang diundang (mis. ormas) | Ringkasan tanpa nama | Bila dibuka penanggung jawab | Tidak |
| Koordinator Kemenag | Ringkasan tanpa nama, sesudah ditugaskan | Hanya sebelum ditugaskan | Hanya sebelum ditugaskan |
| Pencatat laporan | Hanya sampai tahap mana | Tidak | Tidak |

Aturan ini baru berjalan di browser. Di server, jawaban API harus sudah disaring dengan aturan yang sama sebelum dikirim.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/components/ui` | Komponen dasar (button, card, dialog, data table, tabs, dst). Baca `README.md` di folder ini. |
| `src/components/form` | Kontrol form berlabel (field, tanggal, unggah berkas, peta, rich text). |
| `src/components/icons` | Set ikon. |
| `src/components/charts` | Grafik ECharts dan peta Indonesia. |
| `src/components/layout` | Kerangka dashboard: sidebar, header, menu akun, page header, halaman status. |
| `src/components/features/ui-kit` | Halaman katalog `/ui-kit`. |
| `src/components/features/landing` | Landing page publik di `/`. Isinya di `content.ts`, warnanya token `--landing-*` di `globals.css`, huruf judulnya Instrument Serif (`src/app/fonts`). |
| `src/components/features/login` | Halaman masuk di `/login`, memakai warna, logo, dan simbol partikel landing page; isiannya dari form kit. |
| `src/components/features/<modul>` | Halaman satgas per modul: `beranda`, `laporan` (Laporan Masuk dan Catat Laporan), `kasus`, `pesantren`, `angka`, `pengaturan`. Halaman pelapor di `pelapor`. Komponen bersama (penjaga peran, lencana fitur PRD, tenggat) di `himayah`. |
| `src/app/(dashboard)` | Rute satgas, di dalam kerangka dashboard. |
| `src/app/{lapor,lacak}` | Halaman publik pelapor, di luar dashboard. |
| `src/lib/himayah` | Domain HIMAYAH: kasus, tahap, tenggat, dan hak lihat (`kasus.ts`), peran, lembaga, daftar tugas, acuan juknis, hari kerja, pilihan formulir pelapor, data contoh (`demo/`), dan penyimpanan prototipe. |
| `src/lib/constants/navigation.ts` | Daftar menu samping; tiap butir tampil hanya bagi akun yang boleh membuka rutenya. |
| `src/lib/auth/current-user.ts` | Akun yang sedang dipakai (akun contoh sampai autentikasi tersedia). |

## Menambah modul

1. Daftarkan rute dan siapa yang boleh membukanya di `ROUTE_RULES` (`src/lib/himayah/roles.ts`).
2. Buat rute di `src/app/(dashboard)/<modul>/page.tsx` yang mengekspor `metadata.title`, dan bungkus isinya dengan `RoleGate`.
3. Daftarkan menunya di `NAV_ENTRIES` (`src/lib/constants/navigation.ts`) dengan `route` yang sama.

## Deploy

Sebelum memasang di alamat yang bisa dibuka umum, baca butir pertama **Mode prototipe**: selama laporannya belum sampai ke petugas, peringatan di halaman pelapor tidak boleh dihilangkan.

Di server, aplikasi ini berjalan di PM2 (`ecosystem.config.cjs`, nama `himayah`, port 3002) dan dibuka lewat nginx di `https://pesantren.kemenag.go.id/himayah`, berdampingan dengan portal pesantren (`/`, port 3000) dan Rumah Kitab (`/rumahkitab`, port 3001).

Sekali di awal, di `/var/www/himayah`:

```bash
echo "NEXT_PUBLIC_BASE_PATH=/himayah" > .env.production
npm ci && npm run build
pm2 start ecosystem.config.cjs && pm2 save
```

Sesudahnya cukup `npm run deploy`: tarik kode, build, lalu reload PM2.

`NEXT_PUBLIC_BASE_PATH` menjadi `basePath` Next. `next/link` dan router menambahkan awalan itu sendiri; alamat berkas di `public/` (gambar, `fetch`, `url()` CSS) harus lewat `withBasePath` dari `src/lib/base-path.ts`, atau `IMAGES` yang sudah memakainya. Di lokal variabel ini kosong, jadi `npm run dev` tetap di `http://localhost:3000`.
