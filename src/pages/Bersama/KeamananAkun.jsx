// ----- Isi file ini -----
// • Tab Keamanan & Password di Pengaturan (sudah login): ganti kata sandi, daftar perangkat yang masuk, keluarkan perangkat.

import { useState } from "react";
import { Link } from "react-router-dom";
import { gantiSandi, punyaSandi, sandiAkunDemo, verifikasiSandi } from "../../utils/akunDemo.js";
import {
  ambilKeamanan, ambilPerangkat, keluarkanPerangkat, keluarkanSemuaLain, kekuatanSandi,
  simpanKeamanan, skorKeamanan, teksHariLalu, waktuAktif,
} from "../../utils/keamananDemo.js";
import { Ikon, Jendela } from "../SudahLogin/HalamanPengaturanSudahLogin.jsx";
import "./KeamananAkun.css";

import { miring } from "../../utils/miring.jsx";
const KRITERIA = [
  ["panjang", "Minimal 8 karakter"],
  ["kapital", "Huruf kapital & kecil"],
  ["angka", "Angka (0–9)"],
  ["khusus", "Karakter khusus"],
];
const KOSONG = { lama: "", baru: "", ulang: "" };

/** Isi tab "Keamanan & Password" (sudah login). */
export default function KeamananAkun({ email, setPesan }) {
  const adaSandi = punyaSandi(email);
  // Data: info keamanan akun.
  const [keamanan, setKeamanan] = useState(() => ambilKeamanan(email));
  // Data: daftar perangkat yang sedang masuk.
  const [perangkat, setPerangkat] = useState(() => ambilPerangkat(email));
  // Data: kata sandi lama yang diketik.
  const [sandiKini, setSandiKini] = useState(() => sandiAkunDemo(email));

  // ----- Ubah password -----
  const [sandi, setSandi] = useState(KOSONG);
  // Data: true = kata sandi ditampilkan (ikon mata).
  const [lihat, setLihat] = useState({ lama: false, baru: false, ulang: false });
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState({});
  // Data: centang keluarkan perangkat lain.
  const [keluarkanLain, setKeluarkanLain] = useState(true);
  const kuat = kekuatanSandi(sandi.baru);
  const cocok = sandi.ulang && sandi.ulang === sandi.baru;
  const adaIsi = sandi.lama || sandi.baru || sandi.ulang;

  // ----- Jendela -----
  const [jendela, setJendela] = useState(null); // "status" | "keluarSemua"

  const lain = perangkat.filter((p) => !p.ini);
  const status = skorKeamanan({ sandi: sandiKini, punyaSandi: adaSandi, sandiDiubah: keamanan.sandiDiubah, jumlahLain: lain.length });

  // Fungsi: ubah satu isian sandi.
  const ubah = (k, v) => { setSandi((s) => ({ ...s, [k]: v })); setGalat((g) => ({ ...g, [k]: "" })); };

  // Fungsi: tombol simpan kata sandi baru.
  const kirimSandi = (e) => {
    e.preventDefault();
    const g = {};
    if (!sandi.lama) g.lama = "Masukkan password saat ini.";
    else if (!verifikasiSandi(email, sandi.lama)) g.lama = "Password saat ini salah.";
    if (!kuat.kriteria.panjang) g.baru = "Password baru minimal 8 karakter.";
    else if (kuat.skor < 3) g.baru = "Password masih lemah. Penuhi minimal 3 syarat di bawah.";
    else if (sandi.baru === sandi.lama) g.baru = "Password baru harus berbeda dari yang lama.";
    if (!g.baru && !cocok) g.ulang = "Konfirmasi password belum sama.";
    setGalat(g);
    if (Object.keys(g).length) return;

    gantiSandi(email, sandi.baru);
    setSandiKini(sandi.baru);
    setKeamanan(simpanKeamanan(email, { sandiDiubah: Date.now() }));
    const jumlahDikeluarkan = keluarkanLain ? lain.length : 0;
    if (keluarkanLain) setPerangkat(keluarkanSemuaLain(email));
    setSandi(KOSONG);
    setLihat({ lama: false, baru: false, ulang: false });
    setPesan(jumlahDikeluarkan
      ? `Password diperbarui. ${jumlahDikeluarkan} perangkat lain telah dikeluarkan.`
      : "Password berhasil diperbarui.");
  };

  // ----- Perangkat -----
  const keluarSatu = (p) => {
    setPerangkat(keluarkanPerangkat(email, p.id));
    setPesan(`${p.nama} telah dikeluarkan dari akun.`);
  };
  // Fungsi: keluarkan semua perangkat lain.
  const keluarSemua = () => {
    const n = lain.length;
    setPerangkat(keluarkanSemuaLain(email));
    setJendela(null);
    setPesan(`${n} perangkat lain telah dikeluarkan dari akun.`);
  };


  return (
    <div className="ka">
      {/* ===== Banner ===== */}
      <section className="ka__banner">
        <div>
          {/* Judul besar halaman */}
          <h1>Keamanan &amp; Password</h1>
          <p>Jaga keamanan akun Dimi Anda dengan pembaruan sandi dan verifikasi berkala.</p>
        </div>
        {/* Tombol "Status Akun", saat diklik: ubah data jendela */}
        <button type="button" className={`ka__status ka__status--${status.warna}`} onClick={() => setJendela("status")}
          aria-label={`Status akun ${status.label} ${status.persen} persen. Lihat rincian`}>
          <span className="ka__status-ikon"><Ikon nama="perisai" /></span>
          <span><small>Status Akun</small><b>{miring(status.label)} ({status.persen}%)</b></span>
        </button>
      </section>

      {/* Satu panel: Ubah Password | Perangkat Login, dipisah garis tipis (bukan kartu bertumpuk). */}
      <div className="pa__kartu ka__grid ka__panel">
        {/* ===== Kolom kiri ===== */}
        <div className="ka__kolom">
          {/* --- Ubah password --- */}
          <section className="ka__kartu">
            {/* Kotak "Ubah password", gaya: .ka__kepala */}
            <div className="ka__kepala">
              <span className="ka__ikon-kepala"><Ikon nama="ulang" /></span>
              <div><h2>Ubah password</h2><p>Gunakan kata sandi unik demi proteksi transaksi pre-order Anda</p></div>
              {/* Muncul hanya kalau: adaSandi */}
              {adaSandi && <span className="ka__chip">Terakhir diubah: {teksHariLalu(keamanan.sandiDiubah)}</span>}
            </div>

            {!adaSandi ? (
              <div className="ka__info">
                <Ikon nama="info" />
                <p>Akun ini masuk dengan <b>Google</b>, jadi password dikelola oleh Google. Ubah password lewat pengaturan akun Google Anda.</p>
              </div>
            ) : (
              <form onSubmit={kirimSandi} noValidate>
                {[["lama", "Password Saat Ini", "current-password"], ["baru", "Password Baru", "new-password"]].map(([k, label, ac]) => (
                  <div key={k} className="ka__isian">
                    {/* Label isian (isinya: label) */}
                    <label htmlFor={`ka-${k}`}>{label}</label>
                    <span className={`ka__kolom-sandi${galat[k] ? " ka__kolom-sandi--galat" : ""}`}>
                      <Ikon nama="kunci" />
                      {/* Kolom isian, isinya disimpan saat diketik */}
                      <input id={`ka-${k}`} type={lihat[k] ? "text" : "password"} value={sandi[k]} autoComplete={ac}
                        placeholder={k === "lama" ? "Masukkan password sekarang" : "Buat password baru"} onChange={(e) => ubah(k, e.target.value)} />
                      {/* Tombol, saat diklik: buka/tutup (kata sandi ditampilkan (ikon mata)) */}
                      <button type="button" aria-label={lihat[k] ? "Sembunyikan password" : "Tampilkan password"} onClick={() => setLihat((l) => ({ ...l, [k]: !l[k] }))}>
                        <Ikon nama={lihat[k] ? "mataTutup" : "mata"} />
                      </button>
                    </span>
                    {/* Muncul hanya kalau: galat[k] */}
                    {galat[k] && <small className="ka__galat">{galat[k]}</small>}
                    {k === "lama" && <Link to="/lupa-sandi" className="ka__lupa">Lupa password?</Link>}
                  </div>
                ))}

                {/* Kekuatan sandi */}
                <div className={`ka__kekuatan ka__kekuatan--${kuat.skor}`} aria-live="polite">
                  <div className="ka__kekuatan-baris">
                    <span>Kekuatan Sandi</span>
                    <b>{kuat.skor >= 3 && <Ikon nama="cek" />}{miring(kuat.label)}</b>
                  </div>
                  <div className="ka__bar">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= kuat.skor ? "isi" : ""} />)}</div>
                  {/* Daftar */}
                  <ul>
                    {KRITERIA.map(([k, label]) => (
                      <li key={k} className={kuat.kriteria[k] ? "ok" : ""}><Ikon nama={kuat.kriteria[k] ? "cek" : "silang"} />{label}</li>
                    ))}
                  </ul>
                </div>

                <div className="ka__isian">
                  {/* Label isian "Konfirmasi Password Baru" */}
                  <label htmlFor="ka-ulang">Konfirmasi Password Baru</label>
                  <span className={`ka__kolom-sandi${galat.ulang ? " ka__kolom-sandi--galat" : ""}`}>
                    <Ikon nama="gembok" />
                    {/* Kolom isian (contoh isian: "Ulangi password baru"), isinya disimpan saat diketik */}
                    <input id="ka-ulang" type={lihat.ulang ? "text" : "password"} value={sandi.ulang} autoComplete="new-password"
                      placeholder="Ulangi password baru" onChange={(e) => ubah("ulang", e.target.value)} />
                    {/* Tombol, saat diklik: buka/tutup (kata sandi ditampilkan (ikon mata)) */}
                    <button type="button" aria-label={lihat.ulang ? "Sembunyikan password" : "Tampilkan password"} onClick={() => setLihat((l) => ({ ...l, ulang: !l.ulang }))}>
                      <Ikon nama={lihat.ulang ? "mataTutup" : "mata"} />
                    </button>
                  </span>
                  {galat.ulang ? <small className="ka__galat">{galat.ulang}</small>
                    : sandi.ulang && (cocok
                      ? <small className="ka__cocok"><Ikon nama="cek" />Sandi cocok sempurna</small>
                      : <small className="ka__galat">Sandi belum cocok</small>)}
                </div>

                {lain.length > 0 && (
                  <label className="ka__centang">
                    {/* Kolom isian, isinya disimpan saat diketik */}
                    <input type="checkbox" checked={keluarkanLain} onChange={(e) => setKeluarkanLain(e.target.checked)} />
                    Keluarkan {lain.length} perangkat lain setelah password diganti
                  </label>
                )}

                <div className="ka__aksi">
                  {/* Tombol "Batalkan", gaya: .pa__batal */}
                  <button type="button" className="pa__batal" disabled={!adaIsi} onClick={() => { setSandi(KOSONG); setGalat({}); }}>Batalkan</button>
                  {/* Tombol "Perbarui Password", gaya: .pa__tombol */}
                  <button type="submit" className="pa__tombol" disabled={!sandi.lama || !sandi.baru || !sandi.ulang}>
                    <Ikon nama="disket" />Perbarui Password
                  </button>
                </div>
              </form>
            )}
          </section>

        </div>

        {/* ===== Kolom kanan ===== */}
        <div className="ka__kolom">
          {/* Bagian halaman "Perangkat login", gaya: .ka__kartu */}
          <section className="ka__kartu">
            {/* Kotak "Perangkat yang Masuk", gaya: .ka__kepala */}
            <div className="ka__kepala">
              <span className="ka__ikon-kepala ka__ikon-kepala--biru"><Ikon nama="perangkat" /></span>
              <div><h2>Perangkat yang Masuk</h2><p>Sesi aktif akun di seluruh gawai</p></div>
              <span className="ka__chip ka__chip--oranye">{perangkat.length} Perangkat</span>
            </div>
            {/* Daftar, gaya: .ka__perangkat */}
            <ul className="ka__perangkat">
              {/* Diulang untuk setiap isi perangkat (satu tampilan per p) */}
              {perangkat.map((p) => (
                <li key={p.id} className={p.ini ? "ka__perangkat--ini" : ""}>
                  <span className="ka__perangkat-ikon"><Ikon nama={p.jenis === "hp" ? "hp" : p.jenis === "pc" ? "layar" : p.jenis === "tablet" ? "tablet" : "laptop"} /></span>
                  <div>
                    <b>{miring(p.nama)}{p.ini && <em>Perangkat Ini</em>}</b>
                    <small>{p.lokasi ? `${p.lokasi} • ` : ""}{miring(p.info)}</small>
                    {p.ini ? <span className="ka__online"><i />Aktif sekarang</span> : <span className="ka__waktu"><Ikon nama="jam" />{waktuAktif(p.aktif)}</span>}
                  </div>
                  {/* Muncul hanya kalau: !p.ini */}
                  {!p.ini && <button type="button" className="ka__tombol-kecil" onClick={() => keluarSatu(p)}>Keluar</button>}
                </li>
              ))}
            </ul>
            {/* Muncul hanya kalau: lain.length > 0 */}
            {lain.length > 0 && (
              <button type="button" className="ka__keluar-semua" onClick={() => setJendela("keluarSemua")}>
                <Ikon nama="keluar" />Keluarkan dari Semua Perangkat Lain
              </button>
            )}
            <p className="ka__catatan">{lain.length ? "Semua sesi lain akan dihentikan seketika demi keamanan akun Anda." : "Hanya perangkat ini yang sedang masuk ke akun Anda."}</p>
          </section>

          <p className="ka__tip">
            <Ikon nama="perisai" />
            <span><b>Kode OTP hanya untukmu.</b> Staf Dimi tidak pernah meminta kode OTP atau kata sandi.</span>
          </p>
        </div>
      </div>

      {/* ===== Jendela ===== */}
      {jendela === "status" && (
        <Jendela judul={`Status Akun: ${status.label}`} ikon="perisai" onTutup={() => setJendela(null)}>
          {/* Kotak */}
          <div className={`ka__skor ka__skor--${status.warna}`}>
            <b>{status.persen}%</b>
            <span className="ka__skor-bar"><i style={{ width: `${status.persen}%` }} /></span>
          </div>
          {/* Daftar, gaya: .ka__cek */}
          <ul className="ka__cek">
            {/* Diulang untuk setiap isi status.cek (satu tampilan per c) */}
            {status.cek.map((c) => (
              <li key={c.id} className={c.ok ? "ok" : ""}><Ikon nama={c.ok ? "cek" : "peringatan"} />{miring(c.label)}<em>+{c.nilai}</em></li>
            ))}
          </ul>
          {/* Muncul hanya kalau: status.persen < 100 */}
          {status.persen < 100 && <p className="pa-jendela__teks ka__saran">Penuhi semua poin di atas untuk mencapai 100%.</p>}
        </Jendela>
      )}

      {jendela === "keluarSemua" && (
        <Jendela judul="Keluarkan Semua Perangkat Lain?" ikon="keluar" bahaya onTutup={() => setJendela(null)}>
          <p className="pa-jendela__teks">
            {lain.length} perangkat ({lain.map((p) => p.nama).join(", ")}) akan dikeluarkan dan harus masuk ulang. Perangkat ini tetap masuk.
          </p>
          {/* Kotak "Keluarkan Semua", gaya: .pa__aksi */}
          <div className="pa__aksi">
            {/* Tombol "Batalkan", saat diklik: ubah data jendela, gaya: .pa__batal */}
            <button type="button" className="pa__batal" onClick={() => setJendela(null)}>Batalkan</button>
            {/* Tombol "Keluarkan Semua", saat diklik: keluarkan semua perangkat lain, gaya: .pa__tombol */}
            <button type="button" className="pa__tombol pa__tombol--bahaya" onClick={keluarSemua}>Keluarkan Semua</button>
          </div>
        </Jendela>
      )}

    </div>
  );
}
