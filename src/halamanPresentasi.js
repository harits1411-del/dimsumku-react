// ===== Daftar halaman versi presentasi (Sudah Login & Belom Login) =====
// Dipakai App.jsx (rute /sudah-login/... & /belom-login/...) dan halaman /presentasi.
// Tidak perlu file terpisah: versi presentasi dibuat otomatis oleh fungsi versi() di bawah,
// memakai halaman asli dari folder pages/SudahLogin dan pages/BelomLogin.
import { createElement } from "react";
import VersiHalaman from "./components/VersiHalaman/VersiHalaman.jsx";
import { siapkanPesananContoh, siapkanPengajuanContoh } from "./utils/pesananDemo.js";

import HalamanSelamatDatang from "./pages/Umum/HalamanSelamatDatang.jsx";
import HalamanBerandaSudahLogin from "./pages/SudahLogin/HalamanBerandaSudahLogin.jsx";
import HalamanBerandaBelomLogin from "./pages/BelomLogin/HalamanBerandaBelomLogin.jsx";
import HalamanProdukSudahLogin from "./pages/SudahLogin/HalamanProdukSudahLogin.jsx";
import HalamanProdukBelomLogin from "./pages/BelomLogin/HalamanProdukBelomLogin.jsx";
import HalamanDetailProdukSudahLogin from "./pages/SudahLogin/HalamanDetailProdukSudahLogin.jsx";
import HalamanDetailProdukBelomLogin from "./pages/BelomLogin/HalamanDetailProdukBelomLogin.jsx";
import HalamanRatingSudahLogin, { HalamanUlasanUmumSudahLogin } from "./pages/SudahLogin/HalamanRatingSudahLogin.jsx";
import HalamanRatingBelomLogin, { HalamanUlasanUmumBelomLogin } from "./pages/BelomLogin/HalamanRatingBelomLogin.jsx";
import HalamanPromoSudahLogin from "./pages/SudahLogin/HalamanPromoSudahLogin.jsx";
import HalamanPromoBelomLogin from "./pages/BelomLogin/HalamanPromoBelomLogin.jsx";
import HalamanPengaturanSudahLogin from "./pages/SudahLogin/HalamanPengaturanSudahLogin.jsx";
import HalamanPengaturanBelomLogin from "./pages/BelomLogin/HalamanPengaturanBelomLogin.jsx";
import HalamanNotifikasiSudahLogin from "./pages/SudahLogin/HalamanNotifikasiSudahLogin.jsx";
import HalamanNotifikasiBelomLogin from "./pages/BelomLogin/HalamanNotifikasiBelomLogin.jsx";
import HalamanMenuFavoritSudahLogin from "./pages/SudahLogin/HalamanMenuFavoritSudahLogin.jsx";
import HalamanMenuFavoritBelomLogin from "./pages/BelomLogin/HalamanMenuFavoritBelomLogin.jsx";
import HalamanKeranjangBelanjaSudahLogin from "./pages/SudahLogin/HalamanKeranjangBelanjaSudahLogin.jsx";
import HalamanKeranjangBelanjaBelomLogin from "./pages/BelomLogin/HalamanKeranjangBelanjaBelomLogin.jsx";
import HalamanStatusKeranjangSudahLogin from "./pages/SudahLogin/HalamanStatusKeranjangSudahLogin.jsx";
import HalamanStatusKeranjangBelomLogin from "./pages/BelomLogin/HalamanStatusKeranjangBelomLogin.jsx";
import HalamanPembayaranSudahLogin from "./pages/SudahLogin/HalamanPembayaranSudahLogin.jsx";
import HalamanPembayaranBelomLogin from "./pages/BelomLogin/HalamanPembayaranBelomLogin.jsx";
import HalamanPesananSayaSudahLogin from "./pages/SudahLogin/HalamanPesananSayaSudahLogin.jsx";
import HalamanPesananSayaBelomLogin from "./pages/BelomLogin/HalamanPesananSayaBelomLogin.jsx";
import HalamanDetailPesananSudahLogin from "./pages/SudahLogin/HalamanDetailPesananSudahLogin.jsx";
import HalamanDetailPesananBelomLogin from "./pages/BelomLogin/HalamanDetailPesananBelomLogin.jsx";
import { HalamanPilihMenuSudahLogin, HalamanRingkasanGantiSudahLogin, HalamanStatusGantiSudahLogin } from "./pages/SudahLogin/HalamanGantiMenuSudahLogin.jsx";
import { HalamanPilihMenuBelomLogin, HalamanRingkasanGantiBelomLogin, HalamanStatusGantiBelomLogin } from "./pages/BelomLogin/HalamanGantiMenuBelomLogin.jsx";

