import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import { Ikon } from "../../pages/Bersama/bagianBeranda.jsx";
import { ambilProfil, keluar } from "../../utils/akunDemo.js";
import LoncengNotif from "../LoncengNotif/LoncengNotif.jsx";
import { ambilFavorit } from "../../utils/favoritDemo.js";

/**
 * Header Dimi (logo, navigasi, cari, keranjang, notifikasi, akun).
 * Dipakai di dalam wadah ".beranda" supaya gayanya sama dengan Beranda.
 *
 * Props:
 *   aktif      : "beranda" | "produk" | "promo" | "pesanan"
 *   pengguna   : data sesi (null = belum login)
 *   cari, onCari, placeholderCari
 *   keranjang  : jumlah barang di keranjang
 *   perluMasuk : (alasan, aksi) → tampilkan ajakan masuk bila belum login
 *   onPesan    : tampilkan notifikasi kecil
 */
export default function HeaderDimi({ aktif, pengguna, cari, onCari, placeholderCari = "Cari dimsum favoritmu...",
  keranjang = 0, perluMasuk, onPesan }) {
  const navigate = useNavigate();
  const [menuAkun, setMenuAkun] = useState(false);

  useEffect(() => {
    if (!menuAkun) return;
    const tutup = (e) => !e.target.closest(".beranda__akun-wadah") && setMenuAkun(false);
    document.addEventListener("click", tutup);
    return () => document.removeEventListener("click", tutup);
  }, [menuAkun]);

  const keluarAkun = () => {
    keluar();
    navigate("/", { replace: true });
  };
  const jumlahFavorit = pengguna ? ambilFavorit(pengguna.email).length : 0;
  const foto = pengguna ? ambilProfil(pengguna.email).foto : "";
  const kelas = (nama) => (aktif === nama ? "aktif" : undefined);
  // Tandai item menu akun sesuai halaman yang sedang dibuka.
  const { pathname, hash } = useLocation();
  // Halaman akun: "Profil Saya" = tab Profil (/pengaturan) & halaman Alamat,
  // "Pengaturan Akun" = tab lain (/pengaturan#preferensi, dst.) atau Pengaturan versi tamu.
  const diProfil = pengguna && ((pathname === "/pengaturan" && (!hash || hash === "#profil")));
  const diPengaturan = pathname === "/pengaturan" && !diProfil;
  const diHalaman = (jalur) => (pathname === jalur ? { "aria-current": "page" } : {});
  const sorot = (jalur, kelasLain = "") => [kelasLain, pathname === jalur && "beranda__menu-aktif"].filter(Boolean).join(" ") || undefined;

  return (
    <header className="beranda__header">
      <div className="beranda__header-isi">
        <Link to="/beranda" className="beranda__logo" aria-label="Kembali ke Beranda" title="Kembali ke Beranda"><img src={logoDimi} alt="Dimi" /></Link>

        <nav className="beranda__nav">
          <Link to="/beranda" className={kelas("beranda")}>Beranda</Link>
          <Link to="/produk" className={kelas("produk")}>Produk</Link>
          <Link to="/promo" className={kelas("promo")}>Promo</Link>
          <button type="button" className={kelas("pesanan")}
            onClick={() => perluMasuk("Untuk melihat pesanan,", () => navigate("/pesanan"))}>Pesanan Saya</button>
        </nav>

        <label className="beranda__cari">
          <Ikon nama="cari" />
          <input type="search" placeholder={placeholderCari} value={cari} onChange={(e) => onCari(e.target.value)} />
        </label>

        <div className="beranda__aksi">
          <button type="button" className="beranda__bulat" aria-label="Keranjang"
            onClick={() => perluMasuk("Untuk membuka keranjang,", () => navigate("/keranjang"))}>
            <Ikon nama="tas" />
            {keranjang > 0 && <span className="beranda__jumlah">{keranjang}</span>}
          </button>
          <LoncengNotif pengguna={pengguna} perluMasuk={perluMasuk} />
          <div className="beranda__akun-wadah">
            <button type="button" className="beranda__akun" aria-expanded={menuAkun} onClick={() => setMenuAkun(!menuAkun)}>
              <span translate="no" className={`beranda__avatar${pengguna ? " beranda__avatar--login" : ""}`}>
                {foto ? <img src={foto} alt="" /> : pengguna ? pengguna.nama[0]?.toUpperCase() : <Ikon nama="orang" />}
              </span>
              <span className="beranda__nama" translate={pengguna ? "no" : undefined}>{pengguna ? pengguna.nama : "Akun Saya"}</span>
            </button>
            {menuAkun && (
              <div className="beranda__menu-akun" role="menu">
                <button type="button" role="menuitem" className={diProfil ? "beranda__menu-aktif" : undefined}
                  aria-current={diProfil ? "page" : undefined}
                  onClick={() => { setMenuAkun(false); perluMasuk("Untuk membuka profil,", () => navigate("/pengaturan")); }}>
                  <Ikon nama="orang" />Profil Saya
                </button>
                <button type="button" role="menuitem" className={sorot("/favorit", "beranda__menu-favorit")} {...diHalaman("/favorit")}
                  onClick={() => { setMenuAkun(false); perluMasuk("Untuk melihat menu favorit,", () => navigate("/favorit")); }}>
                  <Ikon nama="hati" />Menu Favorit Saya
                  {pengguna && jumlahFavorit > 0 && <span className="beranda__menu-angka">{jumlahFavorit}</span>}
                </button>
                <button type="button" role="menuitem" className={diPengaturan ? "beranda__menu-aktif" : undefined}
                  aria-current={diPengaturan ? "page" : undefined}
                  onClick={() => { setMenuAkun(false); navigate(pengguna ? "/pengaturan#preferensi" : "/pengaturan"); }}>
                  <Ikon nama="gerigi" />Pengaturan Akun
                </button>
                {pengguna ? (
                  <button type="button" role="menuitem" className="beranda__menu-keluar" onClick={keluarAkun}>
                    <Ikon nama="keluar" />Keluar Akun
                  </button>
                ) : (
                  <button type="button" role="menuitem" className="beranda__menu-masuk" onClick={() => navigate("/masuk")}>
                    <Ikon nama="masuk" />Masuk / Daftar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
