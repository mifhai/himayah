/**
 * Isi acuan dari Keputusan Dirjen Pesantren Nomor 13 Tahun 2026 (juknis Himayatu Tholabah). Tiap daftar
 * mencantumkan bab, tabel, atau lampiran sumbernya. Teks diringkas seperlunya tanpa mengubah maksud;
 * bila juknis direvisi, ubah di sini, bukan di halaman.
 */

export const JUKNIS = {
  nomor: "Keputusan Direktur Jenderal Pesantren Nomor 13 Tahun 2026",
  singkat: "KDJ Pesantren No. 13/2026",
  ditetapkan: "2026-11-02",
  judul:
    "Petunjuk Teknis Pelaksanaan Transformasi Tata Kelola Sistem Perlindungan Santri/Himayatu Tholabah melalui Model Safeguarding di Kementerian Agama",
} as const;

export interface RefItem {
  id: string;
  title: string;
  detail?: string;
}

/** Bab II C: sembilan prinsip dasar safeguarding. */
export const PRINSIP: RefItem[] = [
  { id: "kepentingan-terbaik", title: "Kepentingan terbaik bagi anak", detail: "Keputusan diambil demi tumbuh kembang anak, bukan kenyamanan lembaga atau orang dewasa." },
  { id: "tanpa-toleransi", title: "Tanpa toleransi terhadap kekerasan", detail: "Tidak ada kekerasan yang dibenarkan dengan alasan pendidikan, tradisi, atau kedisiplinan." },
  { id: "berpihak-korban", title: "Berpihak pada korban", detail: "Kebutuhan, keselamatan, dan kehendak korban menjadi orientasi utama penanganan." },
  { id: "nondiskriminasi", title: "Nondiskriminasi", detail: "Pelindungan bagi semua santri tanpa membedakan latar belakang atau kedekatan dengan pengurus." },
  { id: "kerahasiaan", title: "Kerahasiaan dan keamanan data", detail: "Identitas korban dan pelapor hanya dibuka atas dasar kebutuhan penanganan." },
  { id: "tanggung-jawab-bersama", title: "Tanggung jawab bersama", detail: "Kewajiban setiap orang dewasa di pesantren, termasuk tenaga pendukung dan pihak ketiga." },
  { id: "akuntabilitas", title: "Akuntabilitas dan transparansi prosedur", detail: "Setiap laporan dicatat dan ditindaklanjuti; pelapor mengetahui status laporannya." },
  { id: "partisipasi", title: "Partisipasi santri", detail: "Santri didengar dan dilibatkan dalam aturan yang menyangkut dirinya." },
  { id: "do-no-harm", title: "Tidak merugikan (do no harm)", detail: "Penanganan tidak menambah penderitaan korban dan tidak membahayakan pelapor." },
];

export type PilarId = "kebijakan" | "sdm" | "prosedur" | "akuntabilitas";

/** Tabel 2.3: empat pilar safeguarding dan bukti yang dapat diperiksa. */
export const PILAR: { id: PilarId; title: string; isi: string; bukti: string }[] = [
  { id: "kebijakan", title: "Kebijakan", isi: "Kebijakan pelindungan tertulis, kode etik, tata tertib tanpa hukuman fisik, pelindungan pelapor.", bukti: "Kebijakan bertanda tangan pimpinan; kode etik ditandatangani seluruh personel; tata tertib yang direvisi." },
  { id: "sdm", title: "Sumber Daya Manusia", isi: "Rekrutmen aman, pelatihan berkala, rasio pengasuh memadai, supervisi rutin.", bukti: "Berkas rekrutmen lengkap; daftar hadir dan materi pelatihan; jadwal supervisi asrama." },
  { id: "prosedur", title: "Prosedur", isi: "Alur pelaporan, penanganan, rujukan, dan pemulihan.", bukti: "SOP tertulis dan terpasang; formulir laporan; daftar kontak rujukan yang diperbarui." },
  { id: "akuntabilitas", title: "Akuntabilitas", isi: "Pencatatan kasus, pemantauan dan evaluasi, pelaporan berjenjang, penilaian mandiri.", bukti: "Register kasus; laporan semesteran; hasil penilaian mandiri dan rencana tindak lanjutnya." },
];

/**
 * Bab II E: dimensi Pesantren Ramah Anak. Juknis tidak menyebut dimensi "keamanan" tersendiri;
 * safeguarding disebut tulang punggung keamanan di seluruh dimensi. Isi instrumen PRA tetap mengikuti
 * KMA 91/2025 yang disahkan Ditjen.
 */
export const DIMENSI_PRA: RefItem[] = [
  { id: "kebijakan", title: "Kebijakan" },
  { id: "sdm", title: "Sumber daya manusia terlatih" },
  { id: "lingkungan", title: "Lingkungan fisik yang aman dan sehat" },
  { id: "pengasuhan", title: "Pengasuhan yang penuh kasih" },
  { id: "partisipasi", title: "Partisipasi santri" },
  { id: "kesehatan", title: "Layanan kesehatan dan gizi" },
  { id: "pengaduan", title: "Mekanisme pengaduan" },
  { id: "orang-tua", title: "Keterlibatan orang tua" },
  { id: "pemantauan", title: "Pemantauan berkelanjutan" },
];

export type BentukKekerasanId =
  | "fisik"
  | "psikis"
  | "perundungan"
  | "seksual"
  | "penelantaran"
  | "eksploitasi"
  | "diskriminasi"
  | "kebijakan"
  | "pembalasan";

/**
 * Tabel 3.1: bentuk kekerasan, ditambah pembalasan terhadap pelapor (Bab V E6) yang otomatis
 * pelanggaran berat. `labelAnak` dipakai di formulir santri: kalimat sederhana tanpa istilah.
 */
export const BENTUK_KEKERASAN: {
  id: BentukKekerasanId;
  title: string;
  labelAnak: string;
  contoh: string;
}[] = [
  { id: "fisik", title: "Kekerasan fisik", labelAnak: "Dipukul, ditendang, dijewer, atau disakiti badannya", contoh: "Memukul dengan tangan atau benda, menampar, menjemur di terik matahari, hukuman fisik berlebihan." },
  { id: "psikis", title: "Kekerasan psikis", labelAnak: "Dibentak, dihina, diancam, atau dipermalukan", contoh: "Memaki, mempermalukan di depan santri lain, julukan merendahkan, ancaman dikeluarkan." },
  { id: "perundungan", title: "Perundungan", labelAnak: "Dirundung, dipalak, atau disuruh-suruh kakak kelas", contoh: "Senioritas dan \"penertiban\" oleh senior, pemalakan, perundungan di grup pesan." },
  { id: "seksual", title: "Kekerasan seksual", labelAnak: "Disentuh, dilihat, atau diajak bicara yang membuat tidak nyaman di bagian pribadi", contoh: "Seluruh perbuatan pada Tabel 3.2, dengan atau tanpa kontak, termasuk berkedok pengobatan atau amalan." },
  { id: "penelantaran", title: "Penelantaran", labelAnak: "Dibiarkan sakit, kurang makan, atau tidak diurus", contoh: "Santri sakit tanpa perawatan, makanan tidak layak, sanitasi buruk, tidak diawasi." },
  { id: "eksploitasi", title: "Eksploitasi", labelAnak: "Disuruh bekerja sampai tidak bisa belajar atau istirahat", contoh: "Bekerja untuk keuntungan pribadi, mengemis untuk lembaga, mobilisasi politik." },
  { id: "diskriminasi", title: "Diskriminasi dan intoleransi", labelAnak: "Dibeda-bedakan atau dikucilkan", contoh: "Membedakan perlakuan karena ekonomi, asal daerah, atau disabilitas." },
  { id: "kebijakan", title: "Kekerasan berbasis kebijakan", labelAnak: "Dilarang menghubungi orang tua atau dilarang mengadu", contoh: "Tata tertib yang membolehkan hukuman fisik, larangan mengadu ke luar, ancaman sanksi bagi pelapor." },
  { id: "pembalasan", title: "Pembalasan terhadap pelapor", labelAnak: "Diancam atau dihukum karena sudah melapor", contoh: "Bab V E6: pembalasan terhadap pelapor, korban, atau saksi adalah pelanggaran berat tersendiri." },
];

