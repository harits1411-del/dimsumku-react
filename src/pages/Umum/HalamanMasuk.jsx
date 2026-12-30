// ----- Isi file ini -----
// • Masuk: email/WhatsApp + kata sandi, ingat saya, masuk dengan Google (demo), isi otomatis akun contoh.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanMasuk.css.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import fotoMasuk from "../../assets/images/foto-masuk.jpg";
import PilihAkunDemo, { LogoGoogle } from "../../components/PilihAkunDemo/PilihAkunDemo.jsx";
import { AKUN_CONTOH, cariAkun, mulaiSesi } from "../../utils/akunDemo.js";
import "./HalamanMasuk.css";
import "../../styles/transisiTab.css";

import { miring } from "../../utils/miring.jsx";
import { pindahTab } from "../../utils/pindahTab.js";
const keuntungan = [
  { ikon: "bintang", judul: "Kumpulkan Skor Dimi Rewards", isi: "Tukarkan skor loyalty dengan potongan spesial & menu gratis." },
  { ikon: "kukus", judul: "Pelacakan Pesanan Real-time", isi: "Pantau status pengukusan dapur hingga pesanan siap diambil." },
  { ikon: "lokasi", judul: "Alamat & Repeat Order Instan", isi: "Simpan titik drop alamat favorit untuk checkout kilat 1-klik." },
];

