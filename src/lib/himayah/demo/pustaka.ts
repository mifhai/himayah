/**
 * Isi Pustaka Panduan (GD-9, GD-11, LP-21). Daftar yang sudah ada di `juknis.ts` (Tabel 4.3, 3.5, 4.1,
 * 6.1, 7.1, Bab III E–F, V E, VI A, D, E) dipakai langsung di halaman; berkas ini memuat yang belum ada:
 * mitos dan fakta (Tabel 3.3), materi santri per kelompok usia (Bab IV G, Tabel 4.4), materi orang tua
 * (Tabel 4.4, Bab IV H), dan contoh pernyataan juru bicara (Bab VI E).
 *
 * Token `{nomor}`, `{petugas}`, `{kotak}`, `{tablet}`, `{telepontren}`, `{kankemenag}`, dan `{pesantren}`
 * diganti di halaman dengan data kanal pesantren, supaya materi cetak selalu memuat kontak terbaru.
 */

export type PustakaTab = "personel" | "satgas" | "santri" | "orang-tua";

export const PUSTAKA_TAB_LABEL: Record<PustakaTab, string> = {
  personel: "Untuk Personel",
  satgas: "Untuk Satgas",
  santri: "Untuk Santri",
  "orang-tua": "Untuk Orang Tua",
};

export const PUSTAKA_TABS: PustakaTab[] = ["personel", "satgas", "santri", "orang-tua"];

export type KelompokUsiaId = "7-12" | "13-15" | "16-18";

/** Kelompok usia materi santri; label sama dengan sebaran usia di profil pesantren. */
export const KELOMPOK_USIA: { id: KelompokUsiaId; label: string }[] = [
  { id: "7-12", label: "7–12 tahun" },
  { id: "13-15", label: "13–15 tahun" },
  { id: "16-18", label: "16–18 tahun" },
];

export type TopikSantriId = "hak-tubuh" | "berkata-tidak" | "tiga-orang" | "digital" | "melapor";

/** Lima topik pemberdayaan santri (Bab IV G butir 1–4 dan cara melapor dari Tabel 4.4). */
export const TOPIK_SANTRI: { id: TopikSantriId; sumber: string; kataKunci: string }[] = [
  { id: "hak-tubuh", sumber: "Bab IV G1", kataKunci: "hak batas tubuh aurat sentuhan" },
  { id: "berkata-tidak", sumber: "Bab IV G2", kataKunci: "menolak berkata tidak berani" },
  { id: "tiga-orang", sumber: "Bab IV G3", kataKunci: "tiga orang dewasa dipercaya teman" },
  { id: "digital", sumber: "Bab IV G4", kataKunci: "literasi digital internet ponsel gawai foto" },
  { id: "melapor", sumber: "Tabel 4.4, Tabel 5.1", kataKunci: "melapor lapor kanal pengaduan tolong" },
];

export interface IsiMateriSantri {
  title: string;
  ringkas: string;
  poin: string[];
  /** Latihan singkat di akhir materi */
  latihan?: string;
  /** Tempat menulis nama tiga orang dewasa yang dipercaya */
  isianTigaOrang?: boolean;
}