/** Tabel 3.5: indikator perubahan pada santri. */
export const TANDA_PERUBAHAN: RefItem[] = [
  { id: "fisik", title: "Fisik", detail: "Luka atau lebam yang penjelasannya tidak konsisten; keluhan nyeri; keluhan psikosomatis tanpa sebab medis." },
  { id: "emosi", title: "Emosi dan perilaku", detail: "Menarik diri mendadak; mudah menangis atau terkejut; gangguan tidur; melukai diri; kemunduran perilaku." },
  { id: "sosial", title: "Sosial dan relasional", detail: "Menghindari orang atau tempat tertentu; takut ditinggal bersama seseorang; kedekatan tidak wajar dengan orang dewasa tertentu." },
  { id: "akademik", title: "Akademik", detail: "Penurunan nilai tajam; sering tidak masuk kelas; sulit berkonsentrasi; sering minta izin ke klinik atau kamar." },
  { id: "ungkapan", title: "Pengetahuan dan ungkapan", detail: "Pengetahuan seksual tidak sesuai usia; ungkapan tidak langsung seperti menyebut ada orang yang \"nakal\"." },
  { id: "material", title: "Material", detail: "Memiliki uang, telepon, atau barang yang tidak jelas sumbernya; kehilangan barang berulang." },
];

/** Bab III E: enam tahap grooming. */
export const TAHAP_GROOMING: RefItem[] = [
  { id: "1", title: "Pemilihan sasaran", detail: "Pelaku memilih santri yang tampak paling rentan: jarang dikunjungi, pendiam, atau sangat ingin diakui." },
  { id: "2", title: "Pembangunan kepercayaan", detail: "Pelaku tampil sebagai pelindung paling perhatian, juga kepada keluarga korban." },
  { id: "3", title: "Pemenuhan kebutuhan", detail: "Perhatian khusus, hadiah, uang, keringanan aturan, atau jabatan sehingga korban merasa berutang." },
  { id: "4", title: "Pengisolasian", detail: "Tugas khusus, panggilan ke kamar pribadi, pembinaan malam, perjalanan berdua." },
  { id: "5", title: "Seksualisasi bertahap", detail: "Batas fisik dan verbal digeser sedikit demi sedikit sehingga korban sulit menolak." },
  { id: "6", title: "Pemeliharaan kerahasiaan", detail: "Korban diikat dengan rasa bersalah, ancaman, atau klaim keagamaan." },
];

/** Bab III F: lima langkah aman ketika santri mulai bercerita. */
export const LIMA_LANGKAH_AMAN: RefItem[] = [
  { id: "1", title: "Dengarkan dengan tenang", detail: "Jangan memotong, jangan menunjukkan kaget atau marah berlebihan." },
  { id: "2", title: "Percayai dan tenangkan", detail: "\"Terima kasih sudah bercerita. Ini bukan salahmu. Kamu benar telah memberitahu.\"" },
  { id: "3", title: "Jangan menggali", detail: "Tanyakan hanya yang perlu untuk keselamatan segera; jangan meminta santri mengulang cerita." },
  { id: "4", title: "Jangan menjanjikan kerahasiaan mutlak", detail: "Sampaikan bahwa cerita akan diteruskan kepada orang yang bertugas menolongnya." },
  { id: "5", title: "Catat dan laporkan segera", detail: "Tulis dengan kata-kata santri sendiri, lalu laporkan kepada Satgas paling lama 1 × 24 jam." },
];

/** Bab IV A: unsur yang sekurang-kurangnya dimuat Kebijakan Pelindungan Santri (butir 1–10). */
export const UNSUR_KEBIJAKAN: RefItem[] = [
  { id: "komitmen", title: "Pernyataan komitmen pimpinan", detail: "Prinsip tanpa toleransi terhadap segala bentuk kekerasan." },
  { id: "ruang-lingkup", title: "Ruang lingkup keberlakuan", detail: "Pengasuh, pendidik, tendik, tenaga pendukung, pengurus santri, santri, relawan, mitra, tamu, dan pihak ketiga." },
  { id: "definisi", title: "Definisi bentuk kekerasan yang dilarang", detail: "Definisi operasional, mengacu Tabel 3.1 dan 3.2." },
  { id: "kode-etik", title: "Kode etik dan aturan perilaku", detail: "Kode etik orang dewasa (Tabel 4.1) dan aturan perilaku santri." },
  { id: "rekrutmen", title: "Prosedur rekrutmen aman", detail: "Sepuluh langkah Bab IV C." },
  { id: "pelaporan", title: "Mekanisme pelaporan", detail: "Kanal, alur, dan tenggat penanganan (Tabel 5.1 dan 5.2)." },
  { id: "pelindungan-pelapor", title: "Jaminan pelindungan pelapor, korban, dan saksi", detail: "Bab V E." },
  { id: "sanksi", title: "Jenis dan tingkatan sanksi", detail: "Tabel 6.3." },
  { id: "kerahasiaan", title: "Kerahasiaan dan pengelolaan data", detail: "Bab VIII D." },
  { id: "peninjauan", title: "Pemantauan dan peninjauan berkala", detail: "Paling sedikit satu kali dalam dua tahun." },
];

/** Bab IV A butir 11: langkah praktis penetapan kebijakan (a–g). */
export const LANGKAH_PENETAPAN_KEBIJAKAN: RefItem[] = [
  { id: "a", title: "Bentuk tim penyusun", detail: "Melibatkan pengasuh, ustadz/ustadzah, perwakilan santri, dan perwakilan orang tua." },
  { id: "b", title: "Susun rancangan", detail: "Mengacu juknis dan regulasi yang berlaku." },
  { id: "c", title: "Musyawarah bersama seluruh personel", detail: "Supaya ada pemahaman dan kepemilikan bersama." },
  { id: "d", title: "Tetapkan dengan SK pimpinan atau yayasan" },
  { id: "e", title: "Sosialisasikan dan pasang ringkasannya", detail: "Kepada seluruh warga pesantren dan orang tua; ringkasan di tempat yang mudah dibaca santri." },
  { id: "f", title: "Jadikan tanda tangan kode etik syarat personel baru" },
  { id: "g", title: "Pelatihan Child Safeguarding", detail: "Bagi Satgas dan ekosistem pesantren: pengasuh, musyrif, ustadz, wali asrama." },
];

