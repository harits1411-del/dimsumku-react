import { Routes, Route, Navigate } from "react-router-dom";
import { ambilSesi, ambilModePresentasi } from "./utils/akunDemo.js";
import { pilihVersi } from "./utils/pilihVersi.jsx";
import { PenandaPresentasi } from "./components/VersiHalaman/VersiHalaman.jsx";
import { HALAMAN_PRESENTASI } from "./halamanPresentasi.js";

// ===== Halaman SUDAH LOGIN (folder pages/SudahLogin) =====
import HalamanBerandaSudahLogin from "./pages/SudahLogin/HalamanBerandaSudahLogin.jsx";
import HalamanProdukSudahLogin from "./pages/SudahLogin/HalamanProdukSudahLogin.jsx";
import HalamanDetailProdukSudahLogin from "./pages/SudahLogin/HalamanDetailProdukSudahLogin.jsx";
import HalamanRatingSudahLogin, { HalamanUlasanUmumSudahLogin } from "./pages/SudahLogin/HalamanRatingSudahLogin.jsx";
import HalamanPromoSudahLogin from "./pages/SudahLogin/HalamanPromoSudahLogin.jsx";
import HalamanPengaturanSudahLogin from "./pages/SudahLogin/HalamanPengaturanSudahLogin.jsx";
import HalamanNotifikasiSudahLogin from "./pages/SudahLogin/HalamanNotifikasiSudahLogin.jsx";
import HalamanMenuFavoritSudahLogin from "./pages/SudahLogin/HalamanMenuFavoritSudahLogin.jsx";
import HalamanKeranjangBelanjaSudahLogin from "./pages/SudahLogin/HalamanKeranjangBelanjaSudahLogin.jsx";
import HalamanStatusKeranjangSudahLogin from "./pages/SudahLogin/HalamanStatusKeranjangSudahLogin.jsx";
import HalamanPembayaranSudahLogin from "./pages/SudahLogin/HalamanPembayaranSudahLogin.jsx";
import HalamanPesananSayaSudahLogin from "./pages/SudahLogin/HalamanPesananSayaSudahLogin.jsx";
import HalamanDetailPesananSudahLogin from "./pages/SudahLogin/HalamanDetailPesananSudahLogin.jsx";
import { HalamanPilihMenuSudahLogin, HalamanRingkasanGantiSudahLogin, HalamanStatusGantiSudahLogin } from "./pages/SudahLogin/HalamanGantiMenuSudahLogin.jsx";
import HalamanStatusPesananSudahLogin from "./pages/SudahLogin/HalamanStatusPesananSudahLogin.jsx";

// ===== Halaman BELOM LOGIN / tamu (folder pages/BelomLogin) =====
import HalamanBerandaBelomLogin from "./pages/BelomLogin/HalamanBerandaBelomLogin.jsx";
import HalamanProdukBelomLogin from "./pages/BelomLogin/HalamanProdukBelomLogin.jsx";
import HalamanDetailProdukBelomLogin from "./pages/BelomLogin/HalamanDetailProdukBelomLogin.jsx";
import HalamanRatingBelomLogin, { HalamanUlasanUmumBelomLogin } from "./pages/BelomLogin/HalamanRatingBelomLogin.jsx";
import HalamanPromoBelomLogin from "./pages/BelomLogin/HalamanPromoBelomLogin.jsx";
import HalamanPengaturanBelomLogin from "./pages/BelomLogin/HalamanPengaturanBelomLogin.jsx";
import HalamanNotifikasiBelomLogin from "./pages/BelomLogin/HalamanNotifikasiBelomLogin.jsx";
import HalamanMenuFavoritBelomLogin from "./pages/BelomLogin/HalamanMenuFavoritBelomLogin.jsx";
import HalamanKeranjangBelanjaBelomLogin from "./pages/BelomLogin/HalamanKeranjangBelanjaBelomLogin.jsx";
import HalamanStatusKeranjangBelomLogin from "./pages/BelomLogin/HalamanStatusKeranjangBelomLogin.jsx";
import HalamanPembayaranBelomLogin from "./pages/BelomLogin/HalamanPembayaranBelomLogin.jsx";
import HalamanPesananSayaBelomLogin from "./pages/BelomLogin/HalamanPesananSayaBelomLogin.jsx";
import HalamanDetailPesananBelomLogin from "./pages/BelomLogin/HalamanDetailPesananBelomLogin.jsx";
import { HalamanPilihMenuBelomLogin, HalamanRingkasanGantiBelomLogin, HalamanStatusGantiBelomLogin } from "./pages/BelomLogin/HalamanGantiMenuBelomLogin.jsx";
import HalamanStatusPesananBelomLogin from "./pages/BelomLogin/HalamanStatusPesananBelomLogin.jsx";