/** Materi santri sesuai usia: bahasa santun, sesuai nilai keislaman, dan tidak eksplisit. */
export const MATERI_SANTRI: Record<KelompokUsiaId, Record<TopikSantriId, IsiMateriSantri>> = {
  "7-12": {
    "hak-tubuh": {
      title: "Tubuhku Amanah dari Allah",
      ringkas: "Bagian tubuh pribadi, sentuhan aman, dan rahasia yang tidak boleh disimpan.",
      poin: [
        "Allah menciptakan manusia dalam bentuk yang sebaik-baiknya (QS. At-Tin: 4). Tubuhmu amanah yang harus kamu jaga.",
        "Bagian tubuh yang tertutup pakaian dalam adalah bagian pribadi. Tidak ada yang boleh menyentuh, melihat, atau memotretnya.",
        "Saat kamu sakit, dokter atau perawat boleh memeriksamu dengan ditemani petugas lain.",
        "Sentuhan aman membuatmu nyaman dan boleh dilihat orang lain, seperti tepukan di pundak untuk memberi semangat.",
        "Sentuhan tidak aman membuatmu takut, bingung, atau malu, apalagi bila kamu diminta merahasiakannya.",
        "Rahasia yang membuatmu takut atau sedih bukan rahasia yang harus kamu simpan. Ceritakan kepada orang dewasa yang kamu percaya.",
      ],
      latihan: "Sebutkan tiga sentuhan aman yang biasa kamu terima, misalnya bersalaman dengan teman.",
    },
    "berkata-tidak": {
      title: "Berani Berkata Tidak",
      ringkas: "Menolak perbuatan yang salah, lalu pergi dan bercerita.",
      poin: [
        "Kalau ada yang menyentuh bagian pribadimu atau membuatmu tidak nyaman, katakan dengan tegas: \"Tidak! Jangan!\"",
        "Kamu boleh menolak walaupun dia lebih tua, kakak kelas, atau orang yang kamu hormati.",
        "Menolak perbuatan yang salah bukan durhaka dan bukan tidak sopan.",
        "Ingat tiga langkah: katakan TIDAK, PERGI ke tempat yang ramai, lalu CERITAKAN kepada orang dewasa yang kamu percaya.",
        "Kalau kamu tidak sempat menolak, itu bukan salahmu. Tetap ceritakan.",
      ],
      latihan: "Berlatih bersama teman: ucapkan \"Tidak! Jangan!\" dengan suara yang jelas, lalu sebutkan ke mana kamu akan pergi.",
    },
    "tiga-orang": {
      title: "Tiga Orang Dewasa yang Kupercaya",
      ringkas: "Orang dewasa yang bisa didatangi saat takut atau ada masalah.",
      poin: [
        "Pilih tiga orang dewasa yang bisa kamu datangi kalau ada masalah atau rasa takut.",
        "Satu di antaranya orang di luar pesantren, misalnya ayah, ibu, kakek, nenek, atau saudara.",
        "Kalau orang pertama belum menolong, datangi orang kedua, lalu orang ketiga. Teruslah bercerita sampai ada yang menolong.",
      ],
      isianTigaOrang: true,
    },
    digital: {
      title: "Aman Memakai Gawai",
      ringkas: "Menjaga diri saat memakai ponsel atau komputer.",
      poin: [
        "Jangan mengirim foto dirimu kepada orang yang tidak kamu kenal.",
        "Jangan memberi tahu alamat rumah, nama pesantren, atau nomor telepon kepada orang yang baru kamu kenal di internet.",
        "Kalau ada pesan atau gambar yang membuatmu takut atau malu, jangan dihapus dan jangan dibalas. Tunjukkan kepada orang dewasa yang kamu percaya.",
        "Orang baik tidak akan memintamu merahasiakan percakapan dari orang tuamu.",
      ],
    },
    melapor: {
      title: "Cara Meminta Tolong",
      ringkas: "Ke mana bercerita bila ada yang menyakitimu.",
      poin: [
        "Datangi petugas Satgas: {petugas}. Fotonya ada di papan informasi.",
        "Tulis surat lalu masukkan ke kotak pengaduan {kotak}. Tidak perlu menulis nama.",
        "Pakai tablet di {tablet} untuk mengisi formulir pengaduan.",
        "Minta orang tuamu menelepon atau mengirim pesan ke {nomor}.",
        "Kamu tidak akan dihukum karena bercerita atau melapor.",
      ],
    },
  },
  "13-15": {
    "hak-tubuh": {
      title: "Hak dan Batas Tubuh",
      ringkas: "Aurat dan ruang pribadi, serta tanda bahaya yang perlu dikenali.",
      poin: [
        "Tubuhmu amanah dari Allah, dan kamu berhak menjaganya. Aurat dan bagian pribadimu tidak boleh disentuh, dilihat, atau dipotret orang lain.",
        "Aturan ini berlaku untuk siapa pun: teman, kakak kelas, pengurus kamar, ustadz, atau tamu.",
        "Kamu berhak menolak dipanggil sendirian ke kamar pribadi seseorang, apalagi pada malam hari. Pertemuan dengan pengasuh dilakukan di ruang yang terbuka atau terlihat.",
        "Pemeriksaan kesehatan dilakukan di klinik dan didampingi petugas yang sejenis kelamin denganmu.",
        "Waspadai tanda bahaya: hadiah atau uang yang diberikan diam-diam, perlakuan istimewa, ajakan bertemu berdua di tempat sepi, dan permintaan merahasiakan hubungan.",
      ],
    },
    "berkata-tidak": {
      title: "Berani Menolak, Tetap Beradab",
      ringkas: "Adab kepada guru dan senior tidak berarti menuruti perintah yang salah.",
      poin: [
        "Adab kepada guru dan kakak kelas tetap penting. Namun Rasulullah ﷺ bersabda bahwa ketaatan hanya dalam hal yang baik (HR. Bukhari dan Muslim).",
        "Menolak perbuatan yang salah bukan kedurhakaan, sekalipun yang meminta orang yang kamu hormati.",
        "Pengurus kamar dan santri senior tidak boleh menghukum dengan memukul, menjemur, atau mempermalukan. Kamu boleh menolak dan melaporkannya.",
        "Kalimat yang bisa dipakai: \"Saya tidak mau.\" \"Saya akan bilang ke ustadzah.\" Lalu pergi ke tempat yang ramai.",
        "Tidak ikut merundung teman juga bentuk keberanian.",
      ],
      latihan: "Berpasangan, latih kalimat menolak untuk situasi ini: kakak kelas menyuruhmu ikut menghukum adik kelas.",
    },
    "tiga-orang": {
      title: "Tiga Orang Dewasa yang Kupercaya",
      ringkas: "Orang dewasa yang bisa dihubungi, dan cara menemani teman yang bercerita.",
      poin: [
        "Kenali tiga orang dewasa yang sabar mendengar dan tidak akan memarahimu. Sekurang-kurangnya satu di luar pesantren, misalnya orang tua atau saudara.",
        "Ingat cara menghubungi mereka, termasuk nomor pengaduan pesantren {nomor}.",
        "Kalau temanmu bercerita kepadamu: dengarkan, percayai, jangan sebarkan ke teman lain, lalu temani dia menemui orang dewasa yang dipercaya atau petugas Satgas.",
      ],
      isianTigaOrang: true,
    },
    digital: {
      title: "Aman di Dunia Digital",
      ringkas: "Foto pribadi, kenalan di internet, ancaman, dan perundungan di grup pesan.",
      poin: [
        "Jangan mengirim foto atau video pribadi kepada siapa pun, termasuk orang yang mengaku teman dekat.",
        "Waspadai kenalan di internet yang terlalu baik, memberi pulsa atau hadiah, lalu meminta foto atau mengajak bertemu.",
        "Kalau ada yang mengancam menyebarkan fotomu, jangan turuti permintaannya. Simpan buktinya dengan tangkapan layar, lalu laporkan. Itu bukan salahmu.",
        "Perundungan di grup pesan juga perundungan. Jangan ikut menyebarkan; simpan bukti dan laporkan.",
      ],
    },
    melapor: {
      title: "Cara Melapor",
      ringkas: "Kanal di pesantren dan di luar pesantren, boleh tanpa nama.",
      poin: [
        "Bercerita langsung kepada petugas Satgas: {petugas}.",
        "Menulis surat ke kotak pengaduan {kotak}, atau mengisi formulir di tablet {tablet}.",
        "Menelepon atau mengirim pesan ke {nomor}.",
        "Laporan boleh tanpa nama. Kamu mendapat kode lacak untuk melihat perkembangan laporanmu.",
        "Petugas tidak boleh menolak laporanmu; tugasnya mencatat dan meneruskan.",
        "Kamu tidak akan dihukum, dikeluarkan, atau dipindahkan tanpa persetujuanmu karena melapor.",
        "Di luar pesantren: SAPA 129 (gratis) atau Telepontren {telepontren} lewat WhatsApp.",
      ],
    },
  },
  "16-18": {
    "hak-tubuh": {
      title: "Martabat dan Batas Tubuh",
      ringkas: "Hak atas tubuh sendiri, menjaga batas orang lain, dan pola pendekatan bertahap.",
      poin: [
        "Setiap santri punya martabat dan hak atas tubuhnya. Tidak ada alasan pendidikan, tradisi, pengobatan, atau amalan yang membenarkan sentuhan pada bagian pribadi atau permintaan membuka aurat.",
        "Diam karena takut atau bingung bukan tanda setuju.",
        "Kamu juga wajib menjaga batas tubuh orang lain, termasuk adik kelas. Lelucon, sentuhan, atau gambar yang merendahkan tetap pelanggaran walau dianggap bercanda.",
        "Kenali pola pendekatan bertahap: perhatian khusus dan hadiah, kedekatan yang dibuat eksklusif, ajakan berdua, lalu batas yang digeser sedikit demi sedikit dan diminta dirahasiakan.",
      ],
    },
    "berkata-tidak": {
      title: "Menolak dan Mencegah",
      ringkas: "Menolak perintah yang salah dan mencegah kekerasan oleh sesama santri.",
      poin: [
        "Ketaatan hanya dalam hal yang baik (HR. Bukhari dan Muslim). Menolak perintah yang salah dari siapa pun bukan kedurhakaan.",
        "Senior dan pengurus santri tidak berwenang memberi sanksi fisik atau hukuman yang merendahkan. Catat pelanggaran, lalu laporkan kepada musyrif atau pengasuh yang berwenang.",
        "Tolak perpeloncoan dan \"penertiban\" oleh senior, termasuk saat masa orientasi santri baru.",
        "Rasulullah ﷺ memerintahkan menolong saudara yang berbuat zalim dengan mencegahnya dari kezaliman (HR. Bukhari). Mencegah teman merundung adalah pertolongan.",
      ],
    },
    "tiga-orang": {
      title: "Tiga Orang Dewasa dan Teman yang Menolong",
      ringkas: "Orang dewasa yang dipercaya dan yang dilakukan saat teman bercerita.",
      poin: [
        "Tetapkan tiga orang dewasa yang bisa kamu hubungi, sekurang-kurangnya satu di luar pesantren.",
        "Bila teman bercerita kepadamu: dengarkan dengan tenang, percayai dan katakan itu bukan salahnya, jangan menggali rincian, jangan berjanji merahasiakan, lalu antar dia ke petugas Satgas.",
        "Kamu tidak bertugas menyelidiki atau menyelesaikan masalahnya. Tugasmu menemani dan meneruskan.",
      ],
      isianTigaOrang: true,
    },
    digital: {
      title: "Literasi Digital",
      ringkas: "Grooming daring, pemerasan dengan konten pribadi, dan jejak digital.",
      poin: [
        "Grooming daring biasanya diawali pujian, perhatian, dan hadiah, lalu permintaan foto atau ajakan bertemu. Hentikan percakapan dan ceritakan kepada orang yang kamu percaya.",
        "Konten pribadi yang sudah terkirim tidak bisa ditarik kembali dan bisa dipakai untuk memeras. Jangan mengirimnya kepada siapa pun.",
        "Pemerasan dengan konten pribadi adalah kejahatan. Jangan membayar atau menuruti permintaan; simpan bukti dan laporkan.",
        "Menyebarkan foto atau video pribadi orang lain adalah kekerasan dan dapat dipidana. Jangan ikut meneruskan; laporkan.",
        "Atur privasi akunmu dan pikirkan jejak digital sebelum mengunggah.",
      ],
    },
    melapor: {
      title: "Melapor adalah Menolong",
      ringkas: "Kanal pelaporan, jaminan bagi pelapor, dan jalur langsung ke Kankemenag.",
      poin: [
        "Melapor bukan membuka aib atau mengadu domba. Kekerasan yang dibiarkan bisa menimpa santri lain.",
        "Di pesantren: petugas Satgas {petugas}, kotak pengaduan {kotak}, tablet di {tablet}, atau nomor {nomor}.",
        "Laporan boleh tanpa nama, dan identitas pelapor dirahasiakan.",
        "Pembalasan terhadap pelapor adalah pelanggaran berat tersendiri.",
        "Bila yang dilaporkan pimpinan atau anggota Satgas, pilih kirim langsung ke Kankemenag di formulir daring.",
        "Di luar pesantren: SAPA 129, Telepontren {telepontren}, atau Polisi 110 dalam keadaan darurat.",
      ],
    },
  },
};

