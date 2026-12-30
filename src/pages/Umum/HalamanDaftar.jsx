// ----- Isi file ini -----
// • Daftar akun baru: formulir nama, email, kata sandi, setuju syarat; bisa daftar dengan Google (demo).
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanDaftar.css.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import fotoDaftar from "../../assets/images/foto-daftar.jpg";
import PilihAkunDemo, { LogoGoogle } from "../../components/PilihAkunDemo/PilihAkunDemo.jsx";
import { daftarAkun, mulaiSesi } from "../../utils/akunDemo.js";
import "./HalamanDaftar.css";
import "../../styles/transisiTab.css";

import { miring } from "../../utils/miring.jsx";
import { pindahTab } from "../../utils/pindahTab.js";
// Keuntungan yang ditampilkan di panel kiri.
const keuntungan = [
  { ikon: "tiket", judul: "Kupon Sambutan Potongan 20%", isi: "Langsung aktif dan dapat digunakan pada pesanan pertamamu." },
  { ikon: "label", judul: "Skor Dimi Rewards", isi: "Kumpulkan skor di setiap transaksi untuk klaim dimsum & cilok gratis." },
  { ikon: "lokasi", judul: "Pelacakan Pesanan Real-time", isi: "Pantau status mulai dari kukusan dapur hingga siap diambil di kasir." },
];

