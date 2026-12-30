// ===== Status Pesanan (dikukus/siap) — BELOM LOGIN (tamu) =====
// Alamat: /pesanan/dikukus & /pesanan/siap
// Ubah tampilan halaman ini untuk pengunjung yang belom login (tamu) DI FILE INI.
// Versi sudah login ada di folder SudahLogin/HalamanStatusPesananSudahLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Status Pesanan: halaman "sedang dikukus" dan "siap diambil" (dipakai /pesanan/dikukus dan /pesanan/siap), QR & kode pengambilan.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanStatusPesanan.css dan Bersama/HalamanPesananSaya.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanStatusPesananBelomLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanPesananSaya.css";
import "../Bersama/HalamanStatusPesanan.css";
import "./HalamanStatusPesananBelomLogin.css";

/** halaman: "dikukus" | "siap" */
export default function HalamanStatusPesananBelomLogin({ halaman }) {
  const navigate = useNavigate();
  const pengguna = null;
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: waktu sekarang, diperbarui tiap detik untuk hitung mundur.
  const [kini, setKini] = useState(() => Date.now());

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { const t = setInterval(() => setKini(Date.now()), 1000); return () => clearInterval(t); }, []);
  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, [halaman]);
  // Otomatis: pesan hilang sendiri setelah 2.6 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi TAMU → muncul jendela "Masuk dulu, yuk!".
  const perluMasuk = () => navigate("/masuk");
  const kepala = (
    <HeaderDimi aktif="pesanan" pengguna={pengguna} cari={cari} onCari={setCari} placeholderCari="Cari dimsum favoritmu..."
      keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />
  );

  return (
    <div className="beranda ps">
      {kepala}
      <main className="ps__wadah ps__kosong">
        {/* Judul besar halaman "Masuk dulu, yuk!" */}
        <h1>Masuk dulu, yuk!</h1>
        <p>Untuk melihat status pesanan, kamu perlu masuk ke akun Dimi.</p>
        {/* Tautan ke halaman lain "Masuk ke Akun", menuju /masuk, gaya: .ps__tombol */}
        <Link to="/masuk" className="ps__tombol ps__tombol--oranye">Masuk ke Akun</Link>
      </main>
    </div>
  );
}
