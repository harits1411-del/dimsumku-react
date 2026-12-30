// ===== Promo — SUDAH LOGIN =====
// Alamat: /promo
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanPromoBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Promo: kupon hari ini, Promo Kilat (hitung mundur), Paket Hemat, jendela "Punya Kode Promo?".
// • Daftar kupon & menu Promo Kilat ada di Bersama/dataPromo.js.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanPromo.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanPromoSudahLogin.css (di folder yang sama).
import { kunciKlaim } from "../../utils/voucherDemo.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { rupiah } from "../Bersama/dataMenu.js";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import { slug } from "../Bersama/dataDetail.js";
import { ratingMenu } from "../../utils/ulasanUmum.js";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { ambilSesi } from "../../utils/akunDemo.js";
import { ambilKeranjang, jumlahKeranjang, tambahKeranjang } from "../../utils/keranjangDemo.js";
import { BATAS_KILAT, sisaKilat } from "../../utils/promoKilatDemo.js";
import { bundling, flashHariIni, kodeRahasia, kunciHari, voucher, voucherRahasia } from "../Bersama/dataPromo.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanPromo.css";
import "./HalamanPromoSudahLogin.css";

import { miring } from "../../utils/miring.jsx";
/** Ikon garis untuk halaman promo. */
function Ikon({ nama }) {
  const jalur = {
    toa: <><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1Z" /><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" /></>,
    silang: <path d="M6 6l12 12M18 6 6 18" />,
    centang: <><circle cx="12" cy="12" r="9" fill="currentColor" stroke="none" /><path d="m8 12.2 2.7 2.7L16 9.6" stroke="#fff" /></>,
    lencana: <><path d="M12 2.5 14.6 5l3.5-.4.4 3.5L21 10.7 19.6 14l.6 3.5-3.4 1L15 21.5l-3-1.6-3 1.6-1.8-3.1-3.4-1 .6-3.5L3 10.7l2.5-2.6.4-3.5 3.5.4Z" fill="currentColor" stroke="none" /><path d="m8.5 12 2.3 2.3L15.5 9.7" stroke="#fff" /></>,
    akun: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18.5a6 6 0 0 1 11 0" /></>,
    kado: <><rect x="3" y="8" width="18" height="13" rx="1.5" /><path d="M3 12h18M12 8v13M12 8S10.5 3 8 4s-1 4 4 4M12 8s1.5-5 4-4 1 4-4 4" /></>,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    tiket: <><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4Z" fill="currentColor" stroke="none" /><path d="M9 5v14" stroke="#fff" strokeDasharray="2 2" /></>,
    kode: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7 10v4M10.5 10h1.5v4M15 10h2l-2 4h2" /></>,
    jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    truk: <><path d="M2 6h11v10H2ZM13 9h4l4 4v3h-8Z" /><circle cx="6" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
    api: <path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8a7 7 0 0 0 7 7Z" />,
    salin: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
    cek: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    stopwatch: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M10 2h4" /></>,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" fill="currentColor" />,
    keranjang: <><path d="M3 4h2l2.4 11h11L21 7H6.2" /><circle cx="9" cy="19.5" r="1.5" /><circle cx="17" cy="19.5" r="1.5" /><path d="M12 9v4M10 11h4" /></>,
    kotak: <><path d="M4 9h16v11H4Z" /><path d="M3 5h18v4H3ZM12 5v15" /></>,
    gunting: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" /></>,
    orang2: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14a5 5 0 0 1 6 5" /></>,
    orang3: <><circle cx="12" cy="7" r="3" /><circle cx="5" cy="9" r="2" /><circle cx="19" cy="9" r="2" /><path d="M7 20a5 5 0 0 1 10 0M1.5 18a4 4 0 0 1 5-3.5M22.5 18a4 4 0 0 0-5-3.5" /></>,
    salju: <path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9" />,
    tas: <><path d="M5 8h14l-1 13H6Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    awan: <><path d="M7 18a5 5 0 1 1 .7-9.9A6 6 0 0 1 19 10a4 4 0 0 1 0 8Z" /><path d="m9.5 13.5 2 2 3.5-3.5" /></>,
    rumah: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></>,
    petir: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
    tiket2: <><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z" /><path d="M9 10h.01M15 14h.01M15 10l-6 4" /></>,
    label: <><path d="M3 12V4h8l10 10-8 8Z" /><circle cx="7.5" cy="8.5" r="1.3" /></>,
    centangBulat: <><circle cx="12" cy="12" r="9" /><path d="m8 12.2 2.7 2.7L16 9.6" /></>,
    motor: <><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M9 17h6l-2-7h-3M15 7h3l2 5" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Sisa waktu sampai pukul 23:59:59 hari ini → [jam, menit, detik]. */
function sisaHariIni() {
  const kini = new Date();
  const akhir = new Date(kini);
  akhir.setHours(23, 59, 59, 999);
  const d = Math.max(0, Math.floor((akhir - kini) / 1000));
  return [Math.floor(d / 3600), Math.floor((d % 3600) / 60), d % 60].map((n) => String(n).padStart(2, "0"));
}

/** Salin teks ke clipboard (dengan cadangan untuk browser lama). */
async function salinTeks(teks) {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = teks;
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

// Aturan: hanya BOLEH 1 voucher yang diklaim per pesanan.
// Disimpan sebagai array berisi 0 atau 1 kode (data lama berisi banyak kode → ambil yang pertama).
const ambilKlaim = () => {
  try {
    const isi = JSON.parse(localStorage.getItem(kunciKlaim()));
    return Array.isArray(isi) && isi.length ? [isi[0]] : [];
  } catch { return []; }
};
// Fungsi: simpan voucher yang diklaim ke browser.
const simpanKlaim = (d) => {
  try { localStorage.setItem(kunciKlaim(), JSON.stringify(d)); } catch { /* abaikan */ }
};

/** Jendela peringatan: sudah memakai 1 voucher. */
function PeringatanVoucher({ kodeLama, kodeBaru, onTutup, onLepas }) {
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => {
    // Fungsi: tekan tombol Esc untuk menutup jendela.
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);
  return createPortal(
    <div className="ajakan-latar" onClick={onTutup}>
      <div className="ajakan promo-peringatan" role="alertdialog" aria-modal="true" aria-labelledby="peringatan-judul"
        onClick={(e) => e.stopPropagation()}>
        <span className="ajakan__ikon promo-peringatan__ikon">!</span>
        <h2 id="peringatan-judul">Kupon sudah dipakai</h2>
        <p>
          Kamu sudah memakai kupon <strong>{kodeLama}</strong>. Setiap pesanan hanya bisa memakai
          <strong> 1 kupon</strong>, jadi <strong>{kodeBaru}</strong> belum bisa dipakai.
        </p>
        <button type="button" className="ajakan__utama" onClick={onTutup}>Mengerti</button>
        <button type="button" className="ajakan__nanti" onClick={onLepas}>Lepas {kodeLama} &amp; pakai {kodeBaru}</button>
      </div>
    </div>,
    document.body
  );
}

/** Jendela "Punya Kode Promo?". */
function JendelaKode({ onTutup, onKirim }) {
  // Data: kode promo yang diketik di jendela.
  const [kode, setKode] = useState("");
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState("");
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => {
    // Fungsi: tekan tombol Esc untuk menutup jendela.
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);
  // Fungsi: kirim kode promo yang diketik.
  const kirim = (e) => {
    e.preventDefault();
    const k = kode.trim().toUpperCase();
    if (!k) return setGalat("Masukkan kode promo terlebih dahulu.");
    if (!kodeRahasia[k]) return setGalat("Kode promo tidak ditemukan atau sudah kedaluwarsa.");
    onKirim(k);
  };
  return createPortal(
    <div className="ajakan-latar" onClick={onTutup}>
      <form className="ajakan promo-kode" role="dialog" aria-modal="true" aria-labelledby="kode-judul"
        onClick={(e) => e.stopPropagation()} onSubmit={kirim} noValidate>
        <span className="ajakan__ikon"><Ikon nama="kode" /></span>
        <h2 id="kode-judul">Punya Kode Promo?</h2>
        <p>Ketik kode kupon yang kamu punya. Coba juga <strong className="notranslate" translate="no">DIMIBARU20</strong>.</p>
        <input autoFocus value={kode} placeholder="Contoh: DIMIKUKUS25" maxLength={20}
          className={galat ? "promo-kode__galat" : ""}
          onChange={(e) => { setKode(e.target.value); setGalat(""); }} />
        {galat && <small className="promo-kode__pesan">{galat}</small>}
        <button type="submit" className="ajakan__utama">Klaim Kode</button>
        <button type="button" className="ajakan__nanti" onClick={onTutup}>Batalkan</button>
      </form>
    </div>,
    document.body
  );
}

/** Bagian Kupon & Voucher — desain yang sama untuk belum login & sudah login. */
function SeksiVoucher({ id, keterangan, klaim, onKlaim, onKode, onSalin, tersalin }) {
  return (
    <section className="promo__bagian" id={id}>
      {/* Kotak "Voucher hari ini", gaya: .promo__kepala */}
      <div className="promo__kepala">
        <div>
          {/* Judul bagian "Voucher hari ini" */}
          <h2>Kupon hari ini</h2>
          <p>{keterangan}</p>
        </div>
        {/* Tombol "Punya Kode Promo?", saat diklik: jalankan onKode, gaya: .promo__punya-kode */}
        <button type="button" className="promo__punya-kode" onClick={onKode}>
          <Ikon nama="kode" />Punya Kode Promo? <u>Klaim</u>
        </button>
      </div>

      <div className="promo__voucher">
        {[...voucherRahasia.filter((v) => klaim.includes(v.kode)), ...voucher].map((v) => (
          <article key={v.kode} className={`promo__tiket${v.rahasia ? " promo__tiket--baru" : ""}`}>
            {/* Muncul hanya kalau: v.rahasia */}
            {v.rahasia && <span className="promo__tiket-baru">Baru ditambahkan</span>}
            <div className="promo__tiket-atas">
              <div className="promo__tiket-baris">
                <span className={`promo__label promo__label--${v.warna}`}><i />{miring(v.label)}</span>
                <span className={`promo__tiket-info${v.infoMerah ? " promo__tiket-info--merah" : ""}`}><Ikon nama={v.ikonInfo} />{miring(v.info)}</span>
              </div>
              {/* Judul kecil (isinya: miring(v.judul)) */}
              <h3>{miring(v.judul)}</h3>
              <p>{miring(v.isi)}</p>
            </div>
            {/* Kotak "Kode Voucher", gaya: .promo__tiket-bawah */}
            <div className="promo__tiket-bawah">
              <div>
                <small>Kode Kupon</small>
                <strong className="notranslate" translate="no">{v.kode}</strong>
              </div>
              <div className="promo__tiket-aksi">
                {/* Tombol ikon cek, saat diklik: jalankan onKlaim */}
                <button type="button"
                  className={`promo__klaim${klaim.includes(v.kode) ? " promo__klaim--sudah" : klaim.length ? " promo__klaim--redup" : ""}`}
                  disabled={klaim.includes(v.kode)} onClick={() => onKlaim(v.kode)}>
                  {klaim.includes(v.kode) ? <><Ikon nama="cek" />Diklaim</> : "Klaim"}
                </button>
                {/* Tombol, saat diklik: jalankan onSalin */}
                <button type="button" className={`promo__salin${tersalin === v.kode ? " promo__salin--ok" : ""}`} onClick={() => onSalin(v.kode)}>
                  <Ikon nama={tersalin === v.kode ? "cek" : "salin"} />{tersalin === v.kode ? "Tersalin" : "Salin"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Bagian Paket Bundling — desain yang sama untuk belum login & sudah login. */
function SeksiBundling({ daftar, onPesan }) {
  return (
    <section className="promo__bagian">
      {/* Kotak "Paket Hemat", gaya: .promo__kepala */}
      <div className="promo__kepala">
        <div>
          {/* Judul bagian "Paket Hemat" */}
          <h2>Paket Hemat</h2>
          <p>Pilihan tepat untuk makan berdua, kumpul keluarga, maupun persediaan di lemari pembeku rumah</p>
        </div>
        <span className="promo__otomatis"><Ikon nama="gunting" />Harga paket sudah dipotong</span>
      </div>
      {/* Kotak "Hemat", gaya: .promo__paket */}
      <div className="promo__paket">
        {/* Diulang untuk setiap isi daftar (satu tampilan per b) */}
        {daftar.map((b) => (
          <article key={b.nama} className={`promo__paket-kartu${b.unggulan ? " promo__paket-kartu--unggulan" : ""}`}>
            {/* Kotak "Hemat", gaya: .promo__tiket-baris */}
            <div className="promo__tiket-baris">
              <span className={`promo__label promo__label--${b.warna}`}>Hemat {rupiah(b.hargaAwal - b.harga)}</span>
              <span className="promo__tiket-info"><Ikon nama={b.ikonPorsi} />{miring(b.porsi)}</span>
            </div>
            {/* Judul kecil (isinya: miring(b.nama)) */}
            <h3>{miring(b.nama)}</h3>
            <p>{miring(b.sub)}</p>
            {/* Daftar */}
            <ul>{b.isi.map((i) => <li key={i}><Ikon nama="cek" />{miring(i)}</li>)}</ul>
            {/* Kotak "/paket", gaya: .promo__paket-harga */}
            <div className="promo__paket-harga">
              <s>{rupiah(b.hargaAwal)}</s>
              <strong>{rupiah(b.harga)}<small className="promo__satuan"> /paket</small></strong>
            </div>
            {/* Tombol "Pesan Paket Ini", saat diklik: jalankan onPesan, gaya: .promo__tombol */}
            <button type="button" className="promo__tombol promo__tombol--penuh" onClick={() => onPesan(b)}>
              <Ikon nama="tas" />Pesan Paket Ini
            </button>
          </article>
        ))}
        {/* Muncul hanya kalau: daftar.length === 0 */}
        {daftar.length === 0 && <p className="promo__kosong">Tidak ada paket yang cocok.</p>}
      </div>
    </section>
  );
}

/** Isi halaman Promo (desain "Kupon & Promo Spesial Hari Ini") untuk belum login & sudah login. */
function IsiPromo({ pengguna, klaim, onPakai, onKode, onSalin, tersalin, waktu, flashTampil, bundlingTampil, onPesanBundling }) {
  const diskonMaks = Math.max(...flashHariIni().map((f) => f.diskon));
  // Fungsi: gulir ke bagian promo tertentu.
  const ke = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className="pl">

      {/* ===== Hero ===== */}
      <section className="pl__hero">
        {/* Kotak "Promo Hari Ini", gaya: .pl__hero-teks */}
        <div className="pl__hero-teks">
          {/* Judul besar halaman "Promo Hari Ini" */}
          <h1>Promo Hari Ini</h1>
          <p>
            <>Halo, <b>{miring(pengguna.nama)}</b>! </>Nikmati kupon potongan harga dimsum kukus, hemat saat ambil di toko, dan penawaran
            spesial untuk pesananmu hari ini.
          </p>
        </div>
        {/* Kotak "Promo Kilat Hari Ini", gaya: .pl__ringkas */}
        <div className="pl__ringkas">
          {/* Tombol "Promo Kilat Hari Ini", saat diklik: gulir ke bagian promo tertentu, gaya: .pl__ringkas-kartu */}
          <button type="button" className="pl__ringkas-kartu" onClick={() => ke("pl-flash")}>
            <span className="pl__ringkas-ikon pl__ringkas-ikon--oranye"><Ikon nama="petir" /></span>
            <span><small>Promo Kilat Hari Ini</small><b className="pl__oranye">Hingga {diskonMaks}%</b><em>Berlaku sampai 23.59</em></span>
          </button>
          {/* Tombol "Voucher siap pakai", saat diklik: gulir ke bagian promo tertentu, gaya: .pl__ringkas-kartu */}
          <button type="button" className="pl__ringkas-kartu" onClick={() => ke("pl-voucher")}>
            <span className="pl__ringkas-ikon"><Ikon nama="tiket2" /></span>
            <span>
              <small>Kupon siap pakai</small>
              <b>{voucher.length} Kupon</b>
              <em className="pl__oranye">{klaim.length ? `Aktif: ${klaim[0]}` : "Berlaku sampai 23.59"}</em>
            </span>
          </button>
        </div>
      </section>

      {/* ===== Voucher ===== */}
      <SeksiVoucher id="pl-voucher" keterangan="Klaim 1 kupon supaya otomatis terpotong di keranjang, atau salin kodenya untuk checkout." klaim={klaim}
        onKlaim={onPakai} onKode={onKode} onSalin={onSalin} tersalin={tersalin} />

      {/* ===== Promo Kilat Hari Ini ===== */}
      <section className="pl__flash-kepala" id="pl-flash">
        <div>
          <span className="pl__live"><i />Sedang Berlangsung</span>
          {/* Judul bagian "Promo Kilat Hari Ini" */}
          <h2>Promo Kilat Hari Ini</h2>
          <p>Harga promo untuk beberapa menu, berganti setiap hari.</p>
          {/* Keterangan jatah: maks. 2 porsi Promo Kilat per akun per hari (aturannya di utils/promoKilatDemo.js) */}
          <p className="pl__jatah">Maks. <b>{BATAS_KILAT} porsi</b> per akun per hari · sisa jatahmu <b>{sisaKilat(ambilKeranjang())} porsi</b></p>
        </div>
        {/* Kotak "Berakhir dalam", gaya: .pl__hitung */}
        <div className="pl__hitung" aria-label={`Berakhir dalam ${waktu[0]} jam ${waktu[1]} menit ${waktu[2]} detik`}>
          <Ikon nama="stopwatch" /><span>Berakhir dalam:</span>
          <b>{waktu[0]} : {waktu[1]} : {waktu[2]}</b>
        </div>
      </section>
      {/* Kotak, gaya: .pl__flash */}
      <div className="pl__flash">
        {/* Diulang untuk setiap isi flashTampil (satu tampilan per f) */}
        {flashTampil.map((f) => {
          const tujuan = { pathname: `/produk/${slug(f.nama)}` };
          const status = { promo: { harga: f.hargaPromo, diskon: f.diskon }, dari: "promo" };
          return (
            <article key={f.nama} className="pl__produk">
              {/* Tautan ke halaman lain ikon bintang, menuju tujuan, gaya: .pl__produk-foto */}
              <Link to={tujuan} state={status} className="pl__produk-foto">
                {/* Gambar "f.nama" (dari f.foto) */}
                <img src={f.foto} alt={f.nama} />
                <span className="pl__diskon">-{f.diskon}%</span>
                <span className="pl__rating"><Ikon nama="bintang" />{ratingMenu(f.nama).teks}</span>
              </Link>
              <div className="pl__produk-isi">
                {/* Judul kecil (isinya: miring(f.nama)) */}
                <h3>{miring(f.nama)}</h3>
                <p>{miring(f.deskripsi)}</p>
                <div className="pl__harga"><strong>{rupiah(f.hargaPromo)}<small> {f.satuan}</small></strong><s>{rupiah(f.harga)}</s></div>
                {/* Tautan ke halaman lain "+ Tambah", menuju tujuan, gaya: .pl__tombol */}
                <Link to={tujuan} state={status} className="pl__tombol"><Ikon nama="keranjang" />+ Tambah</Link>
              </div>
            </article>
          );
        })}
        {flashTampil.length === 0 && <p className="promo__kosong">Tidak ada menu promo kilat yang cocok.</p>}
      </div>

      {/* ===== Bundling ===== */}
      <SeksiBundling daftar={bundlingTampil} onPesan={onPesanBundling} />
    </main>
  );
}

/** Halaman Promo (/promo) — untuk pengguna belum login & sudah login. */
export default function HalamanPromoSudahLogin() {
  const [pengguna] = useState(() => ambilSesi());
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang, setKeranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  // Data: true = jendela "Punya Kode Promo?" terbuka.
  const [jendelaKode, setJendelaKode] = useState(false);
  // Data: kode voucher yang baru disalin.
  const [tersalin, setTersalin] = useState("");
  // Data: voucher yang sudah diklaim.
  const [klaim, setKlaim] = useState(ambilKlaim);
  const [peringatan, setPeringatan] = useState(null); // kode voucher yang ditolak
  // Data: sisa waktu flash sale hari ini.
  const [waktu, setWaktu] = useState(sisaHariIni);
  // Hari aktif flash sale. Saat hitung mundur habis (pukul 00:00) hari berganti → menu flash sale ikut berganti.
  const [hari, setHari] = useState(kunciHari);
  // Pita notifikasi: "tersembunyi" → "masuk" (setelah 2 detik) → "keluar" (setelah 4 detik) → hilang.
  const [pita, setPita] = useState("tersembunyi");

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => {
    window.scrollTo(0, 0);
    const t = setInterval(() => {
      setWaktu(sisaHariIni());
      setHari(kunciHari());
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Beri tahu pengunjung saat kloter flash sale baru dimulai (tengah malam).
  const hariAwal = useRef(hari);
  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    if (hari === hariAwal.current) return;
    hariAwal.current = hari;
    setPesan("Promo kilat hari ini sudah dimulai. Menu promonya berganti.");
  }, [hari]);

  // Otomatis: pesan hilang sendiri setelah 2.8 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();

  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    const muncul = setTimeout(() => setPita("masuk"), 2000);
    const pergi = setTimeout(() => setPita((p) => (p === "masuk" ? "keluar" : p)), 6000);
    return () => { clearTimeout(muncul); clearTimeout(pergi); };
  }, []);
  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    if (pita !== "keluar") return;
    const t = setTimeout(() => setPita("selesai"), 350); // tunggu animasi naik selesai
    return () => clearTimeout(t);
  }, [pita]);
  // Fungsi: tutup pita pemberitahuan di atas.
  const tutupPita = () => setPita("keluar");

  // Fungsi: menyalin kode ke clipboard.
  const salin = async (kode) => {
    const ok = await salinTeks(kode);
    setTersalin(kode);
    setTimeout(() => setTersalin((k) => (k === kode ? "" : k)), 2000);
    setPesan(ok ? `Kode ${kode} disalin. Tempel saat checkout, ya!` : `Kode: ${kode}`);
  };

  // Fungsi: klaim voucher.
  const klaimKode = (kode) => {
    setJendelaKode(false);
    // Tamu & member sama-sama boleh klaim, tapi hanya 1 voucher.
    // Voucher tamu ikut tertaut ke akun setelah masuk.
    if (klaim.includes(kode)) return setPesan(`Kode ${kode} sudah kamu klaim sebelumnya.`);
    if (klaim.length >= 1) return setPeringatan(kode); // sudah memakai 1 voucher
    setKlaim([kode]);
    simpanKlaim([kode]);
    setPesan(`Kupon ${kode} aktif: ${kodeRahasia[kode]}. Otomatis terpotong di keranjang.`);
  };

  // Fungsi: tombol "Pesan Paket Ini", masukkan paket ke keranjang.
  const pesanBundling = (b) =>
    perluMasuk(`Untuk memesan ${b.nama},`, () => {
      setKeranjang(tambahKeranjang(1, { nama: b.nama, foto: b.foto, harga: b.harga, opsi: (b.isi || []).join(" • ") }));
      setPesan(`${b.nama} ditambahkan ke keranjang (${rupiah(b.harga)}).`);
    });

  // Cari: menyaring kartu flash sale & paket.
  const k = cari.trim().toLowerCase();
  const flashTampil = useMemo(() => flashHariIni(hari), [hari]).filter((f) => !k || f.nama.toLowerCase().includes(k));
  const bundlingTampil = bundling.filter((b) => !k || (b.nama + b.isi.join(" ")).toLowerCase().includes(k));

  return (
    <div className="beranda promo beranda--login">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="promo" pengguna={pengguna} cari={cari} onCari={setCari}
        placeholderCari="Cari promo atau menu favoritmu..."
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      {(pita === "masuk" || pita === "keluar") && (
        <div className={`promo__pita promo__pita--${pita}`} role="status">
          <Ikon nama="toa" />
          <span>
            {"Kupon sambutan 20% sudah menempel di akunmu. Pakai sebelum 23:59 WIB hari ini!"}
          </span>
          {/* Tombol ikon silang, saat diklik: tutup pita pemberitahuan di atas */}
          <button type="button" aria-label="Tutup pengumuman" onClick={tutupPita}><Ikon nama="silang" /></button>
        </div>
      )}

      {/* Belum login & sudah login memakai tampilan yang sama. */}
      <IsiPromo pengguna={pengguna} klaim={klaim} onPakai={klaimKode} onKode={() => setJendelaKode(true)}
        onSalin={salin} tersalin={tersalin}
        waktu={waktu} flashTampil={flashTampil} bundlingTampil={bundlingTampil} onPesanBundling={pesanBundling} />

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
      {jendelaKode && <JendelaKode onTutup={() => setJendelaKode(false)} onKirim={klaimKode} />}
      {peringatan && (
        <PeringatanVoucher kodeLama={klaim[0]} kodeBaru={peringatan} onTutup={() => setPeringatan(null)}
          onLepas={() => {
            setKlaim([peringatan]);
            simpanKlaim([peringatan]);
            setPesan(`${klaim[0]} dilepas. Sekarang memakai ${peringatan}: ${kodeRahasia[peringatan]}.`);
            setPeringatan(null);
          }} />
      )}
    </div>
  );
}
