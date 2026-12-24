# Library komponen

Folder ini berisi komponen dasar HIMAYAH. Semua komponen, varian, dan statusnya bisa dilihat di halaman `/ui-kit`.

## Lapisan

| Folder | Isi | Boleh mengimpor |
|---|---|---|
| `components/icons` | Ikon SVG | Utilitas `lib` |
| `components/ui` | Komponen generik tanpa logika domain | Sesama `ui`, `icons`, dan utilitas `lib` |
| `components/form` | Field berlabel, kontrol khusus, dan unggah file | `ui` |
| `components/charts` | Grafik batang (HTML), donat dan peta (ECharts) | `ui` |
| `components/layout` | Kerangka aplikasi: sidebar, header, judul halaman | `ui`, `form` |
| `components/features/institution` | Kode bersama pesantren dan satpen: hero, tab orang, tab sarpras, profil | Semua lapisan di atas dan `features/form` |
| `components/features` | Halaman dan komponen per fitur | Semua lapisan di atas |

Di luar komponen, `lib` hanya boleh mengimpor `icons`, `hooks` tidak boleh mengimpor komponen, dan `types` serta `data` tidak boleh mengimpor komponen, hook, atau provider.

## Aturan

1. **Cek `/ui-kit` dulu.** Buat komponen baru hanya kalau tidak ada yang cocok.
2. **Impor langsung dari filenya**, tanpa barrel: `import { Button } from "@/components/ui/button"`. Form kit diimpor dari `@/components/form`, dan ikon dari `@/components/icons`.
3. **`className` hanya untuk posisi dan lebar**, misalnya `mt-2` atau `w-44`. Warna, radius, tinggi, dan ukuran teks diatur lewat varian. Kalau butuh tampilan lain yang berulang, tambahkan varian.
4. **Warna status memakai token** `info`, `success`, `warning`, `severe`, `danger`, `done`, dan `muted`, bukan palet Tailwind seperti `amber-700`. ESLint menolak palet mentah serta `<textarea>` dan `<select>` mentah di `features` dan `layout`.
5. **Komponen masuk `ui` kalau dipakai minimal dua fitur** dan tidak tahu soal domain. Komponen yang hanya dipakai satu fitur tetap di folder fitur. ESLint menolak impor `types`, `hooks`, `lib/data`, `lib/auth`, dan lapisan di atasnya dari `ui`.
6. **Komponen atau varian baru ditambahkan ke katalog** di `features/ui-kit/sections.tsx`, lalu namanya didaftarkan di `features/ui-kit/catalog.ts` supaya muncul di daftar isi dan pencarian. `npm test` gagal bila keduanya tidak sama.
7. **Kode yang dipakai pesantren dan satpen masuk `features/institution`.** Hanya rute yang boleh mengimpor `features/pesantren` dan `features/satpen`, dan keduanya tidak boleh saling mengimpor. ESLint menjaga semua aturan lapisan ini.
8. **Tombol yang bergantung pada wewenang wilayah memakai `lib/authority.ts`**, bukan `role === "admin_kabko"`. Pemegang wewenang kab/kota (`holdsRegency`) adalah Admin Kab/Kota-nya, atau Kanwil lalu Pusat bila kab/kota itu belum punya admin aktif; kasus antara dua lembaga punya satu pemutus tertulis (`decidesCase`). Yang bukan pemegang membaca siapa pemegangnya (`describeHolder`, mis. "Diputus Admin Kota Bandung"), bukan tombol yang hilang tanpa keterangan. Halaman admin yang tidak punya filter wilayah memakai baris `AccountScope`. Super Admin membaca seluruh wilayah tetapi tidak memutus, mengubah, atau mengingatkan; fungsi wewenang memakai `actingLevel`, yang kosong bagi Super Admin, bukan `viewerLevel` (keputusan 17 audit produk).

## Penamaan prop

| Prop | Arti |
|---|---|
| `variant` | Gaya komponen: `outline`, `ghost`, `muted` |
| `tone` | Warna status: `info`, `success`, `warning`, `severe`, `danger`, `done`, `muted` |
| `size` | Ukuran, misalnya `sm` atau `lg` |
| `label` | Teks untuk pembaca layar pada kontrol tanpa label terlihat |
| `actions` | Tombol di sisi kanan |

## Bahasa di layar

Semua teks di layar berbahasa Indonesia, dan satu hal punya satu nama.

