# Panduan Folder Halaman (src/pages)

```
src/pages/
├── SudahLogin/   ← SEMUA halaman untuk pengunjung yang SUDAH LOGIN
├── BelomLogin/   ← SEMUA halaman untuk pengunjung yang BELUM LOGIN (tamu)
├── Umum/         ← halaman yang SAMA untuk semua orang (Selamat Datang, Masuk, Daftar, ...)
└── Bersama/      ← BUKAN halaman: CSS bersama, data menu, bagian kecil yang dipakai halaman lain
```

## Cara mencari halaman yang mau diubah

1. Tentukan dulu: untuk yang **sudah login** atau **belum login**?
2. Buka folder `SudahLogin/` atau `BelomLogin/`.
3. Cari nama halamannya. Nama file selalu diakhiri `SudahLogin` atau `BelomLogin`.

Contoh: mengubah halaman Promo untuk tamu → `BelomLogin/HalamanPromoBelomLogin.jsx`.

## Daftar halaman

| Halaman | Alamat | Sudah login (`SudahLogin/`) | Belum login (`BelomLogin/`) |
|---|---|---|---|
| Beranda | `/beranda` | `HalamanBerandaSudahLogin` | `HalamanBerandaBelomLogin` |
| Produk (katalog) | `/produk` | `HalamanProdukSudahLogin` | `HalamanProdukBelomLogin` |
| Detail Produk | `/produk/:slug` | `HalamanDetailProdukSudahLogin` | `HalamanDetailProdukBelomLogin` |
| Rating Produk + Ulasan Pelanggan | `/produk/:slug/ulasan`, `/ulasan` | `HalamanRatingSudahLogin` | `HalamanRatingBelomLogin` |
| Promo | `/promo` | `HalamanPromoSudahLogin` | `HalamanPromoBelomLogin` |
| Profil & Pengaturan | `/pengaturan` | `HalamanPengaturanSudahLogin` | `HalamanPengaturanBelomLogin` |
| Notifikasi | `/notifikasi` | `HalamanNotifikasiSudahLogin` | `HalamanNotifikasiBelomLogin` (langsung ke /masuk) |
| Menu Favorit | `/favorit` | `HalamanMenuFavoritSudahLogin` | `HalamanMenuFavoritBelomLogin` (langsung ke /masuk) |
| Keranjang Belanja | `/keranjang` | `HalamanKeranjangBelanjaSudahLogin` | `HalamanKeranjangBelanjaBelomLogin` |
| Status Keranjang | `/keranjang/status` | `HalamanStatusKeranjangSudahLogin` | `HalamanStatusKeranjangBelomLogin` |
| Pembayaran | `/pembayaran` | `HalamanPembayaranSudahLogin` | `HalamanPembayaranBelomLogin` (langsung ke /masuk) |
| Pesanan Saya | `/pesanan` | `HalamanPesananSayaSudahLogin` | `HalamanPesananSayaBelomLogin` |
| Detail Pesanan | `/pesanan/detail` | `HalamanDetailPesananSudahLogin` | `HalamanDetailPesananBelomLogin` |
| Ganti Menu (pilih, ringkasan, status) | `/pesanan/ganti...` | `HalamanGantiMenuSudahLogin` | `HalamanGantiMenuBelomLogin` |
| Status Pesanan (dikukus / siap) | `/pesanan/dikukus`, `/pesanan/siap` | `HalamanStatusPesananSudahLogin` | `HalamanStatusPesananBelomLogin` |

Setiap halaman di atas punya file `.jsx` (isi & susunan halaman) dan `.css` (gaya khusus versi itu) dengan nama yang sama.

**Folder `Umum/`** (satu file untuk semua orang): Selamat Datang, Masuk, Daftar, Lupa Sandi, Kode OTP, Sandi Baru, Bantuan, Mode HP, Presentasi.

## Tentang CSS

- `SudahLogin/HalamanPromoSudahLogin.css` → gaya yang **hanya** untuk versi sudah login.
- `BelomLogin/HalamanPromoBelomLogin.css` → gaya yang **hanya** untuk versi tamu.
- `Bersama/HalamanPromo.css` → gaya yang sama untuk **kedua** versi (tombol, kartu, warna). Ubah di sini kalau berlaku untuk semua.
- `Bersama/HalamanBeranda.css` → header & menu atas yang dipakai hampir semua halaman.

## Hal penting

- Bagian yang sama di kedua versi (daftar menu, harga, slide, dll.) ada di **dua file** — ubah di `SudahLogin/` **dan** `BelomLogin/`.
- Data menu & harga ada di `Bersama/dataMenu.js`, cukup diubah sekali.
- **Ulasan** hanya ditulis dari pesanan yang sudah selesai: di halaman Status Pesanan (setelah "Pesanan Sudah Saya Ambil") dan lewat tombol **Beri Ulasan** di Pesanan Saya. Kodenya di `Bersama/UlasanPesanan.jsx` (tulisan) dan `Bersama/UlasanPesanan.css` (warna/ukuran). Halaman Rating menu hanya untuk membaca ulasan.
- Halaman mana yang dipakai untuk setiap alamat (URL) diatur di `src/App.jsx`.
- `Bersama/tidak-dipakai/` berisi halaman lama yang sudah tidak dipakai (Alamat, Segera); disimpan untuk cadangan.
