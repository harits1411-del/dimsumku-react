// ----- Isi file ini -----
// • Menu Favorit: daftar menu yang disimpan (ikon hati), saring per kategori, urutkan, tambah ke keranjang.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanMenuFavorit.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanMenuFavoritBelomLogin.css (di folder yang sama).

import { Navigate } from "react-router-dom";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanMenuFavorit.css";
import "./HalamanMenuFavoritBelomLogin.css";

// Bagian: halaman Menu Favorit versi TAMU. Tamu tidak bisa melihat favorit → langsung diarahkan ke halaman Masuk.
export default function HalamanMenuFavoritBelomLogin() {
  return <Navigate to="/masuk" replace />;
}