| Di layar | Bukan | Catatan |
|---|---|---|
| Beranda | Overview | Halaman lembaga milik operator. Di kode tetap `overview` |
| Dasbor | Dashboard | Halaman pertama admin wilayah. Alamat dan nama di kode tetap `dashboard`. Bukan "Beranda", yang sudah dipakai halaman lembaga operator |
| Pantauan Isian | Monitoring Isian | Menu dan halaman pemantau isian form Pendataan. Alamatnya tetap `/pendataan/monitoring` |
| Utama | Default | Lembaga yang dibuka saat masuk |
| Draf | Draft | |
| Belum diperiksa; Sudah diperiksa; Tandai sudah diperiksa | Perlu dikonfirmasi, Konfirmasi (untuk data bawaan EMIS) | Tanda data bawaan EMIS dan tombolnya. "Konfirmasi" hanya untuk modul Validasi dan penugasan operator; kelompok satpen "Belum ditinjau" dan "Tetapkan" (keputusan 21 audit produk) |
| Periksa keaslian | Verifikasi (untuk surat pindah) | Halaman publik surat pindah. "Verifikasi" untuk lembaga dan isian form; "verifikasi dua langkah" tetap |
| Tab; isian; batas minimal | Seksi; indikator; ambang | Kata kerangka di Validasi dan Kelengkapan Data (keputusan 22 audit produk). "Modul" tetap sebagai satu-satunya kata baru di Validasi |
| Saringan; berkas; jenjang | Filter; file; tingkat, marhalah (di layar) | Satu kata per hal (X-6 audit produk). "Filter" tetap nama komponen di kode; "Tingkat" tetap untuk kolom Impor lama sampai templatnya diganti. Teks lama yang belum diganti disapu bertahap |
| Ustadz (pesantren); Pengajar (satpen) | Pendidik (di layar operator) | Sebutan orangnya mengikuti jenis lembaga: tab "Ustadz & Tendik" di pesantren, "Pengajar & Tendik" di satpen. "Pendidik" hanya di dokumen BAP dan rekap yang menghitung keduanya |
| Ekspor, Impor | Export, Import | |
| Kata sandi | Password | |
| Verifikasi dua langkah | Faktor kedua | "Faktor kedua" hanya nama teknis di kode dan kontrak API |
| Admin Kab/Kota | Admin Kabko | |
| Form | Pendataan (untuk satu butir) | Pendataan adalah nama menunya; yang diisi dan dikirim adalah form: Isi form, Kirim form |
| Bagian | Kamar | Pil Santri, Alumni, dan Mutasi di tab Santri. Di kode disebut kamar; di layar "bagian Mutasi di tab Santri", supaya tidak tertukar dengan kamar asrama |
| No. Statistik (satpen) | NSPP (untuk satpen) | NSPP adalah nomor statistik pesantren, induk maupun cabang. Nomor satpen ditulis "No. Statistik". Sebutannya diambil dari `statisticNumberLabel` di `@/lib/statistic-number`, jangan ditulis tangan |
| Atur ulang | Reset | Tombol yang mengembalikan filter atau saringan ke bawaannya |
| Segera | Soon | Lencana menu yang isinya belum ada. Menu tanpa isi lebih baik tidak ditampilkan |
| Kepala halaman | Header | Di kode tetap `header` |
| Batas waktu | Batas jawaban, Tenggat jawaban, Batas tahap | Batas tahap kasus NIK ganda, mutasi, dan usulan induk. "Tenggat" hanya untuk form Pendataan |
| Putusan; usulan | Ketetapan, keputusan | Di Konflik NIK: putusan bersifat final, usulan menunggu persetujuan admin setingkat. Untuk pengajuan perubahan identitas pakai "persetujuan" |
| Belum diverifikasi | Belum verifikasi, Belum | Lembaga yang belum ditandai Terverifikasi |
| Konfirmasi, dikonfirmasi | Validasi, sahkan, setujui (untuk modul) | Aksi operator atas satu modul di Validasi Data: tombol "Konfirmasi" dan "Konfirmasi ulang", status "Dikonfirmasi", toast "Modul Santri dikonfirmasi." "Validasi Data" tetap nama menu dan halamannya. Teks Syarat dan Ketentuan tidak diubah |
| Lihat data | Lengkapi data (untuk modul yang sudah lengkap) | Tombol modul di langkah Periksa. Modul yang belum lengkap memakai "Lengkapi …" dengan nama seksi yang kurang |

**Huruf besar.** Dua pola, menurut jenis teksnya:

- **Di awal saja** untuk tombol, tautan aksi, pilihan menu dan pilihan saringan ("Semua status", "Semua provinsi"), lencana dan nama status, judul dialog, label isian, toast, pesan, dan keterangan: "Tambah santri", "Simpan draf", "Perlu revisi", "Hapus program?", "Tanggal lahir".
- **Tiap kata** untuk judul halaman, nama menu dan tab, judul kartu dan seksi, kepala kolom, dan label kartu angka: "Validasi Data", "Santri Aktif", "Tanggal Pindah".
- Nama halaman, menu, tab, langkah, dan status yang disebut di dalam kalimat ditulis seperti namanya: "Buka tab Santri", "Kembali ke Validasi Data", "Kembalikan jadi Aktif". Nama pilihan dari kamus data, seperti jenis bangunan atau jenis lembaga, ditulis seperti di kamusnya.
- Judul konfirmasi berupa pertanyaan dan diakhiri tanda tanya ("Hapus rombel?"); tombolnya mengulang kata kerjanya ("Hapus").

