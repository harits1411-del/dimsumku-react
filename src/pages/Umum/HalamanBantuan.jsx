// ----- Isi file ini -----
// • Bantuan (untuk tamu): cara memesan dan pertanyaan umum. Yang sudah login diarahkan ke Pengaturan → Bantuan.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanBantuan.css.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import BantuanAkun from "../Bersama/BantuanAkun.jsx";
import { Ikon } from "../SudahLogin/HalamanPengaturanSudahLogin.jsx";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { miring } from "../../utils/miring.jsx";
import "../Bersama/HalamanBeranda.css";
import "../SudahLogin/HalamanPengaturanSudahLogin.css";
import "./HalamanBantuan.css";

// ===== Pusat Bantuan untuk pengunjung yang BELUM LOGIN (/bantuan) =====
// Isi FAQ & kontak CS sama dengan versi sudah login (BantuanAkun),
// ditambah dua bagian khusus tamu: Cara Pesan dan ajakan Daftar/Masuk.

const LANGKAH = [
  { ikon: "akun", judul: "Masuk / Daftar", isi: "Buat akun gratis dengan email atau Akun Google." },
  { ikon: "keranjang", judul: "Pilih Menu", isi: "Tambahkan dimsum, atur tingkat pedas & pilihan tambahan, lalu cek keranjang." },
  { ikon: "kartu", judul: "Bayar", isi: "QRIS, GoPay, DANA, OVO, Virtual Account, atau tunai di kasir." },
  { ikon: "kukus", judul: "Ambil Hangat", isi: "Dikukus ulang supaya panas, siap ±5 menit di Dapur Sengkaling." },
];

// Bagian: langkah cara memesan (1-2-3).
function CaraPesan() {
  return (
    <section className="bnt__kartu pa__kartu" id="bnt-cara">
      {/* Kotak "Cara pesan di Dimi", gaya: .bnt__kepala */}
      <div className="bnt__kepala">
        <span className="bt__ikon bt__ikon--hijau"><Ikon nama="lampu" /></span>
        <div><h2>Cara pesan di Dimi</h2><p>Empat langkah dari pilih menu sampai dimsum hangat di tangan.</p></div>
      </div>
      {/* Daftar bernomor, gaya: .bnt__langkah */}
      <ol className="bnt__langkah">
        {/* Diulang untuk setiap isi LANGKAH (satu tampilan per l) */}
        {LANGKAH.map((l, i) => (
          <li key={l.judul}>
            <span className="bnt__no">{i + 1}</span>
            <span className="bt__ikon bt__ikon--oranye"><Ikon nama={l.ikon} /></span>
            <b>{l.judul}</b>
            <p>{l.isi}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Bagian: halaman Bantuan. Susunan tampilannya ada di bagian return ( ... ) di bawah.
export default function HalamanBantuan() {
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: pesan hilang sendiri setelah 2.8 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  const perluMasuk = (alasan) => setAjakan(alasan);
  return (
    <div className="beranda pa bnt">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="" pengguna={null} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={(alasan) => perluMasuk(alasan)} onPesan={setPesan} />

      <main className="pa__wadah">

        <BantuanAkun profil={null} setPesan={setPesan}
          bawah={(
            <div className="bnt__dua">
              {/* Bagian CaraPesan */}
              <CaraPesan />
              {/* Bagian halaman "Punya akun Dimi lebih praktis", gaya: .bnt__ajak */}
              <section className="bnt__ajak">
                {/* Judul bagian "Punya akun Dimi lebih praktis" */}
                <h2>Punya akun Dimi lebih praktis</h2>
                {/* Daftar "Voucher dan Poin Dimi Rewards" */}
                <ul>
                  <li><Ikon nama="cek" />Riwayat & status pesanan otomatis</li>
                  <li><Ikon nama="cek" />Kupon dan Skor Dimi Rewards</li>
                  <li><Ikon nama="cek" />Bantuan layanan pelanggan langsung terhubung ke akunmu</li>
                </ul>
                <div>
                  {/* Tautan ke halaman lain "Daftar Gratis", menuju /daftar, gaya: .bnt__ajak-utama */}
                  <Link to="/daftar" className="bnt__ajak-utama">Daftar Gratis</Link>
                  {/* Tautan ke halaman lain "Masuk", menuju /masuk, gaya: .bnt__ajak-dua */}
                  <Link to="/masuk" className="bnt__ajak-dua">Masuk</Link>
                </div>
              </section>
            </div>
          )} />
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}
