// ===== Data Halaman Detail Produk =====
// Satu entri untuk setiap menu. Harga & foto utama diambil dari dataMenu.js
// supaya tidak ada dua harga berbeda untuk menu yang sama.
// ----- Isi file ini (folder Bersama: dipakai lebih dari satu halaman) -----
// • Data detail tiap produk (keterangan, pilihan pedas, topping, foto galeri). Ubah keterangan produk DI SINI.
import { menu } from "./dataMenu.js";

/** "Siomay Lengkap" → "siomay-mira-lengkap" (dipakai di alamat /produk/...). */
export const slug = (nama) => nama.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Gambar detail (galeri). Bila belum ada gambar khusus, memakai foto utama menu.
const galeriFoto = import.meta.glob("../../assets/images/detail/*.{jpg,png,webp}", { eager: true, import: "default" });
const fotoDetail = (nama) => galeriFoto[`../../assets/images/detail/${nama}.jpg`] || galeriFoto[`../../assets/images/detail/${nama}.png`];

// ----- Pilihan yang sama untuk beberapa menu -----
const PEDAS_3 = {
  judul: "Tingkat pedas", wajib: true, kolom: 3,
  pilihan: [
    { nama: "Pedas Sedang", sub: "Pas dan nagih" },
    { nama: "Sangat Pedas", sub: "Ekstra cabai rawit" },
    { nama: "Tidak Pedas", sub: "Manis gurih, aman untuk anak" },
  ],
};
const PENYAJIAN_BUMBU = {
  judul: "Bumbu kacang", wajib: true, kolom: 2,
  pilihan: [
    { nama: "Langsung Disiram", sub: "Bumbu langsung meresap", ikon: "siram" },
    { nama: "Bumbu Dipisah", sub: "Di wadah kecil terpisah", ikon: "cup" },
  ],
};
const KUAH = {
  judul: "Kuah", wajib: true, kolom: 2,
  pilihan: [
    { nama: "Kuah Panas", sub: "Siap disantap", ikon: "siram" },
    { nama: "Kuah Dipisah", sub: "Aman dibawa jauh", ikon: "cup" },
  ],
};
const SAUS_DIMSUM = {
  judul: "Saus cocolan", wajib: true, kolom: 3,
  pilihan: [
    { nama: "Saus Sambal", sub: "Pedas manis" },
    { nama: "Minyak Cabai", sub: "Pedas gurih" },
    { nama: "Saus Mayones", sub: "Lembut dan gurih" },
  ],
};
const TINGKAT_BAKAR = {
  judul: "Tingkat bakar saus", wajib: true, kolom: 3,
  pilihan: [
    { nama: "Bakar Sedang", sub: "Sedikit gosong" },
    { nama: "Bakar Ekstra", sub: "Beraroma asap dan karamel" },
    { nama: "Tanpa Dibakar", sub: "Lembut, tidak gosong" },
  ],
};
const PENYAJIAN_DIMSUM = {
  judul: "Penyajian", wajib: true, kolom: 2,
  pilihan: [
    { nama: "Kukus Hangat", sub: "Siap disantap", ikon: "siram" },
    { nama: "Beku", sub: "Simpan, kukus sendiri", ikon: "salju" },
  ],
};

const JAMINAN_DIMSUM = [
  { ikon: "lencana", judul: "Ayam Pilihan", sub: "Daging ayam segar giling" },
  { ikon: "perisai", judul: "Halal & Alami", sub: "Bebas bahan pengawet" },
  { ikon: "kukus", judul: "Kukus Hangat", sub: "Segar saat dipesan" },
];
const JAMINAN_CILOK = [
  { ikon: "lencana", judul: "Aci Premium", sub: "Kenyal tidak keras" },
  { ikon: "perisai", judul: "Halal & Alami", sub: "Bebas bahan pengawet" },
  { ikon: "kukus", judul: "Rebus Hangat", sub: "Segar saat dipesan" },
];