/** Catatan untuk ustadz atau pengasuh yang menyampaikan materi santri. Tidak ikut dicetak. */
export const CATATAN_PENYAMPAI: string[] = [
  "Sampaikan dalam kelompok putra dan putri terpisah, oleh pengasuh atau ustadz yang sejenis kelamin dengan santri.",
  "Jangan meminta santri menceritakan pengalaman pribadi di depan kelompok.",
  "Bila ada santri yang bercerita tentang kekerasan, pakai lima langkah aman dan teruskan kepada Satgas paling lama 1 × 24 jam.",
];

export const CATATAN_PENYAMPAI_USIA: Record<KelompokUsiaId, string> = {
  "7-12": "Pakai gambar, cerita, dan permainan peran sederhana; ulangi kalimat kunci bersama-sama.",
  "13-15": "Beri ruang bertanya tanpa nama, misalnya lewat kertas yang dikumpulkan di akhir sesi.",
  "16-18": "Libatkan santri senior sebagai teman yang menolong, bukan sebagai penegak disiplin.",
};

export interface BagianMateri {
  judul: string;
  poin: string[];
  bernomor?: boolean;
}

export interface IsiMateriOrangTua {
  pembuka: string;
  bagian: BagianMateri[];
  penutup?: string;
}

export type MateriOrangTuaId = "ot-kebijakan" | "ot-tanda-perubahan" | "ot-kanal" | "ot-berbicara";

