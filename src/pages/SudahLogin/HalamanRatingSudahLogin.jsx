// ===== Rating & Ulasan Produk / Ulasan Pelanggan — SUDAH LOGIN =====
// Alamat: /produk/:slug/ulasan & /ulasan
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanRatingBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Rating & Ulasan: 2 halaman dalam 1 file.
// • HalamanRating... = rating satu menu (/produk/:slug/ulasan), HalamanUlasanUmum... = semua ulasan (/ulasan).
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanRating.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanRatingSudahLogin.css (di folder yang sama).
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import { ambilDetail, slug } from "../Bersama/dataDetail.js";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { ambilSesi } from "../../utils/akunDemo.js";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { lupakanUlasanMenu } from "../Bersama/UlasanPesanan.jsx";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanRating.css";
import "./HalamanRatingSudahLogin.css";

import { miring } from "../../utils/miring.jsx";
import FotoUlasan, { LihatFoto } from "../../components/FotoUlasan/FotoUlasan.jsx";
import { menuBerulasan, ratingMenu, ringkasRating, semuaUlasanUmum } from "../../utils/ulasanUmum.js";
// Halaman asal → menu yang menyala & tombol kembali.
const ASAL = {
  beranda: { label: "Beranda", ke: "/beranda" },
  produk: { label: "Produk", ke: "/produk" },
  promo: { label: "Promo", ke: "/promo" },
  favorit: { label: "Menu Favorit", ke: "/favorit" },
};

// Fungsi: format angka ribuan, contoh 1.234.
const formatAngka = (n) => n.toLocaleString("id-ID");
// Fungsi: ambil huruf depan nama ("Nadia Putri" → "NP") untuk foto profil bulat.
const inisial = (nama) => nama.split(" ").map((k) => k[0]).slice(0, 2).join("").toUpperCase();

// Fungsi: nama tempat penyimpanan ulasan buatan pengguna di browser.
const KUNCI = (s) => `dimi-ulasan-saya:${s}`;
// Fungsi: baca ulasan buatan pengguna dari browser.
const ambilUlasanSaya = (s) => {
  try { return JSON.parse(localStorage.getItem(KUNCI(s))) || []; } catch { return []; }
};
// Fungsi: simpan ulasan buatan pengguna ke browser.
const simpanUlasanSaya = (s, d) => {
  try { localStorage.setItem(KUNCI(s), JSON.stringify(d)); return true; } catch { return false; }
};

