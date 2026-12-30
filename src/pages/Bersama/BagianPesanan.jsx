// Komponen bersama untuk halaman-halaman Pesanan (detail & ganti menu).
// ----- Isi file ini -----
// • Bagian kecil halaman pesanan: header, notifikasi kecil (toast), kotak "Masuk dulu", hitung mundur. Dipakai Detail Pesanan & Ganti Menu.
import { formatUang } from "../../utils/mataUang.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import { ambilSesi } from "../../utils/akunDemo.js";

import { miring } from "../../utils/miring.jsx";
/** Ikon garis sederhana. */
export function Ikon({ nama }) {
  const jalur = {
    rumah: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></>,
    toko: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z" /><path d="M5 13v7h14v-7" /></>,
    kanan: <path d="m10 7 5 5-5 5" />,
    qr: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></>,
    salin: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
    lencana: <><path d="m12 2 2.4 2 3.1-.2.7 3 2.6 1.8-1.1 2.9 1.1 2.9-2.6 1.8-.7 3-3.1-.2L12 21l-2.4-2-3.1.2-.7-3-2.6-1.8 1.1-2.9-1.1-2.9 2.6-1.8.7-3 3.1.2Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
    peringatan: <><path d="M12 3 2 20h20Z" /><path d="M12 10v4M12 17h.01" /></>,
    tambah: <path d="M12 5v14M5 12h14" />,
    tren: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
    turun: <><path d="m3 7 6 6 4-4 8 8" /><path d="M15 17h6v-6" /></>,
    uang: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="3" /></>,
    kartu: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /><path d="M7 15h4" /></>,
    api: <path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5Z" />,
    salju: <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4.5l3 2 3-2M9 19.5l3-2 3 2" />,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    orang: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6" /></>,
    kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    cari: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    tas: <><path d="M5 8h14l-1 13H6Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    tukar: <><path d="M4 9h13l-3-3M20 15H7l3 3" /></>,
    jam: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></>,
    centang: <path d="m5 12 5 5 9-10" />,
    silang: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></>,
    sendok: <><path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10" /><path d="M17 3c-2 0-3 2-3 5s1 4 3 4v9" /></>,
    motor: <><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M9 17h6l-2-7h-3M15 7h3l2 5" /></>,
    senyum: <><circle cx="12" cy="12" r="9" /><path d="M9 14a3.5 3.5 0 0 0 6 0M9 9.5h.01M15 9.5h.01" /></>,
    truk: <><path d="M3 7h11v9H3ZM14 10h4l3 3v3h-7" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>,
    lokasi: <><path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
    struk: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" /><path d="M9 8h6M9 12h6" /></>,
    chat: <><path d="M4 5h16v11H8l-4 4Z" /><path d="M8 9h8M8 12h5" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    lonceng: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
    perisai: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    ulang: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

// Fungsi: ubah angka jadi format harga, contoh Rp 12.000.
export const rupiah = (n) => formatUang(n);

/** Header halaman pesanan (sesuai desain Detail Pesanan). */
export function HeaderPesanan() {
  const pengguna = ambilSesi();
  return (
    <header className="psn-header">
      {/* Kotak "Dimi Dimsum", gaya: .psn-header__isi */}
      <div className="psn-header__isi">
        {/* Tautan ke halaman lain "Dimi Dimsum", menuju /beranda, gaya: .psn-header__merek */}
        <Link to="/beranda" className="psn-header__merek">
          {/* Gambar "Dimi" (dari logoDimi) */}
          <img src={logoDimi} alt="Dimi" />
          <span>Dimi Dimsum</span>
        </Link>
        {/* Label isian, gaya: .psn-header__cari */}
        <label className="psn-header__cari">
          <Ikon nama="cari" />
          {/* Kolom isian (contoh isian: "Cari kode order / menu...") */}
          <input type="search" placeholder="Cari kode order / menu..." />
        </label>
        {/* Menu navigasi "Beranda", gaya: .psn-header__nav */}
        <nav className="psn-header__nav">
          {/* Tautan ke halaman lain "Beranda", menuju /beranda */}
          <Link to="/beranda">Beranda</Link>
          {/* Tautan ke halaman lain "Produk", menuju /beranda#kategori */}
          <Link to="/beranda#kategori">Produk</Link>
          {/* Tautan ke halaman lain "Promo", menuju /beranda#menu */}
          <Link to="/beranda#menu">Promo</Link>
          {/* Tautan ke halaman lain "Pesanan Saya", menuju /pesanan, gaya: .aktif */}
          <Link to="/pesanan" className="aktif">Pesanan Saya</Link>
        </nav>
        {/* Tautan ke halaman lain ikon tas, menuju /beranda, gaya: .psn-header__tas */}
        <Link to="/beranda" className="psn-header__tas" aria-label="Keranjang"><Ikon nama="tas" /></Link>
        {/* Muncul hanya kalau: pengguna */}
        {pengguna && (
          <div className="psn-header__akun">
            <span translate="no" className="psn-header__avatar">{pengguna.nama[0]?.toUpperCase()}</span>
            <div><strong>{miring(pengguna.nama)}</strong><small>Pelanggan</small></div>
          </div>
        )}
      </div>
    </header>
  );
}

/** Notifikasi kecil di bawah layar. */
export function useToast() {
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Otomatis: pesan hilang sendiri setelah 2.6 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2600);
    return () => clearTimeout(t);
  }, [pesan]);
  const elemen = pesan ? <div className="psn-toast" role="status">{miring(pesan)}</div> : null;
  return [elemen, setPesan];
}

/** Tampilan kalau pengguna belum login. */
export function PerluMasuk() {
  return (
    <div className="psn-kosong">
      <span className="psn-kosong__ikon"><Ikon nama="gembok" /></span>
      {/* Judul besar halaman "Masuk dulu, yuk!" */}
      <h1>Masuk dulu, yuk!</h1>
      <p>Untuk melihat pesanan, kamu perlu masuk ke akun Dimi.</p>
      {/* Kotak "Masuk ke Akun", gaya: .psn-kosong__tombol */}
      <div className="psn-kosong__tombol">
        {/* Tautan ke halaman lain "Masuk ke Akun", menuju /masuk, gaya: .psn-btn */}
        <Link to="/masuk" className="psn-btn psn-btn--oranye">Masuk ke Akun</Link>
        {/* Tautan ke halaman lain "Kembali ke Beranda", menuju /beranda, gaya: .psn-btn */}
        <Link to="/beranda" className="psn-btn psn-btn--abu">Kembali ke Beranda</Link>
      </div>
    </div>
  );
}

/** Format detik → "04:25". */
export const formatWaktu = (d) =>
  `${String(Math.floor(d / 60)).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`;

/** Sisa detik yang ikut berkurang setiap detik. */
export function useHitungMundur(fungsiSisa) {
  // Data: sisa detik hitung mundur.
  const [sisa, setSisa] = useState(fungsiSisa);
  // Otomatis: diulang setiap 1 detik (misalnya hitung mundur / ganti slide).
  useEffect(() => {
    const t = setInterval(() => setSisa(fungsiSisa()), 1000);
    return () => clearInterval(t);
  }, [fungsiSisa]);
  return sisa;
}