/** Materi orang tua (Tabel 4.4): kebijakan, tanda perubahan, kanal pengaduan, komunikasi dengan anak. */
export const MATERI_ORANG_TUA: Record<MateriOrangTuaId, IsiMateriOrangTua> = {
  "ot-kebijakan": {
    pembuka:
      "Kebijakan Pelindungan Santri adalah janji tertulis pesantren bahwa tidak ada kekerasan yang dibenarkan dengan alasan pendidikan, tradisi, atau kedisiplinan.",
    bagian: [
      {
        judul: "Yang Dijanjikan Pesantren",
        poin: [
          "Tidak ada hukuman fisik atau perlakuan yang merendahkan; pengasuh memakai pendisiplinan positif.",
          "Seluruh personel, termasuk tenaga pendukung dan pihak ketiga, menandatangani kode etik dan pakta komitmen.",
          "Calon personel disaring lewat rekrutmen aman sepuluh langkah.",
          "Satgas PPK menerima laporan dan menanganinya dengan tenggat yang jelas.",
          "Pelapor, korban, dan saksi dilindungi dari pembalasan, dan identitasnya dirahasiakan.",
          "Anak tetap bisa berkomunikasi rutin dengan orang tua, dan komunikasi itu tidak dijadikan sanksi.",
          "Orang tua diberi tahu setiap peristiwa penting yang menyangkut anaknya, termasuk sakit, cedera, dan pelanggaran disiplin berat.",
        ],
      },
      {
        judul: "Yang Diminta dari Orang Tua",
        poin: [
          "Membaca ringkasan kebijakan dan mengonfirmasi penerimaannya, lewat tautan WhatsApp atau formulir kertas.",
          "Menyimpan nomor pengaduan Satgas PPK: {nomor}.",
          "Hadir di pertemuan wali, yang selalu memuat agenda keamanan dan kesejahteraan santri.",
        ],
      },
    ],
  },
  "ot-tanda-perubahan": {
    pembuka:
      "Tidak ada satu tanda pun yang membuktikan kekerasan. Perhatikan perubahan dari kebiasaan anak Anda sendiri, terutama bila beberapa tanda muncul bersamaan.",
    bagian: [
      { judul: "Badan", poin: ["Luka atau lebam yang penjelasannya berubah-ubah.", "Sering mengeluh sakit kepala, mual, atau nyeri tanpa sebab yang jelas."] },
      {
        judul: "Perasaan dan Perilaku",
        poin: ["Mendadak murung, menarik diri, atau mudah menangis dan marah.", "Sulit tidur atau sering mimpi buruk.", "Kembali ke kebiasaan masa kecil, misalnya mengompol."],
      },
      {
        judul: "Hubungan dengan Orang Lain",
        poin: ["Menghindari orang atau tempat tertentu.", "Enggan kembali ke pesantren, atau justru tidak mau pulang.", "Kedekatan yang tidak wajar dengan orang dewasa tertentu."],
      },
      { judul: "Belajar", poin: ["Nilai turun tajam.", "Sulit berkonsentrasi atau sering tidak masuk kelas."] },
      {
        judul: "Ucapan dan Barang",
        poin: [
          "Menyebut ada orang yang \"nakal\" atau bertanya cara pindah pesantren.",
          "Memiliki uang, telepon, atau barang yang tidak jelas asalnya, atau meminta uang lebih dari biasanya.",
        ],
      },
    ],
    penutup: "Bila melihat tanda-tanda ini, ajak anak berbicara dengan tenang dan hubungi Satgas. Jangan menunggu sampai yakin.",
  },
  "ot-kanal": {
    pembuka: "Orang tua bisa melapor langsung, tanpa harus melalui pengasuh atau wali kamar anak Anda.",
    bagian: [
      {
        judul: "Di Pesantren",
        poin: [
          "Telepon atau pesan ke nomor pengaduan Satgas PPK: {nomor}. Nomor ini dikelola Satgas, bukan nomor pribadi pengasuh.",
          "Petugas penerima laporan: {petugas}.",
          "Formulir pengaduan daring tanpa akun, boleh tanpa nama. Anda mendapat kode lacak untuk melihat perkembangan laporan.",
          "Bila yang dilaporkan pimpinan pesantren atau anggota Satgas, pilih kirim langsung ke {kankemenag} di formulir daring.",
        ],
      },
      {
        judul: "Di Luar Pesantren",
        poin: [
          "Telepontren Kementerian Agama lewat WhatsApp: {telepontren}.",
          "Layanan SAPA 129 Kemen PPPA: telepon 129, gratis dan rahasia.",
          "Keadaan darurat atau dugaan tindak pidana: Polisi 110.",
          "UPTD PPA kabupaten/kota untuk pengaduan dan pendampingan.",
        ],
      },
      {
        judul: "Jaminan bagi Pelapor",
        poin: [
          "Pesantren dilarang menghukum, mengeluarkan, atau memindahkan anak karena laporan.",
          "Identitas pelapor dan korban dirahasiakan.",
          "Pembalasan terhadap pelapor adalah pelanggaran berat.",
        ],
      },
    ],
  },
  "ot-berbicara": {
    pembuka:
      "Pesantren wajib menjamin jadwal komunikasi rutin santri dengan orang tua, dan komunikasi itu tidak boleh dijadikan sanksi. Tanyakan kepada pesantren bila jadwalnya tidak berjalan.",
    bagian: [
      {
        judul: "Pertanyaan Pembuka",
        poin: [
          "\"Apa yang paling menyenangkan pekan ini?\"",
          "\"Adakah yang membuatmu tidak nyaman atau takut?\"",
          "\"Kalau ada masalah, kamu biasanya cerita ke siapa?\"",
        ],
      },
      {
        judul: "Bila Anak Bercerita tentang Kekerasan",
        bernomor: true,
        poin: [
          "Dengarkan dengan tenang. Jangan memotong atau menunjukkan marah yang berlebihan.",
          "Percayai dan tenangkan: \"Terima kasih sudah cerita. Ini bukan salahmu.\"",
          "Jangan menggali rincian dan jangan meminta anak mengulang ceritanya.",
          "Jangan berjanji merahasiakan. Katakan Anda akan meminta bantuan orang yang bertugas menolongnya.",
          "Hubungi Satgas atau kanal pengaduan, lalu catat yang dikatakan anak dengan kata-katanya sendiri.",
        ],
      },
      {
        judul: "Yang Perlu Dihindari",
        poin: [
          "Mendatangi atau menghadapi terduga pelaku sendiri.",
          "Menyebarkan cerita, foto, atau nama di grup WhatsApp.",
          "Menerima tawaran damai, santunan, atau penyelesaian kekeluargaan atas kekerasan seksual. Penyelesaian seperti itu dilarang.",
        ],
      },
      {
        judul: "Tiga Orang Dewasa yang Dipercaya",
        poin: [
          "Di pesantren, anak diajak menyebut tiga orang dewasa yang bisa ia datangi, sekurang-kurangnya satu di luar pesantren. Pastikan Anda salah satunya, dan bantu anak memilih dua lainnya.",
        ],
      },
    ],
  },
};

