# SIRAMA

Frontend SIRAMA (Direktorat Jenderal Pesantren). Fondasi UI kit dan kerangka dashboard diambil dari `simtren-fe`, tanpa modul fitur Simtren.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` untuk landing page publik; tombol Masuk di sana menuju halaman masuk `/login`. Selama autentikasi belum tersedia, form di sana hanya memeriksa bentuk isian lalu membuka `/dashboard`. Katalog komponen ada di `/ui-kit`.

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
| `src/app/(dashboard)` | Rute di dalam kerangka dashboard. |
| `src/lib/constants/navigation.ts` | Daftar menu samping. |
| `src/lib/auth/current-user.ts` | Akun di header (masih contoh statis sampai autentikasi tersedia). |

## Menambah modul

1. Buat rute di `src/app/(dashboard)/<modul>/page.tsx`.
2. Daftarkan menunya di `NAV_SECTIONS` (`src/lib/constants/navigation.ts`).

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