**Singkatan.** Penyebutan pertama di sebuah layar ditulis lengkap dengan `withExpansion` dari `@/lib/abbreviation`, mis. "Berita Acara Pendataan (BAP)"; sesudahnya cukup singkatannya. Di tempat sempit seperti kepala halaman dan lencana pakai `Abbr`. Kepanjangan diambil dari glosarium proyek dan tidak ditebak: SPSA ditulis singkatannya saja sampai artinya dipastikan. "PDF" berarti Pendidikan Diniyah Formal; berkas PDF ditulis dengan kata kerjanya, mis. "Cetak atau simpan PDF".

**Judul tab browser.** Tiap rute mengekspor `metadata.title` berisi nama halamannya saja; nama aplikasi ditambahkan `title.template` di `src/app/layout.tsx`. Halaman yang judulnya bergantung pada data, seperti halaman lembaga, memanggil `useDocumentTitle` dari `@/hooks/use-document-title`. Halaman orang memakai judul umum ("Detail santri"), tanpa nama, karena judul tersimpan di riwayat browser. `src/lib/page-title.test.ts` memeriksa semua rute.

## Komponen yang dipakai

| Kebutuhan | Komponen |
|---|---|
| Aksi | `Button`. Isi `loading` selama aksi berjalan: tombol nonaktif dan ikonnya berganti spinner. Satu aksi utama per bagian layar; di atas bidang gelap pakai `variant="kubah"` |
| Label status singkat | `Badge`. Teksnya 13px di kedua ukuran, tidak lebih kecil; nama status ditulis dengan huruf besar di awal saja (lihat Bahasa di layar) |
| Singkatan dengan kepanjangannya | `Abbr` dan `AbbrLabel`. Kepanjangannya terbaca saat disorot, difokus lalu Enter, atau disentuh, karena `<abbr title>` saja tidak terbuka di layar sentuh. Daftar kepanjangan ada di `@/lib/abbreviation` (lihat Bahasa di layar) |
| Aksi sekunder yang tidak muat di ponsel | `ActionMenu`: satu tombol berlabel (bawaan "Lainnya") yang membuka daftar aksi bernama. Dipakai dengan `className="sm:hidden"`, sementara tombol aslinya `hidden sm:inline-flex`. Jangan meringkas tombol menjadi ikon tanpa nama |
| Pesan status di dalam halaman | `Alert` |
| Pengingat dan tugas di atas isi halaman | `ReminderList`. Daftarnya diam di tempat dan tidak berganti sendiri: baris pertama selalu yang paling dulu dikerjakan, sisanya dibuka dengan satu tombol. `ordered` menomori daftar yang dikerjakan berurutan, `collapsedCount` mengatur baris yang tampil saat diringkas, dan `storageKey` mengingat pilihan terbuka atau ringkas. Jangan membuat pengingat yang berputar otomatis |
| Pesan sesaat setelah aksi | `toast` dari `sonner` |
| Data kosong atau tidak ditemukan | `EmptyState`. Di `DataTable` pesannya dibedakan: `emptyText` untuk daftar yang memang kosong ("Tidak ada pengajuan yang menunggu persetujuan."), dan `onResetFilters` selagi saringan di luar tabel aktif, supaya muncul tombol "Atur ulang saringan". Pencarian tabel yang tidak menemukan apa-apa punya pesan dan tombol "Hapus pencarian" sendiri. Jangan menulis "tidak ada data" untuk semua keadaan |
| Keadaan memuat | `Skeleton` |
| Kemajuan dalam persen | `Progress`. `label` wajib untuk pembaca layar, dan `segments` membagi bar menjadi beberapa bagian |
| Kemajuan per butir yang bisa disorot | `SegmentedProgress`. Satu bagian per butir; bagian yang selesai memakai `tone`, yang belum memakai `pendingTone` (tanpa itu abu-abu), label dan keterangannya tampil di tooltip yang sewarna. Dengan `onSelect` tiap bagian jadi tombol, kecuali yang `selectable: false` |
| Pengaturan hidup atau mati | `Switch` |
| Kartu | `Card`, dengan `CardHeading` untuk header ikon, keterangan, dan aksi |
| Kepala halaman di luar dashboard | Bidang gelap `bg-kubah` dengan tepi payung di bawahnya: `TepiKubah` dari `@/components/layout/tepi-kubah`, atau `Stepper variant="kubah"` bila halamannya berlangkah |
| Judul, breadcrumb, dan tombol halaman | `PageHeader` dari `@/components/layout/page-header`. Tombol halaman masuk lewat `actions` |
| Judul bagian di luar kartu | `SectionHeader` |
| Huruf judul di luar komponen di atas | Kelas `judul`. Ketebalannya sudah termasuk, jadi jangan ditambah `font-semibold` |
| Sisa waktu atau tenggat | `PayungWaktu`: yang menyala adalah waktu yang tersisa. Di fitur kasus pakai `PayungTahap` dari `features/himayah`, yang menghitung nadanya sendiri. Hanya gambar, jadi sisa waktunya selalu ditulis juga di sampingnya |
| Kelengkapan beberapa butir | `PayungPanel`: satu panel satu butir, yang belum terpenuhi berlubang. Nilainya selalu ditulis juga di sampingnya |
| Satu angka ringkasan | `StatCard`, disusun dengan `StatGrid` supaya tampil dua kolom di ponsel. Isi `loading` selagi data dimuat. Isi `onClick` dan `active` bila kartunya menyaring daftar di bawahnya: kartu menjadi tombol bertulisan "Tampilkan". Saringannya harus menghasilkan jumlah baris yang sama dengan angka kartu, dan kartu bernilai nol tidak diberi `onClick`. Label boleh dua baris dan keterangan tidak dipotong, karena di ponsel kartunya selebar setengah layar dan teks yang terpotong tidak bisa dibuka di layar sentuh |
| Grafik batang dan donat | `BarChart` dan `DonutChart` dari `@/components/charts`. `BarChart` satu warna, nilainya ditulis di ujung batang, dan periode yang belum selesai (`partial`) bergaris. Keduanya membawa tabel padanan tersembunyi (`ChartDataTable`) supaya angkanya terbaca pembaca layar; grafik lain yang dibuat sendiri memakainya juga. Persen ditulis dengan `formatPercent` ("33,3%") |
| Pasangan label dan nilai | `InfoRow`. Isi `copyValue` supaya nilainya bisa disalin |
| Menyalin nomor atau kode | `CopyButton` |
| Ekspor data | `ExportButton`, dipasang hanya bila memang ada yang diekspor: tidak ada tombol Ekspor yang hanya menampilkan toast. Ekspor yang dilarang bagi pengguna ini (mis. penugasan belum ditinjau) mengisi `disabledReason`; tombolnya tetap bisa difokus dan diklik lalu menjelaskan alasannya, karena tombol `disabled` tidak menampilkan `title` di layar sentuh. Toast sesudah ekspor menyebut jumlah baris yang ikut. Ekspor admin dari daftar yang memuat data orang (santri, ustadz, operator, admin) menulis `EXPORT_RECORDED` dari `@/lib/mask` lewat `exportCsv.catatan`, karena ekspor itu dicatat server; daftar tanpa data orang tidak menulisnya, karena di rilis ini diekspor dari browser tanpa dicatat. Akun yang tidak boleh mengekspor sama sekali (Super Admin, `canExport`) tidak melihat tombol Ekspor: `DataTable`, `ExportButton`, dan `ExportCsvButton` membaca `useExportPermission()` dari `ExportPermissionProvider` di kerangka aplikasi, jadi tombol ekspor buatan sendiri juga memeriksanya |
| Kode QR, mis. verifikasi surat | `QrCode`. Selalu gelap di atas putih supaya terbaca saat dicetak dan dalam mode gelap |
| Tautan di dalam teks | `TextLink`. Tanpa `href` menjadi tombol untuk aksi lewat `onClick`. `variant="plain"` untuk nama yang warnanya menyatu dengan teks, misalnya di tabel |
| Ikon di kotak berwarna | `IconBox` |
| Filter halaman daftar | `FilterToolbar`, `SearchInput`, `FilterSelect`, dan hook `useFilters`. Filter langsung berlaku saat diubah, jadi jangan menambah tombol Terapkan. Tambahkan `searchable` di `FilterSelect` untuk daftar panjang seperti wilayah. Isi prop `search` di `FilterToolbar` supaya filter dilipat ke tombol Filter di ponsel. Bila filternya lebih dari empat, yang jarang dipakai masuk lewat `more` dan terlipat di tombol Filter lain, supaya baris filter tetap satu baris; filter aktif dikirim lewat `chips` dan tampil sebagai chip selama kontrolnya terlipat. `useFilters` dengan `storageKey` mengingat filternya (lihat baris berikutnya) |
| Keadaan daftar yang diingat | `storageKey` di `useFilters`, `stateKey` di `DataTable`, dan `useSessionState` dari `@/components/ui/use-session-state` untuk hal lain seperti bagian yang sedang dibuka, atau draf pekerjaan panjang yang belum diterapkan seperti keputusan Naik Kelas (orangnya dirujuk lewat id, tanpa nama dan NIK). Nilainya bertahan selama tab browser terbuka, jadi daftar tampil seperti saat ditinggalkan sesudah membuka detail lalu kembali. Kuncinya memuat lembaga dan daftarnya, dan tiap pemakai memakai kuncinya sendiri; daftar milik admin wilayah berkunci `admin/<halaman>/<bagian>`. Tab halaman disimpan di alamat lewat `useDetailTab` (`?tab=`), supaya tautan dari Dasbor dan menu bisa membuka tab tertentu. Pilihan lain yang perlu bisa dibagikan, mis. form yang dipantau di Pantauan Isian (`?form=`), ditulis lewat `writeSearchParam`, hanya berupa id. Simpanannya di sessionStorage, bukan di alamat: teks pencarian bisa berisi nama atau NIK, dan alamat tercatat di riwayat browser dan log server. Kata cari daftar orang (santri, ustadz, orang wilayah) memakai kunci `memoryOnlyKey(…)` dari `@/lib/session-state`: hanya diingat di memori halaman (bertahan saat kembali dari rincian, hilang saat dimuat ulang), tidak pernah di sessionStorage, karena bisa berisi NIK. Jangan menaruh nama, NIK, atau teks pencarian di parameter alamat |
| Tabel | `DataTable`, sudah termasuk paginasi dan tampilan kartu di ponsel. Isi `label` dengan nama tabel, mis. "Daftar operator": tidak tampil di layar, tetapi membedakan tabel bagi pembaca layar, terutama di halaman yang punya beberapa tabel; kepala kolomnya sudah ber-`scope="col"` (X-23). Kolom pertama menjadi judul kartu, kolom berid `actions` tetap di kanannya, dan `meta.hideOnMobile` menyembunyikan kolom di kartu. Dengan `onRowClick`, baris dan kartunya bisa difokus dan dibuka dengan Enter atau Spasi, dan pembaca layar membacakan keterangan "Tekan Enter untuk membuka rinciannya." lewat `aria-describedby`. Filter tambahan masuk lewat prop `filters`, dan pesan yang terlalu panjang untuk kolom masuk lewat `renderRowNote`, yang tampil selebar tabel di bawah barisnya. Tabel yang disaring dari luar (kartu angka, `FilterSelect`, pil) mengisi `onResetFilters` selagi saringannya aktif, supaya hasil kosong menulis "Tidak ada yang cocok dengan saringan" dengan tombol Atur ulang saringan, bukan "Belum ada data"; `emptyText` menyebut isinya saat tidak tersaring, mis. "Belum ada undangan." Isi `paginated={false}` untuk hasil pencarian yang sudah dibatasi jumlahnya atau daftar yang dimuat bertahap. Tabel berbingkai sendiri, jadi jangan membungkusnya dengan `Card`. Angka rata kanan, teks dan badge rata kiri. Tombol Ekspor hanya tampil bila `exportCsv` diisi, dan mengekspor baris yang lolos pencarian; `exportDisabledReason` untuk ekspor yang dilarang bagi pengguna ini. Kolom bisa diurutkan bila punya `accessorFn` atau `accessorKey`; `defaultSorting` menentukan urutan saat pertama dibuka, mis. nama untuk daftar orang. `sortable={false}` mematikan urut kolom untuk daftar berkursor dari server, yang urutannya ditentukan server dan barisnya belum semua dimuat; pakai bersama `paginated={false}` dan `LoadMore`. `stateKey` mengingat urutan dan halamannya di sessionStorage; kata cari tabel diingat hanya di memori halaman (`memoryOnlyKey`), karena bisa berisi nama atau NIK. Untuk daftar panjang di ponsel: `renderCardSummary` mengganti kisi kolom berlabel di kartu dengan ringkasan buatan pemakainya (judul dan tombol aksi tetap), dan `mobileSort` menampilkan pilihan Urutkan di atas kartu, karena kartu tidak punya kepala kolom untuk ditekan. Lebar minimum kolom memakai awalan `xl:` (1280 px ke atas), karena di 1024 px menu samping memakan tempat dan kolom yang dipaksa lebar menyembunyikan kolom terakhir; teks tanpa spasi seperti email dan nomor izin diberi `wrap-anywhere` |
| Paginasi daftar di luar `DataTable` | `Pagination` dan hook `usePagination` |
| Bagian di dalam satu halaman | `Tabs`, dengan `TabsCount` untuk jumlahnya. Tambahkan `variant="pill"` di `TabsList` untuk memisahkan kamar di dalam sebuah tab, letakkan di bawah kartu statistik, dan bungkus dengan `TabsBar` supaya sebaris dengan tombol Tambah di desktop. Tautan yang berbentuk sama memakai `tabsListVariants` dan `tabsTriggerVariants` dengan `data-state` |
| Tahapan proses berurutan | `Stepper`, digambar sebagai tepi payung: `variant="lepas"` di atas lembar terang, `variant="kubah"` sebagai tepi bawah bidang gelap di atasnya. Status tiap langkah dihitung dari `active`, atau isi sendiri lewat `state` bila langkah bisa selesai dan terbuka dalam urutan bebas. Isi `onSelect` supaya langkah bisa diklik |
| Urutan kejadian berdasarkan waktu | `Timeline`. Pengelompokan per tanggal diatur pemakainya |
| Field berlabel | `TextField`, `SelectField`, `DateField`, dan lainnya dari `@/components/form`. `required` menampilkan bintang (tersembunyi dari pembaca layar) sekaligus memasang `aria-required` pada kontrolnya; `RadioField` dan `CheckboxGroupField` dinamai labelnya lewat `aria-labelledby`, jadi jangan menulis kelompok pilihan sendiri tanpa nama (X-21). Pilihan yang pendek memakai `layout="chips"` supaya sebaris. `RadioField` untuk isian yang tidak wajib mengisi `onClear`, supaya pilihan yang salah bisa dikembalikan ke belum diisi lewat "Kosongkan pilihan". Angka yang panjangnya tidak tetap, seperti RT dan kode pos, memakai `TextField` dengan `inputMode="numeric"`; nomor berpanjang tetap memakai `DigitField` |
| Tanggal | `DateField`. Diketik sebagai hari/bulan/tahun; garis miringnya muncul sendiri, jadi cukup delapan angka, dan kalender tetap ada lewat tombol di ujung isian. Nilainya tetap ISO `YYYY-MM-DD`. Teks yang belum terbaca sebagai tanggal (31/02, di luar `minDate`/`maxDate`) belum menjadi nilai: isiannya menjelaskan sebabnya sesudah ditinggalkan, dan `FormDialog` menahan simpan sampai dibetulkan. `DatePicker` hanya untuk isian di luar `Field` |
| Isian teks bebas | `TextField` atau `TextAreaField` dengan `maxLength={TEXT_LIMITS["tabel.kolom"]}` dari `@/lib/text-limits`, tidak pernah lebih panjang dari batas database. Galat panjangnya tampil sendiri, dan penghitung karakter selalu tampil di `TextAreaField` atau saat isian satu baris mendekati batas. Fungsi validasi formnya tetap menolak nilai yang terlalu panjang. `Input` atau `Textarea` mentah memakai `CharacterCount` |
| Daftar pilihan yang panjang | `Combobox`, atau `ComboboxField` dari `@/components/form`. Tambahkan `multiple` untuk memilih lebih dari satu, isi `onClear` supaya pilihan tunggal bisa dikosongkan lewat tombol silang, dan isi `keywords` pada pilihan bila ada ejaan lain yang perlu ikut dicari |
| Titik lokasi di peta | `MapPickerField` dari `@/components/form` |
| Teks panjang berformat | `RichTextField` dari `@/components/form` |
| Menampilkan hasil editor | `RichTextContent` |
| Form di dalam dialog | `FormDialog`. Sesudah dialog atau laci ditutup, fokus kembali ke tombol pembukanya, juga untuk dialog yang dibuka lewat state tanpa `DialogTrigger` (`DialogContent` dan `SheetContent`, X-22). Panel `TabsContent` tidak menjadi perhentian Tab, karena isinya selalu punya kendali sendiri (X-24). Judul dan tombolnya tetap di tempat dan hanya isinya yang digulir; di ponsel dialog memenuhi layar. Menutup form yang sudah diubah (klik di luar, Esc, tombol silang, atau Batal) bertanya "Buang perubahan?" lebih dulu. Perubahan terbaca sendiri dari isian; kontrol buatan sendiri yang tidak memicu event `input` atau `change` memanggil `useMarkFormDirty()` dari `@/components/ui/form-dirty`, dan form yang membandingkan dengan nilai awalnya boleh mengisi `dirty`. Baris tab di awal form memakai `FormDialogTabs` berisi `TabsTrigger`, bukan `TabsList` langsung, supaya tetap terlihat saat digulir; baris itu harus menjadi isi pertama form, jadi keterangan untuk seluruh form ditaruh sesudahnya, di dalam `Tabs`. Tab yang memuat isian wajib diberi `FormTabRequiredMark`. Isian yang tidak menahan simpan tetapi dihitung Validasi (mis. tempat lahir dan nama ibu santri) tidak diberi bintang; form orang menyebutnya dalam satu kalimat di bawah baris tab lewat `ValidationGapNote` (`features/institution/person`), per tab dan dengan tautan ke tabnya, selama masih ada yang kosong. Sesudah dikirim, fokus pindah sendiri ke isian pertama yang bergalat, asal isiannya memakai form kit. Galat form disimpan lewat `useFormErrors` dari `@/hooks/use-form-errors` supaya hilang begitu isiannya benar, tanpa menunggu Simpan ditekan lagi. Form tambah yang biasa diisi berturut-turut mengisi `onSubmitAndNew` dan `entryKey`: tombol "Simpan & tambah lagi" menyimpan lalu mengosongkan form tanpa menutup dialog, dan form menyebut isian apa saja yang terbawa dari entri sebelumnya. Dialog lain yang dibuka dari form itu dikirim lewat `nestedDialog`, bukan dirender di sebelahnya, supaya Batal di dialog itu tidak ikut menutup form. Simpan yang menutup, menghapus, atau tidak bisa dibatalkan memakai `submitVariant="destructive"` dan `submitLabel` yang menyebut akibatnya ("Tutup lembaga", "Tetapkan"), bukan "Simpan"; bila akibatnya berat, tegaskan sekali lagi dengan `ConfirmDialog` lewat `nestedDialog` |
| Konfirmasi | `ConfirmDialog`. Wajib sebelum aksi yang tidak bisa dibatalkan atau mengenai pihak lain (menerbitkan, menghapus, menutup, menyetujui): judulnya pertanyaan, isinya menyebut nama barangnya dan akibatnya. Bila isinya memuat isian yang sudah diketik, mis. alasan, klik di luar dan Esc tidak menutupnya; Batal dan tombol silang tetap menutup |
| Detail di panel samping | `DetailDrawer`, sudah termasuk tombol Tutup. Di ponsel panelnya memenuhi layar, jadi tombol ini satu-satunya jalan keluar yang terlihat. Bila isinya memuat catatan yang sudah diketik, menutupnya bertanya "Buang catatan?" lebih dulu; kotak pencarian (`SearchInput`) tidak dihitung |
| Halaman berisi isian panjang yang belum disimpan | `useLeaveGuard(dirty)` dari `@/hooks/use-leave-guard`: tautan ke halaman lain ditahan dan ditanyakan lewat `ConfirmDialog` milik halamannya, dan menutup tab memunculkan peringatan browser. `useServerDraft` mengembalikan `dirty` untuk itu |
| Foto ukuran besar | `ImageLightbox`. Simpan urutan foto yang dibuka di state, dan `null` berarti tertutup |
| Pencarian dalam dialog | `CommandDialog`, dengan `CommandGroup` dan `CommandItem`. Hasilnya disaring pemakainya |
| Daftar tautan yang selalu tampil, seperti menu | `HoverPrefetchLink` dari `@/components/ui/hover-prefetch-link` |