/** Tabel 3.3: mitos dan fakta seputar kekerasan terhadap santri. */
export const MITOS_FAKTA: { mitos: string; fakta: string }[] = [
  {
    mitos: "Pelaku kekerasan seksual adalah orang asing yang menyeramkan.",
    fakta: "Mayoritas pelaku adalah orang yang dikenal, dipercaya, dan dekat dengan korban, termasuk orang yang dihormati dan memiliki otoritas.",
  },
  {
    mitos: "Orang saleh dan berilmu tidak mungkin menjadi pelaku.",
    fakta: "Kesalehan yang tampak dan penguasaan ilmu agama bukan jaminan. Pengakuan sosial dan kepercayaan yang tinggi justru sering dimanfaatkan sebagai perisai perbuatan dan penghalang laporan.",
  },
  {
    mitos: "Santri laki-laki tidak mungkin menjadi korban.",
    fakta: "Santri laki-laki juga menjadi korban dalam jumlah yang tidak sedikit, dan lebih sulit mengungkapkannya karena tekanan gagasan kejantanan dan rasa malu.",
  },
  {
    mitos: "Kalau tidak melawan atau tidak melapor, berarti korban menikmati atau setuju.",
    fakta: "Respons umum korban anak adalah membeku, diam, dan patuh karena takut, bingung, atau tidak memahami yang terjadi. Diam bukan persetujuan.",
  },
  {
    mitos: "Hukuman fisik diperlukan agar santri disiplin dan hormat.",
    fakta: "Hukuman fisik menurunkan capaian belajar, meningkatkan agresivitas, merusak kepercayaan kepada guru, dan tidak lebih efektif daripada pendisiplinan positif.",
  },
  {
    mitos: "Melaporkan kasus akan merusak nama baik pesantren.",
    fakta: "Yang merusak nama baik adalah pembiaran dan penutupan kasus yang kemudian terbongkar. Pesantren yang menangani kasus secara terbuka dan benar justru memperoleh kepercayaan.",
  },
  {
    mitos: "Perundungan antarsantri adalah tradisi pembentuk mental.",
    fakta: "Perundungan menimbulkan trauma jangka panjang, gangguan kecemasan, dan risiko keberulangan pola kekerasan pada generasi berikutnya. Ia bukan tradisi yang perlu dilestarikan.",
  },
  {
    mitos: "Kalau korban sudah dinikahkan dengan pelaku, masalah selesai.",
    fakta: "Menikahkan korban dengan pelaku adalah kekerasan lanjutan yang melanggengkan penderitaan korban dan tidak menghapus pertanggungjawaban pidana pelaku.",
  },
];