/** Tabel 4.1: kode etik perilaku orang dewasa. */
export const KODE_ETIK: { id: string; aspek: string; wajib: string; dilarang: string }[] = [
  { id: "kontak-fisik", aspek: "Kontak fisik", wajib: "Menyentuh sebatas wajar, terbuka, sesuai keperluan pendidikan, dan dapat dilihat orang lain; menghormati penolakan santri.", dilarang: "Memangku, memeluk berlama-lama, mencium, mengelus, memijat, tidur bersama santri, menyentuh area privat dengan alasan apa pun." },
  { id: "ruang", aspek: "Ruang dan kesendirian", wajib: "Menemui santri di ruang terlihat atau berpintu kaca; mengajak orang dewasa lain bila pertemuan tertutup tidak terhindarkan; mencatat pertemuan.", dilarang: "Berdua dengan santri di ruang tertutup tanpa sepengetahuan siapa pun; memanggil santri ke kamar pribadi; masuk kamar mandi atau kamar ganti santri." },
  { id: "waktu", aspek: "Waktu", wajib: "Melaksanakan pembinaan pada waktu kegiatan terjadwal.", dilarang: "Memanggil santri pada malam atau dini hari tanpa keperluan mendesak dan tanpa pendampingan." },
  { id: "komunikasi", aspek: "Komunikasi", wajib: "Berkomunikasi melalui kanal resmi pesantren yang tercatat; melibatkan pengasuh atau orang tua bila perlu.", dilarang: "Pesan atau media sosial pribadi dengan santri; mengirim konten bermuatan seksual; meminta foto santri; menyimpan kontak pribadi santri tanpa dasar tugas." },
  { id: "bahasa", aspek: "Bahasa dan sikap", wajib: "Berbicara hormat, sabar, dan membangun; menegur secara pribadi tanpa merendahkan.", dilarang: "Membentak, memaki, menghina, mengancam, julukan merendahkan, lelucon seksual, mempermalukan di depan umum." },
  { id: "pendisiplinan", aspek: "Pendisiplinan", wajib: "Pendisiplinan positif: dialog, konsekuensi logis, restitusi, pembinaan, pelibatan orang tua.", dilarang: "Segala hukuman fisik; hukuman merendahkan atau kolektif; mengurangi makan, tidur, atau ibadah; mendelegasikan hukuman kepada santri senior." },
  { id: "pemberian", aspek: "Pemberian", wajib: "Memberi bantuan atau penghargaan melalui mekanisme yang tercatat dan diketahui lembaga.", dilarang: "Memberi uang, hadiah, atau keistimewaan kepada santri tertentu secara diam-diam; menjanjikan imbalan atas kepatuhan pribadi." },
  { id: "privasi", aspek: "Privasi dan citra", wajib: "Meminta persetujuan tertulis orang tua sebelum mengambil dan memakai foto atau video santri.", dilarang: "Memotret santri tidak berpakaian lengkap; menyimpan foto santri di perangkat pribadi; menyebarkan identitas atau kondisi santri." },
  { id: "melapor", aspek: "Kewajiban melapor", wajib: "Melaporkan setiap dugaan pelanggaran kepada Satgas paling lama 1 × 24 jam.", dilarang: "Menyimpan sendiri informasi dugaan pelanggaran; menegosiasikan penyelesaian pribadi; menekan santri agar tidak melapor." },
];

/** Lampiran 2: butir Pakta Komitmen Pelindungan Santri. */
export const PAKTA_KOMITMEN: string[] = [
  "Telah menerima, membaca, dan memahami Kebijakan Pelindungan Santri dan Kode Etik Perilaku yang berlaku di pesantren ini.",
  "Tidak akan melakukan segala bentuk kekerasan fisik, psikis, seksual, perundungan, penelantaran, eksploitasi, dan diskriminasi terhadap santri.",
  "Tidak akan menggunakan hukuman fisik atau perlakuan yang merendahkan dalam mendidik dan mendisiplinkan santri.",
  "Akan menaati seluruh batas interaksi dengan santri sebagaimana diatur dalam Kode Etik Perilaku, termasuk ketentuan mengenai kontak fisik, kesendirian, waktu, dan komunikasi pribadi.",
  "Akan melaporkan kepada Satuan Tugas setiap dugaan kekerasan terhadap santri yang saya ketahui, alami, atau saksikan, dalam waktu paling lama satu kali dua puluh empat jam.",
  "Tidak akan melakukan tindakan pembalasan atau intimidasi terhadap pelapor, korban, dan saksi.",
  "Akan menjaga kerahasiaan identitas dan informasi korban serta pelapor.",
  "Menyatakan bahwa saya tidak pernah dinyatakan bersalah dan tidak sedang menjalani proses hukum atas perkara kekerasan terhadap anak.",
  "Bersedia menerima sanksi sesuai ketentuan yang berlaku, termasuk pemberhentian dari pesantren dan pelaporan kepada aparat penegak hukum, apabila terbukti melanggar pernyataan ini.",
];

/** Bab IV C: sepuluh langkah rekrutmen aman (SAFEKADER). */
export const LANGKAH_REKRUTMEN: RefItem[] = [
  { id: "pengumuman", title: "Pengumuman jabatan berkomitmen pelindungan anak", detail: "Menyatakan kebijakan tanpa toleransi dan pemeriksaan latar belakang." },
  { id: "berkas", title: "Kelengkapan berkas wajib", detail: "Riwayat kerja utuh, identitas, ijazah, SKCK, surat sehat, pernyataan tidak pernah terlibat perkara kekerasan terhadap anak." },
  { id: "wawancara", title: "Wawancara berbasis pelindungan anak", detail: "Pertanyaan situasional, jawabannya dicatat dan dinilai." },
  { id: "rujukan", title: "Pemeriksaan rujukan aktif", detail: "Hubungi paling sedikit dua pemberi rujukan, termasuk atasan terakhir." },
  { id: "jeda", title: "Penelusuran jeda riwayat pekerjaan", detail: "Setiap jeda dan pengunduran diri mendadak ditanyakan dan dicatat." },
  { id: "pakta", title: "Tanda tangan kode etik dan pakta komitmen", detail: "Sebelum mulai bertugas, disertai penjelasan lisan." },
  { id: "pelatihan", title: "Pelatihan child safeguarding", detail: "Kompetensi dasar dalam orientasi dan pelatihan berkala." },
  { id: "percobaan", title: "Masa percobaan dengan supervisi", detail: "Paling sedikit tiga bulan, dinilai termasuk kepatuhan kode etik." },
  { id: "orientasi", title: "Orientasi wajib pada hari pertama" },
  { id: "pembaruan", title: "Pembaruan berkala", detail: "Pernyataan diri dan SKCK diperbarui sesuai kebijakan pesantren." },
];

/** Tabel 4.2: titik rawan dan langkah penataan. */
export const TITIK_RAWAN: { id: string; lokasi: string; risiko: string; langkah: string }[] = [
  { id: "kamar-mandi", lokasi: "Kamar mandi dan tempat wudu", risiko: "Pengintipan, pelecehan, perundungan", langkah: "Sekat dan pintu rapat berkunci dari dalam; penerangan cukup; pemisahan jenis kelamin dan usia; pengasuh dilarang masuk." },
  { id: "asrama-malam", lokasi: "Asrama pada malam hari", risiko: "Kekerasan seksual, perundungan senior, kekerasan fisik", langkah: "Piket malam sekurang-kurangnya dua pengasuh; pengasuh tidak tidur di kamar santri; ronda tidak terjadwal tetap; koridor terang." },
  { id: "kamar-pengasuh", lokasi: "Kamar atau ruang pribadi pengasuh", risiko: "Pengisolasian santri", langkah: "Santri dilarang masuk kamar pribadi personel; sediakan ruang konsultasi terbuka." },
  { id: "ruang-konsultasi", lokasi: "Ruang konsultasi dan bimbingan", risiko: "Pertemuan tertutup tanpa pengawasan", langkah: "Pintu berkaca atau terbuka; di area yang dilalui orang; buku kunjungan." },
  { id: "area-sepi", lokasi: "Gudang, dapur, bawah tangga, atap, area sepi", risiko: "Perundungan, kekerasan seksual", langkah: "Dikunci saat tidak dipakai; penerangan ditambah; area terlarang tanpa pendampingan." },
  { id: "klinik", lokasi: "Klinik dan ruang kesehatan", risiko: "Pemeriksaan tanpa pendamping", langkah: "Didampingi tenaga sejenis kelamin; setiap kunjungan dicatat." },
  { id: "perjalanan", lokasi: "Perjalanan dan kegiatan luar", risiko: "Pengisolasian di luar pengawasan", langkah: "Rasio pendamping ditetapkan; dilarang berkendara berdua dengan satu santri; izin tertulis orang tua." },
  { id: "digital", lokasi: "Ruang digital", risiko: "Grooming daring, perundungan siber, penyebaran konten intim", langkah: "Aturan gawai; kanal komunikasi resmi tercatat; literasi digital; larangan komunikasi pribadi personel dengan santri." },
  { id: "orientasi", lokasi: "Masa awal tahun dan orientasi", risiko: "Perundungan berkedok pengenalan", langkah: "Pengawasan ketat; larangan perpeloncoan; santri baru didampingi pengasuh, bukan hanya senior." },
];

