# Dimi (React + Vite)

Website toko dimsum Dimi.

## Cara menjalankan

```
npm.cmd install     # setiap kali package.json berubah
npm.cmd run dev     # lalu buka http://localhost:5173
```

## Struktur

```
src/
├── main.jsx            titik awal + font Plus Jakarta Sans
├── App.jsx             daftar alamat (URL) → halaman Sudah Login / Belom Login
├── halamanPresentasi.js  daftar halaman untuk mode presentasi (/presentasi)
├── pages/
│   ├── SudahLogin/     SEMUA halaman untuk pengunjung yang sudah login
│   ├── BelomLogin/     SEMUA halaman untuk tamu (belum login)
│   ├── Umum/           halaman yang sama untuk semua (Selamat Datang, Masuk, Daftar, ...)
│   ├── Bersama/        CSS bersama, data menu (dataMenu.js), bagian kecil halaman
│   └── PANDUAN-HALAMAN.md   tabel lengkap: halaman mana ada di file mana
├── components/         potongan tampilan (header, lonceng notifikasi, dll.)
├── utils/              data & logika demo (akun, keranjang, pesanan, ...)
├── styles/             warna & aturan dasar, tema gelap
└── assets/             logo, foto, font
```

Mau mengubah sebuah halaman? Tentukan dulu untuk yang sudah login atau belum,
lalu buka folder `pages/SudahLogin/` atau `pages/BelomLogin/`.
Lihat `src/pages/PANDUAN-HALAMAN.md` untuk daftar lengkapnya.

## Belum selesai

- Login versi DEMO: akun disimpan di browser (localStorage), bukan server.
  Akun contoh: demo@dimi.id / dimi1234 (atau WA 081234567890).
- Beranda: tamu diajak masuk; setelah login, Tambah membuka detail produk lalu keranjang.
- Ganti menu: hanya sebelum dapur memproses (simulasi 5 menit), harga sama gratis,
  lebih mahal bayar selisih (QRIS demo), lebih murah disembunyikan, sekali saja.
  Keputusan dapur disimulasikan dengan tombol di halaman Status.
- Login Google masih simulasi (Mode Demo).