/** Bab III E: tanda awal grooming yang perlu dikenali seluruh warga pesantren. */
export const TANDA_AWAL_GROOMING: string[] = [
  "Perhatian atau hadiah yang tidak sebanding kepada santri tertentu.",
  "Kedekatan eksklusif dengan satu santri.",
  "Permintaan merahasiakan hubungan atau komunikasi.",
  "Perlakuan khusus, misalnya keringanan aturan atau jabatan.",
  "Upaya membuat santri bergantung, atau menguji batas pribadinya.",
];

/** Bab VI E butir 4: tiga pesan yang ditegaskan juru bicara. */
export const TIGA_PESAN_PUBLIK: string[] = ["Keberpihakan kepada korban", "Kepatuhan pada proses hukum", "Langkah perbaikan sistem"];

/** Contoh pernyataan singkat juru bicara (LP-21). Bagian dalam kurung siku diisi sesuai keadaan. */
export const CONTOH_PERNYATAAN_PUBLIK =
  "{pesantren} telah menerima laporan dugaan kekerasan terhadap santri dan sedang menanganinya sesuai petunjuk teknis pelindungan santri Kementerian Agama. " +
  "Keselamatan dan pemulihan santri adalah prioritas kami. Kami bekerja sama dengan [layanan rujukan] dan menghormati proses hukum yang berjalan. " +
  "Kami juga sedang memperbaiki sistem pelindungan, antara lain [langkah perbaikan]. " +
  "Untuk melindungi santri, kami tidak menyampaikan identitas maupun rincian peristiwa. Keterangan resmi hanya disampaikan oleh [nama juru bicara].";

/** Daftar periksa juru bicara sebelum memberi keterangan (Bab VI E, Bab VII C1 dan C4). */
export const PERIKSA_SEBELUM_BICARA: string[] = [
  "Juru bicara resmi sudah ditunjuk pimpinan; personel lain diarahkan kepadanya.",
  "Sudah berkoordinasi dengan {kankemenag}.",
  "Naskah tidak memuat nama, inisial yang mudah dikenali, kelas, asal daerah, foto, atau rekaman suara korban.",
  "Tidak ada kronologi rinci peristiwa kekerasan seksual.",
  "Tidak menyangkal peristiwa yang belum diperiksa, tidak menyalahkan korban atau pelapor, dan tidak berspekulasi soal motif.",
  "Penjelasan untuk santri dan orang tua sudah disiapkan dan disampaikan lewat forum resmi.",
];