const ULASAN_SIOMAY = [
  { nama: "Dian Anggraini", info: "Pelanggan Setia Singosari • 2 hari lalu",
    isi: "Bumbu kacangnya mantap dan siomay tenggirinya berasa banget ikannya! Nggak amis sama sekali. Porsi komplitnya ngenyangin banget, bumbunya legit kental dikasih jeruk limau seger." },
  { nama: "Bagus Wicaksono", info: "Pembeli Terverifikasi • 1 minggu lalu",
    isi: "Kemasannya rapi, bumbu dipisah masih hangat pas sampai rumah. Tahu dan kolnya segar, kentangnya pulen empuk. Rekomendasi buat pecinta siomay Bandung!" },
];
const ULASAN_CILOK = [
  { nama: "Rina Kusuma", info: "Pelanggan Setia Singosari • 3 hari lalu",
    isi: "Ciloknya kenyal pas, nggak alot. Kuahnya gurih banget dan pedasnya bisa diatur. Murah tapi rasanya nggak murahan, cocok buat jajan sore." },
  { nama: "Fajar Pratama", info: "Pembeli Terverifikasi • 5 hari lalu",
    isi: "Kuahnya dipisah jadi pas sampai rumah ciloknya nggak lembek. Porsinya pas buat camilan, bakal pesan lagi buat teman-teman kelas." },
];
const ULASAN_DIMSUM = [
  { nama: "Salsa Amelia", info: "Pelanggan Setia Malang • 1 hari lalu",
    isi: "Dimsumnya lembut, isian ayamnya padat dan berair. Taburannya melimpah sampai ke pinggir. Datang masih hangat dan wangi!" },
  { nama: "Yoga Saputra", info: "Pembeli Terverifikasi • 4 hari lalu",
    isi: "Kemasan rapi dan aman, saus cocolannya dikasih terpisah. Anak-anak di rumah langsung minta tambah. Sepadan banget sama harganya." },
];

