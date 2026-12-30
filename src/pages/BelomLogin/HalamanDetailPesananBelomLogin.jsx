// ----- Isi file ini -----
// • Detail Pesanan: status pesanan, progres (diterima → dikukus → siap), menu yang dipesan, info pengambilan, ringkasan bayar.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanDetailPesanan.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanDetailPesananBelomLogin.css (di folder yang sama).

import { PerluMasuk } from "../Bersama/BagianPesanan.jsx";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanDetailPesanan.css";
import "./HalamanDetailPesananBelomLogin.css";

/** Halaman Detail Pesanan / Pesanan Saya. */
export default function HalamanDetailPesananBelomLogin() {
  const pengguna = null;
  return <div className="beranda beranda--login psn"><HeaderDimi aktif="pesanan" pengguna={null} keranjang={0} perluMasuk={(_, aksi) => aksi()} /><PerluMasuk /></div>;
}