// ===== Halaman UMUM, sama untuk semua pengunjung (folder pages/Umum) =====
import HalamanSelamatDatang from "./pages/Umum/HalamanSelamatDatang.jsx";
import HalamanMasuk from "./pages/Umum/HalamanMasuk.jsx";
import HalamanDaftar from "./pages/Umum/HalamanDaftar.jsx";
import HalamanLupaSandi from "./pages/Umum/HalamanLupaSandi.jsx";
import HalamanKodeOtp from "./pages/Umum/HalamanKodeOtp.jsx";
import HalamanSandiBaru from "./pages/Umum/HalamanSandiBaru.jsx";
import HalamanBantuan from "./pages/Umum/HalamanBantuan.jsx";
import HalamanModeHp from "./pages/Umum/HalamanModeHp.jsx";
import HalamanPresentasi from "./pages/Umum/HalamanPresentasi.jsx";

// ===== Pasangan versi: sudah login → kiri, belom login → kanan =====
const Beranda = pilihVersi(HalamanBerandaSudahLogin, HalamanBerandaBelomLogin);
const Produk = pilihVersi(HalamanProdukSudahLogin, HalamanProdukBelomLogin);
const DetailProduk = pilihVersi(HalamanDetailProdukSudahLogin, HalamanDetailProdukBelomLogin);
const RatingProduk = pilihVersi(HalamanRatingSudahLogin, HalamanRatingBelomLogin);
const UlasanUmum = pilihVersi(HalamanUlasanUmumSudahLogin, HalamanUlasanUmumBelomLogin);
const Promo = pilihVersi(HalamanPromoSudahLogin, HalamanPromoBelomLogin);
const Pengaturan = pilihVersi(HalamanPengaturanSudahLogin, HalamanPengaturanBelomLogin);
const Notifikasi = pilihVersi(HalamanNotifikasiSudahLogin, HalamanNotifikasiBelomLogin);
const MenuFavorit = pilihVersi(HalamanMenuFavoritSudahLogin, HalamanMenuFavoritBelomLogin);
const KeranjangBelanja = pilihVersi(HalamanKeranjangBelanjaSudahLogin, HalamanKeranjangBelanjaBelomLogin);
const StatusKeranjang = pilihVersi(HalamanStatusKeranjangSudahLogin, HalamanStatusKeranjangBelomLogin);
const Pembayaran = pilihVersi(HalamanPembayaranSudahLogin, HalamanPembayaranBelomLogin);
const PesananSaya = pilihVersi(HalamanPesananSayaSudahLogin, HalamanPesananSayaBelomLogin);
const DetailPesanan = pilihVersi(HalamanDetailPesananSudahLogin, HalamanDetailPesananBelomLogin);
const PilihMenu = pilihVersi(HalamanPilihMenuSudahLogin, HalamanPilihMenuBelomLogin);
const RingkasanGanti = pilihVersi(HalamanRingkasanGantiSudahLogin, HalamanRingkasanGantiBelomLogin);
const StatusGanti = pilihVersi(HalamanStatusGantiSudahLogin, HalamanStatusGantiBelomLogin);
const StatusPesanan = pilihVersi(HalamanStatusPesananSudahLogin, HalamanStatusPesananBelomLogin);