/** Tabel 4.3: alternatif pendisiplinan positif. */
export const PENDISIPLINAN_POSITIF: { id: string; situasi: string; dilarang: string; alternatif: string }[] = [
  { id: "terlambat-salat", situasi: "Terlambat salat berjamaah", dilarang: "Dijemur, dipukul, dijewer, dipermalukan di depan jamaah.", alternatif: "Percakapan pribadi mencari sebab; tugas menjadi pengingat jamaah; penghargaan atas perbaikan; libatkan wali kamar." },
  { id: "berkelahi", situasi: "Santri berkelahi", dilarang: "Keduanya dipukul atau dihukum fisik bersama.", alternatif: "Pemisahan dan pendinginan; mediasi terpimpin; permintaan maaf dan restitusi; telusuri kemungkinan perundungan." },
  { id: "hafalan", situasi: "Tidak mengerjakan hafalan", dilarang: "Dipukul, tidak diberi makan, berdiri lama.", alternatif: "Nilai ulang beban target; pendampingan belajar; kelompok sebaya; periksa kesulitan belajar atau kesehatan." },
  { id: "barang-terlarang", situasi: "Membawa barang terlarang", dilarang: "Digeledah secara mempermalukan; dipukul; diumumkan.", alternatif: "Pemeriksaan bermartabat disaksikan dua orang; tanda terima barang; panggil orang tua; pembinaan." },
  { id: "berulang", situasi: "Melanggar aturan berulang", dilarang: "Sanksi diserahkan kepada pengurus santri senior.", alternatif: "Ditangani pengasuh berwenang; asesmen kebutuhan; rencana perbaikan tertulis bersama santri dan orang tua." },
  { id: "kolektif", situasi: "Pelanggaran oleh banyak santri", dilarang: "Hukuman kolektif untuk seluruh kamar atau kelas.", alternatif: "Penanganan individual sesuai peran masing-masing." },
];

export type KelompokPelatihanId = "personel" | "pengasuh" | "satgas" | "pengurus-santri" | "santri" | "orang-tua";

/** Tabel 4.4: rencana peningkatan kapasitas dan frekuensi minimalnya. */
export const RENCANA_PELATIHAN: { id: KelompokPelatihanId; kelompok: string; materi: string; frekuensi: string; bulan: number | null }[] = [
  { id: "personel", kelompok: "Seluruh personel, termasuk tenaga pendukung", materi: "Kebijakan dan kode etik; bentuk kekerasan; tanda peringatan; kewajiban dan cara melapor.", frekuensi: "Orientasi awal, penyegaran satu kali per tahun", bulan: 12 },
  { id: "pengasuh", kelompok: "Pengasuh asrama dan musyrif/musyrifah", materi: "Pendisiplinan positif; pengasuhan responsif; deteksi dini; respons pertama; asrama yang aman.", frekuensi: "Satu kali per semester", bulan: 6 },
  { id: "satgas", kelompok: "Anggota Satgas", materi: "Penerimaan laporan; wawancara ramah anak; asesmen risiko; dokumentasi; rujukan; kerahasiaan; komunikasi krisis.", frekuensi: "Pelatihan dasar, penyegaran satu kali per tahun", bulan: 12 },
  { id: "pengurus-santri", kelompok: "Pengurus santri", materi: "Batas kewenangan; larangan sanksi fisik; pencegahan perundungan; meneruskan laporan teman.", frekuensi: "Setiap awal masa kepengurusan", bulan: null },
  { id: "santri", kelompok: "Santri", materi: "Hak santri; sentuhan aman dan tidak aman; kesehatan reproduksi sesuai usia; literasi digital; cara melapor.", frekuensi: "Terintegrasi pembelajaran, paling sedikit satu kali per semester", bulan: 6 },
  { id: "orang-tua", kelompok: "Orang tua/wali", materi: "Kebijakan pelindungan; tanda perubahan pada anak; kanal pengaduan; komunikasi dengan anak.", frekuensi: "Penerimaan santri baru dan pertemuan wali berkala", bulan: null },
];

/** Bab IV G: pemberdayaan santri. */
export const PEMBERDAYAAN_SANTRI: RefItem[] = [
  { id: "hak-tubuh", title: "Pengenalan hak dan batas tubuh", detail: "Bagian tubuh privat, sentuhan aman dan tidak aman, hak menolak, dengan bahasa santun sesuai nilai keislaman." },
  { id: "berkata-tidak", title: "Keterampilan mengatakan tidak", detail: "Menolak perbuatan salah bukan kedurhakaan, sekalipun yang meminta orang yang dihormati." },
  { id: "tiga-orang", title: "Tiga orang dewasa yang dipercaya", detail: "Sekurang-kurangnya satu di luar pesantren." },
  { id: "literasi-digital", title: "Literasi digital", detail: "Grooming daring, risiko mengirim gambar pribadi, cara menyimpan bukti dan melapor." },
  { id: "ruang-partisipasi", title: "Ruang partisipasi", detail: "Forum santri, kotak saran, perwakilan santri dalam tata tertib dan pemetaan titik rawan." },
  { id: "dukungan-sebaya", title: "Dukungan sebaya yang terarah", detail: "Kelompok pendukung yang mendampingi dan meneruskan laporan, bukan menangani kasus." },
];

/** Bab V A: delapan prinsip pelaporan. */
export const PRINSIP_PELAPORAN: RefItem[] = [
  { id: "mudah", title: "Mudah diakses", detail: "Lebih dari satu kanal, tanpa izin dari pihak yang berpotensi menjadi pelaku." },
  { id: "aman", title: "Aman dan rahasia" },
  { id: "bebas-pembalasan", title: "Bebas dari pembalasan" },
  { id: "tanpa-penyaringan", title: "Tanpa penyaringan oleh penerima laporan", detail: "Penerima hanya mencatat dan meneruskan." },
  { id: "anonim", title: "Menerima laporan anonim" },
  { id: "terdokumentasi", title: "Terdokumentasi dalam register kasus" },
  { id: "berbatas-waktu", title: "Berbatas waktu" },
  { id: "umpan-balik", title: "Memberikan umpan balik kepada pelapor" },
];

export type KanalId =
  | "petugas"
  | "kotak"
  | "telepon"
  | "daring"
  | "personel"
  | "sapa"
  | "uptd"
  | "polisi"
  | "kemenag"
  | "kpai"
  | "telepontren";

/** Tabel 5.1: kanal pelaporan internal (sekurang-kurangnya tiga) dan eksternal. */
export const KANAL: { id: KanalId; jenis: "internal" | "eksternal"; title: string; detail: string; kontak?: string }[] = [
  { id: "petugas", jenis: "internal", title: "Petugas penerima laporan Satgas", detail: "Ditunjuk tertulis, laki-laki dan perempuan, nama dan foto dipasang di tempat yang mudah dilihat santri." },
  { id: "kotak", jenis: "internal", title: "Kotak pengaduan tertutup", detail: "Mudah dijangkau tetapi tidak terlihat orang lain saat digunakan; dibuka berkala oleh dua anggota Satgas." },
  { id: "telepon", jenis: "internal", title: "Nomor telepon atau pesan pengaduan", detail: "Nomor khusus yang dikelola Satgas, bukan nomor pribadi pengasuh; diketahui santri dan orang tua." },
  { id: "daring", jenis: "internal", title: "Formulir pengaduan daring", detail: "Memungkinkan pelaporan anonim." },
  { id: "personel", jenis: "internal", title: "Wali kamar, guru bimbingan, atau tenaga kesehatan", detail: "Wajib meneruskan laporan kepada Satgas dalam 1 × 24 jam." },
  { id: "sapa", jenis: "eksternal", title: "Layanan SAPA 129", detail: "Pengaduan kekerasan terhadap perempuan dan anak dari Kemen PPPA, 24 jam, gratis, dan rahasia.", kontak: "129" },
  { id: "uptd", jenis: "eksternal", title: "UPTD PPA", detail: "Pengaduan, pendampingan, dan rujukan di provinsi atau kabupaten/kota. Gratis." },
  { id: "polisi", jenis: "eksternal", title: "Kepolisian — Unit PPA", detail: "Untuk dugaan tindak pidana; nomor darurat 110, gratis 24 jam.", kontak: "110" },
  { id: "kemenag", jenis: "eksternal", title: "Kankemenag Kab/Kota dan Kanwil", detail: "Pengaduan kelembagaan dan pembinaan satuan pendidikan." },
  { id: "kpai", jenis: "eksternal", title: "KPAI dan lembaga layanan masyarakat", detail: "Pengawasan, pendampingan, dan advokasi." },
  { id: "telepontren", jenis: "eksternal", title: "Telepontren Kementerian Agama", detail: "Pelaporan kekerasan di lingkungan pesantren lewat WhatsApp, untuk santri, orang tua, dan masyarakat.", kontak: "0822-2666-1854" },
];