/** Ikon garis sederhana. */
function Ikon({ nama }) {
  const jalur = {
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    api: <path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 2-2 3-3 3 0-2-1-4-3-6 0 4-4 7-4 12a7 7 0 0 0 7 7Z" />,
    segel: <><path d="M12 2.5l2.2 1.6 2.7-.2.9 2.6 2.3 1.4-.7 2.6 1 2.5-2 1.8-.2 2.7-2.7.4-1.7 2.1-2.5-1-2.5 1-1.7-2.1-2.7-.4-.2-2.7-2-1.8 1-2.5-.7-2.6 2.3-1.4.9-2.6 2.7.2Z" fill="currentColor" stroke="none" /><path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="#fff" /></>,
    bintang: <><circle cx="12" cy="12" r="9" /><path d="m12 7.5 1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4Z" fill="currentColor" stroke="none" /></>,
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    lokasi: <><path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
    kilat: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" fill="currentColor" />,
    surat: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    kartu: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6 16a3 3 0 0 1 6 0M14 10h4M14 13h3" /></>,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    mata: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    mataTutup: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
    perisai: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    centang: <path d="m5 12 5 5 9-10" />,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Halaman Masuk ke Akun. */
export default function HalamanMasuk() {
  const navigate = useNavigate();
  const lokasi = useLocation();
  const baruDaftar = lokasi.state?.baruDaftar;
  const sandiDiubah = lokasi.state?.sandiDiubah;
  // Data: email atau nomor WhatsApp yang diketik.
  const [pengenal, setPengenal] = useState(lokasi.state?.email || "");
  // Data: kata sandi yang diketik.
  const [sandi, setSandi] = useState("");
  // Data: true = kata sandi ditampilkan (ikon mata).
  const [lihat, setLihat] = useState(false);
  // Data: centang "Ingat saya".
  const [ingat, setIngat] = useState(false);
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState({});
  // Data: true = jendela pilih akun Google (demo) terbuka.
  const [googleBuka, setGoogleBuka] = useState(false);

  // Fungsi: simpan sesi login lalu masuk ke Beranda.
  const selesai = (akun) => {
    mulaiSesi(akun, ingat);
    navigate("/beranda");
  };

  // Fungsi: tombol "Masuk ke Dimi".
  const kirim = (e) => {
    e.preventDefault();
    const g = {};
    if (!pengenal.trim()) g.pengenal = "Isi surel Google kamu.";
    else if (!/^\S+@\S+\.\S+$/.test(pengenal.trim())) g.pengenal = "Masukkan alamat surel yang benar.";
    if (!sandi) g.sandi = "Isi kata sandi kamu.";
    setGalat(g);
    if (Object.keys(g).length) return;

    const akun = cariAkun(pengenal, sandi);
    if (!akun) {
      setGalat({ umum: "Surel atau kata sandi salah." });
      return;
    }
    selesai(akun);
  };

  // Fungsi: isi otomatis akun contoh demo@dimi.id.
  const pakaiAkunContoh = () => {
    setPengenal(AKUN_CONTOH.email);
    setSandi(AKUN_CONTOH.sandi);
    setGalat({});
  };

  return (
    <main className={`masuk${lokasi.state?.dariTab ? " dari-tab" : ""}`}>
      {/* Kotak "Kembali Ke Selamat Datang", gaya: .masuk__wadah */}
      <div className="masuk__wadah">
        {/* ===== Header ===== */}
        <header className="masuk__header">
          {/* Tautan ke halaman lain ikon kembali (panah kiri), menuju /, gaya: .masuk__merek */}
          <Link to="/" className="masuk__merek">
            {/* Gambar "Dimi" (dari logoDimi), gaya: .masuk__logo */}
            <img className="masuk__logo" src={logoDimi} alt="Dimi" />
          </Link>
          {/* Tautan ke halaman lain "Kembali Ke Selamat Datang", menuju /, gaya: .masuk__kembali */}
          <Link to="/" className="masuk__kembali">
            <Ikon nama="kiri" /> Kembali Ke Selamat Datang
          </Link>
        </header>

        {/* ===== Kartu utama ===== */}
        <section className="masuk__kartu">
          {/* --- Panel kiri --- */}
          <aside className="masuk__kiri">
            <span className="masuk__tag"><Ikon nama="api" />Dimsum Kukus Segar Harian</span>

            <div className="masuk__foto">
              {/* Gambar "Dimsum kukus dalam keranjang bambu" (dari fotoMasuk) */}
              <img src={fotoMasuk} alt="Dimsum kukus dalam keranjang bambu" />
            </div>

            <h2 className="masuk__judul-kiri">Masuk, pesan lagi lebih cepat.</h2>
            {/* Daftar, gaya: .masuk__keuntungan */}
            <ul className="masuk__keuntungan">
              {/* Diulang untuk setiap isi keuntungan (satu tampilan per k) */}
              {keuntungan.map((k, i) => (
                <li key={k.judul}>
                  <span className={`masuk__bulat${i === 0 ? " masuk__bulat--peach" : ""}`}><Ikon nama={k.ikon} /></span>
                  <div><h3>{miring(k.judul)}</h3><p>{miring(k.isi)}</p></div>
                </li>
              ))}
            </ul>

            <div className="masuk__bawah-kiri">
              <span className="masuk__lokasi">Dapur Sengkaling, Malang · Buka 07.00–22.00</span>
            </div>
          </aside>

          {/* --- Panel kanan: formulir --- */}
          <div className="masuk__kanan">
            {/* Menu navigasi "Masuk Akun", gaya: .masuk__tab */}
            <nav className="masuk__tab">
              <span className="masuk__tab-item masuk__tab-item--aktif">Masuk Akun</span>
              {/* Tautan ke halaman lain "Daftar", menuju /daftar, saat diklik: jalankan pindahTab, gaya: .masuk__tab-item */}
              <Link to="/daftar" state={{ dariTab: true }} className="masuk__tab-item" onClick={(e) => pindahTab(e, navigate, "/daftar")}>Daftar</Link>
            </nav>

            {(
              <form className="masuk__form" onSubmit={kirim} noValidate>
                {/* Muncul hanya kalau: (baruDaftar || sandiDiubah) && !galat.umum */}
                {(baruDaftar || sandiDiubah) && !galat.umum && (
                  <p className="masuk__info-daftar" role="status">
                    <Ikon nama="centang" />
                    {sandiDiubah ? "Kata sandi berhasil diubah! Masuk dengan kata sandi barumu." : "Akun berhasil dibuat! Masukkan kata sandimu untuk masuk."}
                  </p>
                )}
                {/* Muncul hanya kalau: galat.umum */}
                {galat.umum && <p className="masuk__galat-umum" role="alert">{galat.umum}</p>}

                <div className="m-isian">
                  {/* Label isian "Alamat Surel" (surel = email) */}
                  <label htmlFor="pengenal">Alamat Surel</label>
                  <div className={`m-isian__kotak${galat.pengenal ? " m-isian__kotak--galat" : ""}`}>
                    <Ikon nama="surat" />
                    {/* Kolom isian (contoh isian: "nama@gmail.com") */}
                    <input id="pengenal" type="email" autoComplete="email"
                      placeholder="nama@gmail.com" value={pengenal}
                      onChange={(e) => { setPengenal(e.target.value); setGalat({}); }} />
                  </div>
                  {/* Muncul hanya kalau: galat.pengenal */}
                  {galat.pengenal && <p className="m-isian__galat">{galat.pengenal}</p>}
                </div>

                <div className="m-isian">
                  {/* Label isian "Kata Sandi" */}
                  <label htmlFor="sandi">Kata Sandi</label>
                  <div className={`m-isian__kotak${galat.sandi ? " m-isian__kotak--galat" : ""}`}>
                    <Ikon nama="gembok" />
                    {/* Kolom isian (contoh isian: "Masukkan kata sandi akun") */}
                    <input id="sandi" type={lihat ? "text" : "password"} autoComplete="current-password"
                      placeholder="Masukkan kata sandi akun" value={sandi}
                      onChange={(e) => { setSandi(e.target.value); setGalat({}); }} />
                    {/* Tombol, saat diklik: buka/tutup (kata sandi ditampilkan (ikon mata)), gaya: .m-isian__mata */}
                    <button type="button" className="m-isian__mata" onClick={() => setLihat(!lihat)}
                      aria-label={lihat ? "Sembunyikan kata sandi" : "Lihat kata sandi"}>
                      <Ikon nama={lihat ? "mataTutup" : "mata"} />
                    </button>
                  </div>
                  {/* Muncul hanya kalau: galat.sandi */}
                  {galat.sandi && <p className="m-isian__galat">{galat.sandi}</p>}
                </div>

                <div className="masuk__baris">
                  {/* Label isian, gaya: .masuk__ingat */}
                  <label className="masuk__ingat">
                    {/* Kolom isian, isinya disimpan saat diketik */}
                    <input type="checkbox" checked={ingat} onChange={(e) => setIngat(e.target.checked)} />
                    Ingat Saya
                  </label>
                  {/* Tautan ke halaman lain "Lupa Kata Sandi?", menuju /lupa-sandi, gaya: .masuk__lupa */}
                  <Link to="/lupa-sandi" className="masuk__lupa">Lupa Kata Sandi?</Link>
                </div>

                <button type="submit" className="masuk__tombol">
                  Masuk ke Dimi <Ikon nama="panah" />
                </button>

                <div className="masuk__pemisah"><span>atau masuk lebih cepat dengan</span></div>

                <button type="button" className="masuk__google" onClick={() => setGoogleBuka(true)}>
                  {/* Bagian LogoGoogle */}
                  <LogoGoogle /> Google
                </button>

                <p className="masuk__contoh">
                  Mode demo — coba dengan <b>{AKUN_CONTOH.email}</b> / <b>{AKUN_CONTOH.sandi}</b>{" "}
                  <button type="button" onClick={pakaiAkunContoh}>isi otomatis</button>
                </p>
              </form>
            )}

            <p className="masuk__daftar">
              Belum punya akun Dimi? <Link to="/daftar" state={{ dariTab: true }} onClick={(e) => pindahTab(e, navigate, "/daftar")}>Daftar gratis sekarang</Link>
            </p>
          </div>
        </section>

        {/* ===== Bar kepercayaan ===== */}
        <footer className="masuk__aman">
          <span><Ikon nama="gembok" />Koneksi HTTPS</span>
          <span className="masuk__titik" aria-hidden="true" />
          <span><Ikon nama="perisai" />Data tidak dibagikan ke pihak lain</span>
        </footer>
      </div>

      {googleBuka && (
        <PilihAkunDemo onPilih={(a) => { setGoogleBuka(false); selesai(a); }} onTutup={() => setGoogleBuka(false)} />
      )}
    </main>
  );
}
