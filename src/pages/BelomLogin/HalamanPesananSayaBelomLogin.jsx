// ===== Pesanan Saya — BELOM LOGIN (tamu) =====
// Alamat: /pesanan
// Ubah tampilan halaman ini untuk pengunjung yang belom login (tamu) DI FILE INI.
// Versi sudah login ada di folder SudahLogin/HalamanPesananSayaSudahLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Pesanan Saya: pesanan aktif (hitung mundur), riwayat pesanan, saring tanggal/status, cari nomor pesanan, unduh struk, beli lagi.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanPesananSaya.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanPesananSayaBelomLogin.css (di folder yang sama).
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { ambilPesanan, daftarSelesai, sisaDetik } from "../../utils/pesananDemo.js";
import { sinkronPoin } from "../../utils/memberDemo.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanPesananSaya.css";
import "./HalamanPesananSayaBelomLogin.css";

// Bagian: halaman Pesanan Saya versi TAMU. Tamu: tampil ajakan "Masuk dulu, yuk!" untuk melihat pesanan.
export default function HalamanPesananSayaBelomLogin() {
  const lokasi = useLocation();
  const pengguna = null;
  // Data: pesanan yang sedang aktif.
  const [pesanan] = useState(ambilPesanan);
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang, setKeranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState(() => (lokasi.state?.baru ? (lokasi.state.bayar === "COD" || lokasi.state.bayar === "Tunai di Kasir" ? `Pesanan #${lokasi.state.baru} dikonfirmasi (bayar tunai di kasir). Masuk antrean dapur.` : `Pembayaran ${lokasi.state.bayar || "QRIS"} (demo) berhasil. Pesanan #${lokasi.state.baru} masuk antrean dapur.`) : ""));
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  // Data: sisa detik hitung mundur.
  const [sisa, setSisa] = useState(() => (pesanan ? sisaDetik(pesanan) : 0));
  // Data: waktu sekarang, diperbarui tiap detik untuk hitung mundur.
  const [kini, setKini] = useState(() => Date.now());

  // Status pesanan aktif ikut berjalan (dapur mulai memasak setelah timer habis).
  const hitung = useCallback(() => { if (pesanan) setSisa(sisaDetik(pesanan)); setKini(Date.now()); }, [pesanan]);
  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { const t = setInterval(hitung, 1000); return () => clearInterval(t); }, [hitung]);
  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Pesanan yang sudah selesai otomatis memberi Poin Kukus (sekali per pesanan).
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi TAMU → muncul jendela "Masuk dulu, yuk!".
  const perluMasuk = (alasan) => setAjakan(alasan);

  return (
    <div className="beranda ps">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="pesanan" pengguna={null} cari={cari} onCari={setCari} keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />
      {/* Isi utama halaman "Masuk dulu, yuk!", gaya: .ps__wadah */}
      <main className="ps__wadah ps__kosong">
        {/* Judul besar halaman "Masuk dulu, yuk!" */}
        <h1>Masuk dulu, yuk!</h1>
        <p>Untuk melihat status dan riwayat pesanan, kamu perlu masuk ke akun Dimi.</p>
        {/* Tautan ke halaman lain "Masuk ke Akun", menuju /masuk, gaya: .ps__tombol */}
        <Link to="/masuk" className="ps__tombol ps__tombol--oranye">Masuk ke Akun</Link>
      </main>
      {/* Muncul hanya kalau jendela "Masuk dulu" dibuka */}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}
