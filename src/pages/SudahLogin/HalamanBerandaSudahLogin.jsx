// ===== Beranda — SUDAH LOGIN =====
// Tampil di /beranda bila pengunjung sudah masuk akun (dipilih di App.jsx).
// Ubah tampilan beranda untuk pengguna yang sudah login DI FILE INI.
// Versi tamu ada di folder BelomLogin/HalamanBerandaBelomLogin.jsx — bagian yang sama (menu, slide, keunggulan)
// ada di kedua file, jadi bila mengubah bagian itu, ubah juga di file satunya.
// ----- Isi file ini -----
// • Beranda: header, slide menu andalan (hero), keunggulan Dimi, dan daftar semua menu.
// • Data menu (nama, harga, foto) diambil dari Bersama/dataMenu.js.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanBeranda.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanBerandaSudahLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import { sorotan, tabMenu, menu, rupiah, satuanPcs } from "../Bersama/dataMenu.js";
import { ambilProfil, ambilSesi, keluar } from "../../utils/akunDemo.js";
import LoncengNotif from "../../components/LoncengNotif/LoncengNotif.jsx";
import { ambilFavorit, ubahFavorit } from "../../utils/favoritDemo.js";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { slug } from "../Bersama/dataDetail.js";
import { ratingMenu, ringkasRating, semuaUlasanUmum } from "../../utils/ulasanUmum.js";
import { MENIT_SIAP } from "../../utils/pesananDemo.js";
import { Ikon, keunggulan } from "../Bersama/bagianBeranda.jsx";
import "../Bersama/HalamanBeranda.css";
import "./HalamanBerandaSudahLogin.css";
import { miring } from "../../utils/miring.jsx";

