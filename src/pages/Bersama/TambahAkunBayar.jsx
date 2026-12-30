// ----- Isi file ini -----
// • Jendela tambah akun bayar baru (e-wallet / rekening). Dipakai di Metode Pembayaran.

import { useState } from "react";
import { EWALLET, logoBayar, tandaPenyedia } from "../../utils/bayarDemo.js";
import { Ikon, Jendela } from "../SudahLogin/HalamanPengaturanSudahLogin.jsx";
import { rapikanNama } from "../../utils/akunDemo.js";

import { miring } from "../../utils/miring.jsx";
// Fungsi: rapikan nomor WhatsApp (hapus spasi, +62 → 0).
const rapikanWa = (t) => t.replace(/[\s-]/g, "").replace(/^\+?62/, "0");
// Fungsi: cek nomor WhatsApp benar (08xxxxxxxxx).
const waValid = (t) => /^08\d{8,12}$/.test(rapikanWa(t));

/**
 * Jendela "Tambah Rekening / Dompet Digital".
 * Hanya penyedia yang didukung Dimi: e-wallet GoPay, OVO, DANA; bank BCA, Mandiri, BNI, BRI, BSI, CIMB Niaga, Bank Jago.
 * onLanjut({ jenis, penyedia, nomor, pemilik }) dipanggil setelah data valid (lalu disetujui di aplikasi e-wallet).
 */
/** Penyedia yang didukung (tidak bisa menambah di luar daftar ini). */
const POPULER = {
  ewallet: EWALLET.map((m) => m.nama), // hanya e-wallet yang didukung Dimi: GoPay, OVO, DANA
  bank: ["BCA", "Mandiri", "BNI", "BRI", "BSI", "CIMB Niaga", "Bank Jago"],
};

// Bagian: lencana kecil merek bank / e-wallet.
function Lencana({ nama }) {
  const t = tandaPenyedia(nama);
  const logo = logoBayar(t.id);
  return logo
    ? <span className="mb-tambah__logo mb-tambah__logo--gambar"><img src={logo} alt="" /></span>
    : <span className="mb-tambah__logo" style={{ background: t.warna }} translate="no">{miring(t.label)}</span>;
}

