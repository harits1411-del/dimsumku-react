// ===== Produk (Katalog) — SUDAH LOGIN =====
// Alamat: /produk
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanProdukBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Produk (Katalog): semua menu per bagian (Dimsum, Siomay/Cilok/Tahu Aci, Beku), tab kategori, urutkan, pencarian.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanProduk.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanProdukSudahLogin.css (di folder yang sama).
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { slug } from "../Bersama/dataDetail.js";
import { ratingMenu } from "../../utils/ulasanUmum.js";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { menu, rupiah } from "../Bersama/dataMenu.js";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { ambilSesi } from "../../utils/akunDemo.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanProduk.css";
import "./HalamanProdukSudahLogin.css";

import { miring } from "../../utils/miring.jsx";
// ===== Isi katalog (teks sesuai desain Figma "Halaman Produk") =====
// label: tulisan kecil di atas harga.  satuan: tulisan kecil di belakang harga.
const katalog = {
  "Dimsum Mentai": { rating: "4.9", label: "Harga Porsi",
    deskripsi: "Dimsum lembut dengan isian ayam yang gurih dan berair, disajikan dengan saus mentai lembut yang memiliki perpaduan rasa gurih, sedikit pedas." },
  "Platter Mentai": { rating: "5.0", label: "Harga Porsi",
    deskripsi: "Dimsum lezat yang disajikan dengan saus mentai yang lembut dan gurih di atasnya. Memiliki perpaduan rasa yang nikmat dengan tekstur dimsum yang lembut serta tampilan yang menggugah selera." },
  "Single Moza": { rating: "4.8", label: "Harga Porsi",
    deskripsi: "Dimsum dengan tekstur lembut dan cita rasa gurih, disajikan dengan taburan keju mozzarella yang meleleh di atasnya. Perpaduan rasa gurih dan lembut yang lezat, cocok dinikmati sebagai camilan favorit kapan saja." },
  "Dimsum Beku": { rating: "4.9", label: "Harga Porsi",
    deskripsi: "Dimsum Beku dengan isian ayam pilihan yang gurih dan lezat. Praktis disimpan dan siap dimasak kapan saja." },
  "Dimsum Ori": { rating: "4.8", label: "Harga Satuan",
    deskripsi: "Nikmati kelezatan Dimsum Ori resep orisinal dengan isian ayam yang gurih dan tekstur lembut di setiap gigitan." },
  "Siomay Lengkap": { rating: "4.9", label: "Harga Porsi",
    deskripsi: "Siomay ikan tenggiri lembut, tahu, telur, kol, dan kentang dengan siraman bumbu kacang gurih mantap." },
  "Cilok Kuah Pedas": { rating: "4.8", label: "Pilihan Harga",
    deskripsi: "Cilok kenyal dengan kuah pedas gurih yang kaya rasa. Perpaduan bumbu pilihan dan sensasi pedas yang nikmat di setiap suapan." },
  "Cilok Kuah Baso": { rating: "4.7", label: "Pilihan Harga",
    deskripsi: "Cilok bertekstur kenyal yang disajikan dengan kuah hangat dan cita rasa khas. Perpaduan cilok dan kuah yang nikmat." },
  "Cilok Sambal Kacang": { rating: "4.8", label: "Pilihan Harga",
    deskripsi: "Camilan lezat dengan tekstur kenyal yang disajikan bersama bumbu kacang kental, gurih, dan kaya rasa." },
  "Tahu Aci Geprek": { rating: "4.7", label: "Pilihan Harga",
    deskripsi: "Tahu aci goreng renyah kenyal dengan lumuran sambal geprek bawang pedas mantap dan segar." },
};

const URUTAN_DIMSUM = ["Dimsum Mentai", "Platter Mentai", "Single Moza", "Dimsum Beku", "Dimsum Ori"];
const URUTAN_SIOMAY = ["Siomay Lengkap", "Cilok Kuah Pedas", "Cilok Kuah Baso", "Cilok Sambal Kacang", "Tahu Aci Geprek"];