/** Ikon garis sederhana. */
function Ikon({ nama }) {
  const jalur = {
    kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    kanan: <path d="m10 7 5 5-5 5" />,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    orang: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    surat: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    ulang: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
    mata: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    mataTutup: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
    tiket: <><path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z" /><path d="M14 7v10" strokeDasharray="2 2" /></>,
    label: <><path d="M3 12V4h8l10 10-8 8Z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
    lokasi: <><path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
    kilat: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
    api: <path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 2-2 3-3 3 0-2-1-4-3-6 0 4-4 7-4 12a7 7 0 0 0 7 7Z" />,
    perisai: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    centang: <path d="m5 12 5 5 9-10" />,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Kolom isian dengan ikon di kiri (dan tombol lihat sandi bila perlu). */
function Isian({ id, label, ikon, galat, sandi, ...props }) {
  // Data: true = kata sandi ditampilkan (ikon mata).
  const [lihat, setLihat] = useState(false);
  return (
    <div className="isian">
      {/* Label isian (isinya: label) */}
      <label htmlFor={id}>{label}</label>
      {/* Kotak */}
      <div className={`isian__kotak${galat ? " isian__kotak--galat" : ""}`}>
        <Ikon nama={ikon} />
        {/* Kolom isian */}
        <input id={id} type={sandi && !lihat ? "password" : props.type || "text"} {...props} />
        {/* Muncul hanya kalau: sandi */}
        {sandi && (
          <button type="button" className="isian__mata" onClick={() => setLihat(!lihat)}
            aria-label={lihat ? "Sembunyikan kata sandi" : "Lihat kata sandi"}>
            <Ikon nama={lihat ? "mataTutup" : "mata"} />
          </button>
        )}
      </div>
      {/* Muncul hanya kalau: galat */}
      {galat && <p className="isian__galat">{galat}</p>}
    </div>
  );
}

/** Halaman Daftar Akun Baru. */
export default function HalamanDaftar() {
  const navigate = useNavigate();
  const dariTab = useLocation().state?.dariTab;
  // Data: isi formulir daftar (nama, email, sandi, ulangi sandi, setuju).
  const [data, setData] = useState({ nama: "", email: "", sandi: "", ulangi: "", setuju: false });
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState({});
  // Data: true = jendela pilih akun Google (demo) terbuka.
  const [googleBuka, setGoogleBuka] = useState(false);

  // Mode demo: pura-pura masuk dengan akun Google (tanpa server).
  const pilihAkunGoogle = (akun) => {
    setGoogleBuka(false);
    mulaiSesi(akun);
    setData({ ...data, nama: akun.nama, email: akun.email });
    navigate("/beranda");
  };

  // Fungsi: simpan isian saat diketik.
  const ubah = (e) => {
    const { name, value, type, checked } = e.target;
    setData({ ...data, [name]: type === "checkbox" ? checked : value });
    setGalat({ ...galat, [name]: undefined });
  };

  // Fungsi: cek isian benar sebelum dikirim.
  const periksa = () => {
    const g = {};
    if (!data.nama.trim()) g.nama = "Nama lengkap wajib diisi.";
    if (!/^\S+@\S+\.\S+$/.test(data.email)) g.email = "Masukkan alamat surel yang benar.";
    if (data.sandi.length < 8) g.sandi = "Kata sandi minimal 8 karakter.";
    if (data.ulangi !== data.sandi || !data.ulangi) g.ulangi = "Kata sandi tidak sama.";
    if (!data.setuju) g.setuju = "Kamu harus menyetujui Syarat & Ketentuan.";
    return g;
  };

  // Fungsi: tombol "Daftar", buat akun baru.
  const kirim = (e) => {
    e.preventDefault();
    const g = periksa();
    setGalat(g);
    if (Object.keys(g).length) return;
    // Belum ada server: akun disimpan di browser (lihat utils/akunDemo.js).
    const pesan = daftarAkun(data);
    if (pesan) { setGalat({ email: pesan }); return; }
    // Akun tersimpan, lalu pengguna diarahkan ke halaman Masuk (belum login otomatis).
    navigate("/masuk", { state: { email: data.email.trim(), baruDaftar: true } });
  };

  return (
    <main className={`daftar${dariTab ? " dari-tab" : ""}`}>
      {/* Kotak "Kembali Ke Selamat Datang", gaya: .daftar__wadah */}
      <div className="daftar__wadah">
        {/* ===== Header ===== */}
        <header className="daftar__header">
          {/* Tautan ke halaman lain ikon kembali (panah kiri), menuju / */}
          <Link to="/"><img className="daftar__logo" src={logoDimi} alt="Dimi" /></Link>
          {/* Tautan ke halaman lain "Kembali Ke Selamat Datang", menuju /, gaya: .daftar__kembali */}
          <Link to="/" className="daftar__kembali">
            <Ikon nama="kiri" />
            <span>Kembali Ke Selamat Datang</span>
          </Link>
        </header>

        {/* ===== Kartu utama ===== */}
        <section className="daftar__kartu">
          {/* --- Panel kiri: keuntungan --- */}
          <aside className="daftar__kiri">
            <span className="daftar__tag-satu"><Ikon nama="bintang" />Gabung Dimi Rewards</span>

            <div className="daftar__foto">
              {/* Gambar "Dimsum kukus dalam keranjang bambu" (dari fotoDaftar) */}
              <img src={fotoDaftar} alt="Dimsum kukus dalam keranjang bambu" />
            </div>

            <h2 className="daftar__judul-kiri">Bikin akun, pesan lebih cepat.</h2>

            <ul className="daftar__keuntungan">
              {/* Diulang untuk setiap isi keuntungan (satu tampilan per k) */}
              {keuntungan.map((k) => (
                <li key={k.judul}>
                  <span className="daftar__ikon-kotak"><Ikon nama={k.ikon} /></span>
                  <div>
                    {/* Judul kecil (isinya: miring(k.judul)) */}
                    <h3>{miring(k.judul)}</h3>
                    <p>{miring(k.isi)}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="daftar__statistik">
              <span>Dapur Sengkaling, Malang · Buka 07.00–22.00</span>
            </div>
          </aside>

          {/* --- Panel kanan: formulir --- */}
          <div className="daftar__kanan">
            {/* Menu navigasi "Daftar", gaya: .daftar__tab */}
            <nav className="daftar__tab">
              {/* Tautan ke halaman lain "Masuk Akun", menuju /masuk, saat diklik: jalankan pindahTab, gaya: .daftar__tab-item */}
              <Link to="/masuk" state={{ dariTab: true }} className="daftar__tab-item" onClick={(e) => pindahTab(e, navigate, "/masuk")}>Masuk Akun</Link>
              <span className="daftar__tab-item daftar__tab-item--aktif">Daftar</span>
            </nav>

            <h1 className="daftar__judul">Daftar Dimi</h1>
            {(
              <form className="daftar__form" onSubmit={kirim} noValidate>
                {/* Bagian Isian (contoh isian: "Nama lengkap Anda") */}
                <Isian id="nama" name="nama" label="Nama Lengkap" ikon="orang"
                  placeholder="Nama lengkap Anda" value={data.nama} onChange={ubah}
                  galat={galat.nama} autoComplete="name" />
                {/* Bagian Isian "Alamat Surel" (surel = email), contoh isian: "nama@gmail.com" */}
                <Isian id="email" name="email" type="email" label="Alamat Surel" ikon="surat"
                  placeholder="nama@gmail.com" value={data.email} onChange={ubah}
                  galat={galat.email} autoComplete="email" />

                <div className="daftar__baris">
                  {/* Bagian Isian (contoh isian: "Minimal 8 karakter") */}
                  <Isian id="sandi" name="sandi" label="Kata Sandi" ikon="gembok" sandi
                    placeholder="Minimal 8 karakter" value={data.sandi} onChange={ubah}
                    galat={galat.sandi} autoComplete="new-password" />
                  {/* Bagian Isian (contoh isian: "Ulangi kata sandi") */}
                  <Isian id="ulangi" name="ulangi" label="Konfirmasi Kata Sandi" ikon="ulang" sandi
                    placeholder="Ulangi kata sandi" value={data.ulangi} onChange={ubah}
                    galat={galat.ulangi} autoComplete="new-password" />
                </div>

                <label className="daftar__setuju">
                  {/* Kolom isian, isinya disimpan saat diketik */}
                  <input type="checkbox" name="setuju" checked={data.setuju} onChange={ubah} />
                  <span>
                    Saya menyetujui <b>Syarat &amp; Ketentuan</b> serta <b>Kebijakan Privasi</b> Dimi Dimsum.
                  </span>
                </label>
                {/* Muncul hanya kalau: galat.setuju */}
                {galat.setuju && <p className="isian__galat">{galat.setuju}</p>}

                <button type="submit" className="daftar__tombol">
                  Daftar Akun Sekarang <Ikon nama="panah" />
                </button>

                <div className="daftar__pemisah"><span>atau daftar lebih cepat dengan</span></div>

                <button type="button" className="daftar__google" onClick={() => setGoogleBuka(true)}>
                  {/* Bagian LogoGoogle */}
                  <LogoGoogle /> Google
                </button>
              </form>
            )}

            {googleBuka && (
              <PilihAkunDemo onPilih={pilihAkunGoogle} onTutup={() => setGoogleBuka(false)} />
            )}

            <p className="daftar__masuk">
              Sudah punya akun Dimi? <Link to="/masuk" state={{ dariTab: true }} onClick={(e) => pindahTab(e, navigate, "/masuk")}>Masuk Sekarang <Ikon nama="kanan" /></Link>
            </p>
          </div>
        </section>

        {/* ===== Bar kepercayaan ===== */}
        <footer className="daftar__aman">
          <span><Ikon nama="gembok" />Koneksi HTTPS</span>
          <span className="daftar__titik" aria-hidden="true" />
          <span><Ikon nama="perisai" />Data tidak dibagikan ke pihak lain</span>
        </footer>
      </div>
    </main>
  );
}
