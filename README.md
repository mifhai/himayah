# HIMAYAH

Frontend HIMAYAH (Direktorat Jenderal Pesantren): tempat melaporkan kekerasan di pesantren dan satuan pendidikannya (MDT, LPQ, PDF, SPM, SPSA, dan Ma'had Aly, termasuk MDT dan LPQ yang berdiri sendiri), dan tempat satgas Kemenag, KemenPPPA, dan ormas menanganinya bersama. Operator lembaga tidak masuk ke sini; penilaian Ramah Anak diisi di SIMTREN. Lingkup dan alasannya ada di [`docs/prd-himayah-satgas.md`](docs/prd-himayah-satgas.md).

Fondasi UI kit dan kerangka dashboard diambil dari `simtren-fe`, tanpa modul fitur Simtren.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` untuk halaman depan publik. Melapor di `/lapor`, mengecek laporan di `/lacak`, dan satgas masuk di `/login`. Katalog komponen ada di `/ui-kit`.

## Mode prototipe

Semua isinya data contoh dengan "saat ini" yang tetap: Rabu, 9 Desember 2026, 09.00 WIB (`src/lib/himayah/clock.ts`), supaya tenggat dan hitung mundur selalu sama saat didemokan.

- **Laporannya belum dibaca siapa pun.** Laporan dari `/lapor` hanya tersimpan di browser pelapor. Selama itu, semua halaman pelapor menampilkan peringatan beserta nomor darurat. Peringatannya hilang lewat `LAPORAN_DITERIMA_PETUGAS` di `src/lib/himayah/pelapor.ts`; ubah hanya sesudah laporan tersimpan di server dan ada petugas piket yang membacanya setiap hari.
- **Akun.** Masuk dengan salah satu akun contoh: daftarnya di `AKUN_DEMO`, emailnya di `AKUN`, dan kata sandinya di `DEMO_PASSWORDS` (`src/lib/himayah/demo/lembaga.ts`). Sesudah masuk, akunnya bisa diganti lewat tombol **Prototipe** (di menu samping, atau di kepala halaman pada ponsel), supaya satu kasus bisa dilihat dari tiap satgas.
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
| `src/components/charts` | Grafik batang dari HTML biasa, serta donat dan peta Indonesia dengan ECharts. |
| `src/components/layout` | Kerangka dashboard: menu samping, bilah menu ponsel, menu akun, judul halaman, halaman status. Bilah nomor pertolongan halaman publik (`help-bar.tsx`) juga di sini. |
| `src/components/features/ui-kit` | Halaman katalog `/ui-kit`. |
| `src/components/features/halaman-depan` | Halaman depan publik di `/`. Teksnya di `isi.ts` dan bersumber dari `juknis.ts`, warnanya token `--depan-*` dan `--payung-*` di `globals.css`, adegan payungnya di folder `payung` (lihat Halaman depan di bawah). |
| `src/components/features/login` | Halaman masuk di `/login`. Payungnya adegan yang sama dengan halaman depan (pemandangan `masuk` di `views.ts`), dan panelnya terisi sejauh hari sudah berjalan. |
| `src/components/features/<modul>` | Halaman satgas per modul: `beranda`, `laporan` (Laporan Masuk dan Catat Laporan), `kasus`, `pesantren`, `angka`, `pengaturan`. Halaman pelapor di `pelapor`. Komponen bersama (penjaga peran, lencana fitur PRD, tenggat) di `himayah`. |
| `src/app/(dashboard)` | Rute satgas, di dalam kerangka dashboard. |
| `src/app/{lapor,lacak}` | Halaman publik pelapor, di luar dashboard. |
| `src/lib/himayah` | Domain HIMAYAH: kasus, tahap, tenggat, dan hak lihat (`kasus.ts`), peran, lembaga, daftar tugas, acuan juknis, hari kerja, pilihan formulir pelapor, data contoh (`demo/`), dan penyimpanan prototipe. |
| `src/lib/constants/navigation.ts` | Daftar menu samping; tiap butir tampil hanya bagi akun yang boleh membuka rutenya. |
| `src/lib/auth/current-user.ts` | Akun yang sedang dipakai (akun contoh sampai autentikasi tersedia). |

## Gaya tampilan

Semua halaman memakai satu gagasan: payung. Bentuknya selalu berarti sama, jadi jangan dipakai sebagai hiasan:

- **Payung bulat dari atas adalah waktu.** Yang menyala adalah waktu yang tersisa (`PayungWaktu`).
- **Tepi payung yang berlekuk adalah langkah.** Satu lengkung satu langkah (`Stepper`): langkah melapor, kabar laporan, dan tahap kasus.
- **Payung dengan satu panel per butir adalah kelengkapan.** Yang belum terpenuhi tampil sebagai lubang (`PayungPanel`).
- **Kuning hanya untuk yang perlu dikerjakan, koral hanya untuk yang lewat batas.** Hijau berarti aman atau selesai. Artinya selalu ditulis juga, tidak lewat warna saja.

Di halaman pelapor langitnya makin terang di tiap langkah, dan nomor pertolongan selalu ada di bawah layar. Selama `LAPORAN_DITERIMA_PETUGAS` masih `false`, nomor itu tampil paling besar dan formulirnya hanya "Coba formulirnya".

Warna dan ukurannya token di `src/app/globals.css`; rinciannya di [`src/components/ui/README.md`](src/components/ui/README.md).

**Huruf judul** (kelas `judul`) `himayah-judul.woff2` dibuat dari Inter oleh `scripts/huruf-judul.mjs`: "a" satu tingkat, titik bulat, sudut lunak. Hanya memuat huruf Latin dasar; tanda lain memakai Inter.

## Logo

Payung yang condong ke satu anak: "Condongkan payungnya ke anak" dari halaman depan, dalam satu gambar. Coakan di payungnya sepusat dengan kepala anak itu, jadi ruangnya memang disiapkan untuknya. Huruf HIMAYAH digambar khusus: tiangnya setebal gagang payung, dan ujungnya bulat seperti ujung gagang itu.

- **Di layar** pakai `AppLogo`: `mark` untuk ikonnya saja, `tone="reversed"` di latar gelap. **Di luar aplikasi** pakai berkas di [`docs/logo`](docs/logo): SVG untuk percetakan dan perancang, PNG untuk surat dan paparan.
- Ruang kosong di sekelilingnya paling sedikit selebar kepala anaknya. Logo lengkap paling kecil setinggi 24 px; di bawah itu pakai ikonnya saja.
- Payungnya tetap hijau dan anaknya tetap kuning; di logo, kuning berarti anaknya, bukan "perlu dikerjakan". Kalau hanya bisa satu warna, pakai berkas `-satu-warna`. Jangan diputar, ditarik, diberi bayangan, atau diberi gradasi.
- Bentuknya di `src/components/layout/logo-bentuk.ts`, warnanya token `--logo-*`. Sesudah mengubahnya, jalankan `node scripts/logo.mjs` untuk favicon dan `docs/logo`, lalu potret ulang gambar berbagi.
- **Sengaja bukan huruf H yang menaungi anak**: itu lambang himaya, lembaga perlindungan anak di Lebanon yang namanya hampir sama. Payung segi delapan dari atas juga dihindari karena mirip lambang Umbrella Corporation.
- **Bentuk hurufnya sengaja yang lazim.** Lengkung di bawah palang H dan A pernah dicoba dan terasa aneh, jadi ciri khasnya cukup di payungnya.

## Halaman depan

Gagasannya satu: payung. Santri melihatnya dari dalam, orang tua mencondongkannya ke anak, pesantren membukanya lewat lima langkah, dan Satgas membacanya sebagai jam 24 rusuk.

- **Warna payungnya sengaja hijau.** Payung merah, hitam, kuning polos, dan pelangi sudah menjadi lambang gerakan lain, jadi jangan dipakai untuk payung utama.
- **Orang-orangannya sengaja tanpa raut wajah**, dan halaman ini tidak memakai foto anak.
- **Adegan 3D** (`features/halaman-depan/payung`) digambar langsung dengan WebGL2 tanpa pustaka, dan dimuat sesudah teksnya tampil. Pemandangan tiap bagian ada di `views.ts`; `stage.ts` menghubungkannya dengan gulir dan tombol. Tidak ada model atau gambar yang diunduh.
- **Tanpa WebGL2 atau JavaScript**, yang tampil gambar diam di `public/images/halaman-depan`, dipotret dari adegan yang sama. Bila adegannya diubah, gambar ini dan gambar berbagi (`berbagi-v2.jpg`) perlu dipotret ulang dengan nomor versi baru.
- **Gerak dikurangi**: hujan diam dan pemandangan berganti tanpa peralihan, mengikuti pengaturan perangkat atau tombol jeda.
- **Nomor pertolongan** diambil dari `KONTAK_NASIONAL`. Selama `LAPORAN_DITERIMA_PETUGAS` masih `false`, halaman ini hanya mengarahkan ke nomor itu dan menyebut `/lapor` sebagai percobaan.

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