## Komponen khusus

Editor dan peta dimuat lewat `next/dynamic` supaya tidak membebani halaman lain, dan temanya ikut token di `src/app/globals.css`.

- `RichTextField` memakai CKEditor 5 dengan `licenseKey: "GPL"`. Nilainya berupa HTML, dan logo "Powered by CKEditor" tampil saat editor aktif. Lisensi GPL perlu diputuskan sebelum rilis produksi.
- `RichTextContent` wajib dipakai untuk menampilkan HTML dari editor karena isinya dibersihkan dengan DOMPurify. Jangan memakai `dangerouslySetInnerHTML` langsung di fitur.
- `MapPickerField` memakai Leaflet dan tile OpenStreetMap. Atribusinya wajib tetap tampil. Server tile OpenStreetMap tidak punya jaminan layanan, jadi ganti penyedia lewat `NEXT_PUBLIC_MAP_TILE_URL` sebelum rilis produksi.
- Pencarian lokasi di `MapPickerField` memakai server publik Photon, dan teks pencarian dikirim ke layanan itu, kecuali koordinat yang ditempel. Ganti lewat `NEXT_PUBLIC_MAP_SEARCH_URL` sebelum rilis produksi.
- Tombol Lokasi saya di `MapPickerField` memakai geolocation browser, jadi butuh HTTPS dan izin dari pengguna.