// ----- Detail setiap menu -----
const detail = {
  "Siomay Lengkap": {
    kategori: "siomay", tag: "Siomay Bandung • Porsi Komplit", ulasan: "420+", terjual: "15k+", satuan: "/ porsi komplit",
    deskripsiPanjang: "Siomay ikan tenggiri lembut, tahu, telur, kol, dan kentang dengan siraman bumbu kacang gurih mantap.",
    galeri: [["siomay-penyajian", "Penyajian"], ["siomay-bumbu", "Bumbu Kacang"], ["siomay-kemasan", "Kemasan Kotak"]],
    jaminan: [
      { ikon: "lencana", judul: "100% Tenggiri Asli", sub: "Tanpa bahan pengisi buatan" },
      { ikon: "perisai", judul: "Halal & Alami", sub: "Bebas bahan pengawet" },
      { ikon: "kukus", judul: "Kukus Hangat", sub: "Segar saat dipesan" },
    ],
    opsi: [PEDAS_3, PENYAJIAN_BUMBU],
    topping: [
      { nama: "Tambah Siomay Ikan Tenggiri (+1 ekor)", sub: "Siomay kukus ekstra kenyal", harga: 3000 },
      { nama: "Tambah Telur Rebus Utuh (+1 butir)", sub: "Telur ayam matang gurih", harga: 3000 },
      { nama: "Tambah Jeruk & Sambal Rawit", sub: "Lebih segar dan lebih pedas", harga: 1000 },
    ],
    info: {
      komposisi: "Ikan tenggiri segar, tepung tapioka premium, telur ayam, kentang pilihan, kol, tahu putih segar, kacang tanah sangrai, gula merah, cabai, bawang merah dan putih, serta jeruk limau asli.",
      simpan: "Disarankan langsung disantap hangat. Dapat disimpan di lemari pendingin hingga 24 jam atau di lemari pembeku hingga 3 hari. Kukus kembali selama 10 menit sebelum disantap agar tekstur tetap kenyal lembut.",
      saji: "Diambil dari kukusan sesi yang sedang berjalan di dapur Dimi Sengkaling (Kec. Dau), lalu dikukus ulang supaya panas. Siap diambil di kasir **±5 menit** setelah bayar.",
    },
    ulasanPembeli: ULASAN_SIOMAY,
    rekomendasi: ["Cilok Kuah Pedas", "Dimsum Ori", "Tahu Aci Geprek", "Dimsum Beku"],
  },

  "Cilok Kuah Pedas": {
    kategori: "cilok", tag: "Kuah Pedas", ulasan: "310+", terjual: "8k+", satuan: "/ porsi (10 butir)",
    deskripsiPanjang: "Cilok kenyal isi daging dalam kuah pedas gurih kaya rempah, dengan irisan cabai segar, daun bawang, dan taburan bawang goreng renyah. Hangat dan bikin nagih di setiap suapan.",
    galeri: [["cilok-pedas-penyajian", "Penyajian"], ["cilok-pedas-isi", "Isian Cilok"], ["cilok-kemasan", "Kemasan Gelas"]],
    jaminan: JAMINAN_CILOK,
    opsi: [PEDAS_3, KUAH],
    topping: [
      { nama: "Tambah Cilok (+5 butir)", sub: "Cilok kenyal isi daging", harga: 2500 },
      { nama: "Tambah Telur Puyuh (+3 butir)", sub: "Telur puyuh rebus gurih", harga: 2000 },
      { nama: "Tambah Bawang Goreng & Daun Bawang", sub: "Lebih wangi dan renyah", harga: 1000 },
    ],
    info: {
      komposisi: "Tepung tapioka premium, tepung terigu, daging ayam giling, bawang putih, cabai merah dan rawit, kaldu ayam, daun bawang, bawang goreng, garam, dan merica.",
      simpan: "Paling enak disantap selagi hangat. Simpan di lemari pendingin maksimal 12 jam dengan kuah terpisah, lalu panaskan kuah hingga mendidih sebelum dituang kembali.",
      saji: "Cilok direbus ulang dan kuah dipanaskan saat pesanan masuk, siap dalam **5–10 menit**. Kuah dikemas dalam wadah tertutup rapat supaya aman dibawa.",
    },
    ulasanPembeli: ULASAN_CILOK,
    rekomendasi: ["Siomay Lengkap", "Cilok Sambal Kacang", "Tahu Aci Geprek", "Dimsum Ori"],
  },

  "Cilok Kuah Baso": {
    kategori: "cilok", tag: "Kuah Kaldu Bening", ulasan: "260+", terjual: "6k+", satuan: "/ porsi (10 butir)",
    deskripsiPanjang: "Cilok kenyal yang disajikan dalam kuah kaldu bakso bening yang hangat dan gurih, ditambah daun bawang, seledri, dan bawang goreng. Cocok untuk yang tidak terlalu suka pedas.",
    galeri: [["cilok-baso-penyajian", "Penyajian"], ["cilok-baso-kuah", "Kuah Kaldu"], ["cilok-kemasan", "Kemasan Gelas"]],
    jaminan: JAMINAN_CILOK,
    opsi: [PEDAS_3, KUAH],
    topping: [
      { nama: "Tambah Cilok (+5 butir)", sub: "Cilok kenyal isi daging", harga: 2500 },
      { nama: "Tambah Bakso Sapi (+2 butir)", sub: "Bakso sapi kenyal", harga: 3000 },
      { nama: "Tambah Mi Putih", sub: "Mi putih lembut", harga: 2000 },
    ],
    info: {
      komposisi: "Tepung tapioka premium, daging ayam giling, kaldu sapi, bawang putih, daun bawang, seledri, bawang goreng, garam, dan merica putih.",
      simpan: "Disarankan langsung disantap. Simpan di lemari pendingin maksimal 12 jam dengan kuah terpisah. Panaskan kuah hingga mendidih sebelum disajikan.",
      saji: "Cilok direbus ulang dan kuah kaldu dipanaskan saat pesanan masuk, siap dalam **5–10 menit**.",
    },
    ulasanPembeli: ULASAN_CILOK,
    rekomendasi: ["Cilok Kuah Pedas", "Siomay Lengkap", "Dimsum Ori", "Tahu Aci Geprek"],
  },

  "Cilok Sambal Kacang": {
    kategori: "cilok", tag: "Bumbu Kacang", ulasan: "380+", terjual: "9k+", satuan: "/ porsi (10 butir)",
    deskripsiPanjang: "Cilok kenyal lembut berbalur bumbu kacang kental yang gurih legit, disiram kecap manis dan sambal. Camilan klasik yang mengenyangkan.",
    galeri: [["cilok-kacang-penyajian", "Penyajian"], ["siomay-bumbu", "Bumbu Kacang"], ["cilok-kemasan", "Kemasan Gelas"]],
    jaminan: JAMINAN_CILOK,
    opsi: [PEDAS_3, PENYAJIAN_BUMBU],
    topping: [
      { nama: "Tambah Cilok (+5 butir)", sub: "Cilok kenyal isi daging", harga: 2500 },
      { nama: "Ekstra Bumbu Kacang", sub: "Bumbu lebih melimpah", harga: 1500 },
      { nama: "Tambah Kecap & Jeruk Limau", sub: "Manis segar", harga: 1000 },
    ],
    info: {
      komposisi: "Tepung tapioka premium, daging ayam giling, kacang tanah sangrai, gula merah, kecap manis, cabai, bawang putih, jeruk limau, dan garam.",
      simpan: "Paling enak disantap hangat. Simpan di lemari pendingin maksimal 24 jam dengan bumbu terpisah, lalu kukus cilok 5 menit sebelum disantap.",
      saji: "Cilok dikukus ulang saat pesanan masuk dan siap dalam **5–10 menit**.",
    },
    ulasanPembeli: ULASAN_CILOK,
    rekomendasi: ["Siomay Lengkap", "Cilok Kuah Pedas", "Tahu Aci Geprek", "Dimsum Mentai"],
  },

  "Tahu Aci Geprek": {
    kategori: "cilok", tag: "Digoreng • Sambal Geprek", ulasan: "200+", terjual: "5k+", satuan: "/ porsi (5 potong)",
    deskripsiPanjang: "Tahu isi adonan aci yang digoreng renyah di luar dan kenyal di dalam, lalu digeprek bersama sambal bawang pedas segar dan irisan kol.",
    galeri: [["tahu-aci-penyajian", "Penyajian"], ["tahu-aci-isi", "Isian Aci"], ["cilok-kemasan", "Kemasan Gelas"]],
    jaminan: [
      { ikon: "lencana", judul: "Tahu Segar", sub: "Dibuat setiap pagi" },
      { ikon: "perisai", judul: "Halal & Alami", sub: "Bebas bahan pengawet" },
      { ikon: "kukus", judul: "Goreng Dadakan", sub: "Renyah saat dipesan" },
    ],
    opsi: [PEDAS_3, {
      judul: "Penyajian Sambal", wajib: true, kolom: 2,
      pilihan: [
        { nama: "Digeprek Langsung", sub: "Sambal Meresap", ikon: "siram" },
        { nama: "Sambal Dipisah", sub: "Tahu Tetap Renyah", ikon: "cup" },
      ],
    }],
    topping: [
      { nama: "Tambah Tahu Aci (+2 potong)", sub: "Tahu goreng isi aci", harga: 2000 },
      { nama: "Ekstra Sambal Geprek", sub: "Sambal bawang lebih banyak", harga: 1000 },
      { nama: "Tambah Kerupuk", sub: "Kerupuk renyah", harga: 1000 },
    ],
    info: {
      komposisi: "Tahu putih segar, tepung tapioka, daun bawang, bawang putih, cabai rawit, cabai merah, kol, garam, dan minyak goreng.",
      simpan: "Sebaiknya langsung disantap selagi renyah. Bila disimpan, panaskan di wajan atau penggoreng tanpa minyak selama 3 menit agar renyah kembali.",
      saji: "Tahu digoreng dadakan saat pesanan masuk, siap dalam **10 menit**.",
    },
    ulasanPembeli: ULASAN_CILOK,
    rekomendasi: ["Cilok Sambal Kacang", "Siomay Lengkap", "Cilok Kuah Pedas", "Dimsum Ori"],
  },

  "Dimsum Mentai": {
    kategori: "dimsum", tag: "Saus Mentai Dibakar", ulasan: "350+", terjual: "12k+", satuan: "/ kotak isi 6",
    deskripsiPanjang: "Dimsum ayam lembut dengan isian yang gurih dan berair, disiram saus mentai yang lembut lalu dibakar hingga sedikit gosong. Perpaduan rasa gurih, lembut, dan sedikit pedas.",
    galeri: [["dimsum-mentai-penyajian", "Penyajian"], ["dimsum-mentai-isi", "Isian Dimsum"], ["dimsum-kemasan", "Kemasan Kotak"]],
    jaminan: JAMINAN_DIMSUM,
    opsi: [TINGKAT_BAKAR, PENYAJIAN_DIMSUM],
    topping: [
      { nama: "Ekstra Saus Mentai", sub: "Saus mentai lebih melimpah", harga: 4000 },
      { nama: "Tambah Serpihan Nori", sub: "Taburan rumput laut gurih", harga: 2000 },
      { nama: "Tambah Minyak Cabai", sub: "Minyak cabai wangi", harga: 2000 },
    ],
    info: {
      komposisi: "Daging ayam giling, udang, kulit dimsum, wortel, daun bawang, mayones, saus sambal, telur ikan (tobiko), nori, bawang putih, minyak wijen, dan merica.",
      simpan: "Paling nikmat disantap hangat. Dapat disimpan di lemari pendingin hingga 2 hari. Panaskan dalam oven gelombang mikro 1 menit atau oven biasa 5 menit agar saus kembali lembut.",
      saji: "Dimsum diambil dari kukusan sesi berjalan, lalu mentainya dibakar saat pesanan masuk. Siap diambil **±5 menit** setelah bayar.",
    },
    ulasanPembeli: ULASAN_DIMSUM,
    rekomendasi: ["Single Moza", "Platter Mentai", "Dimsum Ori", "Siomay Lengkap"],
  },

  "Platter Mentai": {
    kategori: "dimsum", tag: "Loyang Isi 20 • Untuk Acara", ulasan: "120+", terjual: "900+", satuan: "/ loyang (isi 20)",
    deskripsiPanjang: "Satu loyang besar dimsum mentai dengan siraman saus mentai yang lembut, nori, dan daun bawang. Pas untuk arisan, rapat, ulang tahun, atau makan bersama keluarga.",
    galeri: [["platter-penyajian", "Penyajian"], ["dimsum-mentai-isi", "Isian Dimsum"], ["platter-kemasan", "Kemasan Loyang"]],
    jaminan: JAMINAN_DIMSUM,
    opsi: [TINGKAT_BAKAR, {
      judul: "Ukuran Loyang", wajib: true, kolom: 2,
      pilihan: [
        { nama: "Loyang Sedang", sub: "Isi 20 • 4–5 orang", ikon: "cup" },
        { nama: "Loyang Besar", sub: "Isi 30 • 6–8 orang (+Rp 45.000)", ikon: "cup", tambahan: 45000 },
      ],
    }],
    topping: [
      { nama: "Ekstra Saus Mentai", sub: "Saus mentai lebih melimpah", harga: 10000 },
      { nama: "Tambah Telur Ikan (Tobiko)", sub: "Telur ikan oranye renyah", harga: 8000 },
      { nama: "Taburan Nori Ekstra", sub: "Nori panggang renyah di atas mentai", harga: 3000 },
    ],
    info: {
      komposisi: "Daging ayam giling, udang, kulit dimsum, wortel, daun bawang, mayones, saus sambal, tobiko, nori, bawang putih, minyak wijen, dan merica.",
      simpan: "Habiskan dalam 6 jam pada suhu ruang. Sisa dimsum loyang dapat disimpan di lemari pendingin hingga 2 hari dan dipanaskan di oven 8 menit.",
      saji: "Siap diambil **±5 menit** setelah bayar, sama seperti menu lain. Untuk acara besar (lebih dari 3 loyang), hubungi layanan pelanggan lewat WhatsApp sehari sebelumnya supaya stok cukup.",
    },
    ulasanPembeli: ULASAN_DIMSUM,
    rekomendasi: ["Dimsum Mentai", "Single Moza", "Dimsum Beku", "Siomay Lengkap"],
  },

  "Single Moza": {
    kategori: "dimsum", tag: "Keju Mozzarella", ulasan: "240+", terjual: "7k+", satuan: "/ kotak isi 6",
    deskripsiPanjang: "Dimsum ayam bertekstur lembut dengan taburan keju mozzarella yang meleleh dan daun peterseli. Perpaduan rasa gurih dan lembut yang cocok jadi camilan favorit kapan saja.",
    galeri: [["moza-penyajian", "Penyajian"], ["moza-keju", "Lelehan Keju"], ["dimsum-kemasan", "Kemasan Kotak"]],
    jaminan: JAMINAN_DIMSUM,
    opsi: [{
      judul: "Tingkat Lelehan Keju", wajib: true, kolom: 3,
      pilihan: [
        { nama: "Lumer", sub: "Keju Meleleh Lembut" },
        { nama: "Bakar Keemasan", sub: "Keju Kecokelatan" },
        { nama: "Ekstra Mulur", sub: "Keju Lebih Banyak (+Rp 5.000)", tambahan: 5000 },
      ],
    }, PENYAJIAN_DIMSUM],
    topping: [
      { nama: "Tambah Saus Mentai", sub: "Saus mentai lembut", harga: 4000 },
      { nama: "Tambah Bubuk Cabai", sub: "Pedas gurih", harga: 1000 },
      { nama: "Tambah Saus Panggang", sub: "Manis beraroma asap", harga: 2000 },
    ],
    info: {
      komposisi: "Daging ayam giling, udang, kulit dimsum, keju mozzarella, peterseli kering, wortel, daun bawang, bawang putih, minyak wijen, dan merica.",
      simpan: "Paling nikmat saat keju masih lumer. Dapat disimpan di lemari pendingin hingga 2 hari, panaskan dalam oven gelombang mikro 1 menit agar keju kembali meleleh.",
      saji: "Dimsum diambil dari kukusan sesi berjalan, lalu kejunya dilelehkan saat pesanan masuk. Siap diambil **±5 menit** setelah bayar.",
    },
    ulasanPembeli: ULASAN_DIMSUM,
    rekomendasi: ["Dimsum Mentai", "Dimsum Ori", "Platter Mentai", "Cilok Kuah Pedas"],
  },

  "Dimsum Ori": {
    kategori: "dimsum", tag: "Resep Orisinal", ulasan: "500+", terjual: "20k+", satuan: "/ buah",
    deskripsiPanjang: "Dimsum ayam orisinal berkulit lembut dengan isian ayam dan udang yang gurih, dihias wortel parut di atasnya. Bisa dibeli satuan, cocok dicocol saus sambal.",
    galeri: [["dimsum-ori-penyajian", "Penyajian"], ["dimsum-ori-isi", "Isian Dimsum"], ["dimsum-kemasan", "Kemasan Kotak"]],
    jaminan: JAMINAN_DIMSUM,
    opsi: [SAUS_DIMSUM, PENYAJIAN_DIMSUM],
    topping: [
      { nama: "Tambah Minyak Cabai", sub: "Minyak cabai wangi", harga: 2000 },
      { nama: "Tambah Saus Mentai", sub: "Saus mentai lembut", harga: 3000 },
      { nama: "Tambah Keju Mozzarella", sub: "Keju leleh di atas dimsum", harga: 3000 },
    ],
    info: {
      komposisi: "Daging ayam giling, udang, kulit dimsum, wortel, daun bawang, bawang putih, tepung tapioka, minyak wijen, kecap asin, dan merica.",
      simpan: "Disarankan langsung disantap hangat. Dapat disimpan di lemari pendingin hingga 2 hari atau di lemari pembeku hingga 1 bulan. Kukus kembali 10 menit sebelum disantap.",
      saji: "Dimsum dikukus saat pesanan masuk dan siap dalam **10 menit**.",
    },
    ulasanPembeli: ULASAN_DIMSUM,
    rekomendasi: ["Dimsum Mentai", "Single Moza", "Siomay Lengkap", "Cilok Kuah Pedas"],
  },

  "Dimsum Beku": {
    kategori: "dimsum", tag: "Beku • Kukus Sendiri di Rumah", ulasan: "180+", terjual: "3k+", satuan: "/ bungkus isi 10",
    deskripsiPanjang: "Dimsum beku isi ayam pilihan dalam kemasan vakum rapat. Praktis disimpan di lemari pembeku dan tinggal dikukus kapan saja untuk menikmati dimsum hangat di rumah.",
    galeri: [["frozen-penyajian", "Hasil Kukus"], ["dimsum-ori-isi", "Isian Dimsum"], ["frozen-kemasan", "Kemasan Vakum"]],
    jaminan: [
      { ikon: "lencana", judul: "Ayam Pilihan", sub: "Daging ayam segar giling" },
      { ikon: "perisai", judul: "Halal & Alami", sub: "Bebas bahan pengawet" },
      { ikon: "salju", judul: "Beku Cepat", sub: "Rasa tetap segar" },
    ],
    opsi: [{
      judul: "Pilih Varian Isi", wajib: true, kolom: 3,
      pilihan: [
        { nama: "Campur 3 Rasa", sub: "Ori, Udang, Wortel" },
        { nama: "Ayam Ori Semua", sub: "Rasa Orisinal" },
        { nama: "Udang Semua", sub: "Ekstra Udang (+Rp 5.000)", tambahan: 5000 },
      ],
    }, {
      judul: "Kemasan", wajib: true, kolom: 2,
      pilihan: [
        { nama: "Kotak Gel Pendingin", sub: "Tetap Beku sampai Rumah", ikon: "salju" },
        { nama: "Kemasan Biasa", sub: "Langsung Simpan", ikon: "cup" },
      ],
    }],
    topping: [
      { nama: "Tambah Saus Sambal Botol", sub: "Saus cocolan 100 ml", harga: 5000 },
      { nama: "Tambah Minyak Cabai Botol", sub: "Minyak cabai 100 ml", harga: 8000 },
      { nama: "Tambah Kertas Kukus", sub: "Isi 20 lembar", harga: 2000 },
    ],
    info: {
      komposisi: "Daging ayam giling, udang, kulit dimsum, wortel, daun bawang, bawang putih, tepung tapioka, minyak wijen, kecap asin, dan merica.",
      simpan: "Simpan di lemari pembeku (-18°C) hingga 3 bulan. Jangan dicairkan lalu dibekukan ulang. Setelah dibuka, simpan sisa dimsum dalam wadah tertutup.",
      saji: "Kukus langsung dari lemari pembeku selama **15–20 menit** tanpa perlu dicairkan. Sajikan dengan saus sambal atau minyak cabai.",
    },
    ulasanPembeli: ULASAN_DIMSUM,
    rekomendasi: ["Dimsum Ori", "Dimsum Mentai", "Single Moza", "Platter Mentai"],
  },
};