/** Pengantar materi personel dan Satgas; isi pokoknya diambil dari `juknis.ts`. */
export const PENGANTAR_MATERI: Record<string, string> = {
  "pendisiplinan-positif":
    "Penghapusan hukuman fisik hanya berhasil bila pengasuh menguasai penggantinya. Pengasuh yang tidak dibekali keterampilan ini akan kembali ke cara lama saat tertekan.",
  "tanda-perubahan":
    "Tidak ada tanda tunggal yang membuktikan kekerasan. Perhatikan perubahan dari kebiasaan santri itu sendiri, terutama bila beberapa tanda muncul sekaligus dan berlangsung beberapa waktu.",
  grooming:
    "Kekerasan seksual terhadap anak jarang terjadi mendadak; umumnya didahului pendekatan bertahap. Mengenali tahapnya memungkinkan pesantren menghentikannya sebelum kekerasan terjadi.",
  "lima-langkah":
    "Siapa pun yang mendengar cerita santri wajib meneruskannya kepada Satgas paling lama 1 × 24 jam. Penerima tidak menilai benar atau salahnya cerita; tugasnya mencatat dan meneruskan.",
  "kode-etik":
    "Berlaku bagi seluruh orang dewasa di pesantren, termasuk tenaga pendukung, relawan, tamu, dan pihak ketiga, dan ditandatangani bersama pakta komitmen (Lampiran 2).",
  "mitos-fakta": "Sejumlah keyakinan yang beredar luas menghambat pencegahan dan penanganan. Meluruskannya adalah bagian dari kerja safeguarding.",
  "pelindungan-segera": "Dilakukan paling lama 1 × 24 jam sejak laporan diterima, tanpa menunggu pembuktian, dan juga berlaku bagi pelapor dan saksi.",
  kualifikasi:
    "Kualifikasi menentukan jalur penanganan. Satgas memeriksa pelanggaran etik dan disiplin, bukan menyidik pidana; pada dugaan pidana, pemeriksaan internal terbatas pada aspek etik dan kepegawaian.",
  "larangan-penanganan":
    "Berlaku bagi Satgas, pimpinan, dan siapa pun yang terlibat dalam penanganan. HIMAYAH menampilkannya lagi saat keputusan diambil di register kasus.",
  "pelindungan-pelapor": "Ketakutan akan pembalasan adalah penghambat pelaporan yang paling besar. Pesantren wajib memberikan jaminan berikut.",
  "komunikasi-publik":
    "Komunikasi yang tidak dikelola dapat memperparah penderitaan korban dan merusak kepercayaan masyarakat. Panduan ini untuk juru bicara resmi yang ditunjuk pimpinan.",
  pemulihan:
    "Pemulihan bukan tahap tambahan sesudah kasus selesai; dimulai sejak laporan diterima. Pendamping dipilih korban dan tidak boleh berasal dari pihak yang berkepentingan dengan terduga pelaku.",
};

export const PENUTUP_MATERI: Record<string, string> = {
  "pendisiplinan-positif": "Aturan tertulis yang membolehkan kekerasan selalu mengalahkan imbauan lisan. Karena itu tata tertib ditinjau lebih dulu (Bab IV E).",
  "tanda-perubahan": "Bila melihat tanda-tanda ini, jangan menyelidiki sendiri. Catat yang Anda lihat dan sampaikan kepada Satgas.",
  grooming: "Tanggung jawab mencegah ada pada orang dewasa dan sistem pesantren, bukan pada santri.",
  "pelindungan-segera": "Tindakan ini pengamanan, bukan penghukuman.",
};

export interface MateriMeta {
  id: string;
  tab: PustakaTab;
  title: string;
  ringkas: string;
  /** Rujukan juknis, mis. "Tabel 4.3" */
  sumber: string;
  /** Kata lain yang ikut dicari, mis. "media" untuk komunikasi publik */
  kataKunci?: string;
  usia?: KelompokUsiaId;
  topik?: TopikSantriId;
  /** Bisa dicetak untuk dibagikan (materi santri dan orang tua) */
  cetak?: boolean;
}

