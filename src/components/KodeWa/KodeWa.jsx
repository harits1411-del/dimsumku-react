import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatWa } from "../../utils/keamananDemo.js";
import { cekOtpWa, kirimOtpWa } from "../../utils/otpWa.js";
import "./KodeWa.css";

import { miring } from "../../utils/miring.jsx";
// ===== Jendela kode verifikasi WhatsApp =====
// Kode dikirim SUNGGUHAN ke WhatsApp lewat Netlify Function + Fonnte (lihat netlify/functions/otp-wa.mjs).
// Kalau server WhatsApp belum aktif (misal saat `npm run dev`), otomatis pindah ke mode demo:
// kode ditampilkan sebagai pesan tiruan dengan label jelas.
// Dipakai: aktifkan 2FA, ganti nomor, hubungkan e-wallet, dan masuk akun.

const MASA_MENIT = 5;
const JEDA_ULANG = 30;
const MAKS_SALAH = 5;
const buatKode = () => String(Math.floor(100000 + Math.random() * 900000));

function IkonWa() {
  return (
    <svg viewBox="0 0 24 24" className="kw__ikon-wa" aria-hidden="true">
      <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}

/**
 * props: judul, sub, nomor ("0812…"), tombol (teks tombol), pengirim (nama pengirim pesan), onBatal, onBerhasil
 */
export default function KodeWa({ judul, sub, nomor, tombol = "Verifikasi", pengirim = "Dimi Official", onBatal, onBerhasil }) {
  const [status, setStatus] = useState("mengirim"); // mengirim | wa | demo | gagal
  const [tiket, setTiket] = useState(null); // { exp, sig } dari server, atau { nilai, dibuat } untuk demo
  const [memeriksa, setMemeriksa] = useState(false);
  const [isian, setIsian] = useState("");
  const [galat, setGalat] = useState("");
  const [salah, setSalah] = useState(0);
  const [jeda, setJeda] = useState(JEDA_ULANG);
  const [pesanWa, setPesanWa] = useState(true);
  const input = useRef(null);
  const sudahKirim = useRef(false);
  // Kode selalu dibuat & dikirim oleh Dimi (bukan oleh GoPay/bank), jadi pesannya menyebut Dimi sebagai pengirim.
  // Server memotong teks ini maks. 40 karakter.
  const untuk = pengirim === "Dimi Official" ? "Dimi" : `Dimi untuk menghubungkan ${pengirim}`;

  /** Minta kode baru: kirim ke WhatsApp, atau mode demo kalau server belum aktif. */
  async function kirim() {
    setStatus("mengirim");
    setGalat("");
    try {
      const h = await kirimOtpWa(nomor, untuk);
      if (h.mode === "wa") { setTiket({ exp: h.exp, sig: h.sig }); setStatus("wa"); }
      else { setTiket({ nilai: buatKode(), dibuat: Date.now() }); setStatus("demo"); setPesanWa(true); }
    } catch (e) {
      setStatus("gagal");
      setGalat(e.message);
    }
    setJeda(JEDA_ULANG);
  }

  useEffect(() => {
    input.current?.focus();
    if (sudahKirim.current) return;
    sudahKirim.current = true;
    kirim();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const t = setInterval(() => setJeda((j) => (j > 0 ? j - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onBatal();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onBatal]);

  const kirimUlang = () => {
    setSalah(0);
    setIsian("");
    kirim();
    input.current?.focus();
  };

  const periksa = async (e) => {
    e.preventDefault();
    if (isian.length !== 6) return setGalat("Masukkan 6 digit kode.");
    if (!tiket) return setGalat("Kode belum terkirim. Tekan Kirim ulang kode.");
    if (salah >= MAKS_SALAH) return setGalat("Terlalu banyak percobaan. Kirim ulang kode baru.");
    let cocok;
    if (status === "wa") {
      setMemeriksa(true);
      try {
        const h = await cekOtpWa(nomor, isian, tiket);
        if (h.kedaluwarsa) return setGalat("Kode sudah kedaluwarsa. Kirim ulang kode baru.");
        cocok = h.cocok;
      } catch (er) {
        return setGalat(er.message);
      } finally {
        setMemeriksa(false);
      }
    } else {
      if (Date.now() - tiket.dibuat > MASA_MENIT * 60000) return setGalat("Kode sudah kedaluwarsa. Kirim ulang kode baru.");
      cocok = isian === tiket.nilai;
    }
    if (!cocok) {
      const n = salah + 1;
      setSalah(n);
      setIsian("");
      return setGalat(n >= MAKS_SALAH ? "Terlalu banyak percobaan. Kirim ulang kode baru." : `Kode salah. Sisa ${MAKS_SALAH - n} percobaan.`);
    }
    onBerhasil();
  };

  return createPortal(
    <>
      <div className="kw-latar" onClick={onBatal}>
        <form className="kw" role="dialog" aria-modal="true" aria-labelledby="kw-judul" onClick={(e) => e.stopPropagation()} onSubmit={periksa} noValidate>
          <button type="button" className="kw__tutup" aria-label="Tutup" onClick={onBatal}>×</button>
          <span className="kw__lambang"><IkonWa /></span>
          <h2 id="kw-judul">{miring(judul)}</h2>
          <p className="kw__sub">{sub || <>Kode 6 digit dikirim lewat WhatsApp ke <b>{formatWa(nomor)}</b>.</>}</p>
          <p className={`kw__status kw__status--${status}`} role="status">
            {status === "mengirim" && "Mengirim kode ke WhatsApp…"}
            {status === "wa" && "✓ Kode sudah dikirim. Cek chat WhatsApp kamu."}
            {status === "demo" && "Mode demo: server WhatsApp belum aktif, kode ditampilkan di layar."}
            {status === "gagal" && "Kode gagal dikirim."}
          </p>

          <label className="kw__label" htmlFor="kw-kode">Kode Verifikasi</label>
          <input id="kw-kode" ref={input} className={`kw__kode${galat ? " kw__kode--galat" : ""}`} inputMode="numeric" autoComplete="one-time-code"
            maxLength={6} placeholder="••••••" value={isian}
            onChange={(e) => { setIsian(e.target.value.replace(/\D/g, "").slice(0, 6)); setGalat(""); }} />
          {galat ? <small className="kw__galat" role="alert">{galat}</small> : <small className="kw__info">Berlaku {MASA_MENIT} menit. Jangan bagikan kode ini kepada siapa pun.</small>}

          <button type="submit" className="kw__tombol" disabled={isian.length !== 6 || memeriksa || status === "mengirim"}>{memeriksa ? "Memeriksa…" : tombol}</button>
          <p className="kw__ulang">
            Tidak menerima kode?{" "}
            {status === "mengirim" ? <span>Mengirim…</span> : jeda > 0 && status !== "gagal" ? <span>Kirim ulang dalam {jeda} detik</span> : <button type="button" onClick={kirimUlang}>Kirim ulang kode</button>}
          </p>
        </form>
      </div>

      {status === "demo" && pesanWa && tiket && (
        <div className="kw-wa" role="status">
          <div className="kw-wa__kepala">
            <IkonWa /><b>WhatsApp</b><span>• sekarang</span>
            <button type="button" aria-label="Tutup pesan" onClick={() => setPesanWa(false)}>×</button>
          </div>
          <strong>{pengirim}</strong>
          <p><b>{tiket.nilai}</b> adalah kode verifikasi {untuk}. Berlaku {MASA_MENIT} menit. JANGAN berikan kode ini kepada siapa pun.</p>
          <em>Mode demo: muncul karena server WhatsApp belum aktif</em>
        </div>
      )}
    </>,
    document.body
  );
}