/**
 * Tabel 5.2: alur pelaporan dan penanganan beserta tenggatnya (11 tahap). Di layar, tahap 8 dan 9
 * digabung menjadi satu langkah (PRD bagian 7), lihat `CASE_STAGES` di `cases.ts`.
 */
export const TAHAP_TABEL_5_2: { no: number; kegiatan: string; pelaksana: string; tenggat: string }[] = [
  { no: 1, kegiatan: "Penerimaan dan pencatatan pada formulir laporan awal serta register kasus", pelaksana: "Penerima laporan / Satgas", tenggat: "Segera saat laporan diterima" },
  { no: 2, kegiatan: "Tindakan pelindungan segera: keselamatan korban, pemisahan dari terduga pelaku, kebutuhan medis mendesak; juga bagi pelapor dan saksi", pelaksana: "Satgas dan pimpinan", tenggat: "Paling lama 1 × 24 jam" },
  { no: 3, kegiatan: "Pelaporan kepada pimpinan dan pemberitahuan kepada orang tua/wali korban", pelaksana: "Ketua Satgas", tenggat: "Paling lama 2 × 24 jam" },
  { no: 4, kegiatan: "Asesmen awal: tingkat risiko, kebutuhan korban, kualifikasi peristiwa", pelaksana: "Satgas", tenggat: "Paling lama 3 × 24 jam" },
  { no: 5, kegiatan: "Rujukan kepada layanan medis, psikologis, UPTD PPA, dan/atau kepolisian", pelaksana: "Satgas dan pimpinan", tenggat: "Segera setelah asesmen awal atau dugaan tindak pidana" },
  { no: 6, kegiatan: "Pemeriksaan internal atas dugaan pelanggaran etik dan disiplin", pelaksana: "Satgas", tenggat: "Paling lama 14 hari kerja, dapat diperpanjang satu kali" },
  { no: 7, kegiatan: "Tindakan administratif sementara: penonaktifan terlapor dari tugas yang berhubungan dengan santri", pelaksana: "Pimpinan", tenggat: "Segera setelah laporan dinilai memiliki dasar" },
  { no: 8, kegiatan: "Pemanggilan terlapor: membacakan hasil pemeriksaan, mendengar tanggapan, sanksi atau pemulihan nama baik", pelaksana: "Pimpinan dan Satgas", tenggat: "Paling lama 14 hari kerja, dapat diperpanjang satu kali" },
  { no: 9, kegiatan: "Pemberian dan pengarsipan sanksi bagi terlapor yang terbukti", pelaksana: "Pimpinan dan Satgas", tenggat: "Paling lama 14 hari kerja, dapat diperpanjang satu kali" },
  { no: 10, kegiatan: "Rencana dan pelaksanaan pemulihan korban dan pendampingan berkelanjutan", pelaksana: "Satgas dan layanan rujukan", tenggat: "Sejak laporan diterima; berkelanjutan" },
  { no: 11, kegiatan: "Pelaporan kepada Kankemenag dan Kanwil, serta evaluasi perbaikan sistem", pelaksana: "Pimpinan", tenggat: "7 hari kerja setelah keputusan administrasi; untuk pidana, 7 hari setelah tiap penetapan status hukum" },
];

/** Bab V D1: ketentuan komposisi Satgas PPK. */
export const KOMPOSISI_SATGAS: RefItem[] = [
  { id: "unsur", title: "Unsur pimpinan, pendidik, tenaga kependidikan, dan perwakilan santri" },
  { id: "perempuan", title: "Laki-laki dan perempuan, anggota perempuan tidak kurang dari separuh" },
  { id: "bersih", title: "Tidak ada anggota yang pernah terbukti atau sedang diperiksa atas dugaan kekerasan" },
  { id: "kompetensi", title: "Sedapat mungkin ada latar BK, psikologi, kesehatan, atau hukum, atau mitra berkompetensi itu" },
  { id: "publikasi", title: "Susunan dan kontak dipublikasikan kepada warga pesantren dan orang tua" },
  { id: "tembusan", title: "Tembusan SK kepada Kankemenag Kab/Kota" },
  { id: "pelatihan", title: "Mendapat pelatihan pencegahan dan penanganan kekerasan dari mitra" },
];

/** Bab V D3: larangan bagi anggota Satgas. */
export const LARANGAN_SATGAS: RefItem[] = [
  { id: "a", title: "Membuka identitas pelaku, korban, pelapor, atau saksi kepada pihak yang tidak berkepentingan" },
  { id: "b", title: "Mempertemukan korban dengan terduga pelaku untuk konfrontasi atau mediasi" },
  { id: "c", title: "Menekan atau mengarahkan korban maupun pelapor untuk mencabut laporan atau mengubah keterangan" },
  { id: "d", title: "Menawarkan atau memfasilitasi perdamaian, santunan, atau pernikahan korban dengan pelaku" },
  { id: "e", title: "Menangani kasus yang melibatkan dirinya, keluarganya, atau pihak berkepentingan dengannya", detail: "Wajib menyatakan konflik kepentingan dan mengundurkan diri dari kasus itu." },
];

/** Bab V E: pelindungan bagi pelapor, korban, dan saksi. */
export const PELINDUNGAN_PELAPOR: RefItem[] = [
  { id: "1", title: "Tidak dikenai sanksi, dikeluarkan, dipindahkan tanpa persetujuan, atau dipersulit" },
  { id: "2", title: "Kerahasiaan identitas, termasuk inisial atau nomor kasus di dokumen tidak rahasia" },
  { id: "3", title: "Pelindungan dari pertemuan dengan terduga pelaku: kamar, kelas, dan jadwal diatur ulang" },
  { id: "4", title: "Pendampingan psikologis dan spiritual sejak laporan diterima" },
  { id: "5", title: "Larangan intimidasi, penyalahan korban, penyebaran cerita, dan penyudutan lewat mimbar" },
  { id: "6", title: "Pembalasan terhadap pelapor adalah pelanggaran berat tersendiri" },
  { id: "7", title: "Fasilitasi permohonan pelindungan kepada lembaga berwenang bila ada ancaman" },
];

export type PelindunganSegeraId = "aman" | "medis" | "bukti" | "orang-tua" | "nonaktif" | "aph";

/** Bab VI A: tindakan pelindungan segera, paling lama 1 × 24 jam, tanpa menunggu pembuktian. */
export const PELINDUNGAN_SEGERA: { id: PelindunganSegeraId; title: string; detail: string }[] = [
  { id: "aman", title: "Korban aman dan terpisah dari terduga pelaku", detail: "Pindahkan kamar atau kelas bila perlu, dengan memperhatikan kehendak korban." },
  { id: "medis", title: "Kebutuhan medis mendesak dipenuhi", detail: "Rujuk ke fasilitas kesehatan; pada dugaan kekerasan seksual sesegera mungkin." },
  { id: "bukti", title: "Barang bukti diamankan", detail: "Jangan mengubah tempat kejadian, jangan mencuci pakaian korban, simpan tangkapan layar yang relevan." },
  { id: "orang-tua", title: "Orang tua atau wali korban diberi tahu", detail: "Kecuali ada dugaan kuat pemberitahuan membahayakan korban; bila demikian, beri tahu lembaga layanan berwenang." },
  { id: "nonaktif", title: "Terduga pelaku dinonaktifkan dari tugas yang berhubungan dengan santri", detail: "Tindakan administratif sementara yang bersifat pengamanan, bukan penghukuman." },
  { id: "aph", title: "Laporan kepada aparat penegak hukum", detail: "Bila peristiwa diduga tindak pidana." },
];

