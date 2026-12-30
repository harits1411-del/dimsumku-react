// ===== Status Keranjang — SUDAH LOGIN =====
// Alamat: /keranjang/status
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanStatusKeranjangBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Status Keranjang: muncul setelah menekan "Tambah ke Keranjang": isi keranjang singkat, ubah jumlah, rekomendasi pendamping.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanStatusKeranjang.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanStatusKeranjangSudahLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import { menu, rupiah } from "../Bersama/dataMenu.js";
import { slug } from "../Bersama/dataDetail.js";
import { ambilSesi } from "../../utils/akunDemo.js";
import {
  ambilKeranjang, hapusDariKeranjang, jumlahKeranjang, tambahKeranjang, terakhirDitambah, ubahJumlahKeranjang, bolehTambahPorsi,
} from "../../utils/keranjangDemo.js";
import { miring } from "../../utils/miring.jsx";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanStatusKeranjang.css";
import "./HalamanStatusKeranjangSudahLogin.css";
import { fotoPaket } from "../Bersama/dataPromo.js";

// ===== Status Keranjang =====
// Muncul setelah menekan "Tambah ke Keranjang" di Detail Produk, atau saat ikon tas diklik.
// Isi keranjang disimpan di browser (keranjangDemo.js), jadi angka di ikon tas selalu sama.