const MATERI_PERSONEL: MateriMeta[] = [
  { id: "pendisiplinan-positif", tab: "personel", title: "Pendisiplinan Positif", ringkas: "Pengganti hukuman fisik untuk enam situasi yang paling sering terjadi.", sumber: "Tabel 4.3", kataKunci: "hukuman disiplin tata tertib sanksi" },
  { id: "tanda-perubahan", tab: "personel", title: "Tanda Perubahan pada Santri", ringkas: "Enam ranah perubahan yang perlu diwaspadai, terutama bila muncul bersamaan.", sumber: "Tabel 3.5", kataKunci: "indikator gejala deteksi dini" },
  { id: "grooming", tab: "personel", title: "Enam Tahap Grooming", ringkas: "Pola pendekatan bertahap sebelum kekerasan seksual, supaya bisa dihentikan lebih awal.", sumber: "Bab III E", kataKunci: "kekerasan seksual pendekatan" },
  { id: "lima-langkah", tab: "personel", title: "Lima Langkah Aman saat Santri Bercerita", ringkas: "Yang dilakukan dan dihindari ketika santri mulai menceritakan kekerasan.", sumber: "Bab III F", kataKunci: "pengungkapan melapor teruskan 24 jam" },
  { id: "kode-etik", tab: "personel", title: "Kode Etik Perilaku Orang Dewasa", ringkas: "Sembilan aspek perilaku: yang wajib dan yang dilarang.", sumber: "Tabel 4.1", kataKunci: "pakta komitmen perilaku" },
  { id: "mitos-fakta", tab: "personel", title: "Mitos dan Fakta", ringkas: "Delapan keyakinan keliru yang menghambat pencegahan dan penanganan.", sumber: "Tabel 3.3", kataKunci: "salah kaprah" },
];

const MATERI_SATGAS: MateriMeta[] = [
  { id: "pelindungan-segera", tab: "satgas", title: "Pelindungan Segera 1 × 24 Jam", ringkas: "Enam tindakan pengamanan tanpa menunggu pembuktian.", sumber: "Bab VI A", kataKunci: "darurat keselamatan korban" },
  { id: "kualifikasi", tab: "satgas", title: "Kualifikasi Peristiwa", ringkas: "Lima kualifikasi dan jalur penanganannya; dugaan pidana wajib dilaporkan ke kepolisian.", sumber: "Tabel 6.1", kataKunci: "asesmen pidana etik perundungan" },
  { id: "larangan-penanganan", tab: "satgas", title: "Sembilan Larangan dalam Penanganan", ringkas: "Termasuk perdamaian kekeluargaan, menikahkan korban, dan memberhentikan pelaku diam-diam.", sumber: "Bab VI D", kataKunci: "dilarang damai mediasi" },
  { id: "pelindungan-pelapor", tab: "satgas", title: "Pelindungan Pelapor, Korban, dan Saksi", ringkas: "Tujuh jaminan; pembalasan terhadap pelapor adalah pelanggaran berat.", sumber: "Bab V E", kataKunci: "pembalasan retaliasi kerahasiaan" },
  { id: "komunikasi-publik", tab: "satgas", title: "Komunikasi Publik dan Juru Bicara", ringkas: "Saat kasus menjadi sorotan: satu juru bicara, tiga pesan, dan yang tidak boleh disampaikan.", sumber: "Bab VI E", kataKunci: "media wartawan pers sorotan viral" },
  { id: "pemulihan", tab: "satgas", title: "Pemulihan Korban", ringkas: "Tujuh ranah layanan pemulihan dan penanggung jawabnya.", sumber: "Tabel 7.1", kataKunci: "layanan pendampingan psikologis" },
];

const MATERI_ORANG_TUA_META: MateriMeta[] = [
  { id: "ot-kebijakan", tab: "orang-tua", title: "Kebijakan Pelindungan Santri", ringkas: "Yang dijanjikan pesantren kepada setiap santri, dan yang diminta dari orang tua.", sumber: "Bab IV A, Bab IV H", kataKunci: "kebijakan janji", cetak: true },
  { id: "ot-tanda-perubahan", tab: "orang-tua", title: "Tanda Perubahan pada Anak", ringkas: "Perubahan yang perlu ditanyakan dengan lembut saat anak pulang atau dikunjungi.", sumber: "Tabel 3.5", kataKunci: "gejala indikator", cetak: true },
  { id: "ot-kanal", tab: "orang-tua", title: "Kanal Pengaduan untuk Orang Tua", ringkas: "Cara melapor langsung tanpa melalui pengasuh anak Anda.", sumber: "Bab IV H4, Tabel 5.1", kataKunci: "lapor nomor telepon pengaduan", cetak: true },
  { id: "ot-berbicara", tab: "orang-tua", title: "Berbicara dengan Anak", ringkas: "Menjaga komunikasi rutin dan menanggapi dengan tepat bila anak bercerita.", sumber: "Bab III F, Bab IV H1", kataKunci: "komunikasi cerita", cetak: true },
];

const MATERI_SANTRI_META: MateriMeta[] = KELOMPOK_USIA.flatMap((usia) =>
  TOPIK_SANTRI.map((topik) => {
    const isi = MATERI_SANTRI[usia.id][topik.id];
    return {
      id: `santri-${usia.id}-${topik.id}`,
      tab: "santri" as const,
      title: isi.title,
      ringkas: isi.ringkas,
      sumber: topik.sumber,
      kataKunci: `${topik.kataKunci} ${usia.label}`,
      usia: usia.id,
      topik: topik.id,
      cetak: true,
    };
  })
);

/** Seluruh materi pustaka, urut menurut tab. */
export const MATERI_PUSTAKA: MateriMeta[] = [...MATERI_PERSONEL, ...MATERI_SATGAS, ...MATERI_SANTRI_META, ...MATERI_ORANG_TUA_META];
