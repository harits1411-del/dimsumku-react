// ----- Isi file ini -----
// • Kode OTP: 6 kotak angka untuk kode yang dikirim saat lupa kata sandi, tombol verifikasi & kirim ulang.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanKodeOtp.css.

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import fotoOtp from "../../assets/images/foto-otp.jpg";
import {
  ambilOtp, buatOtp, cekOtp, hapusOtp, samarkanEmail, tandaiResetTerverifikasi, MASA_OTP_MENIT,
} from "../../utils/akunDemo.js";
import { kirimKodeOtp } from "../../utils/kirimEmail.js";
import "./HalamanMasuk.css";
import "./HalamanLupaSandi.css";
import "./HalamanKodeOtp.css";

const JEDA_KIRIM_ULANG = 60; // detik

/** Ikon garis sederhana. */
function Ikon({ nama }) {
  const jalur = {
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    perisai: <path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" fill="currentColor" stroke="none" />,
    surat: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    suratCek: <><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8" /><path d="m3 7 9 6 9-6" /><path d="m15 18 2 2 4-4" /></>,
    pena: <path d="M4 20h4L19 9l-4-4L4 16Z" />,
    jam: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></>,
    ulang: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    garpu: <><path d="m4 4 16 16" /><path d="M20 4 9 15M5 19l-1 1" /></>,
    mata: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    silang: <path d="m6 6 12 12M18 6 6 18" />,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Halaman Masukkan Kode OTP + buat kata sandi baru. */
export default function HalamanKodeOtp() {
  const navigate = useNavigate();
  // Data: kode OTP yang benar (demo).
  const [otp, setOtp] = useState(ambilOtp);
  // Data: 6 kotak angka yang diketik pengguna.
  const [digit, setDigit] = useState(Array(6).fill(""));
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState("");
  // Data: sisa detik sebelum boleh kirim ulang kode.
  const [jeda, setJeda] = useState(JEDA_KIRIM_ULANG);
  // Data: pesan info, contoh "kode baru dikirim".
  const [info, setInfo] = useState("");
  const kotak = useRef([]);

  // Hitung mundur tombol kirim ulang.
  useEffect(() => {
    if (jeda <= 0) return;
    const t = setTimeout(() => setJeda((d) => d - 1), 1000);
    return () => clearTimeout(t);
  }, [jeda]);

  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    kotak.current[0]?.focus();
  }, []);

  if (!otp) {
    return (
      <main className="masuk lupa">
        {/* Kotak "Belum ada kode yang dikirim", gaya: .masuk__wadah */}
        <div className="masuk__wadah otp-kosong">
          {/* Gambar "Dimi" (dari logoDimi), gaya: .masuk__logo */}
          <img className="masuk__logo" src={logoDimi} alt="Dimi" />
          {/* Judul besar halaman "Belum ada kode yang dikirim" */}
          <h1>Belum ada kode yang dikirim</h1>
          <p>Minta kode verifikasi dulu lewat halaman Lupa Kata Sandi.</p>
          {/* Tautan ke halaman lain "Ke Lupa Kata Sandi", menuju /lupa-sandi, gaya: .masuk__tombol */}
          <Link to="/lupa-sandi" className="masuk__tombol">Ke Lupa Kata Sandi <Ikon nama="panah" /></Link>
        </div>
      </main>
    );
  }

  // Fungsi: isi satu kotak angka lalu pindah ke kotak berikutnya.
  const ubahDigit = (i, nilai) => {
    const angka = nilai.replace(/\D/g, "");
    setGalat("");
    if (angka.length > 1) {
      // Tempel beberapa angka sekaligus.
      const baru = [...digit];
      angka.slice(0, 6 - i).split("").forEach((a, j) => { baru[i + j] = a; });
      setDigit(baru);
      kotak.current[Math.min(i + angka.length, 5)]?.focus();
      return;
    }
    const baru = [...digit];
    baru[i] = angka;
    setDigit(baru);
    if (angka && i < 5) kotak.current[i + 1]?.focus();
  };

  // Fungsi: tombol Backspace/panah di kotak angka.
  const tombolKotak = (i, e) => {
    if (e.key === "Backspace" && !digit[i] && i > 0) kotak.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) kotak.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) kotak.current[i + 1]?.focus();
  };

  // Fungsi: tombol "Verifikasi" kode.
  const verifikasi = (e) => {
    e.preventDefault();
    const kode = digit.join("");
    if (kode.length < 6) return setGalat("Masukkan 6 digit kode.");
    const hasil = cekOtp(kode);
    if (hasil === "salah") return setGalat("Kode salah. Periksa lagi email kamu.");
    if (hasil === "kedaluwarsa") return setGalat("Kode sudah kedaluwarsa. Klik Kirim Ulang Kode.");
    if (hasil !== "valid") return setGalat("Kode tidak ditemukan. Minta kode baru.");
    // Kode benar → lanjut ke halaman Kata Sandi Baru.
    tandaiResetTerverifikasi(otp.email);
    hapusOtp();
    navigate("/sandi-baru");
  };

  // Fungsi: tombol "Kirim ulang kode".
  const kirimUlang = async () => {
    const baru = buatOtp(otp.email);
    setOtp(baru);
    setDigit(Array(6).fill(""));
    setGalat("");
    setJeda(JEDA_KIRIM_ULANG);
    kotak.current[0]?.focus();
    const hasil = await kirimKodeOtp(baru.email, baru.kode, MASA_OTP_MENIT);
    setInfo(hasil.ok ? `Kode baru sudah dikirim ke ${samarkanEmail(baru.email)}.` : "");
    if (!hasil.ok) setGalat(hasil.pesan);
  };

  const mmss = `${String(Math.floor(jeda / 60)).padStart(2, "0")}:${String(jeda % 60).padStart(2, "0")}`;

  return (
    <main className="masuk lupa">
      {/* Kotak "Kembali ke Lupa Kata Sandi", gaya: .masuk__wadah */}
      <div className="masuk__wadah">
        {/* ===== Header (sama dengan Masuk, Daftar & Lupa Kata Sandi) ===== */}
        <header className="masuk__header">
          {/* Tautan ke halaman lain ikon kembali (panah kiri), menuju /, gaya: .masuk__merek */}
          <Link to="/" className="masuk__merek">
            {/* Gambar "Dimi" (dari logoDimi), gaya: .masuk__logo */}
            <img className="masuk__logo" src={logoDimi} alt="Dimi" />
          </Link>
          {/* Tautan ke halaman lain "Kembali ke Lupa Kata Sandi", menuju /lupa-sandi, gaya: .masuk__kembali */}
          <Link to="/lupa-sandi" className="masuk__kembali">
            <Ikon nama="kiri" /> Kembali ke Lupa Kata Sandi
          </Link>
        </header>

        <section className="masuk__kartu">
          {/* --- Panel kiri --- */}
          <aside className="masuk__kiri">
            <span className="masuk__tag"><Ikon nama="perisai" />Verifikasi Keamanan</span>

            <div className="masuk__foto">
              {/* Gambar "Dimsum kukus di dapur" (dari fotoOtp) */}
              <img src={fotoOtp} alt="Dimsum kukus di dapur" />
              <span className="masuk__foto-label"><Ikon nama="suratCek" />Kode dikirim ke email akunmu</span>
            </div>

            <h2 className="masuk__judul-kiri">Masukkan kode verifikasi 6 digit.</h2>
            {/* Daftar "Kode dikirim ke email Google akunmu", gaya: .masuk__keuntungan */}
            <ul className="masuk__keuntungan">
              <li><span className="masuk__bulat masuk__bulat--peach"><Ikon nama="surat" /></span>
                <div><h3>Cek kotak masuk &amp; spam</h3><p>Kode dikirim ke email Google akunmu.</p></div></li>
              <li><span className="masuk__bulat"><Ikon nama="jam" /></span>
                <div><h3>Berlaku {MASA_OTP_MENIT} Menit</h3><p>Masukkan kode sebelum waktunya habis.</p></div></li>
              <li><span className="masuk__bulat"><Ikon nama="perisai" /></span>
                <div><h3>Jangan bagikan kode</h3><p>Termasuk kepada staf Dimi Dimsum.</p></div></li>
            </ul>

            <div className="masuk__bawah-kiri">
              <span className="masuk__lokasi">Dapur Sengkaling, Malang · Buka 07.00–22.00</span>
            </div>
          </aside>

          {/* --- Kanan --- */}
          <div className="masuk__kanan">
              {/* Formulir "Kode Verifikasi Terkirim", saat dikirim: tombol "Verifikasi" kode */}
              <form onSubmit={verifikasi} noValidate>
                <div className="otp-judul">
                  <span className="otp-judul__ikon"><Ikon nama="suratCek" /></span>
                  <div>
                    {/* Judul besar halaman "Kode Verifikasi Terkirim" */}
                    <h1>Kode Verifikasi Terkirim</h1>
                    <p>Kami telah mengirimkan 6 digit kode ke email:</p>
                  </div>
                </div>

                <div className="otp-email">
                  <span className="otp-email__ikon"><Ikon nama="surat" /></span>
                  <div><small>Email Google Tujuan</small><b>{samarkanEmail(otp.email)}</b></div>
                  {/* Tombol "Ubah Email" */}
                  <button type="button" onClick={() => navigate("/lupa-sandi", { state: { email: otp.email } })}>
                    <Ikon nama="pena" />Ubah Email
                  </button>
                </div>

                <p className="otp-spam" role="note">
                  <Ikon nama="surat" />
                  <span>
                    Kode belum masuk? Coba cek folder <b>Spam</b> di email kamu.
                  </span>
                </p>

                <div className="otp-label"><span>Masukkan 6 Digit OTP</span><small>Hanya berupa angka</small></div>
                <div className="otp-kotak">
                  {/* Diulang untuk setiap isi digit (satu tampilan per d) */}
                  {digit.map((d, i) => (
                    <input key={i} ref={(el) => (kotak.current[i] = el)} inputMode="numeric" autoComplete="one-time-code"
                      aria-label={`Digit ${i + 1}`} maxLength={6} value={d} placeholder="•"
                      className={galat ? "galat" : d ? "terisi" : ""}
                      onChange={(e) => ubahDigit(i, e.target.value)} onKeyDown={(e) => tombolKotak(i, e)}
                      onFocus={(e) => e.target.select()} />
                  ))}
                </div>
                {/* Muncul hanya kalau: galat */}
                {galat && <p className="m-isian__galat otp-galat" role="alert">{galat}</p>}
                {info && !galat && <p className="lupa__bantu otp-galat">{info}</p>}

                <div className="otp-ulang">
                  <span><Ikon nama="jam" />Kirim ulang kode dalam <b>{mmss}</b></span>
                  {/* Tombol "Kirim Ulang Kode", saat diklik: tombol "Kirim ulang kode" */}
                  <button type="button" disabled={jeda > 0} onClick={kirimUlang}><Ikon nama="ulang" />Kirim Ulang Kode</button>
                </div>

                <button type="submit" className="masuk__tombol otp-tombol">Verifikasi &amp; Lanjutkan <Ikon nama="panah" /></button>
                <p className="otp-aman"><Ikon nama="gembok" />Jangan bagikan kode atau kata sandi ke siapa pun</p>
              </form>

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
