// ----- Isi file ini -----
// • Kata Sandi Baru: isi sandi baru 2x, meter kekuatan sandi, pilihan keluarkan dari semua perangkat.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanSandiBaru.css.

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import fotoSiomay from "../../assets/images/foto-sandi-baru.jpg";
import { ambilReset, gantiSandi, keluar, samarkanEmail, selesaiReset } from "../../utils/akunDemo.js";
import "./HalamanMasuk.css";
import "./HalamanSandiBaru.css";

import { miring } from "../../utils/miring.jsx";
/** Syarat kata sandi kuat. */
const syarat = [
  { id: "panjang", label: "Jumlah 8 Karakter", cek: (s) => s.length >= 8 },
  { id: "huruf", label: "Huruf Besar & Kecil", cek: (s) => /[a-z]/.test(s) && /[A-Z]/.test(s) },
  { id: "angka", label: "Angka (0-9)", cek: (s) => /\d/.test(s) },
  { id: "simbol", label: "Simbol (!@#$)", cek: (s) => /[^A-Za-z0-9]/.test(s) },
];

/** Nilai kekuatan 0–100 berdasarkan syarat + panjang. */
function kekuatan(s) {
  if (!s) return { nilai: 0, label: "Belum diisi", warna: "abu" };
  const lolos = syarat.filter((x) => x.cek(s)).length;
  const nilai = Math.min(100, lolos * 20 + Math.min(20, Math.max(0, s.length - 8) * 3));
  if (lolos === 4) return { nilai: Math.max(nilai, 80), label: "Sangat Kuat", warna: "hijau" };
  if (lolos === 3) return { nilai, label: "Kuat", warna: "hijau" };
  if (lolos === 2) return { nilai, label: "Sedang", warna: "kuning" };
  return { nilai, label: "Lemah", warna: "merah" };
}

