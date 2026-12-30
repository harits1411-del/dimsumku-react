// ===== Menu Favorit — SUDAH LOGIN =====
// Alamat: /favorit
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanMenuFavoritBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Menu Favorit: daftar menu yang disimpan (ikon hati), saring per kategori, urutkan, tambah ke keranjang.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanMenuFavorit.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanMenuFavoritSudahLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { menu, rupiah } from "../Bersama/dataMenu.js";
import { ambilSesi } from "../../utils/akunDemo.js";
import { slug } from "../Bersama/dataDetail.js";
import { ratingMenu } from "../../utils/ulasanUmum.js";
import { ambilFavorit, simpanFavorit, ubahFavorit } from "../../utils/favoritDemo.js";
import { jumlahKeranjang, tambahKeranjang } from "../../utils/keranjangDemo.js";
import { miring } from "../../utils/miring.jsx";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanMenuFavorit.css";
import "./HalamanMenuFavoritSudahLogin.css";

// ===== Halaman Menu Favorit Saya (khusus pengguna yang sudah login) =====

const TAB = [
  { id: "semua", label: "Semua" },
  { id: "dimsum", label: "Dimsum Kukus" },
  { id: "siomay-cilok", label: "Siomay, Cilok & Tahu Aci" },
  { id: "frozen", label: "Paket Beku" },
];
const URUT = [
  { id: "baru", label: "Terakhir Ditambahkan" },
  { id: "rating", label: "Rating Tertinggi" },
  { id: "murah", label: "Harga Termurah" },
  { id: "mahal", label: "Harga Termahal" },
];

