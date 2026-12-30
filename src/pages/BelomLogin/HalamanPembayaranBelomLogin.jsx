// ----- Isi file ini -----
// • Pembayaran: pilih cara bayar (QRIS, e-wallet, virtual account, tunai), catatan, ringkasan, lalu jendela bayar (QR/VA).
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanPembayaran.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanPembayaranBelomLogin.css (di folder yang sama).

import { Navigate } from "react-router-dom";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanPembayaran.css";
import "./HalamanPembayaranBelomLogin.css";

// Bagian: halaman Pembayaran versi TAMU. Tamu tidak bisa membayar → langsung diarahkan ke halaman Masuk.
export default function HalamanPembayaranBelomLogin() {
  return <Navigate to="/masuk" replace />;
}
