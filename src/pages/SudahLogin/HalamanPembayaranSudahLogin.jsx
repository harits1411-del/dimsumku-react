// ===== Pembayaran — SUDAH LOGIN =====
// Alamat: /pembayaran
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanPembayaranBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Pembayaran: pilih cara bayar (QRIS, e-wallet, virtual account, tunai), catatan, ringkasan, lalu jendela bayar (QR/VA).
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanPembayaran.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanPembayaranSudahLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { rupiah } from "../Bersama/dataMenu.js";
import { ambilProfil, ambilSesi } from "../../utils/akunDemo.js";
import { DAPUR } from "../../utils/alamatDemo.js";
import { ambilKeranjang, dipilih, hapusDariKeranjang, sesiBerikutnya } from "../../utils/keranjangDemo.js";
import { buatPesanan } from "../../utils/pesananDemo.js";
import { catatKilatTerbayar } from "../../utils/promoKilatDemo.js";
import { hitungVoucher, selesaikanVoucher, simpanVoucher, voucherDiklaim } from "../../utils/voucherDemo.js";
import { miring } from "../../utils/miring.jsx";
import { ambilUtama, bayarEwallet, infoEwallet, logoBayar, samarkanNomor } from "../../utils/bayarDemo.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanPembayaran.css";
import "./HalamanPembayaranSudahLogin.css";

// ===== Halaman Pembayaran (checkout) =====
// Menu yang dicentang di Keranjang Belanja → ambil di toko, pilih cara bayar → Bayar Sekarang.
// Pembayaran DISIMULASIKAN (demo): tidak ada uang yang ditarik. Setelah "lunas", pesanan dibuat
// dan pembeli dipindah ke Pesanan Saya.

const METODE_BAYAR = [
  { id: "qris", judul: "QRIS Dinamis", sub: "GoPay, OVO, DANA, BCA Mobile & Livin' by Mandiri", ikon: "qr" },
  { id: "ewallet", judul: "E-Wallet", sub: "GoPay, OVO, atau DANA yang sudah terhubung", ikon: "dompet" },
  { id: "va", judul: "Transfer Virtual Account", sub: "BCA & Mandiri (cek otomatis 24 jam)", ikon: "bank" },
  { id: "cod", judul: "Bayar Tunai di Kasir", sub: "Bayar tunai di kasir Dapur Sengkaling saat mengambil pesanan", ikon: "uang" },
];
const BANK_VA = [
  { id: "BCA", awalan: "39358" }, { id: "Mandiri", awalan: "89608" },
];

const JALUR = {
  petir: <path d="M13 3 5 13h6l-1 8 8-10h-6Z" />,
  kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
  kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
  struk: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
  label: <><path d="M3 12V4h8l10 10-8 8Z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
  truk: <><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></>,
  motor: <><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17h6l3-7h3M9 10h4" /></>,
  toko: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z" /><path d="M5 13v7h14v-7" /></>,
  telepon: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  lokasi: <><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
  roket: <><path d="M5 15c-1.5 1.5-2 4-2 6 2 0 4.5-.5 6-2" /><path d="M9 15 6 12l3-3c3-3 7-5 12-6-1 5-3 9-6 12l-3 3Z" /><circle cx="15" cy="9" r="1.5" /></>,
  perisai: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  qr: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></>,
  bank: <><path d="M3 10 12 4l9 6" /><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18" /></>,
  dompet: <><path d="M4 7a2 2 0 0 1 2-2h11v4" /><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M16 13.5h2" /></>,
  uang: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 9v.01M18 15v.01" /></>,
  cek: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.7L16 10" /></>,
  lencana: <><path d="m12 2 2.4 2 3.1-.2.7 3 2.6 1.8-1.1 2.9 1.1 2.9-2.6 1.8-.7 3-3.1-.2L12 21l-2.4-2-3.1.2-.7-3-2.6-1.8 1.1-2.9-1.1-2.9 2.6-1.8.7-3 3.1.2Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  catatan: <><path d="M4 6h10M4 10h7M4 14h5" /><path d="m14 18 6-6-2-2-6 6v2Z" /></>,
  salin: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  silang: <path d="M6 6l12 12M18 6 6 18" />,
  jam: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
};
// Bagian: gambar ikon garis kecil. Bentuk ikon ada di daftar jalur/JALUR.
function Ikon({ nama }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

/** Kotak penanda di 3 pojok QR. */
function Mata({ x, y }) {
  return <g transform={`translate(${x} ${y})`}><rect width="7" height="7" /><rect x="1" y="1" width="5" height="5" fill="#fff" /><rect x="2" y="2" width="3" height="3" /></g>;
}

/** Pola QR contoh (bukan QR asli — hanya untuk demo). */
function QrDemo({ isi }) {
  const n = 25;
  let benih = [...isi].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  // Fungsi: bagian pembuat gambar QR contoh (bukan QR asli).
  const acak = () => ((benih = (benih * 1103515245 + 12345) >>> 0) % 100) / 100;
  const kotak = [];
  // Fungsi: bagian pembuat gambar QR contoh (kotak di pojok).
  const pojok = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!pojok(x, y) && acak() > 0.52) kotak.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} className="pb__qr" role="img" aria-label="Kode QR pembayaran (demo)">
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#fff" />
      <g fill="#12172b">{kotak}<Mata x={0} y={0} /><Mata x={n - 7} y={0} /><Mata x={0} y={n - 7} /></g>
    </svg>
  );
}