// /bantuan: pengguna yang sudah login dibawa ke Pusat Bantuan & FAQ di Pengaturan,
// tamu melihat halaman Bantuan umum.
// Bagian: halaman awal website (/).
// Membuka halaman awal = mulai dari keadaan ASLI. Kalau sebelumnya di tab ini pernah membuka
// /sudah-login/... (mode presentasi), mode itu dimatikan di sini. Jadi setelah menekan
// "Pesan Sekarang", website mengikuti login sungguhan: belum masuk akun = tampil Belom Login.
function RuteAwal() {
  if (ambilModePresentasi()) {
    try { sessionStorage.removeItem("dimi-mode-presentasi"); } catch { /* abaikan */ }
    // Kabari penanda presentasi (pojok kiri bawah) supaya ikut hilang.
    queueMicrotask(() => window.dispatchEvent(new Event("dimi-mode-presentasi")));
  }
  return <HalamanSelamatDatang />;
}

function RuteBantuan() {
  return ambilSesi() ? <Navigate to="/pengaturan#bantuan" replace /> : <HalamanBantuan />;
}

// ===== Daftar alamat (URL) → halaman =====
export default function App() {
  return (
    <>
    <Routes>
      {/* Umum */}
      <Route path="/" element={<RuteAwal />} />
      <Route path="/masuk" element={<HalamanMasuk />} />
      <Route path="/daftar" element={<HalamanDaftar />} />
      <Route path="/lupa-sandi" element={<HalamanLupaSandi />} />
      <Route path="/kode-otp" element={<HalamanKodeOtp />} />
      <Route path="/sandi-baru" element={<HalamanSandiBaru />} />
      <Route path="/bantuan" element={<RuteBantuan />} />
      <Route path="/hp" element={<HalamanModeHp />} />

      {/* Punya versi Sudah Login & Belom Login */}
      <Route path="/beranda" element={<Beranda />} />
      <Route path="/produk" element={<Produk />} />
      <Route path="/produk/:slug" element={<DetailProduk />} />
      <Route path="/produk/:slug/ulasan" element={<RatingProduk />} />
      <Route path="/ulasan" element={<UlasanUmum />} />
      <Route path="/promo" element={<Promo />} />
      <Route path="/pengaturan" element={<Pengaturan />} />
      <Route path="/notifikasi" element={<Notifikasi />} />
      <Route path="/favorit" element={<MenuFavorit />} />
      <Route path="/keranjang" element={<KeranjangBelanja />} />
      <Route path="/keranjang/status" element={<StatusKeranjang />} />
      <Route path="/pembayaran" element={<Pembayaran />} />
      <Route path="/pesanan" element={<PesananSaya />} />
      <Route path="/pesanan/detail" element={<DetailPesanan />} />
      <Route path="/pesanan/dikukus" element={<StatusPesanan halaman="dikukus" />} />
      <Route path="/pesanan/siap" element={<StatusPesanan halaman="siap" />} />
      <Route path="/pesanan/ganti" element={<PilihMenu />} />
      <Route path="/pesanan/ganti/ringkasan" element={<RingkasanGanti />} />
      <Route path="/pesanan/ganti/status" element={<StatusGanti />} />

      {/* Semua pesanan diambil di toko: halaman Alamat Pengiriman tidak dipakai lagi. */}
      <Route path="/alamat" element={<Navigate to="/pengaturan" replace />} />

      {/* Versi presentasi: setiap halaman dalam keadaan Sudah Login & Belom Login (lihat /presentasi) */}
      <Route path="/presentasi" element={<HalamanPresentasi />} />
      {HALAMAN_PRESENTASI.map(({ path, sudahLogin: SudahLogin, belomLogin: BelomLogin }) => [
        <Route key={`s${path}`} path={`/sudah-login${path === "/" ? "" : path}`} element={<SudahLogin />} />,
        <Route key={`b${path}`} path={`/belom-login${path === "/" ? "" : path}`} element={<BelomLogin />} />,
      ])}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <PenandaPresentasi />
    </>
  );
}
