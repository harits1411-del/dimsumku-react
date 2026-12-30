import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import logoDimi from "../../../assets/images/logo-dimi.png";
import { menu, rupiah } from "../dataMenu.js";
import { slug } from "../dataDetail.js";
import { ratingMenu, ringkasRating, semuaUlasanUmum } from "../../../utils/ulasanUmum.js";
import FotoUlasan from "../../../components/FotoUlasan/FotoUlasan.jsx";
import { miring } from "../../../utils/miring.jsx";
import "../../HalamanSelamatDatang/SelamatDatangLanjut.css";

// ===== Lanjutan landing page (di bawah hero Selamat Datang) =====
// Semua angka (rating, jumlah ulasan, harga) diambil dari data yang sama dengan halaman lain.

const JALUR = {
  kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
  daun: <><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14Z" /><path d="M5 19 13 11" /></>,
  dompet: <><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M16 12.5h2M3 9.5h18" /></>,
  truk: <><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></>,
  pilih: <><path d="M4 5h16M4 12h10M4 19h7" /><path d="m15 17 2 2 4-4" /></>,
  bayar: <><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></>,
  antar: <><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
  bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
  kanan: <path d="M5 12h14M13 6l6 6-6 6" />,
  salin: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  ceklis: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  jam: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  lokasi: <><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
  bantuan: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17.2v.3" /></>,
};
function Ikon({ nama }) {
  return (
    <svg className="sdl__ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

const KEUNGGULAN = [
  { ikon: "kukus", judul: "Dikukus Saat Dipesan", isi: "Tidak ada stok kukusan lama. Dimsum masuk kukusan setelah pesananmu masuk." },
  { ikon: "daun", judul: "Tanpa Pengawet", isi: "Bahan segar setiap hari: ayam, udang, dan ikan tenggiri pilihan." },
  { ikon: "dompet", judul: "Harga Pelajar", isi: "Mulai Rp 3.000 per buah. Bisa beli satuan sesuai uang saku." },
  { ikon: "truk", judul: "Antar Masih Hangat", isi: "Kurir lokal radius 15 km dari Kitchen Singosari, Malang Raya." },
];

const LANGKAH = [
  { ikon: "pilih", judul: "Pilih Menu", isi: "Pilih dimsum, siomay, atau cilok, lalu atur jumlah dan topping." },
  { ikon: "bayar", judul: "Bayar Praktis", isi: "QRIS, e-wallet, transfer bank, atau bayar di tempat (COD)." },
  { ikon: "antar", judul: "Dikukus & Diambil", isi: "Pantau status pesanan sampai siap diambil di Kitchen Sengkaling." },
];

const ANDALAN = ["Siomay Lengkap", "Dimsum Mentai", "Cilok Kuah Pedas", "Cilok Sambal Kacang", "Dimsum Ori", "Platter Mentai"];

/** Bagian muncul pelan saat discroll. */
function Muncul({ as: Tag = "section", className = "", children, ...sisa }) {
  const ref = useRef(null);
  const [tampil, setTampil] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setTampil(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTampil(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`${className} sdl__muncul${tampil ? " sdl__muncul--aktif" : ""}`} {...sisa}>{children}</Tag>;
}

function Bintang({ nilai }) {
  return (
    <span className="sdl__bintang" aria-label={`${nilai} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= Math.round(nilai) ? "isi" : ""}><Ikon nama="bintang" /></span>)}
    </span>
  );
}

const inisial = (n) => n.split(" ").map((k) => k[0]).slice(0, 2).join("").toUpperCase();

export default function SelamatDatangLanjut() {
  const [ulasan] = useState(semuaUlasanUmum);
  const [tersalin, setTersalin] = useState(false);
  const ringkas = ringkasRating(ulasan);
  const andalan = ANDALAN.map((n) => menu.find((m) => m.nama === n)).filter(Boolean);
  // Ulasan pilihan: bintang 4–5, utamakan yang ada fotonya, satu per menu.
  const pilihan = [...ulasan]
    .filter((u) => u.bintang >= 4 && u.isi.length > 40)
    .sort((a, b) => (b.foto?.length > 0) - (a.foto?.length > 0))
    .filter((u, i, a) => a.findIndex((x) => x.produk.slug === u.produk.slug) === i)
    .slice(0, 3);

  const salinKode = async () => {
    try { await navigator.clipboard.writeText("DIMIBARU20"); } catch { /* clipboard tidak tersedia */ }
    setTersalin(true);
    setTimeout(() => setTersalin(false), 2000);
  };

  return (
    <div className="sdl">
      {/* ===== Keunggulan ===== */}
      <Muncul id="keunggulan" className="sdl__bagian sdl__unggul" aria-label="Kenapa Dimi">
        {KEUNGGULAN.map((k) => (
          <div key={k.judul} className="sdl__unggul-item">
            <span className="sdl__lingkar"><Ikon nama={k.ikon} /></span>
            <div><h3>{k.judul}</h3><p>{k.isi}</p></div>
          </div>
        ))}
      </Muncul>

      {/* ===== Menu andalan ===== */}
      <Muncul className="sdl__bagian">
        <div className="sdl__kepala">
          <div>
            <span className="sdl__label">Menu Andalan</span>
            <h2>Paling Sering <em>Dipesan</em></h2>
          </div>
          <Link to="/produk" className="sdl__tautan">Lihat Semua Menu <Ikon nama="kanan" /></Link>
        </div>
        <div className="sdl__menu">
          {andalan.map((m) => {
            const r = ratingMenu(m.nama);
            return (
              <Link key={m.nama} to={`/produk/${slug(m.nama)}`} state={{ dari: "beranda" }} className="sdl__kartu-menu">
                <span className="sdl__foto-menu"><img src={m.foto} alt={m.nama} loading="lazy" /></span>
                <div className="sdl__isi-menu">
                  <span className="sdl__rating"><Ikon nama="bintang" />{r.teks} <small>({r.total} ulasan)</small></span>
                  <h3>{miring(m.nama)}</h3>
                  <p>{miring(m.deskripsi)}</p>
                  <div className="sdl__harga">
                    <b>{rupiah(m.harga)}{m.satuan && <small> {m.satuan}</small>}</b>
                    <span className="sdl__panah" aria-hidden="true"><Ikon nama="kanan" /></span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Muncul>

      {/* ===== Cara pesan ===== */}
      <Muncul className="sdl__bagian sdl__cara">
        <div className="sdl__kepala sdl__kepala--tengah">
          <div>
            <span className="sdl__label">Cara Pesan</span>
            <h2>Tiga Langkah, <em>Langsung Hangat</em></h2>
          </div>
        </div>
        <ol className="sdl__langkah">
          {LANGKAH.map((l, i) => (
            <li key={l.judul}>
              <span className="sdl__nomor">{i + 1}</span>
              <span className="sdl__lingkar sdl__lingkar--besar"><Ikon nama={l.ikon} /></span>
              <h3>{l.judul}</h3>
              <p>{l.isi}</p>
            </li>
          ))}
        </ol>
      </Muncul>

      {/* ===== Ulasan ===== */}
      <Muncul className="sdl__bagian">
        <div className="sdl__kepala">
          <div>
            <span className="sdl__label">Ulasan Pembeli Dimi</span>
            <h2>Kata Mereka yang <em>Sudah Coba</em></h2>
          </div>
          <Link to="/ulasan" className="sdl__tautan">Lihat Semua Ulasan <Ikon nama="kanan" /></Link>
        </div>
        <div className="sdl__ulasan">
          <div className="sdl__ringkas">
            <strong>{ringkas.teks}<small>/5</small></strong>
            <Bintang nilai={ringkas.rata} />
            <p>Dari {ringkas.total} ulasan di {new Set(ulasan.map((u) => u.produk.slug)).size} menu</p>
            <ul>
              {[5, 4, 3, 2, 1].map((b, i) => (
                <li key={b}><span>{b}<Ikon nama="bintang" /></span><i><em style={{ width: `${ringkas.persen[i]}%` }} /></i><small>{ringkas.jumlah[i]}</small></li>
              ))}
            </ul>
          </div>
          {pilihan.map((u) => (
            <article key={u.id} className="sdl__kartu-ulasan">
              <div className="sdl__ulasan-atas">
                <span className="sdl__inisial">{inisial(u.nama)}</span>
                <div><b>{miring(u.nama)}</b><small>{u.waktu}</small></div>
                <Bintang nilai={u.bintang} />
              </div>
              <p>“{miring(u.isi)}”</p>
              <FotoUlasan foto={u.foto} judul={`${u.nama} · ${u.produk.nama}`} kecil />
              <Link to={`/produk/${u.produk.slug}`} state={{ dari: "beranda" }} className="sdl__ulasan-menu">
                <img src={u.produk.foto} alt="" />{miring(u.produk.nama)}
              </Link>
            </article>
          ))}
        </div>
      </Muncul>

      {/* ===== Promo / ajakan ===== */}
      <Muncul className="sdl__bagian">
        <div className="sdl__promo">
          <div>
            <span className="sdl__label sdl__label--terang">Khusus Pengguna Baru</span>
            <h2>Discount 20% untuk <em>pesanan pertamamu</em></h2>
            <p>Daftar akun Dimi, lalu masukkan kode di halaman pembayaran.</p>
          </div>
          <div className="sdl__promo-aksi">
            <button type="button" className="sdl__kode" onClick={salinKode} aria-live="polite">
              <span>DIMIBARU20</span><Ikon nama={tersalin ? "ceklis" : "salin"} />{tersalin ? "Tersalin" : "Salin"}
            </button>
            <Link to="/daftar" className="sdl__tombol">Daftar Sekarang</Link>
          </div>
        </div>
      </Muncul>

      {/* ===== Footer ===== */}
      <footer className="sdl__kaki">
        <div className="sdl__kaki-isi">
          <div className="sdl__kaki-merek">
            <img src={logoDimi} alt="Dimi" />
            <p>Dimsum, siomay, dan cilok kukus segar dari dapur Dimi, Malang Raya.</p>
          </div>
          <nav aria-label="Jelajahi">
            <b>Jelajahi</b>
            <Link to="/beranda">Beranda</Link>
            <Link to="/produk">Menu</Link>
            <Link to="/promo">Promo</Link>
            <Link to="/ulasan">Ulasan Pembeli</Link>
          </nav>
          <nav aria-label="Akun">
            <b>Akun</b>
            <Link to="/masuk">Masuk</Link>
            <Link to="/daftar">Daftar</Link>
            <Link to="/bantuan">Bantuan &amp; FAQ</Link>
          </nav>
          <div className="sdl__kaki-info">
            <b>Info</b>
            <span><Ikon nama="lokasi" />Kitchen Singosari, Malang Raya</span>
            <span><Ikon nama="jam" />CS: 07.00 – 21.00 WIB, setiap hari</span>
            <span><Ikon nama="bantuan" /><Link to="/bantuan">Hubungi kami lewat halaman Bantuan</Link></span>
          </div>
        </div>
        <p className="sdl__hak">© 2026 Dimi · Website demo untuk tugas sekolah</p>
      </footer>
    </div>
  );
}