/**
 * Bungkus halaman supaya dipaksa tampil sebagai "sudah login" atau "tamu" (untuk presentasi).
 * siapkan (opsional): data contoh yang dibuat dulu untuk versi Sudah Login (misalnya pesanan aktif).
 * File ini .js (bukan .jsx), jadi memakai createElement, bukan tag <...>.
 */
function versi(SudahLogin, BelomLogin, siapkan) {
  const s = () => createElement(VersiHalaman, { mode: "login", siapkan }, createElement(SudahLogin));
  const b = () => createElement(VersiHalaman, { mode: "tamu" }, createElement(BelomLogin));
  return { sudahLogin: s, belomLogin: b };
}

export const HALAMAN_PRESENTASI = [
  { judul: "Selamat Datang", path: "/", ...versi(HalamanSelamatDatang, HalamanSelamatDatang) },
  { judul: "Beranda", path: "/beranda", ...versi(HalamanBerandaSudahLogin, HalamanBerandaBelomLogin) },
  { judul: "Produk (Katalog)", path: "/produk", ...versi(HalamanProdukSudahLogin, HalamanProdukBelomLogin) },
  { judul: "Detail Produk", path: "/produk/:slug", ...versi(HalamanDetailProdukSudahLogin, HalamanDetailProdukBelomLogin) },
  { judul: "Rating & Ulasan Produk", path: "/produk/:slug/ulasan", ...versi(HalamanRatingSudahLogin, HalamanRatingBelomLogin) },
  { judul: "Ulasan Pelanggan", path: "/ulasan", ...versi(HalamanUlasanUmumSudahLogin, HalamanUlasanUmumBelomLogin) },
  { judul: "Promo", path: "/promo", ...versi(HalamanPromoSudahLogin, HalamanPromoBelomLogin) },
  { judul: "Profil & Pengaturan", path: "/pengaturan", ...versi(HalamanPengaturanSudahLogin, HalamanPengaturanBelomLogin) },
  { judul: "Notifikasi", path: "/notifikasi", tamu: "Diarahkan ke halaman Masuk", ...versi(HalamanNotifikasiSudahLogin, HalamanNotifikasiBelomLogin) },
  { judul: "Menu Favorit", path: "/favorit", tamu: "Diarahkan ke halaman Masuk", ...versi(HalamanMenuFavoritSudahLogin, HalamanMenuFavoritBelomLogin) },
  { judul: "Keranjang Belanja", path: "/keranjang", ...versi(HalamanKeranjangBelanjaSudahLogin, HalamanKeranjangBelanjaBelomLogin) },
  { judul: "Status Keranjang", path: "/keranjang/status", ...versi(HalamanStatusKeranjangSudahLogin, HalamanStatusKeranjangBelomLogin) },
  { judul: "Pembayaran", path: "/pembayaran", tamu: "Diarahkan ke halaman Masuk", ...versi(HalamanPembayaranSudahLogin, HalamanPembayaranBelomLogin) },
  { judul: "Pesanan Saya", path: "/pesanan", tamu: "Muncul ajakan Masuk", ...versi(HalamanPesananSayaSudahLogin, HalamanPesananSayaBelomLogin) },
  { judul: "Detail Pesanan", path: "/pesanan/detail", tamu: "Muncul ajakan Masuk", ...versi(HalamanDetailPesananSudahLogin, HalamanDetailPesananBelomLogin, siapkanPesananContoh) },
  { judul: "Ganti Menu", path: "/pesanan/ganti", tamu: "Diarahkan ke Pesanan Saya (perlu masuk)", ...versi(HalamanPilihMenuSudahLogin, HalamanPilihMenuBelomLogin, siapkanPesananContoh) },
  { judul: "Ringkasan Ganti Menu", path: "/pesanan/ganti/ringkasan", tamu: "Diarahkan ke Pesanan Saya (perlu masuk)", cari: "?menu=Siomay%20Lengkap", ...versi(HalamanRingkasanGantiSudahLogin, HalamanRingkasanGantiBelomLogin, siapkanPesananContoh) },
  { judul: "Status Ganti Menu", path: "/pesanan/ganti/status", tamu: "Diarahkan ke Pesanan Saya (perlu masuk)", ...versi(HalamanStatusGantiSudahLogin, HalamanStatusGantiBelomLogin, siapkanPengajuanContoh) },
];

/** Halaman yang hanya ada dalam keadaan belom login (form akun). */
export const HALAMAN_TAMU_SAJA = [
  { judul: "Masuk", path: "/masuk" },
  { judul: "Daftar", path: "/daftar" },
  { judul: "Lupa Kata Sandi", path: "/lupa-sandi" },
  { judul: "Kode OTP", path: "/kode-otp" },
  { judul: "Kata Sandi Baru", path: "/sandi-baru" },
];