// Fungsi: ambil data satu produk (foto, harga, rating) berdasarkan nama.
const produk = (nama) => {
  const m = menu.find((x) => x.nama === nama);
  return { ...m, ...katalog[nama] };
};

const bagian = [
  { id: "dimsum", judul: "Menu Dimsum", sub: "Dimsum ayam kukus, ada yang pakai mentai dibakar dan keju.",
    catatan: "menu", ikon: "kukus", titik: "oranye", isi: URUTAN_DIMSUM.map(produk) },
  { id: "siomay", judul: "Siomay, Cilok & Tahu Aci", sub: "Siomay Bandung, aneka cilok, dan tahu aci yang kenyal.",
    catatan: "menu", ikon: "garpu", titik: "cokelat", isi: URUTAN_SIOMAY.map(produk) },
];

const tab = [
  { id: "semua", label: "Semua Menu" },
  { id: "dimsum", label: "Menu Dimsum" },
  { id: "siomay", label: "Siomay, Cilok & Tahu Aci" },
  { id: "frozen", label: "Paket Beku & Praktis" },
];

const urutan = [
  { id: "populer", label: "Paling Populer" },
  { id: "rating", label: "Rating Tertinggi" },
  { id: "murah", label: "Harga Terendah" },
  { id: "mahal", label: "Harga Tertinggi" },
];