/** Ikon garis sederhana. */
function Ikon({ nama }) {
  const jalur = {
    perisai: <path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" fill="currentColor" stroke="none" />,
    perisaiGaris: <path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" />,
    perisaiSetengah: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="M12 2v20" /></>,
    garpu: <><path d="m4 4 16 16" /><path d="M20 4 9 15M5 19l-1 1" /></>,
    orang: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18a6 6 0 0 1 11 0" /></>,
    lencana: <><path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-.9 2.8.9 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7.9-2.8-.9-2.8 2.5-1.7.9-2.9 3 .2Z" fill="currentColor" stroke="none" /><path d="m8.5 12 2.5 2.5 4.5-5" stroke="#fff" /></>,
    kunci: <><circle cx="7.5" cy="12" r="3.5" /><path d="M11 12h10M17 12v3M20 12v2" /></>,
    ulang: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><rect x="9.5" y="11" width="5" height="4" rx="1" fill="currentColor" stroke="none" /></>,
    mata: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    mataTutup: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /></>,
    centang: <path d="m5 12 5 5 9-10" />,
    centangGanda: <><path d="m2 12 5 5 9-10" /><path d="m12 16 1 1 9-10" /></>,
    centangBulat: <><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" /><path d="m7.5 12.2 3 3 6-6.4" stroke="#fff" /></>,
    silang: <path d="m6 6 12 12M18 6 6 18" />,
    senyum: <><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" /><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" stroke="#fff" /></>,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    kilat: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    tameng: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    chat: <path d="M4 5h16v11H8l-4 4Z" />,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Halaman Atur Kata Sandi Baru (setelah kode OTP benar). */
export default function HalamanSandiBaru() {
  const navigate = useNavigate();
  const [reset] = useState(ambilReset);
  // Data: kata sandi baru.
  const [sandi, setSandi] = useState("");
  // Data: ulangi kata sandi baru.
  const [ulangi, setUlangi] = useState("");
  // Data: true = sandi baru ditampilkan.
  const [lihat1, setLihat1] = useState(false);
  // Data: true = ulangi sandi ditampilkan.
  const [lihat2, setLihat2] = useState(false);
  // Data: centang "keluarkan dari semua perangkat".
  const [keluarSemua, setKeluarSemua] = useState(true);
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState("");

  if (!reset) {
    return (
      <main className="sb sb--kosong">
        {/* Judul besar halaman "Verifikasi dulu, ya" */}
        <h1>Verifikasi dulu, ya</h1>
        <p>Halaman ini hanya bisa dibuka setelah kode OTP berhasil diverifikasi.</p>
        {/* Tautan ke halaman lain "Ke Lupa Kata Sandi", menuju /lupa-sandi, gaya: .sb__tombol */}
        <Link to="/lupa-sandi" className="sb__tombol">Ke Lupa Kata Sandi <Ikon nama="panah" /></Link>
      </main>
    );
  }

  const k = kekuatan(sandi);
  const semuaLolos = syarat.every((x) => x.cek(sandi));
  const cocok = ulangi.length > 0 && ulangi === sandi;

  // Fungsi: tombol simpan kata sandi baru.
  const simpan = (e) => {
    e.preventDefault();
    if (!semuaLolos) return setGalat("Kata sandi belum memenuhi semua syarat di atas.");
    if (!cocok) return setGalat("Konfirmasi kata sandi tidak sama.");
    gantiSandi(reset.email, sandi);
    if (keluarSemua) keluar(); // demo: keluar dari sesi di browser ini
    selesaiReset();
    navigate("/masuk", { state: { email: reset.email, sandiDiubah: true } });
  };

  return (
    <main className="masuk lupa sb-baru">
      {/* Kotak "Kembali ke Halaman Masuk", gaya: .masuk__wadah */}
      <div className="masuk__wadah">
        {/* ===== Header (sama dengan Masuk, Daftar, Lupa Kata Sandi & Kode OTP) ===== */}
        <header className="masuk__header">
          {/* Tautan ke halaman lain ikon kembali (panah kiri), menuju /, gaya: .masuk__merek */}
          <Link to="/" className="masuk__merek">
            {/* Gambar "Dimi" (dari logoDimi), gaya: .masuk__logo */}
            <img className="masuk__logo" src={logoDimi} alt="Dimi" />
          </Link>
          {/* Tautan ke halaman lain "Kembali ke Halaman Masuk", menuju /masuk, gaya: .masuk__kembali */}
          <Link to="/masuk" className="masuk__kembali">
            <Ikon nama="kiri" /> Kembali ke Halaman Masuk
          </Link>
        </header>

        <section className="masuk__kartu">
          {/* --- Panel kiri --- */}
          <aside className="masuk__kiri">
            <span className="masuk__tag"><Ikon nama="perisai" />Pusat Keamanan Akun</span>

            <div className="masuk__foto">
              {/* Gambar "Siomay dengan bumbu kacang" (dari fotoSiomay) */}
              <img src={fotoSiomay} alt="Siomay dengan bumbu kacang" />
              <span className="masuk__foto-label"><Ikon nama="centangBulat" />Kode OTP sudah terverifikasi</span>
            </div>

            <h2 className="masuk__judul-kiri">Atur kata sandi baru.</h2>
            {/* Daftar "Minimal 8 Karakter", gaya: .masuk__keuntungan */}
            <ul className="masuk__keuntungan">
              <li><span className="masuk__bulat masuk__bulat--peach"><Ikon nama="kunci" /></span>
                <div><h3>Minimal 8 Karakter</h3><p>Gabungkan huruf besar, angka, dan simbol.</p></div></li>
              <li><span className="masuk__bulat"><Ikon nama="orang" /></span>
                <div><h3>Jangan mudah ditebak</h3><p>Hindari tanggal lahir atau nama sendiri.</p></div></li>
              <li><span className="masuk__bulat"><Ikon nama="tameng" /></span>
                <div><h3>Gunakan sandi unik</h3><p>Jangan sama dengan sandi di aplikasi lain.</p></div></li>
            </ul>

            <div className="masuk__bawah-kiri">
              <span className="masuk__lokasi">Dapur Sengkaling, Malang · Buka 07.00–22.00</span>
            </div>
          </aside>

          {/* ===== Kanan ===== */}
          <form className="masuk__kanan sb-baru__form" onSubmit={simpan} noValidate>
            {/* Kotak "Target Reset Sandi", gaya: .sb__target */}
            <div className="sb__target">
              <span className="sb__target-ikon"><Ikon nama="orang" /></span>
              <div>
                <small>Target Reset Sandi</small>
                <b>Email: {samarkanEmail(reset.email)} <Ikon nama="lencana" /></b>
              </div>
              <span className="sb__pill">OTP Terverifikasi</span>
            </div>

            <div className="sb__label"><label htmlFor="sb-sandi">Kata Sandi Baru</label><small>Wajib diisi</small></div>
            {/* Kotak, gaya: .sb__isian */}
            <div className="sb__isian">
              <Ikon nama="kunci" />
              {/* Kolom isian (contoh isian: "Buat kata sandi baru"), isinya disimpan saat diketik */}
              <input id="sb-sandi" type={lihat1 ? "text" : "password"} autoComplete="new-password"
                placeholder="Buat kata sandi baru" value={sandi}
                onChange={(e) => { setSandi(e.target.value); setGalat(""); }} />
              {/* Tombol, saat diklik: buka/tutup (sandi baru ditampilkan) */}
              <button type="button" onClick={() => setLihat1(!lihat1)} aria-label="Lihat kata sandi">
                <Ikon nama={lihat1 ? "mataTutup" : "mata"} />
              </button>
            </div>

            <div className={`sb__kekuatan sb__kekuatan--${k.warna}`}>
              <div className="sb__kekuatan-atas">
                <span>Kekuatan Sandi</span>
                <b>{sandi && <Ikon nama="senyum" />}{miring(k.label)}{sandi && ` (${k.nilai}%)`}</b>
              </div>
              <div className="sb__bar"><i style={{ width: `${k.nilai}%` }} /></div>
            </div>

            <ul className="sb__syarat">
              {/* Diulang untuk setiap isi syarat (satu tampilan per x) */}
              {syarat.map((x) => (
                <li key={x.id} className={x.cek(sandi) ? "lolos" : ""}><Ikon nama="centang" />{miring(x.label)}</li>
              ))}
            </ul>

            <div className="sb__label">
              {/* Label isian "Konfirmasi Kata Sandi Baru" */}
              <label htmlFor="sb-ulangi">Konfirmasi Kata Sandi Baru</label>
              {ulangi && (cocok
                ? <small className="sb__cocok"><Ikon nama="centangGanda" />Kata sandi cocok</small>
                : <small className="sb__beda"><Ikon nama="silang" />Belum cocok</small>)}
            </div>
            {/* Kotak, gaya: .sb__isian */}
            <div className="sb__isian">
              <Ikon nama="ulang" />
              {/* Kolom isian (contoh isian: "Ketik ulang kata sandi"), isinya disimpan saat diketik */}
              <input id="sb-ulangi" type={lihat2 ? "text" : "password"} autoComplete="new-password"
                placeholder="Ketik ulang kata sandi" value={ulangi}
                onChange={(e) => { setUlangi(e.target.value); setGalat(""); }} />
              {/* Tombol, saat diklik: buka/tutup (ulangi sandi ditampilkan) */}
              <button type="button" onClick={() => setLihat2(!lihat2)} aria-label="Lihat konfirmasi kata sandi">
                <Ikon nama={lihat2 ? "mataTutup" : "mata"} />
              </button>
            </div>

            <label className="sb__keluar">
              {/* Kolom isian, isinya disimpan saat diketik */}
              <input type="checkbox" checked={keluarSemua} onChange={(e) => setKeluarSemua(e.target.checked)} />
              <span><b>Keluarkan akun dari semua perangkat lain</b></span>
            </label>

            {galat && <p className="sb__galat" role="alert">{galat}</p>}

            <button type="submit" className="masuk__tombol">Simpan Kata Sandi Baru <Ikon nama="panah" /></button>
          </form>
        </section>

        {/* ===== Bar kepercayaan ===== */}
        <footer className="masuk__aman">
          <span><Ikon nama="gembok" />Koneksi HTTPS</span>
          <span className="masuk__titik" aria-hidden="true" />
          <span><Ikon nama="perisaiGaris" />Data tidak dibagikan ke pihak lain</span>
        </footer>
      </div>
    </main>
  );
}
