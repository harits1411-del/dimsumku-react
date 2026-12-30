// ===== Simulasi persetujuan e-wallet (GoPay / OVO / DANA / dll.) =====
// Meniru alur asli "tokenisasi" e-wallet: pelanggan dialihkan ke aplikasi e-wallet,
// melihat izin yang diminta Dimi, lalu menyetujui dengan PIN di aplikasi e-wallet itu.
// Dimi TIDAK mengirim kode & TIDAK menerima PIN — di versi asli PIN diketik di aplikasi e-wallet,
// lalu e-wallet mengirim token ke Dimi (mis. lewat Midtrans GoPay Tokenization).
// ----- Isi file ini -----
// • Jendela persetujuan e-wallet (masukkan PIN, demo). Dipakai di Metode Pembayaran.
import { useCallback, useEffect, useRef, useState } from "react";
import logoDimi from "../../assets/images/logo-dimi.png";
import { logoBayar, samarkanNomor, tandaPenyedia } from "../../utils/bayarDemo.js";
import "./PersetujuanEwallet.css";

const PANJANG_PIN = 6;

// Bagian: jendela persetujuan e-wallet.
export default function PersetujuanEwallet({ nama, nomor, onBatal, onBerhasil }) {
  const tanda = tandaPenyedia(nama);
  const logo = logoBayar(tanda.id);
  const warna = tanda.warna || "#00AED6";
  const [tahap, setTahap] = useState("alih"); // alih → setuju → pin → proses → berhasil
  // Data: PIN yang diketik.
  const [pin, setPin] = useState("");
  const tombolUtama = useRef(null);

  // Animasi "membuka aplikasi" & "menghubungkan".
  useEffect(() => {
    if (tahap === "alih") { const t = setTimeout(() => setTahap("setuju"), 1500); return () => clearTimeout(t); }
    if (tahap === "proses") { const t = setTimeout(() => setTahap("berhasil"), 1300); return () => clearTimeout(t); }
    return undefined;
  }, [tahap]);

  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => { tombolUtama.current?.focus(); }, [tahap]);

  // Fungsi: ketik satu angka PIN.
  const ketik = useCallback((d) => {
    setPin((p) => {
      if (p.length >= PANJANG_PIN) return p;
      const baru = p + d;
      if (baru.length === PANJANG_PIN) setTimeout(() => setTahap("proses"), 250);
      return baru;
    });
  }, []);
  // Fungsi: hapus angka PIN terakhir.
  const hapus = useCallback(() => setPin((p) => p.slice(0, -1)), []);

  // Keyboard: angka & Backspace untuk PIN, Esc untuk batal.
  useEffect(() => {
    // Fungsi: tombol angka di layar.
    const tekan = (e) => {
      if (e.key === "Escape" && tahap !== "proses") return onBatal();
      if (tahap !== "pin") return;
      if (/^\d$/.test(e.key)) ketik(e.key);
      else if (e.key === "Backspace") hapus();
    };
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [tahap, ketik, hapus, onBatal]);

  const logoEl = (besar = false) => (
    logo
      ? <span className={`pe__logo${besar ? " pe__logo--besar" : ""}`}><img src={logo} alt={nama} /></span>
      : <span className={`pe__logo pe__logo--teks${besar ? " pe__logo--besar" : ""}`} style={{ background: warna }}>{tanda.label || nama}</span>
  );

  return (
    <div className="pe-latar" role="dialog" aria-modal="true" aria-label={`Hubungkan ${nama}`}>
      {/* Kotak "Simulasi aplikasi", gaya: .pe */}
      <div className="pe" style={{ "--pe-warna": warna }}>
        {/* Kotak "Simulasi aplikasi", gaya: .pe__simulasi */}
        <div className="pe__simulasi">Simulasi aplikasi {nama}</div>

        {tahap === "alih" && (
          <div className="pe__tengah">
            {logoEl(true)}
            <span className="pe__putar" aria-hidden="true" />
            <p className="pe__judul">Membuka aplikasi {nama}…</p>
            <p className="pe__teks">Kamu dialihkan dari Dimi ke {nama} untuk menyetujui koneksi.</p>
          </div>
        )}

        {tahap === "setuju" && (
          <>
            {/* Kotak (isinya: logoEl()), gaya: .pe__kepala */}
            <div className="pe__kepala">
              {logoEl()}
              <button type="button" className="pe__tutup" onClick={onBatal} aria-label="Batalkan">×</button>
            </div>
            {/* Kotak, gaya: .pe__isi */}
            <div className="pe__isi">
              <div className="pe__sambung" aria-hidden="true">
                <span className="pe__toko"><img src={logoDimi} alt="" /></span>
                <i />
                {logoEl()}
              </div>
              {/* Judul bagian "Hubungkan akun ke Dimi?", gaya: .pe__judul */}
              <h2 className="pe__judul">Hubungkan akun {nama} ke Dimi?</h2>
              <p className="pe__teks">Akun <b>{nama} • {samarkanNomor(nomor)}</b></p>
              {/* Daftar "Dimi bisa", gaya: .pe__izin */}
              <ul className="pe__izin">
                <li><b>Dimi bisa</b> memotong saldo {nama} saat kamu membayar pesanan.</li>
                <li><b>Dimi tidak bisa</b> melihat PIN, saldo lengkap, atau riwayat transaksimu.</li>
                <li>Kamu bisa memutuskan koneksi kapan saja dari Dimi atau dari aplikasi {nama}.</li>
              </ul>
              <div className="pe__aksi">
                {/* Tombol "Tolak", saat diklik: jalankan onBatal, gaya: .pe__tolak */}
                <button type="button" className="pe__tolak" onClick={onBatal}>Tolak</button>
                {/* Tombol "Setujui", saat diklik: ubah data tahap, gaya: .pe__setuju */}
                <button type="button" className="pe__setuju" ref={tombolUtama} onClick={() => setTahap("pin")}>Setujui</button>
              </div>
            </div>
          </>
        )}

        {tahap === "pin" && (
          <>
            {/* Kotak, gaya: .pe__kepala */}
            <div className="pe__kepala">
              {/* Tombol, saat diklik: ubah PIN yang diketik, gaya: .pe__kembali */}
              <button type="button" className="pe__kembali" onClick={() => { setPin(""); setTahap("setuju"); }} aria-label="Kembali">‹</button>
              {logoEl()}
              <span className="pe__ruang" />
            </div>
            {/* Kotak "Masukkan PIN", gaya: .pe__isi */}
            <div className="pe__isi pe__isi--pin">
              {/* Judul bagian "Masukkan PIN", gaya: .pe__judul */}
              <h2 className="pe__judul">Masukkan PIN {nama}</h2>
              <p className="pe__teks">Demo: ketik 6 angka bebas. Jangan pakai PIN asli.</p>
              <div className="pe__titik" aria-label={`${pin.length} dari ${PANJANG_PIN} angka`}>
                {Array.from({ length: PANJANG_PIN }, (_, i) => <span key={i} className={i < pin.length ? "isi" : ""} />)}
              </div>
              <div className="pe__papan">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                  <button key={d} type="button" onClick={() => ketik(d)}>{d}</button>
                ))}
                <span />
                {/* Tombol, saat diklik: ketik satu angka PIN */}
                <button type="button" onClick={() => ketik("0")}>0</button>
                {/* Tombol, saat diklik: hapus angka PIN terakhir */}
                <button type="button" onClick={hapus} aria-label="Hapus">⌫</button>
              </div>
            </div>
          </>
        )}

        {tahap === "proses" && (
          <div className="pe__tengah">
            {logoEl(true)}
            <span className="pe__putar" aria-hidden="true" />
            <p className="pe__judul">Menghubungkan ke Dimi…</p>
          </div>
        )}

        {tahap === "berhasil" && (
          <div className="pe__tengah">
            <span className="pe__centang" aria-hidden="true">✓</span>
            <p className="pe__judul">{nama} berhasil terhubung</p>
            <p className="pe__teks">Sekarang kamu bisa bayar pesanan Dimi pakai {nama} tanpa ketik ulang nomor.</p>
            {/* Tombol "Kembali ke Dimi", saat diklik: jalankan onBerhasil, gaya: .pe__setuju */}
            <button type="button" className="pe__setuju pe__setuju--lebar" ref={tombolUtama} onClick={onBerhasil}>Kembali ke Dimi</button>
          </div>
        )}
      </div>
    </div>
  );
}
