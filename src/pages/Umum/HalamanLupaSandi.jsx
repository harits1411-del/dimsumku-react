// ----- Isi file ini -----
// • Lupa Kata Sandi: isi email, lalu kode OTP dikirim.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanLupaSandi.css.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import fotoLupa from "../../assets/images/foto-lupa-sandi.jpg";
import { buatOtp, emailTerdaftar, MASA_OTP_MENIT } from "../../utils/akunDemo.js";
import { kirimKodeOtp } from "../../utils/kirimEmail.js";
import "./HalamanMasuk.css";
import "./HalamanLupaSandi.css";

import { miring } from "../../utils/miring.jsx";
const langkah = [
  { ikon: "surat", judul: "Kode Verifikasi Aman 6 Digit", isi: "Dikirim langsung ke email, tanpa tautan mencurigakan." },
  { ikon: "jam", judul: "Berlaku Selama 5 Menit", isi: "Gunakan kode segera sebelum batas waktu habis." },
  { ikon: "perisai", judul: "Jaga Kerahasiaan Akun", isi: "Jangan bagikan kode OTP kepada siapa pun, termasuk staf Dimi." },
];

/** Ikon garis sederhana. */
function Ikon({ nama }) {
  const jalur = {
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    perisai: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    surat: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    pulih: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><rect x="9.5" y="11" width="5" height="4" rx="1" fill="currentColor" stroke="none" /><path d="M10.5 11V9.8a1.5 1.5 0 0 1 3 0V11" /></>,
    garpu: <><path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10" /><path d="M17 3c-2 0-3 2-3 5s1 4 3 4v9" /></>,
    centang: <><circle cx="12" cy="12" r="10" /><path d="m7.5 12.2 3 3 6-6.4" /></>,
    jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    tameng: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Halaman Lupa Kata Sandi (versi demo, tanpa server). */
export default function HalamanLupaSandi() {
  const navigate = useNavigate();
  const lokasi = useLocation();
  // Data: email yang diketik.
  const [email, setEmail] = useState(lokasi.state?.email || "");
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState("");
  // Data: true = sedang mengirim kode (tombol dikunci).
  const [mengirim, setMengirim] = useState(false);

  // Fungsi: kirim kode OTP ke email.
  const kirim = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setGalat("Masukkan alamat surel yang benar.");
    if (!emailTerdaftar(email)) return setGalat("Email ini belum terdaftar di Dimi.");
    setGalat("");
    setMengirim(true);
    // Buat kode, kirim ke email (EmailJS), lalu ke halaman masukkan kode.
    const otp = buatOtp(email);
    const hasil = await kirimKodeOtp(otp.email, otp.kode, MASA_OTP_MENIT);
    setMengirim(false);
    if (!hasil.ok) return setGalat(hasil.pesan);
    navigate("/kode-otp", { state: { baruDikirim: true } });
  };

  return (
    <main className="masuk lupa">
      {/* Kotak "Kembali ke Halaman Masuk", gaya: .masuk__wadah */}
      <div className="masuk__wadah">
        {/* ===== Header (sama dengan Masuk & Daftar) ===== */}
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
            <span className="masuk__tag"><Ikon nama="gembok" />Pemulihan Akun Aman</span>

            <div className="masuk__foto">
              {/* Gambar "Dimsum kukus di keranjang bambu" (dari fotoLupa) */}
              <img src={fotoLupa} alt="Dimsum kukus di keranjang bambu" />
              <span className="masuk__foto-label"><Ikon nama="surat" />Kode dikirim ke email akunmu</span>
            </div>

            <h2 className="masuk__judul-kiri">Pulihkan akses akun Dimi kamu.</h2>
            {/* Daftar, gaya: .masuk__keuntungan */}
            <ul className="masuk__keuntungan">
              {/* Diulang untuk setiap isi langkah (satu tampilan per l) */}
              {langkah.map((l, i) => (
                <li key={l.judul}>
                  <span className={`masuk__bulat${i === 0 ? " masuk__bulat--peach" : ""}`}><Ikon nama={l.ikon} /></span>
                  <div><h3>{miring(l.judul)}</h3><p>{miring(l.isi)}</p></div>
                </li>
              ))}
            </ul>

            <div className="masuk__bawah-kiri">
              <span className="masuk__lokasi">Dapur Sengkaling, Malang · Buka 07.00–22.00</span>
            </div>
          </aside>

          {/* --- Panel kanan: formulir --- */}
          <div className="masuk__kanan">
            {/* Kotak "Lupa Kata Sandi?", gaya: .lupa__kepala */}
            <div className="lupa__kepala">
              <span className="lupa__ikon-besar"><Ikon nama="pulih" /></span>
              <div>
                {/* Judul besar halaman "Lupa Kata Sandi?", gaya: .lupa__judul */}
                <h1 className="lupa__judul">Lupa Kata Sandi?</h1>
                <p className="lupa__sub">Kami kirim kode 6 digit ke email akunmu untuk membuat kata sandi baru.</p>
              </div>
            </div>

            <form className="masuk__form" onSubmit={kirim} noValidate>
              <div className="lupa__metode">
                <span className="lupa__metode-ikon"><Ikon nama="surat" /></span>
                <div>
                  <strong>Email Akun Google <em>Utama</em></strong>
                  <small>Kode OTP 6 digit dikirim ke kotak masuk email</small>
                </div>
              </div>

              <div className="m-isian">
                {/* Label isian "Surel Terdaftar" (surel = email) */}
                <label htmlFor="lupa-email">Surel Terdaftar</label>
                <div className={`m-isian__kotak${galat ? " m-isian__kotak--galat" : ""}`}>
                  <Ikon nama="surat" />
                  {/* Kolom isian (contoh isian: "nama@gmail.com"), isinya disimpan saat diketik */}
                  <input id="lupa-email" type="email" autoComplete="email" placeholder="nama@gmail.com"
                    value={email} onChange={(e) => { setEmail(e.target.value); setGalat(""); }} />
                </div>
                <p className={galat ? "m-isian__galat" : "lupa__bantu"} role={galat ? "alert" : undefined}>
                  {galat || "Pastikan email ini sama dengan email akun Dimi kamu."}
                </p>
              </div>

              <button type="submit" className="masuk__tombol" disabled={mengirim}>
                {mengirim ? "Mengirim kode..." : <>Kirim Kode Verifikasi <Ikon nama="panah" /></>}
              </button>
            </form>

            <p className="masuk__daftar">
              Masih ingat kata sandi? <Link to="/masuk">Masuk Sekarang</Link>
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
    </main>
  );
}