const JALUR = {
  cek: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  truk: <><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></>,
  toko: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z" /><path d="M5 13v7h14v-7" /></>,
  kanan: <path d="M5 12h14M13 6l6 6-6 6" />,
  api: <path d="M12 3c3 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7Z" />,
  tas: <><path d="M5 8h14l-1 12H6Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  sampah: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
};
// Bagian: gambar ikon garis kecil. Bentuk ikon ada di daftar jalur/JALUR.
function Ikon({ nama }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

// Bagian: halaman Status Keranjang versi SUDAH LOGIN. Susunan tampilannya ada di bagian return ( ... ) di bawah.
export default function HalamanStatusKeranjangSudahLogin() {
  const lokasi = useLocation();
  const navigate = useNavigate();
  const [pengguna] = useState(() => ambilSesi());
  // Data: isi keranjang (menu, jumlah, harga).
  const [isi, setIsi] = useState(ambilKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  // Banner "Berhasil Ditambahkan" hanya saat datang dari tombol Tambah ke Keranjang.
  const [baru] = useState(() => (lokasi.state?.baru ? terakhirDitambah() : null));

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: pesan hilang sendiri setelah 2.6 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();
  const jumlah = isi.reduce((n, i) => n + i.jumlah, 0);
  // Hitungan: jumlah harga menu yang dipilih (sebelum potongan).
  const subtotal = isi.reduce((n, i) => n + i.harga * i.jumlah, 0);
  const urut = [...isi].sort((a, b) => b.waktu - a.waktu);

  // Rekomendasi pendamping: menu yang belum ada di keranjang, dimulai dari menu murah (pas jadi tambahan).
  const sudahAda = new Set(isi.map((i) => i.nama));
  const rekomendasi = menu.filter((m) => !sudahAda.has(m.nama) && m.harga <= 30000).slice(0, 2);

  // Fungsi: ubah jumlah porsi satu menu.
  const ubah = (id, n) => setIsi(ubahJumlahKeranjang(id, n));
  // Fungsi: hapus satu menu dari keranjang.
  const hapus = (i) => { setIsi(hapusDariKeranjang(i.id)); setPesan(`${i.nama} dihapus dari keranjang.`); };
  // Fungsi: tambah menu rekomendasi ke keranjang.
  const tambahRekomendasi = (m) =>
    perluMasuk(`Untuk menambahkan ${m.nama},`, () => {
      tambahKeranjang(1, { nama: m.nama, foto: m.foto, harga: m.harga });
      setIsi(ambilKeranjang());
      setPesan(`${m.nama} ditambahkan ke keranjang.`);
    });
  // Fungsi: lanjut ke halaman Keranjang Belanja.
  const bayar = () => navigate("/keranjang");

  return (
    <div className={`beranda kj${" beranda--login"}`}>
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="keranjang" pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={jumlahKeranjang()} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="kj__wadah">
        {/* Judul besar halaman "Status Keranjang" */}
        <h1>Status Keranjang</h1>

        {baru && (
          <section className="kj__berhasil" role="status">
            <span className="kj__cek"><Ikon nama="cek" /></span>
            <div>
              <b>Menu Berhasil Ditambahkan ke Keranjang!</b>
              <small>{baru.nama} sudah masuk ke daftar belanja Anda.</small>
            </div>
            <span className="kj__siap">Siap Dipesan</span>
          </section>
        )}

        {isi.length === 0 ? (
          <section className="kj__kartu kj__kosong">
            <span><Ikon nama="tas" /></span>
            {/* Judul bagian "Keranjangmu masih kosong" */}
            <h2>Keranjangmu masih kosong</h2>
            <p>Yuk pilih dimsum, siomay, atau cilok favoritmu dulu.</p>
            {/* Tautan ke halaman lain "Pilih Menu", menuju /produk, gaya: .kj__tombol */}
            <Link to="/produk" className="kj__tombol kj__tombol--oranye">Pilih Menu <Ikon nama="kanan" /></Link>
          </section>
        ) : (
          <section className="kj__kartu">
            {/* Daftar, gaya: .kj__daftar */}
            <ul className="kj__daftar">
              {/* Diulang untuk setiap isi urut (satu tampilan per i) */}
              {urut.map((i) => (
                <li key={i.id} className={baru?.id === i.id ? "kj__item kj__item--baru" : "kj__item"}>
                  {/* Tautan ke halaman lain ikon kukus, menuju /produk/${slug(i.nama)} (paket bundling: menuju /promo), gaya: .kj__foto */}
                  <Link to={fotoPaket(i.nama) ? "/promo" : `/produk/${slug(i.nama)}`} className="kj__foto">
                    {i.foto ? <img src={i.foto} alt={i.nama} /> : <Ikon nama="kukus" />}
                  </Link>
                  <div className="kj__info">
                    <div className="kj__baris">
                      {/* Judul bagian "Porsi" */}
                      <h2>{miring(i.nama)} <span>({i.jumlah} Porsi)</span></h2>
                      <strong>{rupiah(i.harga * i.jumlah)}</strong>
                    </div>
                    {/* Muncul hanya kalau: i.opsi */}
                    {i.opsi && <p>{miring(i.opsi)}</p>}
                    <div className="kj__baris kj__baris--bawah">
                      <div className="kj__jumlah" aria-label={`Jumlah ${i.nama}`}>
                        <span>Jumlah:</span>
                        {/* Tombol ikon kurangi (-), saat diklik: ubah jumlah porsi satu menu */}
                        <button type="button" onClick={() => ubah(i.id, i.jumlah - 1)} disabled={i.jumlah <= 1} aria-label="Kurangi"><Ikon nama="minus" /></button>
                        <b>{i.jumlah}×</b>
                        {/* Tombol ikon tambah (+), saat diklik: ubah jumlah porsi satu menu */}
                        <button type="button" onClick={() => ubah(i.id, i.jumlah + 1)} disabled={!bolehTambahPorsi(i, isi)} title={bolehTambahPorsi(i, isi) ? undefined : "Jatah Promo Kilat hari ini sudah penuh (maks. 2 porsi)"} aria-label="Tambah"><Ikon nama="plus" /></button>
                        {/* Tombol ikon hapus (tempat sampah), saat diklik: hapus satu menu dari keranjang, gaya: .kj__hapus */}
                        <button type="button" className="kj__hapus" onClick={() => hapus(i)} aria-label={`Hapus ${i.nama}`}><Ikon nama="sampah" /></button>
                      </div>
                      <small>{i.catatan ? `Catatan: ${i.catatan}` : `${rupiah(i.harga)} / porsi`}</small>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="kj__ringkas">
              <div className="kj__baris">
                <span className="kj__label"><i />Subtotal Keranjang ({isi.length} Menu • {jumlah} Porsi)</span>
                <strong>{rupiah(subtotal)}</strong>
              </div>
              <div className="kj__ongkir">
                <span><Ikon nama="toko" />Ambil langsung di <b>Dapur Sengkaling</b>, tanpa ongkir.</span>
              </div>
            </div>

            <div className="kj__aksi">
              {/* Tautan ke halaman lain "Lanjut Belanja / Pilih Menu", menuju /produk, gaya: .kj__tombol */}
              <Link to="/produk" className="kj__tombol kj__tombol--putih"><Ikon nama="toko" />Lanjut Belanja / Pilih Menu</Link>
              {/* Tombol ikon lanjut (panah kanan), saat diklik: lanjut ke halaman Keranjang Belanja, gaya: .kj__tombol */}
              <button type="button" className="kj__tombol kj__tombol--oranye" onClick={bayar}>Lihat Keranjang &amp; Bayar <Ikon nama="kanan" /></button>
            </div>
          </section>
        )}

        {rekomendasi.length > 0 && (
          <section className="kj__rekomendasi">
            {/* Kotak "Menu Rekomendasi Pendamping", gaya: .kj__rek-kepala */}
            <div className="kj__rek-kepala">
              {/* Judul bagian "Menu Rekomendasi Pendamping" */}
              <h2><Ikon nama="api" />Menu Rekomendasi Pendamping</h2>
              <small>Pas ditambahkan ke pesananmu</small>
            </div>
            {/* Kotak, gaya: .kj__rek-daftar */}
            <div className="kj__rek-daftar">
              {/* Diulang untuk setiap isi rekomendasi (satu tampilan per m) */}
              {rekomendasi.map((m) => (
                <article key={m.nama} className="kj__kartu kj__rek">
                  {/* Tautan ke halaman lain, menuju /produk/${slug(m.nama)} */}
                  <Link to={`/produk/${slug(m.nama)}`}><img src={m.foto} alt={m.nama} /></Link>
                  <div>
                    <b>{miring(m.nama)}</b>
                    <p>{miring(m.deskripsi)}</p>
                    <strong>{rupiah(m.harga)}</strong>
                  </div>
                  {/* Tombol "Tambah", saat diklik: tambah menu rekomendasi ke keranjang, gaya: .kj__tambah */}
                  <button type="button" className="kj__tambah" onClick={() => tambahRekomendasi(m)}><Ikon nama="plus" />Tambah</button>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}