/** Jendela pembayaran: QRIS (pindai) / VA (salin nomor) / COD (konfirmasi). */
function JendelaBayar({ metode, bank, dompet, total, kodeBayar, nomorVa, onTutup, onLunas }) {
  // Batas waktu bayar (demo): 1 menit 20 detik untuk QRIS & Virtual Account.
  const BATAS_DETIK = 80;
  // Data: sisa waktu QR sebelum kedaluwarsa.
  const [detik, setDetik] = useState(BATAS_DETIK);
  // Data: true saat pembayaran sedang diproses (tombol dikunci).
  const [proses, setProses] = useState(false);
  // Data: true = kode sudah disalin.
  const [tersalin, setTersalin] = useState(false);
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => {
    const t = setInterval(() => setDetik((d) => Math.max(0, d - 1)), 1000);
    // Fungsi: tekan tombol Esc untuk menutup jendela.
    const esc = (e) => e.key === "Escape" && !proses && onTutup();
    window.addEventListener("keydown", esc);
    return () => { clearInterval(t); window.removeEventListener("keydown", esc); };
  }, [onTutup, proses]);
  const habis = detik === 0;
  const waktu = `${String(Math.floor(detik / 60)).padStart(2, "0")}:${String(detik % 60).padStart(2, "0")}`;
  // Fungsi: tandai pembayaran berhasil (demo) lalu buat pesanan.
  const lunas = () => { setProses(true); setTimeout(onLunas, 1200); };
  // Fungsi: menyalin kode ke clipboard.
  const salin = async () => {
    try { await navigator.clipboard.writeText(nomorVa); } catch { /* abaikan */ }
    setTersalin(true); setTimeout(() => setTersalin(false), 1800);
  };

  return createPortal(
    <div className="pb__layar" role="dialog" aria-modal="true" aria-labelledby="pb-jendela-judul">
      <div className="pb__jendela">
        <button type="button" className="pb__tutup" aria-label="Tutup" onClick={onTutup} disabled={proses}><Ikon nama="silang" /></button>
        <h2 id="pb-jendela-judul">{metode === "qris" ? "Pindai QRIS untuk Membayar" : metode === "va" ? `Transfer ke Virtual Account ${bank}` : metode === "ewallet" ? `Bayar dengan ${dompet.nama}` : "Konfirmasi Bayar di Kasir"}</h2>
        <p className="pb__jendela-total">Total tagihan <b>{rupiah(total)}</b></p>

        {metode === "qris" && (
          <>
            {logoBayar("qris") && <img className="pb__logo-jendela" src={logoBayar("qris")} alt="QRIS" />}
            <QrDemo isi={kodeBayar} />
            <small className="pb__catatan-demo">Kode QR contoh untuk demo — tidak bisa dipindai sungguhan.</small>
          </>
        )}
        {metode === "va" && (
          <div className="pb__va">
            <small className="pb__va-label">{logoBayar(bank) && <img src={logoBayar(bank)} alt="" />}Nomor Virtual Account {bank}</small>
            <div><b>{nomorVa.replace(/(\d{4})(?=\d)/g, "$1 ")}</b><button type="button" onClick={salin}><Ikon nama="salin" />{tersalin ? "Tersalin" : "Salin"}</button></div>
            <ol>
              <li>Buka m-banking {bank}, pilih <b>Transfer → Virtual Account</b>.</li>
              <li>Masukkan nomor di atas, pastikan nama penerima <b>DIMI DIMSUM</b>.</li>
              <li>Bayar sesuai total, lalu kembali ke halaman ini.</li>
            </ol>
          </div>
        )}
        {metode === "ewallet" && (
          <div className="pb__ewallet">
            <div className="pb__ewallet-kepala">
              {logoBayar(dompet.id) ? <img src={logoBayar(dompet.id)} alt={dompet.nama} /> : <i style={{ background: dompet.warna }}>{dompet.nama}</i>}
              <span><b>{dompet.nama}</b><small>{samarkanNomor(dompet.nomor)}</small></span>
            </div>
            <dl>
              <div><dt>Saldo sekarang</dt><dd>{rupiah(dompet.saldo)}</dd></div>
              <div><dt>Dipotong untuk pesanan</dt><dd>−{rupiah(total)}</dd></div>
              <div className="pb__ewallet-sisa"><dt>Sisa saldo</dt><dd>{rupiah(dompet.saldo - total)}</dd></div>
            </dl>
          </div>
        )}
        {metode === "cod" && (
          <div className="pb__cod">
            <Ikon nama="uang" />
            <p>Siapkan uang tunai <b>{rupiah(total)}</b>. Bayar di kasir Dapur Sengkaling saat mengambil pesanan. Usahakan uang pas, ya!</p>
          </div>
        )}

        {metode !== "cod" && (
          <p className={`pb__hitung${habis ? " pb__hitung--habis" : ""}`}><Ikon nama="jam" />{habis ? "Waktu pembayaran habis. Tutup lalu coba bayar lagi." : <>Selesaikan dalam <b>{waktu}</b></>}</p>
        )}
        <button type="button" className="pb__lunas" disabled={proses || habis} onClick={lunas}>
          {proses ? "Memeriksa pembayaran…" : metode === "cod" ? "Konfirmasi Pesanan (Bayar di Kasir)" : metode === "ewallet" ? `Bayar ${rupiah(total)} dengan ${dompet.nama}` : "Saya Sudah Bayar (Demo)"}
        </button>
        <small className="pb__catatan-demo">Simulasi pembayaran untuk tugas sekolah — tidak ada uang yang ditarik.</small>
      </div>
    </div>,
    document.body
  );
}