export type KualifikasiId = "etik-ringan" | "etik-berat" | "pidana" | "perundungan" | "pelaku-anak";

/** Tabel 6.1: kualifikasi peristiwa dan jalur penanganan. */
export const KUALIFIKASI: { id: KualifikasiId; title: string; contoh: string; jalur: string; berat: boolean }[] = [
  { id: "etik-ringan", title: "Pelanggaran kode etik ringan", contoh: "Membentak, julukan merendahkan, melanggar aturan komunikasi pribadi tanpa muatan seksual.", jalur: "Pemeriksaan internal; teguran tertulis; pembinaan; supervisi ketat; pemantauan berkala.", berat: false },
  { id: "etik-berat", title: "Pelanggaran kode etik berat", contoh: "Hukuman fisik yang menimbulkan cedera, penghinaan berulang, pengisolasian santri.", jalur: "Pemeriksaan internal; penonaktifan; sanksi administratif berat; pelaporan kepada Kankemenag.", berat: true },
  { id: "pidana", title: "Dugaan tindak pidana", contoh: "Seluruh bentuk kekerasan seksual; penganiayaan yang menimbulkan luka; eksploitasi; perbuatan yang mengancam nyawa.", jalur: "Wajib dilaporkan kepada kepolisian dan dirujuk ke layanan pelindungan; pemeriksaan internal terbatas pada aspek etik dan kepegawaian.", berat: true },
  { id: "perundungan", title: "Perundungan antarsantri", contoh: "Pemalakan, kekerasan fisik antarsantri, perundungan siber.", jalur: "Pendekatan keadilan restoratif dengan pengawasan; pendampingan korban dan pelaku anak; pembenahan pengawasan asrama.", berat: false },
  { id: "pelaku-anak", title: "Kekerasan dengan pelaku anak", contoh: "Kekerasan seksual atau fisik berat oleh santri terhadap santri lain.", jalur: "Sistem peradilan pidana anak dengan mengutamakan diversi; pendampingan wajib; pelaku anak tidak distigmatisasi tetapi dipisahkan dari korban.", berat: true },
];

export type LayananRujukanId =
  | "kesehatan"
  | "uptd"
  | "sapa"
  | "polisi"
  | "psikolog"
  | "lpsk"
  | "kpai"
  | "hukum"
  | "kemenag";

/** Tabel 6.2: layanan rujukan SAFEMITRA dan fungsinya. */
export const LAYANAN_RUJUKAN: { id: LayananRujukanId; title: string; fungsi: string; catatan: string }[] = [
  { id: "kesehatan", title: "Puskesmas, rumah sakit, atau pusat pelayanan terpadu", fungsi: "Pemeriksaan dan perawatan medis, pencegahan kehamilan dan infeksi, visum atas permintaan penyidik.", catatan: "Bangun kerja sama dan ketahui alurnya sebelum kasus terjadi." },
  { id: "uptd", title: "UPTD PPA provinsi/kabupaten/kota", fungsi: "Pengaduan, penjangkauan, pendampingan hukum dan psikologis, rumah aman, koordinasi rujukan.", catatan: "Catat nama petugas penghubung." },
  { id: "sapa", title: "Layanan SAPA 129", fungsi: "Pengaduan dan konsultasi kekerasan terhadap perempuan dan anak secara nasional.", catatan: "Telepon 129 atau kanal pesan resmi." },
  { id: "polisi", title: "Kepolisian — Unit Pelayanan Perempuan dan Anak", fungsi: "Penerimaan laporan tindak pidana, penyidikan, permintaan visum.", catatan: "Nomor darurat 110." },
  { id: "psikolog", title: "Psikolog klinis atau layanan kesehatan jiwa", fungsi: "Asesmen psikologis, penanganan trauma, terapi lanjutan.", catatan: "Lewat puskesmas, rumah sakit, atau kemitraan perguruan tinggi." },
  { id: "lpsk", title: "Lembaga Perlindungan Saksi dan Korban", fungsi: "Pelindungan saksi dan korban yang terancam, bantuan medis dan psikososial.", catatan: "Untuk kasus dengan ancaman keselamatan." },
  { id: "kpai", title: "KPAI dan komisi daerah", fungsi: "Pengawasan pemenuhan hak anak, mediasi kelembagaan, advokasi.", catatan: "Untuk kasus dengan kompleksitas kelembagaan." },
  { id: "hukum", title: "Bantuan hukum — posbakum, LBH, lembaga layanan", fungsi: "Pendampingan hukum bagi korban dan keluarga.", catatan: "Utamakan yang berpengalaman menangani anak." },
  { id: "kemenag", title: "Kankemenag Kab/Kota dan Kanwil", fungsi: "Pembinaan kelembagaan, koordinasi penanganan, pelaporan berjenjang.", catatan: "Wajib diberi tahu untuk pelanggaran berat dan dugaan tindak pidana." },
];

export type KedudukanPelakuId = "pendidik" | "pendukung" | "pengurus-santri" | "santri";

/** Tabel 6.3: jenis sanksi menurut kedudukan pelaku. */
export const SANKSI: { id: KedudukanPelakuId; kedudukan: string; ringan: string; sedang: string; berat: string }[] = [
  { id: "pendidik", kedudukan: "Pendidik, pengasuh, tenaga kependidikan", ringan: "Teguran tertulis; pembinaan; supervisi ketat; pengurangan tugas yang berhubungan langsung dengan santri.", sedang: "Penonaktifan sementara; pencabutan tugas tambahan dan jabatan; mutasi tugas tanpa kontak dengan santri; kewajiban pembinaan.", berat: "Pemberhentian tetap; pencatatan dalam daftar pelanggar internal; pelaporan kepada instansi terkait; tidak diberi surat rekomendasi kerja." },
  { id: "pendukung", kedudukan: "Tenaga pendukung dan pihak ketiga", ringan: "Teguran tertulis; pembatasan area akses.", sedang: "Penghentian sementara penugasan; pembatalan izin memasuki lingkungan pesantren.", berat: "Pemutusan hubungan kerja atau kerja sama; larangan permanen memasuki lingkungan pesantren." },
  { id: "pengurus-santri", kedudukan: "Pengurus santri / santri senior", ringan: "Teguran; pembinaan; pencabutan kewenangan kepengurusan.", sedang: "Pemberhentian dari kepengurusan; pemindahan kamar; pembinaan intensif dengan pelibatan orang tua.", berat: "Pemberhentian dari kepengurusan disertai penanganan sesuai ketentuan kekerasan dengan pelaku anak." },
  { id: "santri", kedudukan: "Santri", ringan: "Pembinaan; perjanjian perilaku dengan pelibatan orang tua.", sedang: "Pembinaan intensif; pemindahan kamar; pendampingan konselor.", berat: "Sistem peradilan pidana anak dengan mengutamakan diversi; pemindahan pendidikan hanya upaya terakhir dan wajib menjamin keberlanjutan pendidikan." },
];