const JALUR = {
  hati: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  rumah: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></>,
  kanan: <path d="m9 6 6 6-6 6" />,
  bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
  tas: <><path d="M5 8h14l-1 12H6Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  troli: <><path d="M3 4h2l2.4 11h10.2L20 7H6.3" /><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></>,
  keranjang: <><path d="M3 4h2l2.5 11h10L20 7H6.2" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /><path d="M12 9v4M10 11h4" /></>,
  bawah: <path d="m6 9 6 6 6-6" />,
  sendok: <path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 6s1 4 3 4v8" />,
  panah: <path d="M5 12h14M13 6l6 6-6 6" />,
};
// Bagian: gambar ikon garis kecil. Bentuk ikon ada di daftar jalur/JALUR.
function Ikon({ nama }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

// Bagian: halaman Menu Favorit versi SUDAH LOGIN. Susunan tampilannya ada di bagian return ( ... ) di bawah.
export default function HalamanMenuFavoritSudahLogin() {
  const navigate = useNavigate();
  const [pengguna] = useState(() => ambilSesi());
  // Data: daftar nama menu yang disimpan sebagai favorit.
  const [favorit, setFavorit] = useState(() => (ambilFavorit(pengguna.email)));
  // Data: tab/kategori yang sedang dipilih.
  const [tab, setTab] = useState("semua");
  // Data: cara mengurutkan daftar.
  const [urut, setUrut] = useState("baru");
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang, setKeranjang] = useState(jumlahKeranjang);
  const [pesan, setPesan] = useState(null); // { teks, batal? }

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: pesan hilang sendiri setelah 3.5 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(null), 3500);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: hapus menu dari favorit (bisa dibatalkan).
  const hapus = (nama) => {
    const sebelum = favorit;
    setFavorit(ubahFavorit(pengguna.email, nama));
    setPesan({ teks: `${nama} dihapus dari favorit.`, batal: () => { setFavorit(simpanFavorit(pengguna.email, sebelum)); setPesan(null); } });
  };
  // Fungsi: masukkan satu menu favorit ke keranjang.
  const keKeranjang = (m) => tambahKeranjang(1, { nama: m.nama, foto: m.foto, harga: m.harga });
  // Fungsi: buka halaman Detail Produk dari menu yang diklik.
  const bukaDetail = (m) => navigate(`/produk/${slug(m.nama)}`, { state: { dari: "favorit" } });

  // Urutan simpan: yang terakhir disimpan ada di akhir daftar → dibalik untuk "Terakhir Ditambahkan".
  const menuFavorit = [...favorit].reverse().map((n) => menu.find((m) => m.nama === n)).filter(Boolean);
  // Hitungan: kata pencarian yang sudah dirapikan.
  const kata = cari.trim().toLowerCase();
  const daftarTampil = menuFavorit
    .filter((m) => (tab === "semua" || m.grup.includes(tab)) && (!kata || `${m.nama} ${m.deskripsi}`.toLowerCase().includes(kata)))
    .sort((a, b) => {
      if (urut === "rating") return ratingMenu(b.nama).rata - ratingMenu(a.nama).rata;
      if (urut === "murah") return a.harga - b.harga;
      if (urut === "mahal") return b.harga - a.harga;
      return 0;
    });
  // Fungsi: tombol "Tambah Semua ke Keranjang".
  const tambahSemua = () => {
    let baru = keranjang;
    for (const m of daftarTampil) baru = keKeranjang(m);
    setKeranjang(baru);
    setPesan({ teks: `${daftarTampil.length} menu favorit ditambahkan ke keranjang.` });
  };

  return (
    <div className="beranda beranda--login fv">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi pengguna={pengguna} cari={cari} onCari={setCari} placeholderCari="Cari di menu favoritmu..."
        keranjang={keranjang} perluMasuk={(_, aksi) => aksi()} onPesan={(t) => setPesan({ teks: t })} />

      <main className="fv__wadah">

        <section className="fv__hero">
          {/* Judul besar halaman "Menu Favorit Saya" */}
          <h1>Menu Favorit Saya</h1>
          <p>Kumpulan menu dimsum, siomay, dan cilok pilihan yang telah Anda simpan. Pesan kembali menu favorit Anda lebih cepat tanpa repot mencari.</p>
        </section>

        {menuFavorit.length === 0 ? (
          <section className="fv__kosong">
            <span><Ikon nama="hati" /></span>
            {/* Judul bagian "Belum ada menu favorit" */}
            <h2>Belum ada menu favorit</h2>
            <p>Tekan ikon ♥ pada kartu menu untuk menyimpan menu kesukaanmu di sini.</p>
            {/* Tautan ke halaman lain "Jelajahi Menu", menuju /produk, gaya: .fv__tombol */}
            <Link to="/produk" className="fv__tombol fv__tombol--oranye">Jelajahi Menu <Ikon nama="panah" /></Link>
          </section>
        ) : (
          <>
            {/* Kotak, gaya: .fv__alat */}
            <div className="fv__alat">
              <div className="fv__tab" role="tablist">
                {/* Diulang untuk setiap isi TAB (satu tampilan per t) */}
                {TAB.map((t) => {
                  const n = t.id === "semua" ? menuFavorit.length : menuFavorit.filter((m) => m.grup.includes(t.id)).length;
                  return (
                    <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "aktif" : ""} onClick={() => setTab(t.id)}>
                      {miring(t.label)} <em>{n}</em>
                    </button>
                  );
                })}
              </div>
              <label className="fv__urut">
                <select value={urut} onChange={(e) => setUrut(e.target.value)} aria-label="Urutkan">
                  {URUT.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>
                <Ikon nama="bawah" />
              </label>
              {daftarTampil.length > 0 && (
                <button type="button" className="fv__tombol fv__tombol--oranye" onClick={tambahSemua}><Ikon nama="troli" />Tambah Semua ke Keranjang</button>
              )}
            </div>

            <div className="beranda fv__beranda">
            <div className="menu">
              {daftarTampil.map((m) => {
                const r = ratingMenu(m.nama);
                return (
                  <article key={m.nama} className="menu__kartu">
                    <div className="menu__foto">
                      {/* Gambar "m.nama" (dari m.foto) */}
                      <img src={m.foto} alt={m.nama} loading="lazy" decoding="async" />
                      {/* Tombol ikon favorit (hati), saat diklik: hapus menu dari favorit (bisa dibatalkan), gaya: .menu__suka */}
                      <button type="button" className="menu__suka menu__suka--aktif" aria-pressed="true"
                        aria-label={`Hapus ${m.nama} dari favorit`} onClick={() => hapus(m.nama)}>
                        <Ikon nama="hati" />
                      </button>
                      {/* Tautan ke halaman lain ikon bintang, menuju /produk/${slug(m.nama)}/ulasan, gaya: .menu__rating */}
                      <Link to={`/produk/${slug(m.nama)}/ulasan`} state={{ dari: "favorit" }} className="menu__rating" title="Lihat rating & ulasan"><Ikon nama="bintang" />{r.teks} ({r.total})</Link>
                    </div>
                    {/* Judul kecil (isinya: miring(m.nama)) */}
                    <h3>{miring(m.nama)}</h3>
                    <p>{miring(m.deskripsi)}</p>
                    <div className="menu__bawah">
                      <div><small>Harga</small><strong>{m.mulai && "Mulai "}{rupiah(m.harga)}{m.satuan && <em className="menu__satuan"> {m.satuan}</em>}</strong></div>
                      {/* Tombol "Tambah", saat diklik: buka halaman Detail Produk dari menu yang diklik */}
                      <button type="button" onClick={() => bukaDetail(m)}><Ikon nama="keranjang" /> Tambah</button>
                    </div>
                  </article>
                );
              })}
              {daftarTampil.length === 0 && <p className="fv__nihil">Tidak ada menu favorit yang cocok dengan pencarian ini.</p>}
            </div>
            </div>
          </>
        )}

        <section className="fv__ajak">
          <span className="fv__ajak-ikon"><Ikon nama="sendok" /></span>
          <div>
            <h2>Suka Menu Lainnya?</h2>
            <p>Jelajahi katalog menu Dimi untuk menemukan camilan lezat lainnya dan simpan dengan menekan ikon hati (♥).</p>
          </div>
          <Link to="/produk" className="fv__tombol fv__tombol--cokelat">Jelajahi Menu Lainnya <Ikon nama="panah" /></Link>
        </section>
      </main>

      {pesan && (
        <div className="beranda__toast" role="status">
          {miring(pesan.teks)}
          {pesan.batal && <button type="button" className="favorit__batal" onClick={pesan.batal}>Batalkan</button>}
        </div>
      )}
    </div>
  );
}