## Token

Token ada di `@theme inline` pada `src/app/globals.css`.

- Tiap warna status punya `-soft` untuk latar, `-border` untuk garis, warna dasar untuk ikon dan teks, dan `-strong` untuk teks di atas latar lembut.
- `warning-solid` dipakai untuk isi berwarna kuning, seperti progress dan lingkaran langkah. Teks di atasnya memakai `warning-solid-foreground` (gelap): putih di atas kuning itu hanya berkontras 1,6:1.
- `payung-koral` untuk isi yang berarti lewat batas. Teks di atasnya memakai `payung-koral-teks`, karena tinta biasa hanya 4,2:1.
- `kubah` untuk bidang gelap (menu samping, kepala kasus, bilah halaman publik), dengan `kubah-teks`, `kubah-lembut`, dan `kubah-naik` untuk isinya.
- `muted` memakai token abu-abu `muted`, `muted-foreground`, dan `border`, jadi tidak punya `-soft`.
- `success` memakai skala `primary`, jadi warnanya ikut brand dan tema. Warna status lain tidak memakai `primary`.
- `text-2xs` berukuran 12px, hanya untuk angka di menu dan label bilah menu ponsel. Teks lain minimal 13px (`text-xs`); isi halaman 15px (`text-sm`) ke atas.