/** Bab VI D: yang dilarang dalam penanganan kasus. Ditampilkan saat keputusan diambil. */
export const LARANGAN_PENANGANAN: string[] = [
  "Menyelesaikan kasus kekerasan seksual melalui perdamaian kekeluargaan, pemberian santunan, atau musyawarah tokoh.",
  "Menikahkan korban dengan pelaku, dengan alasan apa pun.",
  "Meminta korban meminta maaf, berdamai, atau memaafkan pelaku sebagai syarat penanganan.",
  "Mempertemukan korban dengan pelaku untuk konfrontasi.",
  "Memindahkan atau mengeluarkan korban dari pesantren sebagai jalan keluar atas kasus.",
  "Memberhentikan terduga pelaku secara diam-diam tanpa pencatatan, sehingga ia dapat bekerja di lembaga pendidikan lain.",
  "Menunda pelaporan kepada aparat penegak hukum dengan alasan menjaga nama baik lembaga.",
  "Menyebarkan identitas, foto, rekaman, atau kronologi rinci korban, termasuk dalam kelompok pesan internal.",
  "Meminta korban mengulang keterangan kepada banyak pihak secara berulang.",
];

/** Bab VI E: komunikasi publik dan pengelolaan media. */
export const KOMUNIKASI_PUBLIK: string[] = [
  "Tunjuk satu juru bicara resmi; personel lain tidak berwenang memberi keterangan kepada media.",
  "Jangan ungkapkan identitas korban dalam bentuk apa pun: nama, inisial yang mudah dikenali, kelas, asal daerah, foto, atau rekaman suara.",
  "Jangan sampaikan kronologi rinci peristiwa kekerasan seksual.",
  "Tegaskan tiga hal: keberpihakan kepada korban, kepatuhan pada proses hukum, dan langkah perbaikan sistem.",
  "Jangan menyangkal peristiwa yang belum diperiksa, menyalahkan korban atau pelapor, atau berspekulasi tentang motif.",
  "Koordinasikan dengan Kankemenag setempat sebelum memberi keterangan publik.",
  "Siapkan penjelasan internal bagi santri dan orang tua supaya tidak timbul kepanikan dan spekulasi.",
];

export type RanahPemulihanId = "medis" | "psikologis" | "hukum" | "sosial" | "pendidikan" | "spiritual" | "ekonomi";

/** Tabel 7.1: ranah layanan pemulihan (tujuh, termasuk ekonomi). */
export const RANAH_PEMULIHAN: { id: RanahPemulihanId; title: string; layanan: string; penanggungJawab: string }[] = [
  { id: "medis", title: "Medis", layanan: "Perawatan cedera; kesehatan reproduksi; pencegahan dan pengobatan infeksi.", penanggungJawab: "Fasilitas kesehatan; difasilitasi dan dibiayai pesantren" },
  { id: "psikologis", title: "Psikologis", layanan: "Dukungan psikologis awal; asesmen dan terapi trauma; pendampingan berkala.", penanggungJawab: "Psikolog atau layanan kesehatan jiwa; difasilitasi pesantren" },
  { id: "hukum", title: "Hukum", layanan: "Pendampingan pelaporan dan peradilan; permohonan restitusi.", penanggungJawab: "Lembaga bantuan hukum atau UPTD PPA" },
  { id: "sosial", title: "Sosial", layanan: "Reintegrasi ke lingkungan sebaya; pencegahan pengucilan; dukungan bagi keluarga korban.", penanggungJawab: "Satgas bersama pengasuh dan wali kamar" },
  { id: "pendidikan", title: "Pendidikan", layanan: "Penyesuaian beban belajar; penilaian susulan; jaminan kenaikan tingkat; fasilitasi pindah bila dikehendaki.", penanggungJawab: "Pimpinan pesantren dan bidang akademik" },
  { id: "spiritual", title: "Spiritual", layanan: "Pendampingan keagamaan yang menegaskan korban tidak berdosa dan tidak kehilangan kehormatan. Pendamping dipilih korban.", penanggungJawab: "Pembimbing keagamaan yang dilatih dan dipilih korban" },
  { id: "ekonomi", title: "Ekonomi", layanan: "Keringanan atau pembebasan biaya pendidikan; bantuan transportasi dan pengobatan.", penanggungJawab: "Pimpinan pesantren dan yayasan" },
];

/** Bab VII C: pemulihan lingkungan pesantren. */
export const PEMULIHAN_LINGKUNGAN: RefItem[] = [
  { id: "1", title: "Penjelasan jujur dan sesuai usia kepada santri, tanpa identitas korban" },
  { id: "2", title: "Ruang bagi santri menyampaikan perasaan dan layanan konseling bagi yang terdampak" },
  { id: "3", title: "Penjangkauan aktif untuk memastikan tidak ada korban lain yang belum melapor" },
  { id: "4", title: "Informasi kepada orang tua melalui forum resmi" },
  { id: "5", title: "Dukungan psikologis bagi pengasuh dan personel terdampak, termasuk Satgas" },
  { id: "6", title: "Tinjauan pascakasus: celah sistem, rencana perbaikan, penanggung jawab, dan tenggat" },
  { id: "7", title: "Penegasan komitmen: pembaruan kebijakan, tanda tangan ulang kode etik, pelatihan penyegaran" },
];

/** Tabel 8.1: indikator keberhasilan safeguarding. */
export const INDIKATOR_KEBERHASILAN: { id: string; dimensi: string; indikator: string; sumber: string }[] = [
  { id: "kebijakan", dimensi: "Kebijakan", indikator: "Kebijakan ditetapkan dan disosialisasikan; seluruh tata tertib bebas dari hukuman fisik.", sumber: "Dokumen kebijakan dan tata tertib" },
  { id: "sdm", dimensi: "Sumber daya manusia", indikator: "100% personel menandatangani kode etik; personel baru melalui rekrutmen aman; persentase personel terlatih per tahun.", sumber: "Berkas kepegawaian; daftar hadir pelatihan" },
  { id: "prosedur", dimensi: "Prosedur", indikator: "Satgas terbentuk dan berfungsi; sekurang-kurangnya tiga kanal tersedia dan diketahui santri; SOP terpasang.", sumber: "SK; observasi; register kasus" },
  { id: "pengetahuan", dimensi: "Pengetahuan santri", indikator: "Persentase santri yang tahu cara dan tempat melapor, dan dapat menyebut tiga orang dewasa yang dipercaya.", sumber: "Survei anonim per semester" },
  { id: "rasa-aman", dimensi: "Rasa aman santri", indikator: "Persentase santri yang merasa aman di asrama, kamar mandi, dan malam hari; yang pernah mengalami atau menyaksikan kekerasan.", sumber: "Survei anonim" },
  { id: "responsivitas", dimensi: "Responsivitas", indikator: "Persentase laporan ditindaklanjuti dalam 1 × 24 jam; rata-rata waktu penyelesaian; korban yang memperoleh pemulihan.", sumber: "Register kasus" },
  { id: "lingkungan", dimensi: "Lingkungan fisik", indikator: "Titik rawan teridentifikasi dan ditangani; sanitasi layak dan tertutup.", sumber: "Hasil pemetaan dan dokumentasi perbaikan" },
  { id: "orang-tua", dimensi: "Keterlibatan orang tua", indikator: "Persentase orang tua yang menerima dan menandatangani informasi kebijakan; kehadiran pertemuan wali.", sumber: "Daftar penerimaan; daftar hadir" },
];

/** Bab VIII D: pelindungan data dan kerahasiaan. */
export const PERLINDUNGAN_DATA: string[] = [
  "Data korban, pelapor, dan saksi bersifat rahasia dan dilindungi.",
  "Akses diberikan berdasarkan kebutuhan penanganan; setiap pembukaan akses dicatat.",
  "Dokumen fisik di lemari terkunci; dokumen elektronik di perangkat berkata sandi, tidak dibagikan lewat kanal pesan umum.",
  "Dalam dokumen kerja, laporan, dan pembahasan, identitas korban diganti inisial atau nomor kasus.",
  "Foto, rekaman suara, dan rekaman video korban tidak boleh diambil kecuali untuk proses hukum atas permintaan pihak berwenang.",
  "Pelanggaran atas ketentuan kerahasiaan merupakan pelanggaran berat yang dikenai sanksi tersendiri.",
];

export type LangkahAwalId = "tata-tertib" | "satgas" | "kanal" | "kode-etik" | "pelatihan";

