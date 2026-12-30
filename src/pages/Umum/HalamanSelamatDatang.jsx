// ----- Isi file ini -----
// • Selamat Datang (/): halaman pertama dengan navbar Masuk/Daftar, judul besar, tombol Pesan Sekarang, foto & kartu melayang.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanSelamatDatang.css.

import { Link } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import fotoWajan from "../../assets/images/selamat-datang/wajan-siomay.webp";
import fotoMini from "../../assets/images/selamat-datang/mini-siomay.jpg";
import fotoPelanggan from "../../assets/images/selamat-datang/pelanggan.jpg";
import { formatUang } from "../../utils/mataUang.js";
import IntroDimi from "../../components/IntroDimi/IntroDimi.jsx";
import "./HalamanSelamatDatang.css";

/** Ikon garis sederhana. */
function Ikon({ nama }) {
  const jalur = {
    hati: <path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.5c0 5.1-7 9.4-7 9.4Z" />,
    centang: <path d="m6 12.5 4 4 8-9" />,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Halaman pertama yang dilihat pengunjung. */
export default function HalamanSelamatDatang() {
  return (
    <div className="sd">
      {/* Bagian IntroDimi */}
      <IntroDimi />
      {/* Kotak "Masuk", gaya: .sd__panggung */}
      <div className="sd__panggung">
        {/* ===== Navbar ===== */}
        <header className="sd__header">
          {/* Tautan ke halaman lain, menuju /, gaya: .sd__logo */}
          <Link to="/" className="sd__logo"><img src={logoDimi} alt="Dimi" /></Link>
          {/* Kotak "Masuk", gaya: .sd__akun */}
          <div className="sd__akun">
            {/* Tautan ke halaman lain "Masuk", menuju /masuk, gaya: .sd__masuk */}
            <Link to="/masuk" className="sd__masuk">Masuk</Link>
            {/* Tautan ke halaman lain "Daftar", menuju /daftar, gaya: .sd__daftar */}
            <Link to="/daftar" className="sd__daftar">Daftar</Link>
          </div>
        </header>

        {/* ===== Teks kiri ===== */}
        <main className="sd__teks">
          {/* Judul besar halaman "Nikmati Dimsum", gaya: .sd__judul */}
          <h1 className="sd__judul">
            Nikmati Dimsum
            <span>Hangat Setiap Hari!</span>
          </h1>
          <p className="sd__deskripsi">
            Dimsum, siomay, dan cilok kukus segar dibuat sesuai pesanan, 100% halal dan tanpa pengawet.
          </p>
          {/* Tautan ke halaman lain "Pesan Sekarang", menuju /beranda, gaya: .sd__tombol */}
          <Link to="/beranda" className="sd__tombol">Pesan Sekarang</Link>
        </main>

        <div className="sd__pelanggan">
          {/* Gambar "Foto pelanggan Dimi" (dari fotoPelanggan) */}
          <img src={fotoPelanggan} alt="Foto pelanggan Dimi" />
          <div>
            <strong>Pelanggan Puas</strong>
            <span><i aria-hidden="true">★</i> <b>4.8</b> (12k Ulasan)</span>
          </div>
        </div>

        {/* ===== Foto & kartu melayang ===== */}
        <div className="sd__foto">
        {/* Gambar "Siomay lengkap dengan bumbu kacang di wajan" (dari fotoWajan), gaya: .sd__wajan */}
        <img className="sd__wajan" src={fotoWajan} alt="Siomay lengkap dengan bumbu kacang di wajan" />

        <div className="sd__kartu sd__kartu--siap">
          <span className="sd__kartu-ikon"><Ikon nama="hati" /></span>
          <div>
            <strong>Kelezatan dalam Setiap Gigitan</strong>
            <small>Rasa istimewa yang selalu ingin dinikmati</small>
          </div>
          <span className="sd__kartu-centang"><Ikon nama="centang" /></span>
        </div>

        <Link to="/beranda#menu" className="sd__kartu sd__kartu--menu">
          {/* Gambar (dari fotoMini) */}
          <img src={fotoMini} alt="" />
          <div>
            <strong>Siomay Lengkap</strong>
            <span className="sd__bintang" aria-label="Rating 4 dari 5">★★★★<em>★</em></span>
            <b>{formatUang(12000)}</b>
          </div>
        </Link>
        </div>

        {/* ===== Dekorasi ===== */}
        <i className="sd__kotak sd__kotak--1" aria-hidden="true" />
        <i className="sd__kotak sd__kotak--2" aria-hidden="true" />
        <i className="sd__kotak sd__kotak--3" aria-hidden="true" />
      </div>
    </div>
  );
}