// Bagian: jendela tambah akun bayar.
export default function TambahAkunBayar({ profil, sudahAda, onTutup, onLanjut }) {
  // Data: jenis akun (e-wallet / bank).
  const [jenis, setJenis] = useState("ewallet");
  const [pilih, setPilih] = useState(""); // nama penyedia yang dipilih dari kotak
  // Data: nomor akun yang diketik.
  const [nomor, setNomor] = useState(profil.whatsapp || "");
  // Data: nama pemilik akun.
  const [pemilik, setPemilik] = useState(profil.nama || "");
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState({});

  const ew = jenis === "ewallet";
  const penyedia = pilih;

  // Fungsi: ganti jenis akun.
  const gantiJenis = (j) => {
    setJenis(j);
    setPilih("");
    setNomor(j === "ewallet" ? profil.whatsapp || "" : "");
    setGalat({});
  };

  // Fungsi: simpan akun baru.
  const kirim = (e) => {
    e.preventDefault();
    const g = {};
    const nama = penyedia.trim();
    if (!pilih) g.penyedia = ew ? "Pilih e-wallet dulu." : "Pilih bank dulu.";
    if (ew) {
      if (!waValid(nomor)) g.nomor = "Nomor HP tidak valid. Contoh: 0812 3456 7890";
    } else {
      const rek = nomor.replace(/\D/g, "");
      if (rek.length < 8 || rek.length > 18) g.nomor = "Nomor rekening 8–18 digit.";
      if (pemilik.trim().length < 3) g.pemilik = "Tulis nama pemilik sesuai buku tabungan.";
    }
    const nomorBersih = ew ? rapikanWa(nomor) : nomor.replace(/\D/g, "");
    if (!g.penyedia && !g.nomor && sudahAda(jenis, nama, nomorBersih)) g.nomor = `${nama} dengan nomor ini sudah tersimpan.`;
    setGalat(g);
    if (Object.keys(g).length) return;
    onLanjut({ jenis, penyedia: nama, nomor: nomorBersih, pemilik: ew ? "" : rapikanNama(pemilik) });
  };

  return (
    <Jendela judul="Tambah Rekening / Dompet Digital" ikon="plus" onTutup={onTutup}>
      {/* Formulir, saat dikirim: simpan akun baru, gaya: .pa-jendela__form */}
      <form className="pa-jendela__form mb-tambah" onSubmit={kirim} noValidate>
        {/* Kotak, gaya: .mb-tambah__jenis */}
        <div className="mb-tambah__jenis" role="radiogroup" aria-label="Jenis akun">
          {[["ewallet", "dompet", "E-Wallet"], ["bank", "bank", "Rekening Bank"]].map(([id, ikon, label]) => (
            <button key={id} type="button" role="radio" aria-checked={jenis === id} className={jenis === id ? "aktif" : ""} onClick={() => gantiJenis(id)}>
              <Ikon nama={ikon} />{label}
            </button>
          ))}
        </div>

        <div className="mb-tambah__bagian">
          <span className="mb-tambah__judul"><b>1</b>{ew ? "Pilih e-wallet" : "Pilih bank"}</span>
          {/* Kotak */}
          <div className={`mb-tambah__grid${ew ? " mb-tambah__grid--tiga" : " mb-tambah__grid--bank"}`} role="radiogroup" aria-label={ew ? "Pilih e-wallet" : "Pilih bank"}>
            {POPULER[jenis].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={pilih === n} className={`mb-tambah__kotak${pilih === n ? " aktif" : ""}`}
                onClick={() => { setPilih(n); setGalat((g) => ({ ...g, penyedia: "" })); }}>
                {/* Bagian Lencana */}
                <Lencana nama={n} />
                <span translate="no">{n}</span>
                {/* Muncul hanya kalau: pilih === n */}
                {pilih === n && <i className="mb-tambah__centang"><Ikon nama="cek" /></i>}
              </button>
            ))}
          </div>
          {/* Muncul hanya kalau: galat.penyedia */}
          {galat.penyedia && <small className="pa__galat">{galat.penyedia}</small>}
        </div>

        {pilih && (
          <div className="mb-tambah__bagian mb-tambah__muncul">
            <span className="mb-tambah__judul"><b>2</b>{ew ? `Nomor HP terdaftar di ${penyedia.trim() || "e-wallet"}` : "Data rekening"}</span>
            {/* Tampilan berbeda tergantung: ew (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
            {ew ? (
              <label className="pa__isian">
                <span className="mb-tambah__awalan">
                  <em>+62</em>
                  {/* Kolom isian (contoh isian: "812 3456 7890"), gaya: .galat.nomor */}
                  <input inputMode="tel" autoComplete="tel" placeholder="812 3456 7890" value={nomor.replace(/^0/, "")} className={galat.nomor ? "galat" : ""}
                    onChange={(e) => { setNomor("0" + e.target.value.replace(/[^\d\s-]/g, "").replace(/^0+/, "")); setGalat((g) => ({ ...g, nomor: "" })); }} />
                </span>
                {/* Muncul hanya kalau: galat.nomor */}
                {galat.nomor && <small className="pa__galat">{galat.nomor}</small>}
              </label>
            ) : (
              <div className="pa__dua">
                {/* Label isian "Nomor Rekening", gaya: .pa__isian */}
                <label className="pa__isian">
                  <span>Nomor Rekening</span>
                  {/* Kolom isian (contoh isian: "1234567890"), gaya: .galat.nomor */}
                  <input inputMode="numeric" placeholder="1234567890" value={nomor} className={galat.nomor ? "galat" : ""}
                    onChange={(e) => { setNomor(e.target.value.replace(/[^\d\s-]/g, "")); setGalat((g) => ({ ...g, nomor: "" })); }} />
                  {/* Muncul hanya kalau: galat.nomor */}
                  {galat.nomor && <small className="pa__galat">{galat.nomor}</small>}
                </label>
                {/* Label isian "Nama Pemilik", gaya: .pa__isian */}
                <label className="pa__isian">
                  <span>Nama Pemilik</span>
                  {/* Kolom isian, gaya: .galat.pemilik */}
                  <input autoComplete="name" value={pemilik} className={galat.pemilik ? "galat" : ""}
                    onChange={(e) => { setPemilik(e.target.value); setGalat((g) => ({ ...g, pemilik: "" })); }} />
                  {/* Muncul hanya kalau: galat.pemilik */}
                  {galat.pemilik && <small className="pa__galat">{galat.pemilik}</small>}
                </label>
              </div>
            )}
          </div>
        )}

        {ew && (
          <p className="mb-tambah__info">
            <Ikon nama="perisai" />
            <span>Kamu akan dialihkan ke aplikasi e-wallet untuk menyetujui koneksi dengan PIN di sana. Dimi tidak pernah melihat PIN atau kata sandimu.</span>
          </p>
        )}
        {/* Kotak "Batalkan", gaya: .pa__aksi */}
        <div className="pa__aksi">
          {/* Tombol "Batalkan", saat diklik: jalankan onTutup, gaya: .pa__batal */}
          <button type="button" className="pa__batal" onClick={onTutup}>Batalkan</button>
          {/* Tombol, gaya: .pa__tombol */}
          <button type="submit" className="pa__tombol" disabled={!pilih}>{ew ? "Lanjut ke Aplikasi" : "Simpan Rekening"}</button>
        </div>
      </form>
    </Jendela>
  );
}