### Arti warna status

Pilih warna dari arti statusnya, supaya status yang sama tampil sama di semua halaman.

| Token | Warna | Arti | Contoh |
|---|---|---|---|
| `info` | Biru | Informasi atau sedang berjalan | Terkirim |
| `success` | Hijau primary | Berhasil, aktif, atau lengkap | Terverifikasi, Aktif |
| `warning` | Kuning | Perlu perhatian | Rusak ringan, Perlu konfirmasi ulang |
| `severe` | Jingga | Serius dan perlu segera ditangani | Rusak sedang |
| `danger` | Merah | Gagal, ditolak, atau parah | Rusak berat, Rusak total |
| `done` | Hijau abu-abu | Sudah berakhir dan tidak berjalan lagi | Alumni, Selesai, Ditutup |
| `muted` | Abu-abu | Belum mulai, draf, atau tidak aktif | Belum diisi, Draf |

## Tema

Mode gelap memakai hijau tua yang sekeluarga dengan mode terang, lewat kelas `.dark` di `src/app/globals.css`. Pengguna mengubahnya dari menu akun.

- **Pakai token, bukan warna tetap:** `bg-card` untuk permukaan, `bg-kubah` untuk bidang gelap, `text-foreground`, `text-muted-foreground`, dan `border-border`. Hindari `bg-white` dan warna hex.
- **Skala `primary` terbalik di mode gelap:** angka kecil seperti `primary-50` untuk latar, angka besar seperti `primary-700` untuk teks.
- **Grafik ECharts** diganti warnanya secara otomatis di `BaseChart`; `BarChart` memakai token.