/** Ikon. */
function Ikon({ nama }) {
  const jalur = {
    kamera: <><path d="M4 8h3l2-2.5h6L17 8h3v11H4Z" /><circle cx="12" cy="13" r="3.5" /></>,
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    kanan: <path d="m9 6 6 6-6 6" />,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    pena: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
    toko: <><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></>,
    cek: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    jempol: <><path d="M7 10v11H3V10Z" /><path d="M7 10l4-8a3 3 0 0 1 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Deretan bintang (bisa dipilih bila onPilih diisi). */
function Bintang({ nilai, onPilih, besar }) {
  // Data: pilihan yang sedang disorot (mouse/keyboard).
  const [sorot, setSorot] = useState(0);
  // Hitungan: daftar yang ditampilkan setelah disaring.
  const tampil = sorot || nilai;
  return (
    <span className={`rating__bintang${besar ? " rating__bintang--besar" : ""}${onPilih ? " rating__bintang--pilih" : ""}`}
      role={onPilih ? "radiogroup" : "img"} aria-label={onPilih ? "Pilih jumlah bintang" : `${nilai} dari 5 bintang`}
      onMouseLeave={() => setSorot(0)}>
      {[1, 2, 3, 4, 5].map((i) =>
        onPilih ? (
          <button key={i} type="button" role="radio" aria-checked={nilai === i} aria-label={`${i} bintang`}
            className={i <= tampil ? "isi" : ""} onMouseEnter={() => setSorot(i)} onClick={() => onPilih(i)}>
            <Ikon nama="bintang" />
          </button>
        ) : (
          <span key={i} className={i <= Math.round(tampil) ? "isi" : ""}><Ikon nama="bintang" /></span>
        )
      )}
    </span>
  );
}

/** Kumpulan semua foto dari pembeli (di atas daftar ulasan). */
function GaleriPembeli({ ulasan, onSaring, aktif }) {
  // Data: nomor foto pembeli yang sedang dibuka (-1 = tertutup).
  const [buka, setBuka] = useState(-1);
  const semuaFoto = ulasan.flatMap((u) => (u.foto || []).map((f) => ({ f, nama: u.nama, menu: u.produk?.nama })));
  if (!semuaFoto.length) return null;
  // Hitungan: daftar yang ditampilkan setelah disaring.
  const tampil = semuaFoto.slice(0, 6);
  return (
    <section className="rating__kartu rating__galeri">
      {/* Kotak "Foto dari Pembeli", gaya: .rating__galeri-kepala */}
      <div className="rating__galeri-kepala">
        {/* Judul bagian "Foto dari Pembeli" */}
        <h2><Ikon nama="kamera" />Foto dari Pembeli <em>{semuaFoto.length}</em></h2>
        {/* Tombol, saat diklik: jalankan onSaring */}
        <button type="button" className={`rating__tautan${aktif ? " aktif" : ""}`} onClick={onSaring}>
          {aktif ? "Tampilkan semua ulasan" : "Lihat ulasan dengan foto"}
        </button>
      </div>
      {/* Kotak, gaya: .rating__galeri-deret */}
      <div className="rating__galeri-deret">
        {/* Diulang untuk setiap isi tampil (satu tampilan per x) */}
        {tampil.map((x, i) => (
          <button key={i} type="button" aria-label={`Foto dari ${x.nama}`} onClick={() => setBuka(i)}>
            {/* Gambar (dari x.f) */}
            <img src={x.f} alt="" loading="lazy" />
            {/* Muncul hanya kalau: i === tampil.length - 1 && semuaFoto.length > tampil.length */}
            {i === tampil.length - 1 && semuaFoto.length > tampil.length && <span>+{semuaFoto.length - tampil.length}</span>}
          </button>
        ))}
      </div>
      {/* Muncul hanya kalau: buka >= 0 */}
      {buka >= 0 && (
        <LihatFotoBerjudul daftar={semuaFoto} awal={buka} onTutup={() => setBuka(-1)} />
      )}
    </section>
  );
}

// Bagian: jendela lihat foto ulasan ukuran besar.
function LihatFotoBerjudul({ daftar, awal, onTutup }) {
  const x = daftar[awal];
  return <LihatFoto foto={daftar.map((d) => d.f)} awal={awal} judul={x.menu ? `Foto pembeli · ${x.menu}` : "Foto pembeli"} onTutup={onTutup} />;
}


/** Halaman Rating & Ulasan (/produk/:slug/ulasan). */
export default function HalamanRatingSudahLogin() {
  const { slug: s } = useParams();
  const lokasi = useLocation();
  // Hitungan: data produk yang dibuka.
  const produk = ambilDetail(s);
  const asal = ASAL[lokasi.state?.dari] ? lokasi.state.dari : "produk";
  const [pengguna] = useState(() => ambilSesi());
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  const [filter, setFilter] = useState(0); // 0 = semua
  // Data: cara mengurutkan daftar.
  const [urut, setUrut] = useState("terbaru");
  // Data: ulasan yang ditulis pengguna sendiri.
  const [milikSaya, setMilikSaya] = useState(() => ambilUlasanSaya(s));
  // Data: ulasan yang sudah ditandai "Membantu".
  const [membantu, setMembantu] = useState({});

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => {
    window.scrollTo(0, 0);
    setMilikSaya(ambilUlasanSaya(s));
    setFilter(0);
  }, [s]);

  // Otomatis: pesan hilang sendiri setelah 2.8 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();

  const semuaUlasan = useMemo(() => {
    if (!produk) return [];
    // Sumber sama dengan halaman /ulasan (Ulasan Pembeli Dimi) yang disaring ke menu ini.
    const umum = semuaUlasanUmum().filter((u) => u.produk.slug === s && !u.saya);
    return [
      ...milikSaya.map((u) => ({ ...u, saya: true })),
      ...umum,
    ].map((u, i) => ({ ...u, id: `${u.nama}-${i}`, urutan: i }));
  }, [produk, milikSaya, s]);

  if (!produk) {
    return (
      <div className="beranda rating">
        {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
        <HeaderDimi aktif="produk" pengguna={pengguna} cari={cari} onCari={setCari}
          keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />
        {/* Kotak "Menu tidak ditemukan", gaya: .rating__hilang */}
        <div className="rating__hilang">
          {/* Judul besar halaman "Menu tidak ditemukan" */}
          <h1>Menu tidak ditemukan</h1>
          {/* Tautan ke halaman lain "Lihat Semua Menu", menuju /produk, gaya: .rating__tombol */}
          <Link to="/produk" className="rating__tombol">Lihat Semua Menu</Link>
        </div>
      </div>
    );
  }

  const ringkas = ringkasRating(semuaUlasan);
  const { total, persen, jumlah: jumlahPer } = ringkas;

  const daftar = semuaUlasan
    .filter((u) => !filter || (filter === "foto" ? u.foto?.length > 0 : u.bintang === filter))
    .sort((a, b) => {
      if (urut === "tertinggi") return b.bintang - a.bintang || a.urutan - b.urutan;
      if (urut === "terendah") return a.bintang - b.bintang || a.urutan - b.urutan;
      return a.urutan - b.urutan;
    });

  // Fungsi: hapus ulasan milik sendiri.
  const hapusSaya = (u) => {
    const baru = milikSaya.filter((x) => !(x.isi === u.isi && x.bintang === u.bintang));
    setMilikSaya(baru);
    simpanUlasanSaya(s, baru);
    // Menu ini bisa diulas lagi dari Pesanan Saya.
    lupakanUlasanMenu(s);
    setPesan("Ulasanmu dihapus. Kamu bisa menulis ulang lewat Pesanan Saya.");
  };

  // Fungsi: tombol "Membantu" di ulasan.
  const tandaiMembantu = (id) =>
    perluMasuk("Untuk menandai ulasan,", () => setMembantu((m) => ({ ...m, [id]: !m[id] })));

  return (
    <div className={`beranda rating${" beranda--login"}`}>
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif={asal === "favorit" ? "" : asal} pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="rating__wadah">
        {/* Kotak "Kembali ke Beranda", gaya: .rating__remah */}
        <div className="rating__remah">
          {/* Tautan ke halaman lain "Kembali ke Beranda", menuju /beranda, gaya: .rating__kembali */}
          <Link to="/beranda" className="rating__kembali"><Ikon nama="kiri" />Kembali ke Beranda</Link>
        </div>

        <h1>Penilaian &amp; Ulasan</h1>

        <div className="rating__isi">
          {/* ===== Ringkasan ===== */}
          <aside className="rating__kiri">
            {/* Bagian halaman, gaya: .rating__kartu */}
            <section className="rating__kartu rating__produk">
              {/* Gambar "produk.nama" (dari produk.foto) */}
              <img src={produk.foto} alt={produk.nama} />
              <div>
                {/* Judul bagian (isinya: miring(produk.nama)) */}
                <h2>{miring(produk.nama)}</h2>
                {/* Tautan ke halaman lain ikon lanjut (panah kanan), menuju /produk/${s} */}
                <Link to={`/produk/${s}`} state={{ dari: asal }}>Lihat detail &amp; pesan <Ikon nama="kanan" /></Link>
              </div>
            </section>

            <section className="rating__kartu rating__ringkas">
              <div className="rating__nilai">
                <strong>{ringkas.teks}</strong><span>/5</span>
              </div>
              {/* Bintang rating */}
              <Bintang nilai={ringkas.rata} besar />
              <p>{formatAngka(total)} ulasan</p>

              <div className="rating__sebaran">
                {[5, 4, 3, 2, 1].map((b, i) => (
                  <button key={b} type="button" className={filter === b ? "aktif" : ""}
                    onClick={() => setFilter(filter === b ? 0 : b)} aria-label={`Tampilkan ulasan ${b} bintang`}>
                    <span className="rating__sebaran-label">{b}<Ikon nama="bintang" /></span>
                    <span className="rating__bar"><i style={{ width: `${persen[i]}%` }} /></span>
                    <span className="rating__sebaran-angka">{formatAngka(jumlahPer[i])}</span>
                  </button>
                ))}
              </div>

            </section>
          </aside>

          {/* ===== Daftar ulasan ===== */}
          <div className="rating__kanan">
            <GaleriPembeli ulasan={semuaUlasan} aktif={filter === "foto"} onSaring={() => setFilter(filter === "foto" ? 0 : "foto")} />

            <div className="rating__alat">
              <div className="rating__filter" role="tablist" aria-label="Saring bintang">
                {[0, "foto", 5, 4, 3, 2, 1].map((b) => (
                  <button key={b} type="button" role="tab" aria-selected={filter === b}
                    className={filter === b ? "aktif" : ""} onClick={() => setFilter(b)}>
                    {b === "foto" ? <><Ikon nama="kamera" />Dengan Foto</> : b ? <>{b}<Ikon nama="bintang" /></> : "Semua"}
                  </button>
                ))}
              </div>
              {/* Label isian "Urutkan", gaya: .rating__urut */}
              <label className="rating__urut">
                Urutkan:
                <select value={urut} onChange={(e) => setUrut(e.target.value)}>
                  <option value="terbaru">Terbaru</option>
                  <option value="tertinggi">Rating Tertinggi</option>
                  <option value="terendah">Rating Terendah</option>
                </select>
              </label>
            </div>

            <div className="rating__daftar">
              {/* Diulang untuk setiap isi daftar (satu tampilan per u) */}
              {daftar.map((u) => (
                <article key={u.id} className={`rating__kartu rating__ulasan${u.saya ? " rating__ulasan--saya" : ""}`}>
                  <div className="rating__ulasan-kepala">
                    <span translate="no" className="rating__inisial">{inisial(u.nama)}</span>
                    <div>
                      <strong>{miring(u.nama)}{u.saya && <em>Ulasan Kamu</em>}</strong>
                      <small>{u.saya ? "Pembeli" : "Pembeli Terverifikasi"} · {u.waktu}</small>
                    </div>
                    {/* Bintang rating */}
                    <Bintang nilai={u.bintang} />
                  </div>
                  <p>{miring(u.isi)}</p>
                  {/* Foto-foto ulasan pembeli */}
                  <FotoUlasan foto={u.foto} judul={u.produk ? `${u.nama} · ${u.produk.nama}` : u.nama} />
                  {/* Muncul hanya kalau: u.balasan */}
                  {u.balasan && (
                    <div className="rating__balasan">
                      <strong><Ikon nama="toko" />Balasan Dapur Dimi</strong>
                      <p>{u.balasan}</p>
                    </div>
                  )}
                  <div className="rating__ulasan-bawah">
                    {/* Tampilan berbeda tergantung: u.saya (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
                    {u.saya ? (
                      <button type="button" className="rating__hapus" onClick={() => hapusSaya(u)}>Hapus ulasan</button>
                    ) : (
                      <button type="button" className={`rating__membantu${membantu[u.id] ? " rating__membantu--aktif" : ""}`}
                        aria-pressed={!!membantu[u.id]} onClick={() => tandaiMembantu(u.id)}>
                        <Ikon nama="jempol" />Membantu{membantu[u.id] ? " (1)" : ""}
                      </button>
                    )}
                  </div>
                </article>
              ))}
              {/* Muncul hanya kalau: daftar.length === 0 */}
              {daftar.length === 0 && (
                <p className="rating__kosong">{filter === "foto" ? "Belum ada ulasan dengan foto untuk menu ini." : `Belum ada ulasan ${filter} bintang untuk menu ini.`}</p>
              )}
            </div>
            <p className="rating__catatan">Menampilkan {daftar.length} dari {formatAngka(total)} ulasan (sama dengan Ulasan Pembeli Dimi).</p>
          </div>
        </div>

        {/* Pindah ke menu lain */}
        <section className="rating__lain">
          {/* Judul bagian "Lihat Penilaian Menu" */}
          <h2>Lihat Penilaian Menu</h2>
          <div>
            {/* Diulang untuk setiap isi produk.rekomendasi (satu tampilan per r) */}
            {produk.rekomendasi.map((r) => (
              <Link key={r.nama} to={`/produk/${slug(r.nama)}/ulasan`} state={{ dari: asal }}>
                {/* Gambar (dari r.foto) */}
                <img src={r.foto} alt="" />
                <span><strong>{miring(r.nama)}</strong><small><Ikon nama="bintang" />{ratingMenu(r.nama).teks} ({ratingMenu(r.nama).total} ulasan)</small></span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}


/** Halaman Ulasan Umum (/ulasan): semua ulasan pembeli dari semua menu Dimi. */
export function HalamanUlasanUmumSudahLogin() {
  const lokasi = useLocation();
  const asal = ASAL[lokasi.state?.dari] ? lokasi.state.dari : "beranda";
  const [pengguna] = useState(() => ambilSesi());
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  // Data: saring ulasan menurut jumlah bintang (0 = semua).
  const [filter, setFilter] = useState(0);
  // Data: menu yang dipilih untuk menyaring ulasan.
  const [menuPilih, setMenuPilih] = useState("semua");
  // Data: cara mengurutkan daftar.
  const [urut, setUrut] = useState("terbaru");
  // Data: ulasan yang sudah ditandai "Membantu".
  const [membantu, setMembantu] = useState({});
  const [semua] = useState(semuaUlasanUmum);

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: pesan hilang sendiri setelah 2.8 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();
  const daftarMenu = menuBerulasan(semua);
  // Ringkasan (rata-rata, sebaran bintang) mengikuti menu yang sedang dipilih.
  const dasar = menuPilih === "semua" ? semua : semua.filter((u) => u.produk.slug === menuPilih);
  const menuAktif = daftarMenu.find((m) => m.slug === menuPilih);
  const rata = (dasar.reduce((a, u) => a + u.bintang, 0) / (dasar.length || 1)).toFixed(1);
  const jumlahPer = [5, 4, 3, 2, 1].map((b) => dasar.filter((u) => u.bintang === b).length);
  const kataCari = cari.trim().toLowerCase();

  const daftar = semua
    .filter((u) => menuPilih === "semua" || u.produk.slug === menuPilih)
    .filter((u) => !filter || (filter === "foto" ? u.foto?.length > 0 : u.bintang === filter))
    .filter((u) => !kataCari || `${u.nama} ${u.isi} ${u.produk.nama}`.toLowerCase().includes(kataCari))
    .sort((a, b) => {
      if (urut === "tertinggi") return b.bintang - a.bintang || a.umur - b.umur;
      if (urut === "terendah") return a.bintang - b.bintang || a.umur - b.umur;
      return a.umur - b.umur || a.urutan - b.urutan;
    });

  return (
    <div className={`beranda rating${" beranda--login"}`}>
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif={asal === "favorit" ? "" : asal} pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="rating__wadah">
        {/* Kotak "Kembali", gaya: .rating__remah */}
        <div className="rating__remah">
          {/* Tautan ke halaman lain "Kembali", menuju ASAL[asal].ke, gaya: .rating__kembali */}
          <Link to={ASAL[asal].ke} className="rating__kembali"><Ikon nama="kiri" />Kembali</Link>
        </div>

        <h1>Ulasan Pembeli Dimi</h1>
        <p className="rating__sub">Semua ulasan pembeli dari seluruh menu Dimi. Pilih menu untuk melihat ulasan menu tertentu.</p>

        <div className="rating__isi">
          {/* Kotak samping "Ingin menulis ulasan? Buka menu yang kamu beli lalu pilih", gaya: .rating__kiri */}
          <aside className="rating__kiri">
            {/* Bagian halaman "Ingin menulis ulasan? Buka menu yang kamu beli lalu pilih", gaya: .rating__kartu */}
            <section className="rating__kartu rating__ringkas">
              {/* Muncul hanya kalau: menuAktif */}
              {menuAktif && (
                <Link to={`/produk/${menuAktif.slug}`} state={{ dari: asal }} className="rating__label-menu rating__label-ringkas">
                  {/* Gambar (dari menuAktif.foto) */}
                  <img src={menuAktif.foto} alt="" />{miring(menuAktif.nama)}<Ikon nama="kanan" />
                </Link>
              )}
              <div className="rating__nilai"><strong>{rata}</strong><span>/5</span></div>
              {/* Bintang rating */}
              <Bintang nilai={parseFloat(rata)} besar />
              <p>{menuAktif ? `${formatAngka(dasar.length)} ulasan untuk menu ini` : `${formatAngka(semua.length)} ulasan dari ${daftarMenu.length} menu`}</p>
              <div className="rating__sebaran">
                {[5, 4, 3, 2, 1].map((b, i) => (
                  <button key={b} type="button" className={filter === b ? "aktif" : ""}
                    onClick={() => setFilter(filter === b ? 0 : b)} aria-label={`Tampilkan ulasan ${b} bintang`}>
                    <span className="rating__sebaran-label">{b}<Ikon nama="bintang" /></span>
                    <span className="rating__bar"><i style={{ width: `${(jumlahPer[i] / (dasar.length || 1)) * 100}%` }} /></span>
                    <span className="rating__sebaran-angka">{jumlahPer[i]}</span>
                  </button>
                ))}
              </div>
              <p className="rating__catatan-kiri">Ingin menulis ulasan? Buka <Link to="/pesanan">Pesanan Saya</Link>, lalu tekan <b>Beri Ulasan</b> pada pesanan yang sudah selesai.</p>
            </section>
          </aside>

          <div className="rating__kanan">
            {/* Kotak, gaya: .rating__menu-saring */}
            <div className="rating__menu-saring" role="tablist" aria-label="Saring menu">
              {/* Tombol "Semua Menu", saat diklik: ubah menu yang dipilih untuk menyaring ulasan, gaya: .menuPilih */}
              <button type="button" role="tab" aria-selected={menuPilih === "semua"} className={menuPilih === "semua" ? "aktif" : ""}
                onClick={() => setMenuPilih("semua")}>Semua Menu <em>{semua.length}</em></button>
              {/* Diulang untuk setiap isi daftarMenu (satu tampilan per m) */}
              {daftarMenu.map((m) => (
                <button key={m.slug} type="button" role="tab" aria-selected={menuPilih === m.slug} className={menuPilih === m.slug ? "aktif" : ""}
                  onClick={() => setMenuPilih(m.slug)}>
                  {/* Gambar (dari m.foto) */}
                  <img src={m.foto} alt="" />{miring(m.nama)} <em>{semua.filter((u) => u.produk.slug === m.slug).length}</em>
                </button>
              ))}
            </div>

            <GaleriPembeli ulasan={dasar} aktif={filter === "foto"} onSaring={() => setFilter(filter === "foto" ? 0 : "foto")} />

            <div className="rating__alat">
              <div className="rating__filter" role="tablist" aria-label="Saring bintang">
                {[0, "foto", 5, 4, 3, 2, 1].map((b) => (
                  <button key={b} type="button" role="tab" aria-selected={filter === b}
                    className={filter === b ? "aktif" : ""} onClick={() => setFilter(b)}>
                    {b === "foto" ? <><Ikon nama="kamera" />Dengan Foto</> : b ? <>{b}<Ikon nama="bintang" /></> : "Semua"}
                  </button>
                ))}
              </div>
              {/* Label isian "Urutkan", gaya: .rating__urut */}
              <label className="rating__urut">
                Urutkan:
                <select value={urut} onChange={(e) => setUrut(e.target.value)}>
                  <option value="terbaru">Terbaru</option>
                  <option value="tertinggi">Rating Tertinggi</option>
                  <option value="terendah">Rating Terendah</option>
                </select>
              </label>
            </div>

            <div className="rating__daftar">
              {/* Diulang untuk setiap isi daftar (satu tampilan per u) */}
              {daftar.map((u) => (
                <article key={u.id} className={`rating__kartu rating__ulasan${u.saya ? " rating__ulasan--saya" : ""}`}>
                  <div className="rating__ulasan-kepala">
                    <span translate="no" className="rating__inisial">{inisial(u.nama)}</span>
                    <div>
                      <strong>{miring(u.nama)}{u.saya && <em>Ulasan Kamu</em>}</strong>
                      <small>{u.saya ? "Pembeli" : "Pembeli Terverifikasi"} · {u.waktu}</small>
                    </div>
                    {/* Bintang rating */}
                    <Bintang nilai={u.bintang} />
                  </div>
                  {/* Tautan ke halaman lain ikon lanjut (panah kanan), menuju /produk/${u.produk.slug}, gaya: .rating__label-menu */}
                  <Link to={`/produk/${u.produk.slug}`} state={{ dari: asal }} className="rating__label-menu">
                    {/* Gambar (dari u.produk.foto) */}
                    <img src={u.produk.foto} alt="" />{miring(u.produk.nama)}<Ikon nama="kanan" />
                  </Link>
                  <p>{miring(u.isi)}</p>
                  {/* Foto-foto ulasan pembeli */}
                  <FotoUlasan foto={u.foto} judul={u.produk ? `${u.nama} · ${u.produk.nama}` : u.nama} />
                  {/* Muncul hanya kalau: u.balasan */}
                  {u.balasan && (
                    <div className="rating__balasan">
                      <strong><Ikon nama="toko" />Balasan Dapur Dimi</strong>
                      <p>{u.balasan}</p>
                    </div>
                  )}
                  <div className="rating__ulasan-bawah">
                    {/* Tautan ke halaman lain "Ulasan menu ini", menuju /produk/${u.produk.slug}/ulasan, gaya: .rating__tautan-kecil */}
                    <Link to={`/produk/${u.produk.slug}/ulasan`} state={{ dari: asal }} className="rating__tautan-kecil">Ulasan menu ini</Link>
                    {/* Muncul hanya kalau: !u.saya */}
                    {!u.saya && (
                      <button type="button" className={`rating__membantu${membantu[u.id] ? " rating__membantu--aktif" : ""}`}
                        aria-pressed={!!membantu[u.id]} onClick={() => perluMasuk("Untuk menandai ulasan,", () => setMembantu((m) => ({ ...m, [u.id]: !m[u.id] })))}>
                        <Ikon nama="jempol" />Membantu{membantu[u.id] ? " (1)" : ""}
                      </button>
                    )}
                  </div>
                </article>
              ))}
              {/* Muncul hanya kalau: daftar.length === 0 */}
              {daftar.length === 0 && <p className="rating__kosong">Belum ada ulasan yang cocok dengan pilihanmu.</p>}
            </div>
            <p className="rating__catatan">Menampilkan {daftar.length} dari {formatAngka(semua.length)} ulasan (sama dengan Ulasan Pembeli Dimi).</p>
          </div>
        </div>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}
