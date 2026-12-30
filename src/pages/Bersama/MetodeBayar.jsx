// ----- Isi file ini -----
// • Tab Metode Pembayaran di Pengaturan (sudah login): e-wallet, virtual account, metode utama, riwayat transaksi.

import { useEffect, useRef, useState } from "react";
import PersetujuanEwallet from "./PersetujuanEwallet.jsx";
import {
  EWALLET, LAINNYA, VA, ambilDompet, logoBayar, ambilUtama, hapusAkunBayar, hubungkan, namaMetode as namaDasar, putuskan,
  rupiah, rupiahPolos, samarkanNomor, samarkanRekening, simpanUtama, tambahAkunBayar, tandaPenyedia, tanggalTransaksi,
} from "../../utils/bayarDemo.js";
import { statusKloter } from "../../utils/notifDemo.js";
import { Ikon, Jendela } from "../SudahLogin/HalamanPengaturanSudahLogin.jsx";
import TambahAkunBayar from "./TambahAkunBayar.jsx";
import "./MetodeBayar.css";

import { miring } from "../../utils/miring.jsx";
const FILTER = [
  { id: "semua", label: "Semua" },
  { id: "ewallet", label: "E-Wallet" },
  { id: "va", label: "Virtual Account" },
  { id: "lain", label: "QRIS & Tunai" },
];
// Fungsi: rapikan nomor WhatsApp (hapus spasi, +62 → 0).
const rapikanWa = (t) => t.replace(/[\s-]/g, "").replace(/^\+?62/, "0");
// Fungsi: cek nomor WhatsApp benar (08xxxxxxxxx).
const waValid = (t) => /^08\d{8,12}$/.test(rapikanWa(t));

/** Kotak tanda metode pembayaran: logo resmi bila filenya ada di src/assets/logo-bayar/, selain itu kotak warna + nama. */
export function TandaMerek({ m, va, mini }) {
  const logo = logoBayar(m.id);
  const kelas = `mb__merek${va ? " mb__merek--va" : ""}${mini ? " mb__merek--mini" : ""}`;
  if (logo) {
    return (
      <span className={`${kelas} mb__merek--logo`} aria-hidden="true">
        {/* Gambar (dari logo) */}
        <img src={logo} alt="" loading="lazy" />
      </span>
    );
  }
  const panjang = m.label.length > 5;
  return (
    <span className={`${kelas}${panjang ? " mb__merek--panjang" : ""}`} style={{ background: m.warna }} aria-hidden="true" translate="no">
      {miring(m.label)}
    </span>
  );
}

/** Logo kecil di daftar riwayat transaksi: logo resmi, kotak warna e-wallet, atau ikon. */
function LogoRiwayat({ id }) {
  const logo = logoBayar(id);
  if (logo) return <span className="mb__riw-logo mb__riw-logo--gambar"><img src={logo} alt="" /></span>;
  const ew = EWALLET.find((m) => m.id === id);
  if (ew) return <span className="mb__riw-logo" style={{ background: ew.warna }} translate="no">{ew.label}</span>;
  return <span className="mb__riw-logo mb__riw-logo--ikon"><Ikon nama={id === "cod" ? "dompet" : "kartu"} /></span>;
}