/**
 * Bab IX: langkah pertama yang dapat dimulai pada bulan pertama (a–e). PRD menulis "kebijakan" sebagai
 * langkah awal dan tidak memuat pelatihan; daftar ini mengikuti juknis.
 */
export const LANGKAH_AWAL: { id: LangkahAwalId; huruf: string; title: string; detail: string }[] = [
  { id: "tata-tertib", huruf: "a", title: "Tinjau tata tertib", detail: "Hapus setiap ketentuan yang membolehkan hukuman fisik atau perlakuan merendahkan." },
  { id: "satgas", huruf: "b", title: "Bentuk atau aktifkan Satgas PPK", detail: "Melalui surat keputusan pimpinan." },
  { id: "kanal", huruf: "c", title: "Pasang informasi kanal pengaduan", detail: "Nama petugas, nomor telepon, dan lokasi kotak pengaduan di tempat yang dibaca santri setiap hari." },
  { id: "kode-etik", huruf: "d", title: "Sosialisasi dan tanda tangan kode etik", detail: "Oleh seluruh personel, termasuk tenaga pendukung." },
  { id: "pelatihan", huruf: "e", title: "Selenggarakan pelatihan", detail: "Sesuai kemampuan anggaran pesantren, daring maupun luring." },
];

export type SafeindeksDimensiId = "kebijakan" | "sdm" | "prosedur" | "lingkungan" | "partisipasi" | "pemantauan";

/** Lampiran 1: enam dimensi instrumen penilaian mandiri. */
export const SAFEINDEKS_DIMENSI: { id: SafeindeksDimensiId; romawi: string; title: string }[] = [
  { id: "kebijakan", romawi: "I", title: "Kebijakan" },
  { id: "sdm", romawi: "II", title: "Sumber Daya Manusia" },
  { id: "prosedur", romawi: "III", title: "Prosedur dan Kelembagaan" },
  { id: "lingkungan", romawi: "IV", title: "Lingkungan Fisik" },
  { id: "partisipasi", romawi: "V", title: "Partisipasi dan Pemberdayaan" },
  { id: "pemantauan", romawi: "VI", title: "Pemantauan dan Akuntabilitas" },
];

/** Lampiran 1: tiga puluh pernyataan, lima per dimensi. Jawaban Belum dan Sebagian wajib masuk RTL. */
export const SAFEINDEKS_PERNYATAAN: { id: string; dimensi: SafeindeksDimensiId; no: number; text: string }[] = [
  { id: "I.1", dimensi: "kebijakan", no: 1, text: "Pesantren memiliki Kebijakan Pelindungan Santri tertulis yang ditetapkan pimpinan." },
  { id: "I.2", dimensi: "kebijakan", no: 2, text: "Kebijakan telah disosialisasikan kepada seluruh personel, santri, dan orang tua." },
  { id: "I.3", dimensi: "kebijakan", no: 3, text: "Tata tertib pesantren tidak memuat ketentuan yang memperbolehkan hukuman fisik atau perlakuan merendahkan." },
  { id: "I.4", dimensi: "kebijakan", no: 4, text: "Terdapat kode etik perilaku yang ditandatangani seluruh personel dan pihak ketiga." },
  { id: "I.5", dimensi: "kebijakan", no: 5, text: "Terdapat kebijakan pelindungan bagi pelapor, korban, dan saksi." },
  { id: "II.1", dimensi: "sdm", no: 6, text: "Rekrutmen personel dilakukan melalui prosedur penyaringan latar belakang." },
  { id: "II.2", dimensi: "sdm", no: 7, text: "Seluruh personel baru memperoleh orientasi safeguarding sebelum bertugas." },
  { id: "II.3", dimensi: "sdm", no: 8, text: "Seluruh personel mengikuti pelatihan penyegaran sekurang-kurangnya satu kali per tahun." },
  { id: "II.4", dimensi: "sdm", no: 9, text: "Rasio pengasuh terhadap santri memadai untuk pengawasan siang dan malam." },
  { id: "II.5", dimensi: "sdm", no: 10, text: "Pengasuh menguasai dan menerapkan pendisiplinan positif sebagai pengganti hukuman fisik." },
  { id: "III.1", dimensi: "prosedur", no: 1, text: "Satgas Pencegahan dan Penanganan Kekerasan telah dibentuk dan aktif." },
  { id: "III.2", dimensi: "prosedur", no: 2, text: "Tersedia sekurang-kurangnya tiga kanal pelaporan yang diketahui santri." },
  { id: "III.3", dimensi: "prosedur", no: 3, text: "Terdapat SOP penanganan kasus yang tertulis dan dipahami Satgas." },
  { id: "III.4", dimensi: "prosedur", no: 4, text: "Tersedia daftar kontak layanan rujukan yang diperbarui dalam satu tahun terakhir." },
  { id: "III.5", dimensi: "prosedur", no: 5, text: "Terdapat register kasus yang dikelola secara rahasia dan tertib." },
  { id: "IV.1", dimensi: "lingkungan", no: 1, text: "Kamar mandi dan kamar ganti memiliki penutup yang memadai serta dapat dikunci dari dalam." },
  { id: "IV.2", dimensi: "lingkungan", no: 2, text: "Penerangan asrama dan area sekitar memadai pada malam hari." },
  { id: "IV.3", dimensi: "lingkungan", no: 3, text: "Pemetaan titik rawan telah dilakukan dengan melibatkan santri dan ditindaklanjuti." },
  { id: "IV.4", dimensi: "lingkungan", no: 4, text: "Ruang konsultasi memungkinkan pertemuan yang terlihat dari luar." },
  { id: "IV.5", dimensi: "lingkungan", no: 5, text: "Terdapat aturan dan pengawasan atas keberadaan tamu dan pihak ketiga." },
  { id: "V.1", dimensi: "partisipasi", no: 1, text: "Santri memperoleh pendidikan tentang hak, batas tubuh, dan cara melapor." },
  { id: "V.2", dimensi: "partisipasi", no: 2, text: "Santri dapat menyebutkan sekurang-kurangnya tiga orang dewasa yang dapat dipercaya." },
  { id: "V.3", dimensi: "partisipasi", no: 3, text: "Terdapat forum yang memungkinkan santri menyampaikan pendapat secara aman." },
  { id: "V.4", dimensi: "partisipasi", no: 4, text: "Kewenangan pengurus santri dibatasi secara tertulis dan tidak mencakup pemberian sanksi fisik." },
  { id: "V.5", dimensi: "partisipasi", no: 5, text: "Santri memiliki akses komunikasi rutin dengan orang tua yang tidak dijadikan objek sanksi." },
  { id: "VI.1", dimensi: "pemantauan", no: 1, text: "Survei rasa aman santri dilaksanakan secara anonim dan hasilnya ditindaklanjuti." },
  { id: "VI.2", dimensi: "pemantauan", no: 2, text: "Penilaian mandiri safeguarding dilakukan sekurang-kurangnya satu kali per tahun." },
  { id: "VI.3", dimensi: "pemantauan", no: 3, text: "Laporan berkala disampaikan kepada Kantor Kementerian Agama Kabupaten/Kota." },
  { id: "VI.4", dimensi: "pemantauan", no: 4, text: "Terdapat rencana tindak lanjut atas hasil penilaian dengan penanggung jawab dan tenggat." },
  { id: "VI.5", dimensi: "pemantauan", no: 5, text: "Kebijakan ditinjau dan diperbarui sekurang-kurangnya satu kali dalam dua tahun." },
];

/** Kontak nasional yang tampil di papan informasi dan formulir publik (Tabel 5.1, Lampiran 6). */
export const KONTAK_NASIONAL = {
  sapa: { title: "SAPA 129", kontak: "129", detail: "Kemen PPPA, 24 jam, gratis" },
  polisi: { title: "Polisi", kontak: "110", detail: "Darurat, gratis 24 jam" },
  telepontren: { title: "Telepontren", kontak: "0822-2666-1854", detail: "WhatsApp Kementerian Agama" },
} as const;
