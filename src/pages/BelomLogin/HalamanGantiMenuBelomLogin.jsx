// ===== Ganti Menu / Ringkasan Ganti Menu / Status Ganti Menu — BELOM LOGIN (tamu) =====
// Alamat: /pesanan/ganti, /ringkasan, /status
// Ubah tampilan halaman ini untuk pengunjung yang belom login (tamu) DI FILE INI.
// Versi sudah login ada di folder SudahLogin/HalamanGantiMenuSudahLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// Tiga layar alur "Ganti Menu" (bisa beberapa produk sekaligus, langsung jadi tanpa menunggu dapur):
// 1. Pilih Menu Pengganti  → /pesanan/ganti
// 2. Ringkasan             → /pesanan/ganti/ringkasan
// 3. Hasil Ganti Menu      → /pesanan/ganti/status
// ----- Isi file ini -----
// • Ganti Menu: 3 halaman dalam 1 file.
// • 1) HalamanPilihMenu... = pilih menu pengganti, 2) HalamanRingkasanGanti... = ringkasan & bayar selisih QRIS, 3) HalamanStatusGanti... = status berhasil.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanGantiMenu.css dan Bersama/HalamanDetailPesanan.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanGantiMenuBelomLogin.css (di folder yang sama).
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ambilPesanan, bolehGanti, bayarDiTempat, teksKembali } from "../../utils/pesananDemo.js";
import { Ikon, PerluMasuk, rupiah } from "../Bersama/BagianPesanan.jsx";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanDetailPesanan.css";
import "../Bersama/HalamanGantiMenu.css";
import "./HalamanGantiMenuBelomLogin.css";

import { miring } from "../../utils/miring.jsx";

/** Kerangka halaman + judul + langkah 1-2-3. */
function Kerangka({ langkah, judul, sub, children }) {
  const pengguna = null;
  return (
    <div className="beranda beranda--login psn">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="pesanan" pengguna={pengguna} keranjang={jumlahKeranjang()} perluMasuk={(_, aksi) => aksi()} />
      {/* Kotak "Masuk dulu, yuk!" */}
      <PerluMasuk />
    </div>
  );
}

/* ================= 1. PILIH MENU PENGGANTI ================= */
export function HalamanPilihMenuBelomLogin() {
  // Belum ada pesanan → kembali ke Pesanan Saya.
  return ambilPesanan() ? <HalamanPilihMenuIsi /> : <Navigate to="/pesanan" replace />;
}

// Bagian: cek akun dulu sebelum menampilkan langkah 1 (pilih menu).
function HalamanPilihMenuIsi() {
  return <Navigate to="/masuk" replace />;
}

/* ================= 2. RINGKASAN ================= */
export function HalamanRingkasanGantiBelomLogin() {
  // Belum ada pesanan → kembali ke Pesanan Saya.
  return ambilPesanan() ? <HalamanRingkasanGantiIsi /> : <Navigate to="/pesanan" replace />;
}

// Bagian: cek akun dulu sebelum menampilkan langkah 2 (ringkasan).
function HalamanRingkasanGantiIsi() {
  return <Navigate to="/masuk" replace />;
}

/* ================= 3. HASIL GANTI MENU ================= */
export function HalamanStatusGantiBelomLogin() {
  // Belum ada pesanan → kembali ke Pesanan Saya.
  return ambilPesanan() ? <HalamanStatusGantiIsi /> : <Navigate to="/pesanan" replace />;
}

// Bagian: cek akun dulu sebelum menampilkan langkah 3 (status).
function HalamanStatusGantiIsi() {
  // Data: pesanan yang sedang aktif.
  const [pesanan] = useState(ambilPesanan);
  const g = pesanan.ganti;

  if (!pesanan.sudahDiganti || !g) {
    return (
      <Kerangka langkah={3} judul="Hasil Ganti Menu" sub="">
        {/* Kotak "Pesanan ini belum pernah diganti menunya", gaya: .psn-kartu */}
        <div className="psn-kartu psn-tertutup">
          <Ikon nama="info" /><p>Pesanan ini belum pernah diganti menunya.</p>
          {/* Tautan ke halaman lain, menuju bolehGanti(pesanan) ? "/pesanan/ganti" : "/pesanan/detail", gaya: .psn-btn */}
          <Link to={bolehGanti(pesanan) ? "/pesanan/ganti" : "/pesanan/detail"} className="psn-btn psn-btn--oranye">{bolehGanti(pesanan) ? "Ganti Menu Sekarang" : "Kembali ke Detail Pesanan"}</Link>
        </div>
      </Kerangka>
    );
  }

  const tempat = bayarDiTempat(pesanan);
  return (
    <Kerangka langkah={4} judul="Menu Berhasil Diganti" sub={`Pesanan #${pesanan.kode}`}>
      {/* Bagian halaman "Berhasil", gaya: .psn-kartu */}
      <section className="psn-kartu psn-status psn-status--hijau">
        <span className="psn-status__ikon"><Ikon nama="centang" /></span>
        <span className="psn-label psn-label--hijau">Berhasil</span>
        {/* Judul bagian "Menu Pesananmu Sudah Diganti!" */}
        <h2>Menu Pesananmu Sudah Diganti!</h2>
        <p>{g.rincian.length} produk langsung diganti tanpa menunggu dapur. Dapur akan menyiapkan menu baru untukmu.</p>
        {/* Kotak "Menu Lama", gaya: .psn-banding-daftar */}
        <div className="psn-banding-daftar">
          {/* Diulang untuk setiap isi g.rincian (satu tampilan per r) */}
          {g.rincian.map((r) => (
            <div className="psn-banding" key={r.i}>
              <div className="psn-banding__menu psn-banding__menu--lama">
                {/* Gambar (dari r.fotoLama) */}
                <img src={r.fotoLama} alt="" />
                <div><small>Menu Lama</small><b>{miring(r.dari)}</b><span>{r.jumlah} porsi · {rupiah(r.hargaLama)}</span></div>
              </div>
              <span className="psn-banding__panah"><Ikon nama="panah" /></span>
              <div className="psn-banding__menu">
                {/* Gambar (dari r.fotoBaru) */}
                <img src={r.fotoBaru} alt="" />
                <div><small>Menu Baru</small><b>{miring(r.ke)}</b><span>{r.jumlah} porsi · {rupiah(r.hargaBaru)}</span></div>
              </div>
            </div>
          ))}
        </div>
        <p className="psn-status__bayar">
          {g.selisih > 0
            ? <>Selisih {tempat ? "dibayar di kasir" : "sudah dibayar"}: <b>{rupiah(g.selisih)}</b>{tempat ? "" : " (QRIS)"}</>
            : g.selisih < 0
              ? <>{teksKembali(g.kembali || { cara: tempat ? "kurangi" : "tunai" }, -g.selisih)}.</>
              : <>Tanpa biaya tambahan</>}
        </p>
        <p className="psn-status__bayar">Total pesanan sekarang: <b>{rupiah(pesanan.total)}</b></p>
        {/* Tautan ke halaman lain "Kembali ke Detail Pesanan", menuju /pesanan/detail, gaya: .psn-btn */}
        <Link to="/pesanan/detail" className="psn-btn psn-btn--oranye">Kembali ke Detail Pesanan</Link>
      </section>
    </Kerangka>
  );
}
