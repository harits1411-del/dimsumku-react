// ----- Isi file ini -----
// • Pusat Notifikasi: menu akun di kiri, daftar notifikasi (pesanan, promo, keamanan) di kanan, pengaturan notifikasi.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanNotifikasi.css dan SudahLogin/HalamanPengaturanSudahLogin.css (tata letak halaman akun).
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanNotifikasiBelomLogin.css (di folder yang sama).

import { Navigate } from "react-router-dom";
import "../Bersama/HalamanBeranda.css";
import "../SudahLogin/HalamanPengaturanSudahLogin.css";
import "../Bersama/HalamanNotifikasi.css";
import "./HalamanNotifikasiBelomLogin.css";

/** Halaman Pusat Notifikasi (/notifikasi) — khusus pengguna yang sudah login. */
export default function HalamanNotifikasiBelomLogin() {
  return <Navigate to="/masuk" replace />;
}