// Bagian: halaman Beranda versi SUDAH LOGIN. Susunan tampilannya ada di bagian return ( ... ) di bawah.
export default function HalamanBerandaSudahLogin() {
  const lokasi = useLocation();
  // Dibuka dari tautan seperti /beranda#menu → langsung gulir ke bagian itu.
  useEffect(() => {
    if (!lokasi.hash) return;
    const t = setTimeout(() => document.getElementById(lokasi.hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 100);
    return () => clearTimeout(t);
  }, [lokasi.hash]);
  const navigate = useNavigate();
  // Data: nomor slide di hero (gambar besar di atas) yang sedang tampil.
  const [slide, setSlide] = useState(0);
  // Data: kategori menu yang dipilih (Semua / Dimsum / Siomay ...).
  const [tab, setTab] = useState("semua");
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  const [pengguna] = useState(() => ambilSesi()); // akun yang sedang masuk
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  const [pesan, setPesan] = useState(""); // notifikasi kecil di bawah layar
  // Data: true = menu akun (klik nama/avatar di kanan atas) sedang terbuka.
  const [menuAkun, setMenuAkun] = useState(false);
  // Hitungan: rata-rata rating semua ulasan.
  const ratingToko = ringkasRating(semuaUlasanUmum()); // rata-rata semua ulasan yang tampil di /ulasan
  // Data: daftar nama menu yang disimpan sebagai favorit.
  const [favorit, setFavorit] = useState(() => (pengguna ? ambilFavorit(pengguna.email) : []));

  // Tutup menu akun saat klik di luar menu.
  useEffect(() => {
    if (!menuAkun) return;
    // Fungsi: menutup menu saat klik di luar menu.
    const tutup = (e) => !e.target.closest(".beranda__akun-wadah") && setMenuAkun(false);
    document.addEventListener("click", tutup);
    return () => document.removeEventListener("click", tutup);
  }, [menuAkun]);

  // Notifikasi hilang sendiri setelah 2,5 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2500);
    return () => clearTimeout(t);
  }, [pesan]);

  // Ganti slide otomatis setiap 5 detik.
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % sorotan.length), 5000);
    return () => clearInterval(t);
  }, [slide]);

  // Pengaman: kalau ternyata belum login (sesi habis), kembali ke /beranda versi tamu.
  if (!pengguna) return <Navigate to="/beranda" replace />;

  // Hitungan: data profil pengguna (nama, foto, WhatsApp).
  const profil = ambilProfil(pengguna.email);
  // Sudah login → aksi langsung dijalankan (dipakai juga oleh lonceng notifikasi).
  const langsung = (_alasan, aksi) => aksi();
  // Tambah → buka halaman detail produk (pilih pedas, topping, jumlah di sana).
  const bukaDetail = (nama) => navigate(`/produk/${slug(nama)}`, { state: { dari: "beranda" } });
  // Fungsi: ikon hati, simpan/hapus menu dari favorit.
  const tombolFavorit = (nama) => {
    const ada = favorit.includes(nama);
    setFavorit(ubahFavorit(pengguna.email, nama));
    setPesan(ada ? `${nama} dihapus dari Menu Favorit.` : `${nama} disimpan ke Menu Favorit.`);
  };
  // Keluar akun → kembali ke Halaman Selamat Datang.
  const keluarAkun = () => {
    keluar();
    setMenuAkun(false);
    navigate("/", { replace: true });
  };

  // Fungsi: gulir halaman pelan-pelan ke bagian tertentu.
  const gulirKe = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  // Hitungan: kata pencarian yang sudah dirapikan (huruf kecil).
  const kataKunci = cari.trim().toLowerCase();
  // Hitungan: daftar menu yang tampil setelah disaring tab & pencarian.
  const menuTampil = menu.filter(
    (m) => (tab === "semua" || m.grup.includes(tab)) &&
      (!kataKunci || m.nama.toLowerCase().includes(kataKunci))
  );

  // Hitungan: data slide hero yang sedang tampil.
  const s = sorotan[slide];

  return (
    <div className="beranda beranda--login">
      {/* ===== Header ===== */}
      <header className="beranda__header">
        {/* Kotak "Beranda", gaya: .beranda__header-isi */}
        <div className="beranda__header-isi">
          <span className="beranda__logo"><img src={logoDimi} alt="Dimi" /></span>

          <nav className="beranda__nav">
            {/* Tautan "Beranda", gaya: .aktif */}
            <a href="#atas" className="aktif">Beranda</a>
            {/* Tautan ke halaman lain "Produk", menuju /produk */}
            <Link to="/produk">Produk</Link>
            {/* Tautan ke halaman lain "Promo", menuju /promo */}
            <Link to="/promo">Promo</Link>
            {/* Tombol "Pesanan Saya", saat diklik: pindah ke halaman /pesanan */}
            <button type="button" onClick={() => navigate("/pesanan")}>Pesanan Saya</button>
          </nav>

          <label className="beranda__cari">
            <Ikon nama="cari" />
            {/* Kolom isian (contoh isian: "Cari dimsum favoritmu..."), isinya disimpan saat diketik */}
            <input type="search" placeholder="Cari dimsum favoritmu..." value={cari}
              onChange={(e) => setCari(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && gulirKe("menu")} />
          </label>

          <div className="beranda__aksi">
            {/* Tombol ikon tas, saat diklik: pindah ke halaman /keranjang, gaya: .beranda__bulat */}
            <button type="button" className="beranda__bulat" aria-label="Keranjang"
              onClick={() => navigate("/keranjang")}>
              <Ikon nama="tas" />
              {/* Muncul hanya kalau: keranjang > 0 */}
              {keranjang > 0 && <span className="beranda__jumlah">{keranjang}</span>}
            </button>
            {/* Lonceng notifikasi */}
            <LoncengNotif pengguna={pengguna} perluMasuk={langsung} />
            {/* Kotak "Profil Saya", gaya: .beranda__akun-wadah */}
            <div className="beranda__akun-wadah">
              {/* Tombol, saat diklik: buka/tutup (menu akun (klik nama/avatar di kanan atas) sedang terbuka), gaya: .beranda__akun */}
              <button type="button" className="beranda__akun" aria-expanded={menuAkun}
                onClick={() => setMenuAkun(!menuAkun)}>
                <span translate="no" className={`beranda__avatar beranda__avatar--login${profil.bingkai === "tanpa" ? " beranda__avatar--polos" : ""}`}>
                  {profil.foto ? <img src={profil.foto} alt="" /> : pengguna.nama[0]?.toUpperCase()}
                </span>
                <span className="beranda__nama" translate="no">{pengguna.nama}</span>
              </button>
              {/* Muncul hanya kalau: menuAkun */}
              {menuAkun && (
                <div className="beranda__menu-akun" role="menu">
                  {/* Tombol "Profil Saya", saat diklik: buka/tutup (menu akun (klik nama/avatar di kanan atas) sedang terbuka) */}
                  <button type="button" role="menuitem"
                    onClick={() => { setMenuAkun(false); navigate("/pengaturan"); }}>
                    <Ikon nama="orang" />Profil Saya
                  </button>
                  {/* Tombol "Menu Favorit Saya", saat diklik: buka/tutup (menu akun (klik nama/avatar di kanan atas) sedang terbuka), gaya: .beranda__menu-favorit */}
                  <button type="button" role="menuitem" className="beranda__menu-favorit"
                    onClick={() => { setMenuAkun(false); navigate("/favorit"); }}>
                    <Ikon nama="hati" />Menu Favorit Saya
                    {favorit.length > 0 && <span className="beranda__menu-angka">{favorit.length}</span>}
                  </button>
                  {/* Tombol "Pengaturan Akun", saat diklik: buka/tutup (menu akun (klik nama/avatar di kanan atas) sedang terbuka) */}
                  <button type="button" role="menuitem"
                    onClick={() => { setMenuAkun(false); navigate("/pengaturan#preferensi"); }}>
                    <Ikon nama="gerigi" />Pengaturan Akun
                  </button>
                  {/* Tombol "Keluar Akun", saat diklik: jalankan keluarAkun, gaya: .beranda__menu-keluar */}
                  <button type="button" role="menuitem" className="beranda__menu-keluar" onClick={keluarAkun}>
                    <Ikon nama="keluar" />Keluar Akun
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main id="atas">
        {/* ===== Hero ===== */}
        <section className="hero">
          {/* Kotak "Lihat Menu Lainnya", gaya: .hero__teks */}
          <div className="hero__teks" key={s.nama}>
            {/* Judul besar halaman (isinya: miring(s.nama)) */}
            <h1>{miring(s.nama)}</h1>
            <p>{miring(s.deskripsi)}</p>
            {/* Kotak "Lihat Menu Lainnya", gaya: .hero__tombol */}
            <div className="hero__tombol">
              {/* Tombol "Pesan Sekarang", saat diklik: gulir halaman pelan-pelan ke bagian tertentu, gaya: .tombol-oranye */}
              <button type="button" className="tombol-oranye"
                onClick={() => gulirKe("menu")}>
                Pesan Sekarang <Ikon nama="panah" />
              </button>
              {/* Tombol "Lihat Menu Lainnya", saat diklik: pindah ke halaman /produk, gaya: .tombol-putih */}
              <button type="button" className="tombol-putih" onClick={() => navigate("/produk")}>
                <Ikon nama="persen" /> Lihat Menu Lainnya
              </button>
            </div>
            {/* Kotak, gaya: .hero__angka */}
            <div className="hero__angka">
              <div><strong className="oranye">{menu.length}</strong><span>Menu dimsum &amp; jajanan</span></div>
              <div><strong>{ratingToko.teks} <Ikon nama="bintang" /></strong><span>dari {ratingToko.total} ulasan</span></div>
              <div><strong>±{MENIT_SIAP} menit</strong><span>Siap setelah bayar</span></div>
            </div>
          </div>

          <div className="hero__kanan">
            {/* Kotak, gaya: .hero__kartu */}
            <div className="hero__kartu" key={s.foto}>
              {/* Gambar "s.nama" (dari s.foto) */}
              <img src={s.foto} alt={s.nama} />
              <div className="hero__harga">
                <span>{miring(s.nama)}</span>
                <strong>{rupiah(s.harga)}<em className="menu__satuan"> {satuanPcs(s.nama)}</em></strong>
              </div>
            </div>
            {/* Kotak, gaya: .hero__titik */}
            <div className="hero__titik">
              {/* Diulang untuk setiap isi sorotan (satu tampilan per x) */}
              {sorotan.map((x, i) => (
                <button key={x.nama} type="button" className={i === slide ? "aktif" : ""}
                  aria-label={`Tampilkan ${x.nama}`} onClick={() => setSlide(i)} />
              ))}
            </div>
          </div>
        </section>

        {/* ===== Keunggulan ===== */}
        <section className="keunggulan">
          {/* Diulang untuk setiap isi keunggulan (satu tampilan per k) */}
          {keunggulan.map((k) => (
            <div key={k.judul} className="keunggulan__kartu">
              <span className="keunggulan__ikon"><Ikon nama={k.ikon} /></span>
              <div><h3>{k.judul}</h3><p>{k.isi}</p></div>
            </div>
          ))}
        </section>

        {/* ===== Menu ===== */}
        <section className="bagian" id="menu">
          {/* Kotak "Menu Dimi", gaya: .bagian__kepala */}
          <div className="bagian__kepala">
            <div>
              {/* Judul bagian "Menu Dimi" */}
              <h2>Menu Dimi</h2>
              <p>Semua menu Dimi. Pilih kategori untuk menyaring.</p>
            </div>
            {/* Kotak, gaya: .tab */}
            <div className="tab">
              {/* Diulang untuk setiap isi tabMenu (satu tampilan per t) */}
              {tabMenu.map((t) => (
                <button key={t.id} type="button" className={tab === t.id ? "aktif" : ""}
                  onClick={() => setTab(t.id)}>
                  {miring(t.label)}{t.id === "semua" && tab === "semua" ? ` (${menu.length})` : ""}
                </button>
              ))}
            </div>
          </div>

          {cari && (
            <p className="hasil-cari">
              Hasil pencarian “{cari}” — {menuTampil.length} menu.{" "}
              <button type="button" onClick={() => setCari("")}>Hapus pencarian</button>
            </p>
          )}

          <div className="menu">
            {/* Diulang untuk setiap isi menuTampil (satu tampilan per m) */}
            {menuTampil.map((m) => (
              <article key={m.nama} className="menu__kartu">
                <div className="menu__foto">
                  {/* Gambar "m.nama" (dari m.foto) */}
                  <img src={m.foto} alt={m.nama} />
                  {/* Tombol ikon favorit (hati), saat diklik: ikon hati, simpan/hapus menu dari favorit */}
                  <button type="button" className={`menu__suka${favorit.includes(m.nama) ? " menu__suka--aktif" : ""}`}
                    aria-pressed={favorit.includes(m.nama)}
                    aria-label={favorit.includes(m.nama) ? `Hapus ${m.nama} dari favorit` : `Simpan ${m.nama} ke favorit`}
                    onClick={() => tombolFavorit(m.nama)}>
                    <Ikon nama="hati" />
                  </button>
                  {/* Tautan ke halaman lain ikon bintang, menuju /produk/${slug(m.nama)}/ulasan, gaya: .menu__rating */}
                  <Link to={`/produk/${slug(m.nama)}/ulasan`} state={{ dari: "beranda" }} className="menu__rating" title="Lihat rating & ulasan"><Ikon nama="bintang" />{ratingMenu(m.nama).teks} ({ratingMenu(m.nama).total})</Link>
                </div>
                {/* Judul kecil (isinya: miring(m.nama)) */}
                <h3>{miring(m.nama)}</h3>
                <p>{miring(m.deskripsi)}</p>
                <div className="menu__bawah">
                  <div><small>Harga</small><strong>{m.mulai && "Mulai "}{rupiah(m.harga)}{m.satuan && <em className="menu__satuan"> {m.satuan}</em>}</strong></div>
                  {/* Tombol "Tambah", saat diklik: jalankan bukaDetail */}
                  <button type="button" onClick={() => bukaDetail(m.nama)}>
                    <Ikon nama="keranjang" /> Tambah
                  </button>
                </div>
              </article>
            ))}
            {/* Muncul hanya kalau: menuTampil.length === 0 */}
            {menuTampil.length === 0 && <p className="menu__kosong">Menu tidak ditemukan.</p>}
          </div>
        </section>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
    </div>
  );
}