/** Ikon khusus halaman produk. */
function Ikon({ nama }) {
  const jalur = {
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    garpu: <><path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10" /><path d="M17 3c-2 0-3 2-3 5s1 4 3 4v9" /></>,
    api: <path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8a7 7 0 0 0 7 7Z" />,
    halal: <><path d="M12 2.5 14.6 5l3.5-.4.4 3.5L21 10.7 19.6 14l.6 3.5-3.4 1L15 21.5l-3-1.6-3 1.6-1.8-3.1-3.4-1 .6-3.5L3 10.7l2.5-2.6.4-3.5 3.5.4Z" /><path d="m8.5 12 2.3 2.3L15.5 9.7" /></>,
    urut: <path d="M4 6h16M4 12h11M4 18h6" />,
    bawah: <path d="m6 9 6 6 6-6" />,
    cek: <path d="m5 12 4.5 4.5L19 7" />,
    tambah: <path d="M12 5v14M5 12h14" />,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    kotak: <><path d="M4 8h16v12H4Z" /><path d="M4 8l2-4h12l2 4M10 12h4" /></>,
    motor: <><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M9 17h6l-2-7h-3M15 7h3l2 5" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Dropdown urutkan buatan sendiri (menu bawaan browser tidak bisa dibuat membulat & lembut). */
function PilihUrut({ nilai, onUbah }) {
  // Data: true = daftar/jendela sedang terbuka.
  const [buka, setBuka] = useState(false);
  // Data: pilihan yang sedang disorot (mouse/keyboard).
  const [sorot, setSorot] = useState(0);
  const wadah = useRef(null);
  const kini = urutan.find((u) => u.id === nilai) || urutan[0];

  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    if (!buka) return undefined;
    setSorot(Math.max(0, urutan.findIndex((u) => u.id === nilai)));
    // Fungsi: menutup daftar pilihan saat klik di luar.
    const luar = (e) => { if (!wadah.current?.contains(e.target)) setBuka(false); };
    document.addEventListener("pointerdown", luar);
    return () => document.removeEventListener("pointerdown", luar);
  }, [buka, nilai]);

  // Fungsi: pilih cara urut lalu tutup daftar.
  const pilih = (id) => { onUbah(id); setBuka(false); };
  // Fungsi: atur daftar urutan dengan keyboard (panah, Enter, Esc).
  const tombol = (e) => {
    if (e.key === "Escape") return setBuka(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!buka) return setBuka(true);
      setSorot((i) => (i + (e.key === "ArrowDown" ? 1 : urutan.length - 1)) % urutan.length);
    }
    if ((e.key === "Enter" || e.key === " ") && buka) { e.preventDefault(); pilih(urutan[sorot].id); }
  };

  return (
    <div className="produk__urut-pilih" ref={wadah}>
      {/* Tombol ikon bawah (isinya: kini.label), saat diklik: buka/tutup (daftar/jendela sedang terbuka) */}
      <button type="button" className={`produk__urut-tombol${buka ? " buka" : ""}`} aria-haspopup="listbox" aria-expanded={buka}
        onClick={() => setBuka((b) => !b)} onKeyDown={tombol}>
        {kini.label}<Ikon nama="bawah" />
      </button>
      {/* Muncul hanya kalau: buka */}
      {buka && (
        <ul className="produk__urut-menu" role="listbox" aria-label="Urutkan menu">
          {/* Diulang untuk setiap isi urutan (satu tampilan per u) */}
          {urutan.map((u, i) => (
            <li key={u.id} role="option" aria-selected={u.id === nilai}
              className={`${u.id === nilai ? "pilih" : ""}${i === sorot ? " sorot" : ""}`}
              onPointerEnter={() => setSorot(i)} onClick={() => pilih(u.id)}>
              {/* Muncul hanya kalau: u.label}{u.id === nilai */}
              {u.label}{u.id === nilai && <Ikon nama="cek" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Halaman Produk / Katalog Menu (dipakai untuk pengguna sudah login & belum login). */
export default function HalamanProdukSudahLogin() {
  const [pengguna] = useState(() => ambilSesi()); // null = belum login
  // Data: kategori produk yang dipilih.
  const [pilihTab, setPilihTab] = useState("semua");
  // Data: cara mengurutkan daftar.
  const [urut, setUrut] = useState("populer");
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);

  // Buka halaman selalu dari paling atas.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Otomatis: pesan hilang sendiri setelah 2.5 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2500);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();

  // Hitungan: kata pencarian yang sudah dirapikan (huruf kecil).
  const kataKunci = cari.trim().toLowerCase();
  // Fungsi: cek produk cocok dengan kata pencarian.
  const cocok = (p) => !kataKunci || p.nama.toLowerCase().includes(kataKunci);
  // Fungsi: cek produk termasuk kategori yang dipilih.
  const sesuaiTab = (b, p) =>
    pilihTab === "semua" || pilihTab === b.id || (pilihTab === "frozen" && p.grup.includes("frozen"));
  // Fungsi: urutkan daftar produk sesuai pilihan urut.
  const susun = (daftar) => {
    const d = [...daftar];
    if (urut === "rating") d.sort((a, b) => ratingMenu(b.nama).rata - ratingMenu(a.nama).rata);
    if (urut === "murah") d.sort((a, b) => a.harga - b.harga);
    if (urut === "mahal") d.sort((a, b) => b.harga - a.harga);
    return d;
  };

  // Fungsi: hitung jumlah produk per kategori (angka di tab).
  const jumlahTab = (id) =>
    bagian.reduce((n, b) => n + b.isi.filter((p) => id === "semua" || id === b.id || (id === "frozen" && p.grup.includes("frozen"))).length, 0);

  // Hitungan: daftar yang ditampilkan setelah disaring.
  const tampil = bagian
    .map((b) => ({ ...b, isi: susun(b.isi.filter((p) => sesuaiTab(b, p) && cocok(p))) }))
    .filter((b) => b.isi.length > 0);

  return (
    <div className={`beranda produk${" beranda--login"}`}>
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="produk" pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main>
        {/* ===== Judul katalog ===== */}
        <section className="produk__atas">
          {/* Kotak "Semua menu Dimi dalam satu halaman. Harga sudah termasuk bumbu", gaya: .produk__wadah */}
          <div className="produk__wadah">
            {/* Kotak "Semua menu Dimi dalam satu halaman. Harga sudah termasuk bumbu", gaya: .produk__judul-baris */}
            <div className="produk__judul-baris">
              <div>
                {/* Judul besar halaman */}
                <h1>Katalog Menu &amp; Produk Dimi</h1>
                <p>Semua menu Dimi dalam satu halaman. Harga sudah termasuk bumbu.</p>
              </div>
            </div>

            <div className="produk__filter">
              <div className="produk__tab" role="tablist">
                {/* Diulang untuk setiap isi tab (satu tampilan per t) */}
                {tab.map((t) => (
                  <button key={t.id} type="button" role="tab" aria-selected={pilihTab === t.id}
                    className={pilihTab === t.id ? "aktif" : ""} onClick={() => setPilihTab(t.id)}>
                    {miring(t.label)}<em>{jumlahTab(t.id)}</em>
                  </button>
                ))}
              </div>
              <div className="produk__urut">
                <Ikon nama="urut" /><span>Urutkan</span>
                {/* Bagian PilihUrut */}
                <PilihUrut nilai={urut} onUbah={setUrut} />
              </div>
            </div>
          </div>
        </section>

        {/* ===== Daftar produk per bagian ===== */}
        <div className="produk__wadah produk__isi">
          {/* Muncul hanya kalau: kataKunci */}
          {kataKunci && (
            <p className="produk__hasil">
              Hasil pencarian “{cari}” — {tampil.reduce((n, b) => n + b.isi.length, 0)} menu.{" "}
              <button type="button" onClick={() => setCari("")}>Hapus pencarian</button>
            </p>
          )}

          {tampil.map((b) => (
            <section key={b.id} className="produk__bagian">
              <div className="produk__kepala">
                <div>
                  {/* Judul bagian */}
                  <h2><i className={`produk__titik produk__titik--${b.titik}`} />{miring(b.judul)}</h2>
                  <p>{miring(b.sub)}</p>
                </div>
                <span className="produk__catatan"><Ikon nama={b.ikon} />{b.isi.length} {miring(b.catatan)}</span>
              </div>

              <div className="produk__grid">
                {/* Diulang untuk setiap isi b.isi (satu tampilan per p) */}
                {b.isi.map((p) => (
                  <article key={p.nama} className="produk__kartu">
                    {/* Tautan ke halaman lain, menuju /produk/${slug(p.nama)}, gaya: .produk__foto-link */}
                    <Link to={`/produk/${slug(p.nama)}`} className="produk__foto-link"><img src={p.foto} alt={p.nama} /></Link>
                    <div className="produk__info">
                      <div className="produk__nama">
                        {/* Judul kecil */}
                        <h3><Link to={`/produk/${slug(p.nama)}`}>{miring(p.nama)}</Link></h3>
                        {/* Tautan ke halaman lain ikon bintang, menuju /produk/${slug(p.nama)}/ulasan, gaya: .produk__rating */}
                        <Link to={`/produk/${slug(p.nama)}/ulasan`} state={{ dari: "produk" }} className="produk__rating" title="Lihat rating & ulasan"><Ikon nama="bintang" />{ratingMenu(p.nama).teks}</Link>
                      </div>
                      <p>{miring(p.deskripsi)}</p>
                      <div className="produk__bawah">
                        <div>
                          <small>{miring(p.label)}</small>
                          <strong>{rupiah(p.harga)}{p.satuan && <em> {p.satuan}</em>}</strong>
                        </div>
                        {/* Tautan ke halaman lain "Tambahkan", menuju /produk/${slug(p.nama)}, gaya: .produk__tambah */}
                        <Link to={`/produk/${slug(p.nama)}`} className="produk__tambah"><Ikon nama="tambah" />Tambahkan</Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}

          {tampil.length === 0 && <p className="produk__kosong">Menu tidak ditemukan.</p>}
        </div>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}