## Ikon

Semua ikon digambar sendiri di `src/components/icons` dengan gaya garis dua nada ala Hugeicons Twotone Rounded. Aplikasi ini tidak memakai library ikon lain.

```tsx
<DownloadIcon size={16} />
<MosqueIcon size={24} className="text-primary-600" />
<HomeIcon variant="bulk" />
```

- **Ukuran pakai prop `size`, bukan `h-4 w-4`.** Tebal garis dan kekuatan nada kedua dihitung dari `size`, jadi ikon 16px otomatis lebih tebal agar tetap terbaca.
- **Warna mengikuti warna teks.** Atur lewat `className`, misalnya `text-primary-600`.
- **`variant`** memilih gaya: `twotone` (bawaan), `stroke`, `duotone`, atau `bulk`. Semua gaya memakai gambar yang sama.
- **Komponen yang menerima ikon** memakai tipe `IconComponent`.

### Ikon per konsep

Satu konsep memakai satu ikon di semua halaman. Ikon jenis sarana, infrastruktur, dan unit usaha ada di `lib/constants/institution-data-icons.ts`.

| Konsep | Ikon |
|---|---|
| Pesantren | `MosqueIcon` |
| Cabang pesantren | `BranchIcon` |
| Lembaga pendidikan dan satpen | `SchoolIcon` |
| Pendidikan formal | `GraduationCapIcon` |
| Santri | `MaleStudentIcon`, dan `FemaleStudentIcon` untuk putri |
| Peserta didik formal | `StudentIcon` |
| Ustadz dan pengajar | `PersonnelIcon`, dan `FemalePersonnelIcon` untuk putri |
| Sarana dan bangunan | `BuildingIcon` |
| Unit usaha | `StoreIcon` |
| Berita Acara | `StampIcon` |
| NSPP dan izin | `CertificateIcon` |