// Bagian: halaman Pembayaran versi SUDAH LOGIN. Susunan tampilannya ada di bagian return ( ... ) di bawah.
export default function HalamanPembayaranSudahLogin() {
  const navigate = useNavigate();
  const [pengguna] = useState(() => ambilSesi());
  // Data: isi keranjang (menu, jumlah, harga).
  const [isi] = useState(ambilKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Semua pesanan diambil di toko (Dapur Sengkaling): tidak ada kurir & ongkir.
  // Metode utama dari halaman Metode Pembayaran (kalau e-wallet, langsung terpilih).
  const [utama] = useState(() => (ambilUtama(pengguna.email)));
  // Data: cara bayar yang dipilih (QRIS / e-wallet / VA / tunai).
  const [metode, setMetode] = useState(() => (["gopay", "ovo", "dana"].includes(utama) ? "ewallet" : "qris"));
  const [daftarEwallet] = useState(() => (infoEwallet(pengguna.email)));
  // Data: e-wallet yang dipilih (GoPay / OVO / DANA).
  const [ewallet, setEwallet] = useState(() => (["gopay", "ovo", "dana"].includes(utama) ? utama : daftarEwallet.find((w) => w.terhubung)?.id || "gopay"));
  // Data: bank virtual account yang dipilih.
  const [bank, setBank] = useState("BCA");
  // Data: catatan untuk dapur.
  const [catatan, setCatatan] = useState("");
  // Data: true = jendela pembayaran (QR/VA) sedang terbuka.
  const [jendela, setJendela] = useState(false);
  // Data: waktu sekarang, diperbarui tiap detik untuk hitung mundur.
  const [kini] = useState(() => Date.now());
  const [kodeBayar] = useState(() => `DIMI${Date.now().toString().slice(-8)}`);

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: pesan hilang sendiri setelah 2.8 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  // Hitungan: menu di keranjang yang dicentang.
  const terpilih = isi.filter(dipilih);
  // Hitungan: jumlah harga menu yang dipilih (sebelum potongan).
  const subtotal = terpilih.reduce((n, i) => n + i.harga * i.jumlah, 0);
  const kode = voucherDiklaim();
  // Hitungan: hasil hitung voucher (potongan, kekurangan belanja).
  const voucher = kode ? hitungVoucher(kode, subtotal, 0) : { potongan: 0, gratisOngkir: false, kurang: 0 };
  // Hitungan: total yang harus dibayar (setelah potongan).
  const total = Math.max(0, subtotal - voucher.potongan);
  // Hitungan: perkiraan jam siap (kloter kukus berikutnya).
  const sesi = sesiBerikutnya(kini);
  const catatanMenu = terpilih.filter((i) => i.catatan).map((i) => `${i.nama}: ${i.catatan}`);
  const nomorVa = `${BANK_VA.find((b) => b.id === bank).awalan}${profilKontak(pengguna).replace(/\D/g, "").slice(-11).padStart(11, "0")}`;

  const dompet = daftarEwallet.find((w) => w.id === ewallet);
  // Fungsi: tombol Bayar, buka jendela pembayaran.
  const bayar = () => {
    if (!terpilih.length) return setPesan("Belum ada menu yang dipilih di keranjang.");
    if (metode === "ewallet") {
      if (!dompet?.terhubung) return setPesan(`${dompet?.nama || "E-wallet"} belum terhubung. Hubungkan dulu di Akun Saya → Metode Pembayaran, atau pilih e-wallet lain.`);
      if (dompet.saldo < total) return setPesan(`Saldo ${dompet.nama} kurang ${rupiah(total - dompet.saldo)}. Isi saldo lewat aplikasi ${dompet.nama}, lalu coba lagi, atau pilih cara bayar lain.`);
    }
    setJendela(true);
  };
  // Fungsi: tandai pembayaran berhasil (demo) lalu buat pesanan.
  const lunas = () => {
    const labelBayar = metode === "qris" ? "QRIS" : metode === "va" ? `VA ${bank}` : metode === "ewallet" ? dompet.nama : "Tunai di Kasir";
    const p = buatPesanan(
      terpilih.map(({ nama, jumlah, harga, opsi, catatan: c, foto, kilat, hargaNormal }) => ({ nama, jumlah, harga, opsi, catatan: c, foto, ...(kilat ? { kilat, hargaNormal } : {}) })),
      {
        subtotal, potongan: voucher.potongan, ongkir: 0, total, bayar: labelBayar,
        voucher: voucher.potongan > 0 ? kode : "",
        cara: "ambil", alamat: null, catatanDapur: catatan.trim(),
      },
    );
    if (metode === "ewallet") bayarEwallet(pengguna.email, dompet.id, total, p.kode);
    // Porsi Promo Kilat yang dibayar masuk ke jatah harian akun (maks. 2 porsi/hari).
    catatKilatTerbayar(terpilih, pengguna.email);
    for (const i of terpilih) hapusDariKeranjang(i.id);
    if (voucher.potongan > 0) { selesaikanVoucher(kode); simpanVoucher(""); }
    navigate("/pesanan", { state: { baru: p.kode, bayar: labelBayar } });
  };

  return (
    <div className="beranda beranda--login pb">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi pengguna={pengguna} cari={cari} onCari={setCari} keranjang={isi.reduce((n, i) => n + i.jumlah, 0)}
        perluMasuk={(_, aksi) => aksi()} onPesan={setPesan} />

      <main className="pb__wadah">
        {/* Kotak "Kembali ke Keranjang Belanja", gaya: .pb__remah */}
        <div className="pb__remah">
          {/* Tautan ke halaman lain "Kembali ke Keranjang Belanja", menuju /keranjang */}
          <Link to="/keranjang"><Ikon nama="kiri" />Kembali ke Keranjang Belanja</Link>
        </div>

        <section className="pb__kartu pb__hero">
          <div>
            {/* Judul besar halaman "Pembayaran" */}
            <h1>Pembayaran</h1>
            <p>Pesanan diambil langsung di {DAPUR.nama}. Pilih cara bayar, lalu konfirmasi.</p>
          </div>
          {/* Kotak "Perkiraan siap", gaya: .pb__sesi */}
          <div className="pb__sesi"><Ikon nama="jam" /><span><small>Perkiraan siap</small><b>±{sesi.menit} menit</b><b>sekitar {sesi.jam} WIB</b></span></div>
        </section>

        {terpilih.length === 0 ? (
          <section className="pb__kartu pb__kosong">
            {/* Judul bagian "Belum ada menu yang akan dibayar" */}
            <h2>Belum ada menu yang akan dibayar</h2>
            <p>Centang menu di Keranjang Belanja, lalu tekan "Lanjut ke Pembayaran".</p>
            {/* Tautan ke halaman lain "Buka Keranjang Belanja", menuju /keranjang, gaya: .pb__tombol-oranye */}
            <Link to="/keranjang" className="pb__tombol-oranye">Buka Keranjang Belanja</Link>
          </section>
        ) : (
          <div className="pb__isi">
            {/* Kotak "Pesananmu", gaya: .pb__kiri */}
            <div className="pb__kiri pb__kartu pb__satu">
              {/* 1. Ringkasan */}
              <section className="pb__langkah">
                <div className="pb__kepala"><h2>Pesananmu</h2><em>{terpilih.length} menu</em></div>
                {/* Diulang untuk setiap isi terpilih (satu tampilan per i) */}
                {terpilih.map((i) => (
                  <article key={i.id} className="pb__item">
                    {i.foto ? <img src={i.foto} alt={i.nama} /> : <span className="pb__foto-kosong"><Ikon nama="kukus" /></span>}
                    <div>
                      <div className="pb__baris"><h3>{miring(i.nama)}</h3><strong>{rupiah(i.harga * i.jumlah)}</strong></div>
                      <p>{i.jumlah} Porsi × {rupiah(i.harga)}</p>
                      {/* Muncul hanya kalau: i.opsi */}
                      {i.opsi && <div className="pb__chips">{i.opsi.split(" • ").map((o, n) => <span key={o} className={n === 0 ? "oranye" : ""}>{miring(o)}</span>)}</div>}
                      {i.catatan && <small className="pb__catatan-item"><Ikon nama="catatan" />“{i.catatan}”</small>}
                    </div>
                  </article>
                ))}
                {/* Label isian "Catatan untuk dapur (opsional", gaya: .pb__catatan */}
                <label className="pb__catatan">
                  <span><Ikon nama="catatan" />Catatan untuk dapur (opsional)</span>
                  {/* Kolom teks panjang, isinya disimpan saat diketik */}
                  <textarea rows={2} maxLength={200} value={catatan} onChange={(e) => setCatatan(e.target.value)}
                    placeholder={catatanMenu.length ? "Catatan per menu sudah ikut terkirim. Tambahkan catatan umum di sini…" : "Contoh: kukus semua hangat, chili oil dipisah…"} />
                </label>
                <div className="pb__subtotal"><span>Subtotal Makanan ({terpilih.length} Menu):</span><b>{rupiah(subtotal)}</b></div>
              </section>

              {/* 2. Penerimaan */}
              <section className="pb__langkah">
                <div className="pb__kepala"><h2>Pengambilan</h2></div>

                  <div className="pb__alamat">
                    <div className="pb__alamat-atas"><div><b>{DAPUR.nama}</b><em>Ambil Sendiri</em></div></div>
                    <p><Ikon nama="lokasi" />{DAPUR.alamat}</p>
                    <p className="pb__estimasi"><Ikon nama="jam" /><span>Siap diambil <b>±{sesi.menit} menit setelah bayar</b>, sekitar <b>{sesi.jam} WIB</b></span></p>
                    <small>Tunjukkan kode pesanan ke kasir saat mengambil.</small>
                  </div>

              </section>

              {/* 3. Metode bayar */}
              <section className="pb__langkah">
                <div className="pb__kepala"><h2>Metode Pembayaran</h2></div>
                <div className="pb__metode" role="radiogroup" aria-label="Metode pembayaran">
                  {/* Diulang untuk setiap isi METODE_BAYAR (satu tampilan per m) */}
                  {METODE_BAYAR.map((m) => {
                    return (
                      <label key={m.id} className={`pb__opsi${metode === m.id ? " aktif" : ""}`}>
                        {/* Kolom isian, isinya disimpan saat diketik */}
                        <input type="radio" name="metode" checked={metode === m.id} onChange={() => setMetode(m.id)} />
                        {logoBayar(m.id)
                          ? <span className="pb__opsi-ikon pb__opsi-ikon--logo"><img src={logoBayar(m.id)} alt="" /></span>
                          : <span className="pb__opsi-ikon"><Ikon nama={m.ikon} /></span>}
                        <span className="pb__opsi-teks">
                          <b>{m.judul} {m.label && <em>{m.label}</em>}</b>
                          <small>{m.sub}</small>
                          {/* Muncul hanya kalau: m.id === "ewallet" && metode === "ewallet" */}
                          {m.id === "ewallet" && metode === "ewallet" && (
                            <span className="pb__dompet-pilih">
                              {/* Diulang untuk setiap isi daftarEwallet (satu tampilan per w) */}
                              {daftarEwallet.map((w) => (
                                <button key={w.id} type="button" className={`${ewallet === w.id ? "aktif" : ""}${w.terhubung ? "" : " putus"}`} aria-pressed={ewallet === w.id} onClick={(e) => { e.preventDefault(); setEwallet(w.id); }}>
                                  {logoBayar(w.id) ? <img src={logoBayar(w.id)} alt="" /> : <i style={{ background: w.warna }}>{w.nama}</i>}
                                  <span><b>{w.nama}</b><small className={w.terhubung && w.saldo < total ? "kurang" : ""}>{w.terhubung ? `Saldo ${rupiah(w.saldo)}` : "Belum terhubung"}</small></span>
                                </button>
                              ))}
                            </span>
                          )}
                          {/* Muncul hanya kalau: m.id === "va" && metode === "va" */}
                          {m.id === "va" && metode === "va" && (
                            <span className="pb__bank">
                              {/* Diulang untuk setiap isi BANK_VA (satu tampilan per b) */}
                              {BANK_VA.map((b) => (
                                <button key={b.id} type="button" className={bank === b.id ? "aktif" : ""} aria-label={b.id} onClick={(e) => { e.preventDefault(); setBank(b.id); }}>
                                  {logoBayar(b.id) ? <img src={logoBayar(b.id)} alt="" /> : b.id}
                                </button>
                              ))}
                            </span>
                          )}
                        </span>
                        <span className="pb__opsi-cek">{metode === m.id && <Ikon nama="cek" />}</span>
                      </label>
                    );
                  })}
                </div>
              </section>
            </div>

            <aside className="pb__kanan">
              <section className="pb__kartu pb__rincian">
                <div className="pb__rincian-kepala"><h2>Rincian pembayaran</h2><Ikon nama="struk" /></div>
                <dl>
                  <div><dt>Subtotal Produk ({terpilih.length} Menu)</dt><dd>{rupiah(subtotal)}</dd></div>
                  {voucher.potongan > 0 && <div className="pb__merah"><dt><Ikon nama="label" />Kupon {kode}</dt><dd>-{rupiah(voucher.potongan)}</dd></div>}
                  {kode && voucher.kurang > 0 && <div className="abu"><dt>Kupon {kode} belum aktif</dt><dd>kurang {rupiah(voucher.kurang)}</dd></div>}
                  <div><dt>Ambil di Dapur Sengkaling</dt><dd><b className="pb__hijau-teks">Tanpa ongkir</b></dd></div>
                </dl>
                <div className="pb__total">
                  <small>Total Pembayaran</small>
                  <b>{rupiah(total)}</b>
                  <small>Sudah termasuk kemasan aman</small>
                </div>
                <button type="button" className="pb__bayar" onClick={bayar}><Ikon nama="lencana" />Bayar Sekarang</button>
                <Link to="/keranjang" className="pb__batal">Batal &amp; Kembali ke Keranjang</Link>
                {!kode && <small className="pb__saran">Punya kupon? Pasang di <Link to="/keranjang">Keranjang Belanja</Link> atau klaim di <Link to="/promo">Promo</Link>.</small>}
              </section>
            </aside>
          </div>
        )}
      </main>

      {jendela && (
        <JendelaBayar metode={metode} bank={bank} dompet={dompet} total={total} kodeBayar={kodeBayar} nomorVa={nomorVa}
          onTutup={() => setJendela(false)} onLunas={lunas} />
      )}
      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
    </div>
  );
}

// Fungsi: ambil nomor WhatsApp pengguna (dipakai untuk nomor VA).
function profilKontak(pengguna) {
  return ambilProfil(pengguna.email).whatsapp || "081234567890";
}
