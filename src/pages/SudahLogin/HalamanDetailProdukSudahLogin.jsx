// ===== Detail Produk — SUDAH LOGIN =====
// Alamat: /produk/:slug
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanDetailProdukBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Detail Produk: galeri foto, pilihan pedas/bumbu/topping, jumlah, tombol Tambah & Beli Langsung, info produk, rekomendasi, ulasan.
// • Isi keterangan tiap produk ada di Bersama/dataDetail.js.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanDetailProduk.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanDetailProdukSudahLogin.css (di folder yang sama).
import { Fragment, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { rupiah } from "../Bersama/dataMenu.js";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { ambilSesi } from "../../utils/akunDemo.js";
import { ambilFavorit, ubahFavorit } from "../../utils/favoritDemo.js";
import { ambilKeranjang, jumlahKeranjang, tambahKeranjang } from "../../utils/keranjangDemo.js";
import { BATAS_KILAT, ikutKilatHariIni, sisaKilat } from "../../utils/promoKilatDemo.js";
import { kunciHari } from "../Bersama/dataPromo.js";
import { menu as menuBeranda } from "../Bersama/dataMenu.js";
// Fungsi: cari data menu (foto, harga) berdasarkan nama.
const cariMenuBeranda = (nama) => menuBeranda.find((m) => m.nama === nama);
import { ambilDetail, slug } from "../Bersama/dataDetail.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanDetailProduk.css";
import "./HalamanDetailProdukSudahLogin.css";

import { miring } from "../../utils/miring.jsx";
import FotoUlasan from "../../components/FotoUlasan/FotoUlasan.jsx";
import { ringkasRating, semuaUlasanUmum } from "../../utils/ulasanUmum.js";
/** Ikon garis untuk halaman detail. */
function Ikon({ nama }) {
  const jalur = {
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    kanan: <path d="m9 6 6 6-6 6" />,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    lencana: <><path d="M12 2.5 14.6 5l3.5-.4.4 3.5L21 10.7 19.6 14l.6 3.5-3.4 1L15 21.5l-3-1.6-3 1.6-1.8-3.1-3.4-1 .6-3.5L3 10.7l2.5-2.6.4-3.5 3.5.4Z" /><path d="m8.5 12 2.3 2.3L15.5 9.7" /></>,
    perisai: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="M12 8v6M9 11h6" /></>,
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    salju: <><path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9" /></>,
    siram: <><path d="M4 12h16a8 8 0 0 1-16 0Z" /><path d="M8 3v5M12 3v5M16 3v5" /></>,
    cup: <><path d="M5 8h14l-1.5 12h-11Z" /><path d="M4 8l1-3h14l1 3M10 12h4" /></>,
    centang: <><circle cx="12" cy="12" r="9" /><path d="m8 12.2 2.7 2.7L16 9.6" /></>,
    keranjang: <><path d="M3 9h18l-2 11H5Z" /><path d="m8 9 4-6 4 6M9 13v4M15 13v4" /></>,
    hati: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
    minus: <path d="M5 12h14" />,
    plus: <path d="M12 5v14M5 12h14" />,
    bahan: <><path d="M8 3h8l-1 4H9Z" /><path d="M9 7c-3 2-4 5-4 8a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5c0-3-1-6-4-8" /></>,
    jam: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M10 2h4" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

const ASAL = {
  beranda: { label: "Beranda", ke: "/beranda", kembali: "Kembali ke Beranda" },
  produk: { label: "Produk", ke: "/produk", kembali: "Kembali ke Menu" },
  promo: { label: "Promo", ke: "/promo", kembali: "Kembali ke Promo" },
};

/** Teks dengan **tebal**. */
const Tebal = ({ teks }) => teks.split("**").map((t, i) => (i % 2 ? <strong key={i}>{miring(t)}</strong> : <Fragment key={i}>{miring(t)}</Fragment>));

// Fungsi: ambil huruf depan nama ("Nadia Putri" → "NP") untuk foto profil bulat.
const inisial = (nama) => nama.split(" ").map((k) => k[0]).slice(0, 2).join("").toUpperCase();

/** Halaman Detail Produk (/produk/:slug) — untuk pengguna sudah login & belum login. */
export default function HalamanDetailProdukSudahLogin() {
  const { slug: s } = useParams();
  const navigate = useNavigate();
  // Harga flash sale dikirim dari halaman Promo: { harga, diskon }.
  const lokasi = useLocation();
  const promo = lokasi.state?.promo;
  // Halaman asal (Beranda / Produk / Promo) → menu yang menyala, breadcrumb & tombol kembali.
  const asal = ASAL[lokasi.state?.dari] ? lokasi.state.dari : "produk";
  const { label: labelAsal, ke: keAsal, kembali: teksKembali } = ASAL[asal];
  // Hitungan: data produk yang dibuka.
  const produk = ambilDetail(s);
  const [pengguna] = useState(() => ambilSesi());
  const [ulasanUmum] = useState(semuaUlasanUmum);
  // Ulasan & rating menu ini diambil dari sumber yang sama dengan halaman /ulasan.
  const ulasanMenu = ulasanUmum.filter((u) => u.produk.slug === s);
  const ratingIni = ringkasRating(ulasanMenu);
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang, setKeranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);

  // Pilihan pembeli (diatur ulang setiap ganti produk).
  const [foto, setFoto] = useState(0);
  // Data: pilihan yang dipilih (tingkat pedas, bumbu, ...).
  const [pilihan, setPilihan] = useState({});
  // Data: topping tambahan yang dicentang.
  const [topping, setTopping] = useState([]);
  // Data: catatan untuk dapur.
  const [catatan, setCatatan] = useState("");
  // Data: jumlah porsi yang mau dipesan.
  const [jumlah, setJumlah] = useState(1);
  // Data: daftar nama menu yang disimpan sebagai favorit.
  const [favorit, setFavorit] = useState(() => (ambilFavorit(pengguna.email)));

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => {
    window.scrollTo(0, 0);
    setFoto(0);
    setPilihan({});
    setTopping([]);
    setCatatan("");
    setJumlah(1);
  }, [s]);

  // Otomatis: pesan hilang sendiri setelah 2.5 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2500);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();

  if (!produk) {
    return (
      <div className="beranda detail">
        {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
        <HeaderDimi aktif={asal} pengguna={pengguna} cari={cari} onCari={setCari}
          keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />
        {/* Kotak "Menu tidak ditemukan", gaya: .detail__hilang */}
        <div className="detail__hilang">
          {/* Judul besar halaman "Menu tidak ditemukan" */}
          <h1>Menu tidak ditemukan</h1>
          <p>Menu yang kamu cari mungkin sudah tidak tersedia.</p>
          {/* Tautan ke halaman lain "Lihat Semua Menu", menuju /produk, gaya: .detail__tombol-utama */}
          <Link to="/produk" className="detail__tombol-utama">Lihat Semua Menu</Link>
        </div>
      </div>
    );
  }

  // Pilihan wajib: default pilihan pertama.
  const pilih = (i) => pilihan[i] ?? 0;
  const tambahanOpsi = produk.opsi.reduce((n, o, i) => n + (o.pilihan[pilih(i)].tambahan || 0), 0);
  const tambahanTopping = topping.reduce((n, i) => n + produk.topping[i].harga, 0);
  // Promo Kilat: harga promo hanya berlaku kalau menu ini ikut Promo Kilat hari ini DAN jatah akun masih ada (maks. 2 porsi/hari).
  const kilatHariIni = Boolean(promo) && ikutKilatHariIni(produk.nama);
  const sisaJatah = kilatHariIni ? sisaKilat(ambilKeranjang()) : 0;
  const promoAktif = kilatHariIni && sisaJatah > 0;
  const hargaDasar = promoAktif ? promo.harga : produk.harga;
  // Harga normal (tanpa promo), disimpan di keranjang untuk jaga-jaga promo berakhir.
  const hargaNormalSatu = produk.harga + tambahanOpsi + tambahanTopping;
  const hargaSatu = hargaDasar + tambahanOpsi + tambahanTopping;
  // Hitungan: total yang harus dibayar (setelah potongan).
  const total = hargaSatu * jumlah;
  const suka = favorit.includes(produk.nama);

  // Fungsi: tombol "Tambah" / "Beli Langsung", masukkan ke keranjang.
  const masukKeranjang = (beli) =>
    perluMasuk(`Untuk ${beli ? "membeli" : "menambahkan"} ${produk.nama},`, () => {
      // Promo Kilat: jumlah tidak boleh melebihi sisa jatah hari ini.
      if (promoAktif && jumlah > sisaJatah) return setPesan(`Promo Kilat maks. ${BATAS_KILAT} porsi per hari. Sisa jatahmu ${sisaJatah} porsi.`);
      const opsiTeks = [
        ...produk.opsi.map((o, i) => o.pilihan[pilih(i)].nama),
        ...topping.map((i) => produk.topping[i].nama),
      ].join(" • ");
      setKeranjang(tambahKeranjang(jumlah, {
        nama: produk.nama, foto: produk.foto, harga: hargaSatu, opsi: opsiTeks, catatan: catatan.trim(),
        ...(promoAktif ? { kilat: kunciHari(), hargaNormal: hargaNormalSatu } : {}),
      }));
      navigate(beli ? "/keranjang" : "/keranjang/status", { state: { baru: true } });
    });

  // Fungsi: tambah menu rekomendasi ke keranjang.
  const tambahRekomendasi = (nama) =>
    perluMasuk(`Untuk menambahkan ${nama} ke keranjang,`, () => {
      const m = cariMenuBeranda(nama);
      setKeranjang(tambahKeranjang(1, { nama, foto: m?.foto, harga: m?.harga || 0 }));
      setPesan(`${nama} ditambahkan ke keranjang.`);
    });

  // Fungsi: tombol hati, simpan/hapus dari favorit.
  const ubahSuka = () =>
    perluMasuk("Untuk menyimpan menu favorit,", () => {
      setFavorit(ubahFavorit(pengguna.email, produk.nama));
      setPesan(suka ? `${produk.nama} dihapus dari Menu Favorit.` : `${produk.nama} disimpan ke Menu Favorit.`);
    });

  const kartuInfo = [
    { ikon: "bahan", judul: "Bahan", isi: produk.info.komposisi },
    { ikon: "salju", judul: "Penyimpanan", isi: produk.info.simpan },
    { ikon: "jam", judul: "Waktu siap", isi: produk.info.saji },
  ];

  return (
    <div className={`beranda detail${" beranda--login"}`}>
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif={asal} pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="detail__wadah">
        {/* Kotak, gaya: .detail__remah */}
        <div className="detail__remah">
          {/* Tautan ke halaman lain ikon kembali (panah kiri), menuju keAsal, gaya: .detail__kembali */}
          <Link to={keAsal} className="detail__kembali"><Ikon nama="kiri" />{teksKembali}</Link>
        </div>

        {/* ===== Atas: galeri + pemesanan ===== */}
        <div className="detail__atas">
          {/* Kotak, gaya: .detail__kiri */}
          <div className="detail__kiri">
            {/* Kotak, gaya: .detail__foto-utama */}
            <div className="detail__foto-utama">
              {/* Gambar "produk.nama" */}
              <img key={foto} src={foto === 0 ? produk.foto : produk.galeri[foto - 1].foto} alt={produk.nama} />
            </div>
            {/* Kotak, gaya: .detail__galeri */}
            <div className="detail__galeri">
              {/* Diulang untuk setiap isi produk.galeri (satu tampilan per g) */}
              {produk.galeri.map((g, i) => (
                <button key={g.label} type="button" className={foto === i + 1 ? "aktif" : ""}
                  aria-label={`Lihat foto ${g.label}`} onClick={() => setFoto(foto === i + 1 ? 0 : i + 1)}>
                  {/* Gambar (dari g.foto) */}
                  <img src={g.foto} alt="" />
                  <span>{miring(g.label)}</span>
                </button>
              ))}
            </div>

            {/* Ulasan khusus menu ini (2 ulasan) */}
            {ulasanMenu.length > 0 && (
              <section className="detail__kartu-ulasan">
                <div className="detail__kartu-ulasan-kepala">
                  {/* Judul bagian "Ulasan" */}
                  <h2>Ulasan {miring(produk.nama)}</h2>
                  {/* Tautan ke halaman lain ikon bintang, menuju /produk/${s}/ulasan, gaya: .detail__ke-rating-kecil */}
                  <Link to={`/produk/${s}/ulasan`} state={{ dari: asal }} className="detail__ke-rating-kecil" title="Lihat semua penilaian"><Ikon nama="bintang" />{ratingIni.teks} <Ikon nama="kanan" /></Link>
                </div>
                {/* Diulang untuk setiap isi ulasanMenu.slice(0, 3) (satu tampilan per u) */}
                {ulasanMenu.slice(0, 3).map((u) => (
                  <article key={u.id} className="detail__ulasan-mini">
                    <span translate="no" className="detail__inisial">{inisial(u.nama)}</span>
                    <div>
                      <div className="detail__ulasan-mini-atas">
                        <strong>{miring(u.nama)}</strong>
                        <span className="detail__bintang" aria-label={`${u.bintang} bintang`}>
                          {[0, 1, 2, 3, 4].map((i) => (
                            <span key={i} className={i < u.bintang ? "" : "detail__bintang-kosong"}><Ikon nama="bintang" /></span>
                          ))}
                        </span>
                      </div>
                      <small>{u.waktu}</small>
                      <p>“{miring(u.isi)}”</p>
                      {/* Foto-foto ulasan pembeli */}
                      <FotoUlasan foto={u.foto} judul={`${u.nama} · ${produk.nama}`} kecil />
                    </div>
                  </article>
                ))}
              </section>
            )}
          </div>

          <div className="detail__kanan">
            {/* Bagian halaman "· ulasan", gaya: .detail__kotak */}
            <section className="detail__kotak detail__panel">
              <div className="detail__ringkas">
              <span className="detail__tag">{produk.tag}</span>
              <p className="detail__nilai">
                {/* Tautan ke halaman lain "· ulasan", menuju /produk/${s}/ulasan, gaya: .detail__ke-rating */}
                <Link to={`/produk/${s}/ulasan`} state={{ dari: asal }} className="detail__ke-rating" title="Lihat penilaian & ulasan">
                  <Ikon nama="bintang" /><strong>{ratingIni.teks}</strong> · {ratingIni.total} ulasan
                </Link>
              </p>
              {/* Judul besar halaman (isinya: miring(produk.nama)) */}
              <h1>{miring(produk.nama)}</h1>
              <p className="detail__harga">
                {rupiah(hargaDasar)} <span>{produk.satuan}</span>
                {/* Muncul hanya kalau: harga Promo Kilat sedang berlaku */}
                {promoAktif && <><s>{rupiah(produk.harga)}</s><em>Promo Kilat -{promo.diskon}%</em></>}
              </p>
              {/* Keterangan jatah Promo Kilat (maks. 2 porsi per akun per hari) */}
              {kilatHariIni && (
                <p className={`detail__kilat-info${promoAktif ? "" : " detail__kilat-info--habis"}`}>
                  {promoAktif
                    ? <>Promo Kilat maks. <b>{BATAS_KILAT} porsi</b> per akun per hari · sisa jatahmu <b>{sisaJatah} porsi</b></>
                    : <>Jatah Promo Kilat hari ini sudah habis (maks. {BATAS_KILAT} porsi). Menu ini memakai harga normal.</>}
                </p>
              )}
              <p className="detail__deskripsi">{miring(produk.deskripsiPanjang)}</p>
              </div>

              {produk.opsi.map((o, i) => (
                <div key={o.judul} className="detail__opsi">
                  <div className="detail__opsi-kepala">
                    {/* Judul bagian (isinya: miring(o.judul)) */}
                    <h2>{miring(o.judul)}</h2>
                    <span className="detail__wajib">Wajib</span>
                  </div>
                  <div className={`detail__pilihan detail__pilihan--${o.kolom}`} role="radiogroup" aria-label={o.judul}>
                    {/* Diulang untuk setiap isi o.pilihan (satu tampilan per p) */}
                    {o.pilihan.map((p, j) => (
                      <button key={p.nama} type="button" role="radio" aria-checked={pilih(i) === j}
                        className={pilih(i) === j ? "aktif" : ""}
                        onClick={() => setPilihan({ ...pilihan, [i]: j })}>
                        {/* Muncul hanya kalau: p.ikon */}
                        {p.ikon && <Ikon nama={p.ikon} />}
                        <span><strong>{miring(p.nama)}</strong><small>{miring(p.sub)}</small></span>
                        {/* Muncul hanya kalau: p.ikon && pilih(i) === j */}
                        {p.ikon && pilih(i) === j && <span className="detail__centang"><Ikon nama="centang" /></span>}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="detail__opsi">
                <div className="detail__opsi-kepala">
                  {/* Judul bagian "Pilihan tambahan" */}
                  <h2>Pilihan tambahan</h2>
                  <span className="detail__opsional">Opsional</span>
                </div>
                <div className="detail__topping">
                  {/* Diulang untuk setiap isi produk.topping (satu tampilan per t) */}
                  {produk.topping.map((t, i) => (
                    <label key={t.nama} className={topping.includes(i) ? "aktif" : ""}>
                      {/* Kolom isian, isinya disimpan saat diketik */}
                      <input type="checkbox" checked={topping.includes(i)}
                        onChange={() => setTopping(topping.includes(i) ? topping.filter((x) => x !== i) : [...topping, i])} />
                      <span><strong>{miring(t.nama)}</strong><small>{miring(t.sub)}</small></span>
                      <em>+{rupiah(t.harga)}</em>
                    </label>
                  ))}
                </div>
              </div>

              <label className="detail__catatan">
                <span>Catatan untuk dapur <small>(opsional)</small></span>
                {/* Kolom isian, isinya disimpan saat diketik */}
                <input type="text" maxLength={120} placeholder="Contoh: saus dipisah, tanpa sendok"
                  value={catatan} onChange={(e) => setCatatan(e.target.value)} />
              </label>

              <div className="detail__aksi">
                <div className="detail__jumlah">
                  {/* Tombol ikon kurangi (-), saat diklik: ubah jumlah porsi yang mau dipesan */}
                  <button type="button" aria-label="Kurangi" disabled={jumlah <= 1} onClick={() => setJumlah(jumlah - 1)}><Ikon nama="minus" /></button>
                  <span aria-live="polite">{jumlah}</span>
                  {/* Tombol ikon tambah (+), saat diklik: ubah jumlah porsi yang mau dipesan */}
                  <button type="button" aria-label="Tambah" disabled={jumlah >= (promoAktif ? sisaJatah : 20)} onClick={() => setJumlah(jumlah + 1)}><Ikon nama="plus" /></button>
                </div>
                {/* Tombol "Tambah •", saat diklik: tombol "Tambah" / "Beli Langsung", masukkan ke keranjang, gaya: .detail__tombol-utama */}
                <button type="button" className="detail__tombol-utama" onClick={() => masukKeranjang(false)}>
                  <Ikon nama="keranjang" /> Tambah • {rupiah(total)}
                </button>
                {/* Tombol "Beli Langsung", saat diklik: tombol "Tambah" / "Beli Langsung", masukkan ke keranjang, gaya: .detail__tombol-gelap */}
                <button type="button" className="detail__tombol-gelap" onClick={() => masukKeranjang(true)}>Beli Langsung</button>
                {/* Tombol ikon favorit (hati), saat diklik: tombol hati, simpan/hapus dari favorit */}
                <button type="button" className={`detail__suka${suka ? " detail__suka--aktif" : ""}`}
                  aria-pressed={suka} aria-label={suka ? "Hapus dari favorit" : "Simpan ke favorit"} onClick={ubahSuka}>
                  <Ikon nama="hati" />
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* ===== Info produk ===== */}
        <section className="detail__info detail__info--polos">
          {/* Diulang untuk setiap isi kartuInfo (satu tampilan per k) */}
          {kartuInfo.map((k) => (
            <div key={k.judul} className="detail__info-kartu">
              {/* Judul bagian */}
              <h2><Ikon nama={k.ikon} />{miring(k.judul)}</h2>
              <p><Tebal teks={k.isi} /></p>
            </div>
          ))}
        </section>

        {/* ===== Rekomendasi ===== */}
        <section className="detail__bagian">
          {/* Kotak "Cocok dipesan bersama", gaya: .detail__bagian-kepala */}
          <div className="detail__bagian-kepala">
            <div>
              {/* Judul bagian "Cocok dipesan bersama" */}
              <h2>Cocok dipesan bersama</h2>
            </div>
            {/* Tautan ke halaman lain "Lihat Semua Menu", menuju /produk, gaya: .detail__lihat */}
            <Link to="/produk" className="detail__lihat">Lihat Semua Menu <Ikon nama="kanan" /></Link>
          </div>
          {/* Kotak, gaya: .detail__rekomendasi */}
          <div className="detail__rekomendasi">
            {/* Diulang untuk setiap isi produk.rekomendasi (satu tampilan per r) */}
            {produk.rekomendasi.map((r) => (
              <article key={r.nama} className="detail__rek-kartu">
                {/* Tautan ke halaman lain, menuju /produk/${slug(r.nama)}, gaya: .detail__rek-link */}
                <Link to={`/produk/${slug(r.nama)}`} state={{ dari: asal }} className="detail__rek-link">
                  {/* Gambar "r.nama" (dari r.foto) */}
                  <img src={r.foto} alt={r.nama} />
                  {/* Judul kecil (isinya: miring(r.nama)) */}
                  <h3>{miring(r.nama)}</h3>
                  <p>{miring(r.deskripsi)}</p>
                </Link>
                <div className="detail__rek-bawah">
                  <strong>{r.mulai && "Mulai "}{rupiah(r.harga)}{r.satuan && <em> {r.satuan}</em>}</strong>
                  {/* Tombol ikon tambah (+), saat diklik: tambah menu rekomendasi ke keranjang */}
                  <button type="button" aria-label={`Tambah ${r.nama} ke keranjang`} onClick={() => tambahRekomendasi(r.nama)}>
                    <Ikon nama="plus" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ===== Ulasan umum (semua menu) ===== */}
        <section className="detail__bagian">
          {/* Kotak "Ulasan Pembeli Dimi", gaya: .detail__bagian-kepala */}
          <div className="detail__bagian-kepala">
            {/* Judul bagian "Ulasan Pembeli Dimi", gaya: .detail__judul-ulasan */}
            <h2 className="detail__judul-ulasan">Ulasan Pembeli Dimi <span>{ulasanUmum.length} Ulasan · Semua Menu</span></h2>
            {/* Tautan ke halaman lain "Lihat Semua Ulasan", menuju /ulasan, gaya: .detail__lihat */}
            <Link to="/ulasan" state={{ dari: asal }} className="detail__lihat">Lihat Semua Ulasan <Ikon nama="kanan" /></Link>
          </div>
          {/* Kotak "Pembeli Terverifikasi •", gaya: .detail__ulasan */}
          <div className="detail__ulasan">
            {[...ulasanUmum].sort((a, b) => (b.foto?.length > 0) - (a.foto?.length > 0))
              .filter((u, i, a) => a.findIndex((x) => x.produk.slug === u.produk.slug) === i).slice(0, 4).map((u) => (
              <article key={u.id} className="detail__ulasan-kartu">
                <div className="detail__ulasan-kepala">
                  <span translate="no" className="detail__inisial">{inisial(u.nama)}</span>
                  <div><strong>{miring(u.nama)}</strong><small>Pembeli Terverifikasi • {u.waktu}</small></div>
                  <span className="detail__bintang" aria-label={`${u.bintang} bintang`}>
                    {[0, 1, 2, 3, 4].slice(0, u.bintang).map((i) => <Ikon key={i} nama="bintang" />)}
                  </span>
                </div>
                {/* Tautan ke halaman lain, menuju /produk/${u.produk.slug}, gaya: .detail__ulasan-menu */}
                <Link to={`/produk/${u.produk.slug}`} state={{ dari: asal }} className="detail__ulasan-menu">
                  {/* Gambar (dari u.produk.foto) */}
                  <img src={u.produk.foto} alt="" />{miring(u.produk.nama)}
                </Link>
                <p>“{miring(u.isi)}”</p>
                {/* Foto-foto ulasan pembeli */}
                <FotoUlasan foto={u.foto} judul={`${u.nama} · ${u.produk.nama}`} kecil />
              </article>
            ))}
          </div>
        </section>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}