### Menambah ikon

Tambahkan di file kategori yang sesuai dengan `createIcon`, lalu ikon otomatis muncul di katalog.

```tsx
export const MailIcon = createIcon("MailIcon", {
  body: <rect x="2" y="4" width="20" height="16" rx="5" />,
  detail: <path d="m6.5 8.5 3.4 2.6c1.25.95 2.95.95 4.2 0l3.4-2.6" />,
});
```

| Lapisan | Isi | `twotone` | `bulk` |
|---|---|---|---|
| `body` | Kontur utama | Penuh | Jadi bidang lembut |
| `fill` | Bidang isian, bila kontur terbuka | Tidak tampil | Bidang lembut |
| `line` | Garis yang harus selalu jelas | Penuh | Penuh |
| `detail` | Rincian di dalam bentuk | Pudar | Penuh |

`softBody` membalik nada: kontur jadi pudar dan `line` jadi fokus. Pakai untuk ikon status, misalnya centang di dalam lingkaran.

Aturan gambar:

- Kanvas 24×24 dengan garis 1,5 dan ujung membulat. Jangan menulis warna di path.
- Bidang terbesar: lingkaran `r=10`, persegi 19×19, potret 16×20, lanskap 20×16.
- Sudut bentuk besar memakai radius 4 sampai 5,5.
- Beri jarak minimal 3 antara kontur dan rincian di dalamnya.
- Bentuk simetris harus berpusat tepat di x=12. Pastikan koordinat kiri dan kanannya berjumlah 24.
- Jangan menggambar bentuk yang terbaca sebagai salib, tulisan Arab sebagai hiasan, atau wajah.

## Radius

Skala radius diatur satu nilai lewat `--radius` di `src/app/globals.css`. Makin besar permukaannya, makin besar radiusnya, dan elemen di dalam kartu memakai radius lebih kecil dari kartunya.

| Kelas | Ukuran | Dipakai untuk |
|---|---|---|
| `rounded-sm` | 8px | Item dropdown dan elemen kecil |
| `rounded-md` | 12px | Kontrol: input dan select |
| `rounded-lg` | 14px | Tooltip dan butir daftar yang bisa ditekan |
| `rounded-xl` | 16px | Kotak di dalam kartu, `Alert`, dan panel dropdown |
| `rounded-2xl` | 20px | Kartu, wadah tabel, dan popover |
| `rounded-3xl` | 28px | Dialog, panel samping, dan bidang gelap besar |

`rounded-full` untuk tombol, badge, chip, avatar, titik, dan progress bar.

## Bayangan

Kartu dan kontrol (`Button`, `Input`, `Select`, `Checkbox`) datar tanpa bayangan; kartu dibedakan dari latarnya lewat warna. Bayangan hanya untuk yang mengambang di atas halaman: popover, dropdown, dialog, panel samping, toast, dan bilah di bawah layar.