/** Isi tab "Metode Pembayaran" (sudah login). */
export default function MetodeBayar({ email, profil, setPesan }) {
  // Data: e-wallet yang terhubung.
  const [dompet, setDompet] = useState(() => ambilDompet(email, profil.whatsapp || undefined));
  // Data: metode bayar utama.
  const [utama, setUtama] = useState(() => ambilUtama(email));
  const [menu, setMenu] = useState(null); // id e-wallet yang menu titik-tiganya terbuka
  const [jendela, setJendela] = useState(null); // {jenis:"kelola"|"hubungkan"|"tambah"|"riwayat"|"putuskan", id}
  // Data: jendela persetujuan e-wallet yang sedang terbuka.
  const [kodeWa, setKodeWa] = useState(null);
  // Data: nomor e-wallet yang diketik.
  const [nomor, setNomor] = useState("");
  // Data: centang persetujuan.
  const [setuju, setSetuju] = useState(true);
  // Data: pesan kesalahan yang tampil di bawah isian.
  const [galat, setGalat] = useState("");
  // Data: saring ulasan menurut jumlah bintang (0 = semua).
  const [filter, setFilter] = useState("semua");
  // Data: status kloter kukus.
  const [kloter, setKloter] = useState(() => statusKloter());
  const wadahMenu = useRef(null);

  // Otomatis: diulang setiap 60 detik (misalnya hitung mundur / ganti slide).
  useEffect(() => {
    const t = setInterval(() => setKloter(statusKloter()), 60000);
    return () => clearInterval(t);
  }, []);
  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    if (!menu) return;
    // Fungsi: tutup jendela / menu.
    const tutup = (e) => { if (!wadahMenu.current?.contains(e.target)) setMenu(null); };
    document.addEventListener("pointerdown", tutup);
    return () => document.removeEventListener("pointerdown", tutup);
  }, [menu]);

  const ew = dompet.ewallet;
  const akunTambahan = dompet.akun || [];
  const ewalletTambahan = akunTambahan.filter((a) => a.jenis === "ewallet");
  const bankTambahan = akunTambahan.filter((a) => a.jenis === "bank");
  const jumlahTerhubung = EWALLET.filter((m) => ew[m.id]?.terhubung).length + ewalletTambahan.length;
  // Fungsi: nama metode dari id.
  const namaMetode = (id) => namaDasar(id, dompet);
  // Fungsi: jenis metode (e-wallet / VA) dari id.
  const jenisMetode = (id) => {
    const a = akunTambahan.find((x) => x.id === id);
    if (a) return a.jenis === "bank" ? "va" : "ewallet";
    return EWALLET.some((m) => m.id === id) ? "ewallet" : VA.some((m) => m.id === id) ? "va" : "lain";
  };
  // Fungsi: tutup jendela / menu.
  const tutup = () => { setJendela(null); setGalat(""); };

  // Fungsi: jadikan metode utama.
  const jadikanUtama = (id) => {
    if (id === utama) return;
    setUtama(simpanUtama(email, id));
    setMenu(null);
    setPesan(`${namaMetode(id)} sekarang jadi metode pembayaran utama.`);
  };

  // ----- Hubungkan e-wallet -----
  const bukaHubungkan = (id) => {
    setNomor(profil.whatsapp || "");
    setSetuju(true);
    setGalat("");
    setJendela({ jenis: "hubungkan", id });
  };
  // Fungsi: hubungkan e-wallet.
  const kirimHubungkan = (e) => {
    e.preventDefault();
    if (!waValid(nomor)) return setGalat("Nomor tidak valid. Contoh: 0812 3456 7890");
    if (!setuju) return setGalat("Centang persetujuan untuk melanjutkan.");
    const id = jendela.id;
    setJendela(null);
    setKodeWa({ id, nomor: rapikanWa(nomor) });
  };
  // ----- Tambah rekening / dompet apa pun -----
  const sudahAda = (jenis, nama, n) => {
    const k = nama.toLowerCase();
    if (jenis === "ewallet") {
      const dasar = EWALLET.find((m) => m.nama.toLowerCase() === k);
      if (dasar && ew[dasar.id]?.terhubung && ew[dasar.id].nomor === n) return true;
    }
    return akunTambahan.some((a) => a.jenis === jenis && a.penyedia.toLowerCase() === k && a.nomor === n);
  };
  // Fungsi: lanjutkan tambah akun bayar baru.
  const lanjutTambah = (data) => {
    setJendela(null);
    // GoPay/OVO/DANA yang belum terhubung → hubungkan kartunya sendiri.
    const dasar = data.jenis === "ewallet" && EWALLET.find((m) => m.nama.toLowerCase() === data.penyedia.toLowerCase());
    if (dasar && !ew[dasar.id]?.terhubung) return setKodeWa({ id: dasar.id, nomor: data.nomor });
    // Rekening bank cukup disimpan sebagai tujuan transfer / refund: tidak perlu kode WhatsApp.
    if (data.jenis === "bank") {
      setDompet(tambahAkunBayar(email, data));
      return setPesan(`Rekening ${data.penyedia} berhasil ditambahkan.`);
    }
    setKodeWa({ tambah: data, nomor: data.jenis === "ewallet" ? data.nomor : profil.whatsapp || "" });
  };
  // Fungsi: hapus akun bayar tambahan.
  const hapusTambahan = (a) => {
    setDompet(hapusAkunBayar(email, a.id));
    const dulu = utama === a.id;
    if (dulu) setUtama(simpanUtama(email, ""));
    tutup();
    setPesan(`${namaMetode(a.id)} dihapus.${dulu ? " Pilih metode utama yang baru." : ""}`);
  };

  // Fungsi: e-wallet berhasil disetujui.
  const kodeBenar = () => {
    if (kodeWa.tambah) {
      const t = kodeWa.tambah;
      setDompet(tambahAkunBayar(email, t));
      setKodeWa(null);
      return setPesan(`${t.jenis === "bank" ? `Rekening ${t.penyedia}` : t.penyedia} berhasil ditambahkan.`);
    }
    const { id, nomor: n } = kodeWa;
    setDompet(hubungkan(email, id, n));
    setKodeWa(null);
    setPesan(`${namaMetode(id)} berhasil dihubungkan.`);
  };

  // ----- Kelola -----
  const lepas = (id) => {
    setDompet(putuskan(email, id));
    if (utama === id) setUtama(simpanUtama(email, ""));
    tutup();
    setPesan(`${namaMetode(id)} diputuskan.${utama === id ? " Pilih metode utama yang baru." : ""}`);
  };

  const riwayat = dompet.riwayat.filter((t) => filter === "semua" || jenisMetode(t.metode) === filter);
  const totalKeluar = riwayat.filter((t) => t.jumlah < 0).reduce((a, t) => a + t.jumlah, 0);
  const w = jendela?.id ? EWALLET.find((m) => m.id === jendela.id) : null;
  const dataW = w ? ew[w.id] : null;

  return (
    <div className="mb">
      {/* ===== Judul ===== */}
      <div className="mb__judul">
        <div>
          {/* Judul besar halaman "Metode Pembayaran" */}
          <h1>Metode Pembayaran</h1>
          <p>Kelola akun e-wallet, virtual account, dan QRIS untuk checkout cepat tanpa ribet.</p>
        </div>
        {/* Tombol "Tambah Rekening / Dompet Digital", saat diklik: ubah data jendela, gaya: .pa__tombol */}
        <button type="button" className="pa__tombol mb__tambah" onClick={() => setJendela({ jenis: "tambah" })}>
          <Ikon nama="plus" />Tambah Rekening / Dompet Digital
        </button>
      </div>

      <div className="mb__grid">
        {/* Kotak "Dompet Digital Terhubung", gaya: .mb__utama */}
        <div className="mb__utama">
          {/* ===== E-wallet ===== */}
          <div className="mb__seksi">
            {/* Judul bagian "Dompet Digital Terhubung" */}
            <h2><Ikon nama="dompet" />Dompet Digital Terhubung</h2>
            <span className="mb__jumlah">{jumlahTerhubung} Terhubung</span>
          </div>
          {/* Kotak "Terhubung", gaya: .mb__ewallet */}
          <div className="mb__ewallet">
            {EWALLET.filter((m) => ew[m.id]?.terhubung).map((m) => {
              const d = ew[m.id] || {};
              return (
                <article key={m.id} className={`pa__kartu mb__dompet${utama === m.id ? " mb__dompet--utama" : ""}`}>
                  <div className="mb__dompet-atas">
                    {/* Bagian TandaMerek */}
                    <TandaMerek m={m} />
                    <div>
                      {/* Judul kecil "Terhubung" */}
                      <h3><span translate="no">{miring(m.nama)}</span><em className="mb__chip-hijau">Terhubung</em>{utama === m.id && <em className="mb__chip-oranye">Utama</em>}</h3>
                      <p>{samarkanNomor(d.nomor)}</p>
                    </div>
                    <div className="mb__menu-wadah" ref={menu === m.id ? wadahMenu : null}>
                      {/* Tombol ikon titik3, saat diklik: ubah data menu, gaya: .mb__titik */}
                      <button type="button" className="mb__titik" aria-label={`Menu ${m.nama}`} aria-expanded={menu === m.id}
                        onClick={() => setMenu(menu === m.id ? null : m.id)}><Ikon nama="titik3" /></button>
                      {/* Muncul hanya kalau: menu === m.id */}
                      {menu === m.id && (
                        <div className="mb__menu" role="menu">
                          {/* Tombol ikon bintang, saat diklik: jadikan metode utama */}
                          <button type="button" role="menuitem" disabled={utama === m.id} onClick={() => jadikanUtama(m.id)}><Ikon nama="bintang" />{utama === m.id ? "Sudah metode utama" : "Jadikan metode utama"}</button>
                          {/* Tombol "Putuskan koneksi", gaya: .mb__menu-bahaya */}
                          <button type="button" role="menuitem" className="mb__menu-bahaya" onClick={() => { setMenu(null); setJendela({ jenis: "putuskan", id: m.id }); }}><Ikon nama="keluar" />Putuskan koneksi</button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mb__dompet-bawah">
                    <div><small>Status</small><span className="mb__saldo-kecil">Siap dipakai saat checkout</span></div>
                    {/* Tombol "Kelola", saat diklik: ubah data jendela, gaya: .mb__kelola */}
                    <button type="button" className="mb__kelola" onClick={() => setJendela({ jenis: "kelola", id: m.id })}>Kelola</button>
                  </div>
                </article>
              );
            })}
            {ewalletTambahan.map((a) => (
              <article key={a.id} className={`pa__kartu mb__dompet${utama === a.id ? " mb__dompet--utama" : ""}`}>
                <div className="mb__dompet-atas">
                  <TandaMerek m={tandaPenyedia(a.penyedia)} />
                  <div>
                    <h3>{a.penyedia}<em className="mb__chip-hijau">Terhubung</em>{utama === a.id && <em className="mb__chip-oranye">Utama</em>}</h3>
                    <p>{samarkanNomor(a.nomor)}</p>
                  </div>
                  <div className="mb__menu-wadah" ref={menu === a.id ? wadahMenu : null}>
                    <button type="button" className="mb__titik" aria-label={`Menu ${a.penyedia}`} aria-expanded={menu === a.id}
                      onClick={() => setMenu(menu === a.id ? null : a.id)}><Ikon nama="titik3" /></button>
                    {menu === a.id && (
                      <div className="mb__menu" role="menu">
                        <button type="button" role="menuitem" disabled={utama === a.id} onClick={() => jadikanUtama(a.id)}><Ikon nama="bintang" />{utama === a.id ? "Sudah metode utama" : "Jadikan metode utama"}</button>
                        <button type="button" role="menuitem" className="mb__menu-bahaya" onClick={() => { setMenu(null); setJendela({ jenis: "hapusAkun", akun: a }); }}><Ikon nama="sampah" />Hapus</button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mb__dompet-bawah">
                  <div><small>Ditambahkan sendiri</small><span className="mb__saldo-kecil">Saldo dicek saat checkout</span></div>
                  {utama === a.id
                    ? <span className="mb__verif"><Ikon nama="cekBulat" />Sedang Dipakai</span>
                    : <button type="button" className="mb__kelola" onClick={() => jadikanUtama(a.id)}>Gunakan</button>}
                </div>
              </article>
            ))}
          </div>
          {EWALLET.some((m) => !ew[m.id]?.terhubung) && (
            <>
              <p className="mb__sublabel">Belum terhubung</p>
              <div className="mb__ewallet mb__ewallet--putus">
                {EWALLET.filter((m) => !ew[m.id]?.terhubung).map((m) => (
                  <article key={m.id} className="mb__dompet mb__dompet--putus">
                    <TandaMerek m={m} />
                    <div><h3>{miring(m.nama)}</h3><p>{miring(m.ajakan)}</p></div>
                    <button type="button" className="mb__hubung" onClick={() => bukaHubungkan(m.id)}>Hubungkan Akun</button>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* ===== Virtual account ===== */}
          <div className="mb__seksi">
            <h2><Ikon nama="bank" />Rekening Virtual &amp; Transfer Bank</h2>
          </div>
          <div className="pa__kartu mb__va">
            {VA.map((v) => (
              <div key={v.id} className={`mb__va-baris${utama === v.id ? " mb__va-baris--utama" : ""}`}>
                <TandaMerek m={{ id: v.id, label: v.kode, warna: v.warna }} va />
                <div>
                  <h3><span translate="no">{miring(v.nama)}</span>{utama === v.id && <em className="mb__chip-isi">Metode Utama</em>}</h3>
                  <p>{utama === v.id ? "Langsung terpilih saat checkout" : v.sub}</p>
                </div>
                {utama === v.id
                  ? <span className="mb__verif"><Ikon nama="cekBulat" />Sedang Dipakai</span>
                  : <button type="button" className="mb__kelola" onClick={() => jadikanUtama(v.id)}>Gunakan</button>}
              </div>
            ))}
            {/* Rekening yang ditambahkan lewat "Tambah Rekening" otomatis masuk ke daftar ini. */}
            {bankTambahan.map((a) => (
              <div key={a.id} className={`mb__va-baris${utama === a.id ? " mb__va-baris--utama" : ""}`}>
                <TandaMerek m={tandaPenyedia(a.penyedia)} va />
                <div>
                  <h3>Rekening {a.penyedia}{utama === a.id && <em className="mb__chip-isi">Metode Utama</em>}</h3>
                  <p>{samarkanRekening(a.nomor)} a.n. {a.pemilik} • Bayar lewat transfer bank</p>
                </div>
                {utama === a.id
                  ? <span className="mb__verif"><Ikon nama="cekBulat" />Sedang Dipakai</span>
                  : <button type="button" className="mb__kelola" onClick={() => jadikanUtama(a.id)}>Gunakan</button>}
                <button type="button" className="mb__hapus" aria-label={`Hapus rekening ${a.penyedia}`} onClick={() => setJendela({ jenis: "hapusAkun", akun: a })}><Ikon nama="sampah" /></button>
              </div>
            ))}
            <button type="button" className="mb__va-tambah" onClick={() => setJendela({ jenis: "tambah" })}><Ikon nama="plus" />Tambah rekening bank lain</button>
          </div>

          {/* ===== Lainnya ===== */}
          <div className="mb__seksi"><h2><Ikon nama="kilat" />Pembayaran Instan dan Metode Lainnya</h2></div>
          <div className="mb__lain">
            {LAINNYA.map((l) => {
              const codTutup = l.id === "cod" && !kloter.buka;
              return (
                <article key={l.id} className={`pa__kartu mb__lain-kartu${utama === l.id ? " mb__lain-kartu--utama" : ""}`}>
                  {logoBayar(l.id)
                    ? <span className="mb__lain-ikon mb__lain-ikon--logo"><img src={logoBayar(l.id)} alt="" /></span>
                    : <span className={`mb__lain-ikon mb__lain-ikon--${l.id}`}><Ikon nama={l.ikon} /></span>}
                  <h3>{miring(l.nama)}{utama === l.id && <em className="mb__chip-isi">Metode Utama</em>}</h3>
                  <p>{miring(l.sub)}</p>
                  <div className="mb__lain-bawah">
                    <span className={codTutup ? "mb__catatan-abu" : "mb__catatan"}><i />{l.id === "cod" ? (codTutup ? "Dapur sedang tutup" : "Tersedia selama dapur buka") : l.catatan}</span>
                    {utama === l.id
                      ? <span className="mb__verif"><Ikon nama="cekBulat" />Sedang Dipakai</span>
                      : <button type="button" className="mb__kelola" onClick={() => jadikanUtama(l.id)}>Gunakan</button>}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* ===== Samping ===== */}
        <aside className="mb__samping">
          <section className="pa__kartu mb__aktivitas">
            <h2><Ikon nama="jam" />Aktivitas terakhir</h2>
            <ul>
              {dompet.riwayat.slice(0, 2).map((t) => (
                <li key={t.id}>
                  <LogoRiwayat id={t.metode} />
                  <div><b>{miring(t.judul)}</b><small>{miring(t.sub)}</small></div>
                  <em className={t.jumlah > 0 ? "mb__uang-masuk" : ""}>{rupiah(t.jumlah)}</em>
                </li>
              ))}
            </ul>
            <button type="button" className="mb__riwayat" onClick={() => { setFilter("semua"); setJendela({ jenis: "riwayat" }); }}>Lihat Riwayat Transaksi</button>
            <div className="mb__jaminan">
            <h2><Ikon nama="perisai" />Tips bayar aman</h2>
            <div><Ikon nama="gembok" /><p><b>Jangan bagikan PIN &amp; OTP</b>Dimi tidak pernah meminta PIN e-wallet atau kode OTP lewat chat maupun telepon.</p></div>
            <div><Ikon nama="struk" /><p><b>Bayar hanya di halaman Dimi</b>Abaikan link pembayaran dari nomor tak dikenal. Struk resmi selalu ada di Pesanan Saya.</p></div>
            </div>
          </section>
        </aside>
      </div>

      {/* ===== Jendela ===== */}
      {jendela?.jenis === "tambah" && (
        <TambahAkunBayar profil={profil} sudahAda={sudahAda} onTutup={tutup} onLanjut={lanjutTambah} />
      )}

      {jendela?.jenis === "hapusAkun" && (
        <Jendela judul={`Hapus ${namaMetode(jendela.akun.id)}?`} ikon="peringatan" bahaya kecil onTutup={tutup}>
          <p className="pa-jendela__teks">
            {namaMetode(jendela.akun.id)} ({jendela.akun.jenis === "bank" ? samarkanRekening(jendela.akun.nomor) : samarkanNomor(jendela.akun.nomor)}) akan dihapus dari akun Dimi.
            {utama === jendela.akun.id && <> Setelah itu kamu perlu memilih metode utama yang baru.</>} Kamu bisa menambahkannya lagi kapan saja.
          </p>
          <div className="pa__aksi">
            <button type="button" className="pa__batal" onClick={tutup}>Batalkan</button>
            <button type="button" className="pa__tombol pa__tombol--bahaya" onClick={() => hapusTambahan(jendela.akun)}>Hapus</button>
          </div>
        </Jendela>
      )}

      {jendela?.jenis === "hubungkan" && w && (
        <Jendela judul={`Hubungkan ${w.nama}`} ikon="dompet" kecil onTutup={tutup}>
          <form className="pa-jendela__form" onSubmit={kirimHubungkan} noValidate>
            <p className="pa-jendela__teks">Masukkan nomor HP yang terdaftar di {miring(w.nama)}. Setelah itu kamu dialihkan ke aplikasi {miring(w.nama)} untuk menyetujui koneksi dengan PIN. Dimi tidak pernah melihat PIN-mu.</p>
            <label className="pa__isian">
              <span>Nomor HP {miring(w.nama)}</span>
              <input inputMode="tel" autoComplete="tel" autoFocus placeholder="0812 3456 7890" value={nomor}
                className={galat ? "galat" : ""} onChange={(e) => { setNomor(e.target.value.replace(/[^\d\s-+]/g, "")); setGalat(""); }} />
              {galat && <small className="pa__galat">{galat}</small>}
            </label>
            <label className="mb__setuju">
              <input type="checkbox" checked={setuju} onChange={(e) => { setSetuju(e.target.checked); setGalat(""); }} />
              Saya mengizinkan Dimi menyimpan token pembayaran {miring(w.nama)} (bukan PIN atau kata sandi).
            </label>
            <div className="pa__aksi">
              <button type="button" className="pa__batal" onClick={tutup}>Batalkan</button>
              <button type="submit" className="pa__tombol" disabled={!nomor.trim()}>Lanjut ke {miring(w.nama)}</button>
            </div>
          </form>
        </Jendela>
      )}

      {jendela?.jenis === "kelola" && w && dataW?.terhubung && (
        <Jendela judul={`Kelola ${w.nama}`} ikon="dompet" onTutup={tutup}>
          <div className="mb__kelola-isi">
            <div className="mb__kelola-kepala">
              <TandaMerek m={w} />
              <div><b>{miring(w.nama)}</b><small>{samarkanNomor(dataW.nomor)}</small></div>
                          </div>
            <div className="mb__kelola-baris">
              <div><b>Metode utama</b><small>{utama === w.id ? `${w.nama} dipakai otomatis saat checkout.` : (utama ? `Sekarang: ${namaMetode(utama)}` : "Belum ada metode utama")}</small></div>
              {utama === w.id ? <span className="mb__verif"><Ikon nama="cekBulat" />Sedang Dipakai</span>
                : <button type="button" className="mb__kelola" onClick={() => jadikanUtama(w.id)}>Jadikan Utama</button>}
            </div>
          </div>
          <div className="pa__aksi mb__kelola-aksi">
            <button type="button" className="mb__putus" onClick={() => setJendela({ jenis: "putuskan", id: w.id })}>Putuskan Koneksi</button>
            <button type="button" className="pa__tombol" onClick={tutup}>Selesai</button>
          </div>
        </Jendela>
      )}

      {jendela?.jenis === "putuskan" && w && (
        <Jendela judul={`Putuskan ${w.nama}?`} ikon="peringatan" bahaya kecil onTutup={tutup}>
          <p className="pa-jendela__teks">
            {miring(w.nama)} ({samarkanNomor(dataW?.nomor)}) tidak bisa dipakai bayar sampai dihubungkan lagi.
            {utama === w.id && <> Setelah itu kamu perlu memilih metode utama yang baru.</>} Saldo di {miring(w.nama)} tetap aman di akun {miring(w.nama)}-mu.
          </p>
          <div className="pa__aksi">
            <button type="button" className="pa__batal" onClick={tutup}>Batalkan</button>
            <button type="button" className="pa__tombol pa__tombol--bahaya" onClick={() => lepas(w.id)}>Putuskan</button>
          </div>
        </Jendela>
      )}

      {jendela?.jenis === "riwayat" && (
        <Jendela judul="Riwayat Transaksi" ikon="struk" onTutup={tutup}>
          <div className="mb__filter">
            {FILTER.map((f) => (
              <button key={f.id} type="button" className={filter === f.id ? "aktif" : ""} onClick={() => setFilter(f.id)}>{miring(f.label)}</button>
            ))}
          </div>
          {riwayat.length ? (
            <ul className="mb__daftar-riwayat">
              {riwayat.map((t) => (
                <li key={t.id}>
                  <LogoRiwayat id={t.metode} />
                  <div><b>{miring(t.judul)}</b><small>{miring(t.sub)} • {namaMetode(t.metode)}</small><small>{tanggalTransaksi(t.waktu)}</small></div>
                  <em className={t.jumlah > 0 ? "mb__uang-masuk" : ""}>{rupiah(t.jumlah)}</em>
                </li>
              ))}
            </ul>
          ) : <p className="pa-jendela__teks mb__kosong">Belum ada transaksi di kategori ini.</p>}
          <div className="mb__total"><span>Total pengeluaran</span><b>{rupiahPolos(totalKeluar)}</b></div>
        </Jendela>
      )}

      {kodeWa && (
        <PersetujuanEwallet
          nama={kodeWa.tambah ? kodeWa.tambah.penyedia : namaMetode(kodeWa.id)}
          nomor={kodeWa.nomor}
          onBatal={() => setKodeWa(null)} onBerhasil={kodeBenar} />
      )}
    </div>
  );
}