// ----- Ulasan khusus per menu (2 ulasan, tampil di bawah foto produk) -----
// Contoh ulasan untuk demo, bukan ulasan pembeli sungguhan.
const ulasanProduk = {
  "Siomay Lengkap": [
    { nama: "Nadia Putri", bintang: 5, waktu: "1 hari lalu", isi: "Siomaynya lembut, tenggirinya kerasa. Bumbu kacangnya kental dan nggak terlalu manis, pas!" },
    { nama: "Rizky Ananda", bintang: 4, waktu: "3 hari lalu", isi: "Porsinya ngenyangin buat makan siang. Telurnya matang pas, cuma kolnya pengin lebih banyak." },
    { nama: "Eko Prasetyo", bintang: 4, waktu: "2 minggu lalu", isi: "Rasanya enak, tapi bumbu kacangnya agak kurang banyak buat porsi segini. Tolong ditambah sedikit.", balasan: "Terima kasih masukannya, Kak Eko. Mulai sesi ini porsi bumbu kacang kami tambah 🙏" },
    { nama: "Wulan Sari", bintang: 3, waktu: "3 minggu lalu", isi: "Siomaynya sampai agak dingin dan kentangnya sedikit keras. Semoga lain kali lebih baik.", balasan: "Mohon maaf atas pengalamannya, Kak Wulan. Kupon kompensasi sudah kami kirim ke akunmu 🙏" },
  ],
  "Cilok Kuah Pedas": [
    { nama: "Ayu Lestari", bintang: 5, waktu: "2 hari lalu", isi: "Tingkat pedas nampol beneran nampol! Kuahnya gurih rempah, ciloknya kenyal nggak alot." },
    { nama: "Dimas Prakoso", bintang: 5, waktu: "4 hari lalu", isi: "Kuah dipisah jadi aman dibawa pulang. Isian dagingnya kerasa di tiap cilok." },
    { nama: "Reza Mahendra", bintang: 4, waktu: "1 minggu lalu", isi: "Pedasnya mantap tapi kuahnya terlalu asin buat saya. Ciloknya sendiri enak.", balasan: "Terima kasih, Kak Reza. Catatan \"kuah kurang asin\" bisa ditulis di pesanan berikutnya ya 🧡" },
    { nama: "Nina Oktavia", bintang: 1, waktu: "1 bulan lalu", isi: "Pesanan saya tertukar, yang saya ambil cilok kuah baso padahal pesan yang pedas.", balasan: "Mohon maaf sekali, Kak Nina. Dana sudah kami kembalikan penuh dan kasir kami beri pengecekan ulang sebelum menyerahkan pesanan 🙏" },
  ],
  "Cilok Kuah Baso": [
    { nama: "Laila Rahma", bintang: 5, waktu: "1 hari lalu", isi: "Kuah kaldunya bening dan hangat, cocok buat yang nggak kuat pedas. Enak banget pas hujan." },
    { nama: "Hendra Wijaya", bintang: 4, waktu: "6 hari lalu", isi: "Tambah bakso sapinya sepadan. Seledri dan bawang gorengnya bikin wangi." },
    { nama: "Agus Salim", bintang: 4, waktu: "2 minggu lalu", isi: "Kuahnya hangat dan segar. Baksonya enak, cuma isinya bisa ditambah satu lagi." },
    { nama: "Putri Ayuningtyas", bintang: 3, waktu: "3 minggu lalu", isi: "Kuahnya agak hambar, perlu tambah garam dan sambal sendiri.", balasan: "Terima kasih masukannya, Kak Putri. Resep kaldu sedang kami sesuaikan supaya lebih gurih 🙏" },
  ],
  "Cilok Sambal Kacang": [
    { nama: "Tari Wulandari", bintang: 5, waktu: "2 hari lalu", isi: "Bumbu kacangnya melimpah sampai cilok tenggelam. Kecap dan jeruk limaunya bikin seger." },
    { nama: "Fikri Maulana", bintang: 5, waktu: "5 hari lalu", isi: "Jajanan favorit pulang sekolah. Murah, kenyang, dan bumbunya legit." },
    { nama: "Doni Saputra", bintang: 4, waktu: "1 minggu lalu", isi: "Bumbu kacangnya enak tapi terlalu manis buat saya. Ciloknya kenyal pas." },
    { nama: "Lina Marlina", bintang: 4, waktu: "2 minggu lalu", isi: "Enak dan murah. Kemasannya bisa dibuat lebih rapat biar bumbu nggak belepotan." },
  ],
  "Tahu Aci Geprek": [
    { nama: "Citra Amalia", bintang: 5, waktu: "1 hari lalu", isi: "Luarnya renyah, dalamnya kenyal. Sambal geprek bawangnya pedas wangi, nagih!" },
    { nama: "Bayu Saputra", bintang: 4, waktu: "3 hari lalu", isi: "Pilih sambal dipisah biar tetap kriuk sampai rumah. Cocok banget buat camilan." },
    { nama: "Rudi Hartono", bintang: 2, waktu: "2 minggu lalu", isi: "Tahunya jadi lembek pas sampai karena sambalnya dicampur. Harusnya dipisah.", balasan: "Terima kasih, Kak Rudi. Sekarang ada pilihan \"sambal dipisah\" di halaman menu 🧡" },
    { nama: "Sari Indah", bintang: 4, waktu: "3 minggu lalu", isi: "Sambalnya pedas banget, buat saya kurang cocok. Tahunya sendiri renyah." },
  ],
  "Dimsum Mentai": [
    { nama: "Salsa Amelia", bintang: 5, waktu: "1 hari lalu", isi: "Mentainya lembut dan bakarannya pas, ada aroma asapnya. Isian ayam udangnya berair." },
    { nama: "Galih Pratama", bintang: 5, waktu: "2 hari lalu", isi: "Pantas jadi menu terlaris. Satu kotak isi 6 langsung habis berdua." },
    { nama: "Kevin Wijaya", bintang: 5, waktu: "1 minggu lalu", isi: "Mentainya enak, tapi bagian bawah dimsum agak lembek kena saus." },
    { nama: "Maya Anggraini", bintang: 1, waktu: "1 bulan lalu", isi: "Pesanan terlambat hampir 1 jam dan mentainya sudah dingin.", balasan: "Mohon maaf sekali, Kak Maya. Kompensasi garansi 15 menit sudah masuk ke akunmu 🙏" },
  ],
  "Platter Mentai": [
    { nama: "Ibu Wahyuni", bintang: 5, waktu: "3 hari lalu", isi: "Pesan untuk arisan, semua tamu suka. Loyangnya rapi dan dimsumnya masih hangat." },
    { nama: "Arif Setiawan", bintang: 5, waktu: "1 minggu lalu", isi: "Buat acara ulang tahun kantor, porsinya pas untuk 5 orang. Saus mentainya melimpah." },
    { nama: "Bambang Sutrisno", bintang: 4, waktu: "2 minggu lalu", isi: "Rasanya enak tapi harganya cukup mahal untuk ukuran loyangnya." },
    { nama: "Fitri Handayani", bintang: 5, waktu: "3 minggu lalu", isi: "Tamu arisan suka. Cuma sausnya agak meluber ke pinggir kemasan." },
  ],
  "Single Moza": [
    { nama: "Kirana Dewi", bintang: 5, waktu: "1 hari lalu", isi: "Kejunya mulur panjang banget! Pilih Ekstra Mulur nggak menyesal." },
    { nama: "Yusuf Hakim", bintang: 4, waktu: "4 hari lalu", isi: "Gurih dan lembut, cocok buat pecinta keju. Lebih enak dimakan selagi hangat." },
    { nama: "Ilham Nugraha", bintang: 2, waktu: "2 minggu lalu", isi: "Kejunya sudah tidak mulur waktu sampai, mungkin karena jaraknya jauh.", balasan: "Terima kasih, Kak Ilham. Untuk jarak di atas 10 km kami sarankan pilih \"kukus di rumah\" 🧡" },
    { nama: "Anisa Rahmawati", bintang: 3, waktu: "3 minggu lalu", isi: "Enak, tapi terlalu berminyak untuk saya." },
  ],
  "Dimsum Ori": [
    { nama: "Mega Puspita", bintang: 5, waktu: "2 hari lalu", isi: "Harga pelajar tapi rasanya kayak di restoran. Kulitnya tipis, isinya padat." },
    { nama: "Rangga Firmansyah", bintang: 5, waktu: "5 hari lalu", isi: "Beli satuan bisa sesuai uang saku. Cocolan minyak cabainya juara." },
    { nama: "Gilang Ramadhan", bintang: 5, waktu: "1 minggu lalu", isi: "Murah dan enak. Minyak cabainya sedikit, pengin lebih banyak." },
    { nama: "Rina Septiani", bintang: 1, waktu: "1 bulan lalu", isi: "Dimsum yang datang kurang 2 buah dari pesanan.", balasan: "Mohon maaf, Kak Rina. Kekurangan sudah kami kirim ulang dan pengecekan jumlah kami perketat 🙏" },
  ],
  "Dimsum Beku": [
    { nama: "Ibu Ratna", bintang: 5, waktu: "3 hari lalu", isi: "Stok di lemari pembeku buat sarapan anak. Kukus 15 menit langsung jadi, rasanya tetap enak." },
    { nama: "Andika Nugroho", bintang: 4, waktu: "1 minggu lalu", isi: "Kotak gel pendinginnya bikin dimsum masih beku sampai rumah. Campur 3 rasa paling seru." },
    { nama: "Hadi Purnomo", bintang: 4, waktu: "2 minggu lalu", isi: "Praktis, tapi setelah dikukus rasanya tidak seenak yang segar." },
    { nama: "Dewi Lestari", bintang: 2, waktu: "1 bulan lalu", isi: "Gel pendinginnya sudah cair waktu sampai rumah, beberapa dimsum agak lembek.", balasan: "Mohon maaf, Kak Dewi. Sekarang kami pakai 2 gel pendingin per kotak untuk perjalanan jauh 🙏" },
  ],
};

/** Ambil data lengkap satu produk dari slug. null = tidak ditemukan. */
export function ambilDetail(s) {
  // Alamat lama (sebelum kata "Mira" dihapus / "Frozen" jadi "Beku"), misal /produk/siomay-mira-lengkap, tetap bisa dibuka.
  const bersih = String(s || "").replace(/-mira(?=-|$)/, "").replace(/^dimsum-frozen$/, "dimsum-beku"); // alamat lama "Dimsum Frozen"
  const m = menu.find((x) => slug(x.nama) === bersih);
  if (!m) return null;
  const d = detail[m.nama];
  const galeri = d.galeri.map(([file, label], i) => ({
    label,
    foto: (i === 0 ? fotoDetail(file) || m.foto : fotoDetail(file)) || m.foto,
  }));
  return {
    ...m,
    ...d,
    galeri,
    satuan: m.satuan, // satuan per buah terpusat di dataMenu.js
    ulasanProduk: ulasanProduk[m.nama] || [],
    rekomendasi: d.rekomendasi.map((n) => menu.find((x) => x.nama === n)).filter(Boolean),
  };
}
