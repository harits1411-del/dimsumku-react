// ===== Ganti Menu / Ringkasan Ganti Menu / Status Ganti Menu — SUDAH LOGIN =====
// Alamat: /pesanan/ganti, /ringkasan, /status
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanGantiMenuBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// Tiga layar alur "Ganti Menu" (bisa beberapa produk sekaligus, langsung jadi tanpa menunggu dapur):
// 1. Pilih Menu Pengganti  → /pesanan/ganti
// 2. Ringkasan             → /pesanan/ganti/ringkasan
// 3. Hasil Ganti Menu      → /pesanan/ganti/status
// ----- Isi file ini -----
// • Ganti Menu: 3 halaman dalam 1 file.
// • 1) HalamanPilihMenu... = pilih menu pengganti, 2) HalamanRingkasanGanti... = ringkasan & bayar selisih QRIS, 3) HalamanStatusGanti... = status berhasil.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanGantiMenu.css dan Bersama/HalamanDetailPesanan.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanGantiMenuSudahLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ambilSesi } from "../../utils/akunDemo.js";
import {
  ambilPesanan, bolehGanti, cariMenu, gantiMenu, hitungGanti, itemPesanan, pilihanPengganti, sisaDetik, bayarDiTempat, tahanGanti, teksKembali, TAMBAHAN_GANTI,
} from "../../utils/pesananDemo.js";
import { catatRefund, logoBayar, tujuanRefund } from "../../utils/bayarDemo.js";
import { Ikon, rupiah } from "../Bersama/BagianPesanan.jsx";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import logoDimi from "../../assets/images/logo-dimi.png";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanDetailPesanan.css";
import "../Bersama/HalamanGantiMenu.css";
import "./HalamanGantiMenuSudahLogin.css";

import { miring } from "../../utils/miring.jsx";

// Pilihan menu pengganti disimpan sementara (per pesanan) supaya tetap ada saat pindah halaman.
const kunciDraf = (kode) => `dimi-ganti-draf:${kode}`;
// Fungsi: baca pilihan pengganti yang tersimpan sementara (supaya tidak hilang saat refresh).
function bacaDraf(kode) {
  try { const d = JSON.parse(sessionStorage.getItem(kunciDraf(kode))); return d && typeof d === "object" ? d : {}; } catch { return {}; }
}
// Fungsi: simpan pilihan pengganti sementara di browser.
function simpanDraf(kode, d) {
  try { sessionStorage.setItem(kunciDraf(kode), JSON.stringify(d)); } catch { /* abaikan */ }
}
// Fungsi: hapus pilihan pengganti sementara.
const hapusDraf = (kode) => { try { sessionStorage.removeItem(kunciDraf(kode)); } catch { /* abaikan */ } };

/** Kerangka halaman + judul + langkah 1-2-3. */
function Kerangka({ langkah, judul, sub, children }) {
  const pengguna = ambilSesi();
  return (
    <div className="beranda beranda--login psn">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="pesanan" pengguna={pengguna} keranjang={jumlahKeranjang()} perluMasuk={(_, aksi) => aksi()} />
      {/* Isi utama halaman "Kembali ke Detail Pesanan", gaya: .psn-wadah */}
      <main className="psn-wadah psn-wadah--sempit">
        {/* Tautan ke halaman lain "Kembali ke Detail Pesanan", menuju /pesanan/detail, gaya: .psn-kembali */}
        <Link to="/pesanan/detail" className="psn-kembali"><Ikon nama="kiri" />Kembali ke Detail Pesanan</Link>
        {/* Daftar bernomor, gaya: .psn-tahap */}
        <ol className="psn-tahap">
          {["Pilih Menu", "Ringkasan", "Selesai"].map((t, i) => (
            <li key={t} className={i + 1 < langkah ? "selesai" : i + 1 === langkah ? "aktif" : ""}>
              <span>{i + 1 < langkah ? <Ikon nama="centang" /> : i + 1}</span>{t}
            </li>
          ))}
        </ol>
        {/* Judul besar halaman (isinya: miring(judul)), gaya: .psn-judul */}
        <h1 className="psn-judul">{miring(judul)}</h1>
        <p className="psn-subjudul">{sub}</p>
        {children}
      </main>
    </div>
  );
}

/** Pesan bila ganti menu sudah tidak boleh. */
function Tertutup({ pesanan }) {
  const daftar = itemPesanan(pesanan).map((i) => i.nama).join(", ");
  return (
    <div className="psn-kartu psn-tertutup">
      <Ikon nama={pesanan.sudahDiganti ? "centang" : "gembok"} />
      <p>
        {pesanan.sudahDiganti
          ? "Menu pesanan ini sudah diganti. Ganti menu hanya bisa satu kali per pesanan."
          : <>Waktu ganti menu sudah habis karena dapur sudah memproses pesananmu. Pesananmu tetap <b>{daftar}</b> dan <b>tidak ada uang yang terpotong</b>.</>}
      </p>
      {/* Tautan ke halaman lain, menuju pesanan.sudahDiganti ? "/pesanan/ganti/status" : "/pesanan/detail", gaya: .psn-btn */}
      <Link to={pesanan.sudahDiganti ? "/pesanan/ganti/status" : "/pesanan/detail"} className="psn-btn psn-btn--oranye">
        {pesanan.sudahDiganti ? "Lihat Hasil Ganti Menu" : "Kembali ke Detail Pesanan"}
      </Link>
    </div>
  );
}

/** Teks selisih untuk satu produk / total. */
const teksSelisih = (s) => (s > 0 ? `+ ${rupiah(s)}` : s < 0 ? `Kembali ${rupiah(-s)}` : "Harga sama");

/* ================= 1. PILIH MENU PENGGANTI ================= */
export function HalamanPilihMenuSudahLogin() {
  // Belum ada pesanan → kembali ke Pesanan Saya.
  return ambilPesanan() ? <HalamanPilihMenuIsi /> : <Navigate to="/pesanan" replace />;
}

// Bagian: cek akun dulu sebelum menampilkan langkah 1 (pilih menu).
function HalamanPilihMenuIsi() {
  const pengguna = ambilSesi();
  return <PilihMenu pengguna={pengguna} />;
}

/** Label kecil di bawah kartu menu pengganti. */
const LABEL_MENU = {
  "Siomay Lengkap": ["api", "Paling Laris"], "Dimsum Mentai": ["api", "Paling Laris"], "Platter Mentai": ["orang", "Untuk Acara"],
  "Dimsum Beku": ["salju", "Kemasan Beku"], "Single Moza": ["bintang", "Extra Cheese"], "Dimsum Ori": ["bintang", "Klasik Dimi"],
  "Cilok Kuah Pedas": ["api", "Pedas Segar"], "Cilok Kuah Baso": ["kukus", "Kuah Hangat"],
  "Cilok Sambal Kacang": ["kukus", "Bumbu Legit"], "Tahu Aci Geprek": ["api", "Renyah Pedas"],
};
// Fungsi: ubah detik jadi format mm:ss.
const formatSisa = (d) => `${String(Math.floor(d / 60)).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`;

// Bagian: langkah 1, pilih produk yang diganti dan menu penggantinya.
function PilihMenu({ pengguna }) {
  const navigate = useNavigate();
  const [cari] = useSearchParams();
  // Data: pesanan yang sedang aktif.
  const [pesanan, setPesanan] = useState(ambilPesanan);
  // Hitungan: daftar item pesanan.
  const items = itemPesanan(pesanan);
  // Data: pilihan menu pengganti yang belum disimpan.
  const [draf, setDraf] = useState(() => {
    const d = bacaDraf(pesanan.kode);
    const dariUrl = cari.get("menu"); // tautan lama: ?menu=… berarti ganti produk pertama
    return dariUrl && cariMenu(dariUrl) ? { ...d, 0: dariUrl } : d;
  });
  // Data: produk pesanan yang sedang dipilih untuk diganti.
  const [aktif, setAktif] = useState(() => Math.max(0, Math.min(items.length - 1, Number(cari.get("produk")) || 0)));
  // Data: tab/kategori yang sedang dipilih.
  const [tab, setTab] = useState("semua");
  // Data: sisa detik hitung mundur.
  const [sisa, setSisa] = useState(() => sisaDetik(pesanan));
  const it = items[aktif];
  const grup = pilihanPengganti(pesanan, aktif);
  const daftar = grup[tab];
  const rencana = hitungGanti(pesanan, draf);

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: diulang setiap 1 detik (misalnya hitung mundur / ganti slide).
  useEffect(() => {
    if (sisa <= 0) return;
    const t = setInterval(() => setSisa(sisaDetik(pesanan)), 1000);
    return () => clearInterval(t);
  }, [sisa, pesanan]);

  const boleh = bolehGanti(pesanan) && sisa > 0;
  // Fungsi: simpan perubahan pilihan pengganti.
  const ubahDraf = (d) => { setDraf(d); simpanDraf(pesanan.kode, d); };
  // Pilih menu pengganti untuk produk yang aktif. Saat pertama memilih, dapur menunggu +1 menit (sekali per pesanan).
  const pilihMenu = (nama) => {
    const d = { ...draf };
    if (!nama || d[aktif] === nama) delete d[aktif]; else d[aktif] = nama;
    ubahDraf(d);
    if (nama && !pesanan.ditahan) { const p = tahanGanti(pesanan); setPesanan(p); setSisa(sisaDetik(p)); }
  };
  // Fungsi: batalkan penggantian satu produk.
  const batalProduk = (i) => { const d = { ...draf }; delete d[i]; ubahDraf(d); };
  // Fungsi: pilih produk pesanan yang mau diganti.
  const pilihProduk = (i) => { setAktif(i); setTab("semua"); };

  const TAB_MENU = [
    { id: "semua", ikon: "kukus", label: "Semua Menu", judul: "Semua Menu Pengganti", chip: "Pilih menu apa saja" },
    { id: "sama", ikon: "tukar", label: "Harga Sama · Gratis", judul: "Menu Harga Sama", chip: "Tanpa Biaya Tambahan" },
    { id: "upgrade", ikon: "tren", label: "Upgrade · Bayar Selisih", judul: "Upgrade Menu Pilihan", chip: bayarDiTempat(pesanan) ? "Selisih dibayar di kasir" : "Pelunasan Cepat QRIS / E-Wallet" },
    { id: "murah", ikon: "turun", label: "Lebih Murah · Dana Kembali", judul: "Menu Lebih Murah", chip: bayarDiTempat(pesanan) ? "Bayar lebih sedikit di kasir" : "Uang kembali tunai di kasir / transfer" },
  ];
  const tabAktif = TAB_MENU.find((x) => x.id === tab);

  return (
    <div className="beranda beranda--login rg">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="pesanan" pengguna={pengguna} keranjang={jumlahKeranjang()} perluMasuk={(_, aksi) => aksi()} />

      <main className={`rg__wadah${rencana.rincian.length && boleh ? " rg__wadah--bar" : ""}`}>
        {/* Kotak "Kembali ke Detail Pesanan", gaya: .rg__atas */}
        <div className="rg__atas">
          {/* Tautan ke halaman lain "Kembali ke Detail Pesanan", menuju /pesanan/detail, gaya: .rg__kembali */}
          <Link to="/pesanan/detail" className="rg__kembali rg__kembali--putih"><Ikon nama="kiri" />Kembali ke Detail Pesanan</Link>
        </div>

        <h1 className="rg__judul">Ganti Menu Pesanan #{pesanan.kode}</h1>
        <p className="rg__sub">Pilih produk yang mau diganti, lalu pilih menu penggantinya. Kamu bisa mengganti <b>beberapa produk sekaligus</b>, dan perubahan langsung berlaku tanpa menunggu dapur.</p>

        {/* Produk di pesanan */}
        <section className="rg__kartu pm__produk">
          {/* Kotak "Produk di Pesananmu", gaya: .pm__produk-kepala */}
          <div className="pm__produk-kepala">
            {/* Judul bagian "Produk di Pesananmu" */}
            <h2><Ikon nama="sendok" />Produk di Pesananmu <em>{items.length} produk</em></h2>
            {/* Kotak, gaya: .pm__status */}
            <div className="pm__status">
              <span className={boleh ? "pm__dapur" : "pm__dapur pm__dapur--proses"}><i />{boleh ? "Dapur Belum Memproses" : "Dapur Sedang Memproses"}</span>
              {/* Muncul hanya kalau: boleh */}
              {boleh && <span className={`pm__sisa${sisa <= 60 ? " pm__sisa--kritis" : ""}`}><Ikon nama="jam" />Sisa waktu ganti menu <b>{formatSisa(sisa)}</b>{pesanan.ditahan && <em> (sudah +1 menit)</em>}</span>}
            </div>
          </div>
          {/* Daftar, gaya: .pm__produk-daftar */}
          <ul className="pm__produk-daftar">
            {/* Diulang untuk setiap isi items (satu tampilan per x) */}
            {items.map((x, i) => {
              const r = rencana.rincian.find((y) => y.i === i);
              return (
                <li key={`${x.nama}-${i}`} className={`${i === aktif && boleh ? "aktif" : ""}${r ? " diganti" : ""}`}>
                  {/* Tombol "porsi · /porsi", saat diklik: pilih produk pesanan yang mau diganti, gaya: .pm__produk-pilih */}
                  <button type="button" className="pm__produk-pilih" disabled={!boleh} onClick={() => pilihProduk(i)} aria-pressed={i === aktif}>
                    {/* Gambar */}
                    <img src={x.foto || cariMenu(x.nama)?.foto} alt="" />
                    <span className="pm__produk-isi">
                      <b className={r ? "coret" : ""}>{miring(x.nama)}</b>
                      <small>{x.jumlah || 1} porsi · {rupiah(x.harga)}/porsi{x.opsi ? ` · ${x.opsi}` : ""}</small>
                      {/* Muncul hanya kalau: r */}
                      {r && <span className="pm__produk-baru"><Ikon nama="panah" />{miring(r.ke)} <em className={r.selisih < 0 ? "hijau" : ""}>{teksSelisih(r.selisih)}</em></span>}
                    </span>
                    {/* Muncul hanya kalau: boleh */}
                    {boleh && <span className="pm__produk-aksi">{i === aktif ? "Sedang dipilih" : r ? "Ubah" : "Ganti"}</span>}
                  </button>
                  {/* Muncul hanya kalau: r && boleh */}
                  {r && boleh && <button type="button" className="pm__produk-batal" onClick={() => batalProduk(i)} aria-label={`Batal ganti ${x.nama}`}><Ikon nama="silang" />Batal</button>}
                </li>
              );
            })}
          </ul>
          <p className="pm__saldo"><Ikon nama="info" /><span><b>Informasi:</b> Ganti menu langsung berlaku, tidak perlu menunggu dapur. Ganti menu hanya bisa <b>1 kali</b> per pesanan, jadi pilih semua produk yang mau diganti sekaligus. Pilihan tambahan menu lama tidak ikut ke menu pengganti.</span></p>
        </section>
        {boleh && sisa <= 30 && <p className="pm__peringatan" role="alert"><Ikon nama="jam" /><span><b>Sisa {sisa} detik!</b> Segera selesaikan pilihanmu. Kalau waktu habis, pesananmu tetap seperti semula dan tidak ada uang yang terpotong.</span></p>}
        {boleh && !pesanan.ditahan && sisa > 30 && <p className="pm__info-tahan"><Ikon nama="info" /><span>Masih bingung? Begitu kamu memilih menu, dapur menunggu <b>+{TAMBAHAN_GANTI / 60} menit</b> supaya kamu sempat konfirmasi.</span></p>}

        {!boleh ? <Tertutup pesanan={pesanan} /> : (
          <>
            <div className="pm__judul-daftar pm__judul-daftar--produk">
              <h2>Pengganti untuk <b>{miring(it.nama)}</b> <small>({it.jumlah || 1} porsi)</small></h2>
            </div>
            <div className="pm__tab" role="tablist">
              {TAB_MENU.filter((x) => x.id === "semua" || grup[x.id].length > 0).map((x) => (
                <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className={tab === x.id ? "aktif" : ""} onClick={() => setTab(x.id)}>
                  <Ikon nama={x.ikon} />{x.label} <em>{grup[x.id].length} Menu</em>
                </button>
              ))}
            </div>

            <div className="pm__judul-daftar">
              <h2>{tabAktif.judul}</h2>
              <span>{tabAktif.chip}</span>
            </div>

            {daftar.length === 0 ? (
              <p className="rg__kartu pm__kosong">{tab === "sama" ? "Tidak ada menu lain dengan harga yang sama." : tab === "upgrade" ? "Tidak ada menu yang lebih mahal." : "Tidak ada menu yang lebih murah."} Coba tab <button type="button" onClick={() => setTab("semua")}>Semua Menu</button>.</p>
            ) : (
              <div className="pm__grid">
                {daftar.map((m) => {
                  // Hitungan: selisih harga menu lama dan baru.
                  const selisih = m.harga - it.harga;
                  const dipilih = draf[aktif] === m.nama;
                  const [ikonLabel, label] = LABEL_MENU[m.nama] || ["bintang", "Pilihan Dimi"];
                  return (
                    <button type="button" key={m.nama} aria-pressed={dipilih} className={`pm__kartu${dipilih ? " dipilih" : ""}`} onClick={() => pilihMenu(m.nama)}>
                      <div className="pm__foto">
                        {/* Gambar "m.nama" (dari m.foto) */}
                        <img src={m.foto} alt={m.nama} />
                        <span className={selisih > 0 ? "" : selisih < 0 ? "pm__kembali" : "pm__gratis"}>{selisih > 0 ? `+ ${rupiah(selisih)}` : selisih < 0 ? `Kembali ${rupiah(-selisih)}` : "Gratis"}</span>
                      </div>
                      <div className="pm__isi">
                        {/* Muncul hanya kalau: dipilih */}
                        {dipilih && <span className="pm__terpilih-tag">Menu Terpilih</span>}
                        <div className="pm__nama"><h3>{miring(m.nama)}</h3><i className="pm__centang"><Ikon nama="centang" /></i></div>
                        <p className="pm__harga">{rupiah(m.harga)}{m.satuan && <small> {m.satuan}</small>} <em className={selisih < 0 ? "pm__hemat" : ""}>{selisih > 0 ? `(Selisih +${rupiah(selisih)}/porsi)` : selisih < 0 ? `(Hemat ${rupiah(-selisih)}/porsi)` : "(Tanpa selisih)"}</em></p>
                        <p className="pm__desk">{miring(m.deskripsi)}</p>
                      </div>
                      <div className="pm__kaki">
                        <span><Ikon nama={dipilih ? "lencana" : ikonLabel} />{dipilih ? "Pilihan Pengganti" : label}</span>
                        <b>{dipilih ? <>Terpilih <Ikon nama="centang" /></> : <>Pilih Menu <Ikon nama="panah" /></>}</b>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {boleh && rencana.rincian.length > 0 && (
        <div className="pm__bar" role="region" aria-label="Ringkasan ganti menu">
          <div className="pm__bar-isi">
            <span className="pm__bar-ikon"><Ikon nama="ulang" /></span>
            <div className="pm__bar-teks">
              <p><small>DIGANTI:</small> <b>{rencana.rincian.length} dari {items.length} produk</b> ({rencana.rincian.map((r) => r.ke).join(", ")})</p>
              <p>{rencana.selisih < 0 ? "Dana Dikembalikan:" : "Biaya Tambahan Selisih:"} <strong className={rencana.selisih < 0 ? "pm__hemat" : ""}>{rencana.selisih ? rupiah(Math.abs(rencana.selisih)) : "Gratis"}</strong></p>
            </div>
            <button type="button" className="rg__tombol pm__lanjut" onClick={() => navigate("/pesanan/ganti/ringkasan")}>
              Lanjut ke Ringkasan <Ikon nama="panah" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= 2. RINGKASAN ================= */
export function HalamanRingkasanGantiSudahLogin() {
  // Belum ada pesanan → kembali ke Pesanan Saya.
  return ambilPesanan() ? <HalamanRingkasanGantiIsi /> : <Navigate to="/pesanan" replace />;
}

// Bagian: cek akun dulu sebelum menampilkan langkah 2 (ringkasan).
function HalamanRingkasanGantiIsi() {
  const pengguna = ambilSesi();
  return <RingkasanGanti pengguna={pengguna} />;
}

const BATAS_QRIS = 3 * 60; // detik, sama seperti QRIS di halaman Pembayaran
const E_WALLET = ["GoPay", "OVO", "DANA", "BCA Mobile"];

/** QR tiruan (demo) dengan logo Dimi di tengah. Pola ikut kode bayar, jadi berubah tiap QR baru. */
function QrisDimi({ isi }) {
  const n = 25;
  let benih = [...isi].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  // Fungsi: bagian pembuat gambar QR contoh (bukan QR asli).
  const acak = () => ((benih = (benih * 1103515245 + 12345) >>> 0) % 100) / 100;
  // Fungsi: bagian pembuat gambar QR contoh (kotak di pojok).
  const pojok = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  // Fungsi: bagian pembuat gambar QR contoh (ruang logo di tengah).
  const tengah = (x, y) => x >= 6 && x <= 18 && y >= 10 && y <= 14;
  const kotak = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!pojok(x, y) && !tengah(x, y) && acak() > 0.5) kotak.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  }
  // Fungsi: bagian pembuat gambar QR contoh (kotak penanda).
  const mata = (x, y) => (
    <g key={`m${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" rx="1.2" fill="#12172b" />
      <rect x={x + 1} y={y + 1} width="5" height="5" rx="0.8" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.6" fill="#12172b" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} className="rg__qr-svg" role="img" aria-label="Kode QRIS pembayaran selisih (demo)">
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />
      <g fill="#12172b">{kotak}</g>
      {mata(0, 0)}{mata(n - 7, 0)}{mata(0, n - 7)}
      <rect x="6.2" y="10.2" width="12.6" height="4.6" rx="1" fill="#fff" />
      <image href={logoDimi} x="6.6" y="10.4" width="11.8" height="4.2" preserveAspectRatio="xMidYMid meet" />
    </svg>
  );
}

// Bagian: langkah 2, perbandingan menu lama vs baru dan bayar selisih (QRIS).
function RingkasanGanti({ pengguna }) {
  const navigate = useNavigate();
  const [cari] = useSearchParams();
  // Masuk ke ringkasan = menu sudah dipilih → dapur menunggu +1 menit (bila belum ditahan).
  const [pesanan] = useState(() => tahanGanti(ambilPesanan()));
  // Data: pilihan menu pengganti yang belum disimpan.
  const [draf] = useState(() => {
    const d = bacaDraf(pesanan.kode);
    const dariUrl = cari.get("menu"); // tautan lama: ?menu=… berarti ganti produk pertama
    return dariUrl && cariMenu(dariUrl) ? { ...d, 0: dariUrl } : d;
  });
  // Data: sisa detik hitung mundur.
  const [sisa, setSisa] = useState(() => sisaDetik(pesanan));
  // Otomatis: diulang setiap 1 detik (misalnya hitung mundur / ganti slide).
  useEffect(() => {
    if (sisa <= 0) return;
    const t = setInterval(() => setSisa(sisaDetik(pesanan)), 1000);
    return () => clearInterval(t);
  }, [sisa, pesanan]);

  const rencana = hitungGanti(pesanan, draf);
  const valid = rencana.rincian.length > 0;
  // Hitungan: selisih harga menu lama dan baru.
  const selisih = rencana.selisih;
  const tempat = bayarDiTempat(pesanan);
  // qris = bayar selisih sekarang | tempat = selisih ikut dibayar di kasir | kembali = dana kembali | gratis
  const mode = selisih > 0 ? (tempat ? "tempat" : "qris") : selisih < 0 ? "kembali" : "gratis";
  // Cara uang kembali bila menu baru lebih murah (pesanan yang sudah dibayar online).
  const daftarTujuan = tujuanRefund(pengguna.email);
  const [caraKembali, setCaraKembali] = useState("tunai"); // "tunai" (di kasir) | "transfer"
  // Data: akun tujuan transfer pengembalian.
  const [idTujuan, setIdTujuan] = useState(() => daftarTujuan[0]?.id || "");
  const tujuan = daftarTujuan.find((x) => x.id === idTujuan);
  const pilihanKembali = caraKembali === "transfer" && tujuan ? { cara: "transfer", tujuan } : { cara: "tunai" };
  const kembaliKe = tempat ? "Bayar lebih sedikit saat mengambil di kasir"
    : pilihanKembali.cara === "transfer" ? `Ditransfer ke ${tujuan.nama} ${tujuan.detail} maks. 1×24 jam` : "Diberikan tunai oleh kasir saat kamu mengambil pesanan";
  const belumPilihTujuan = mode === "kembali" && !tempat && caraKembali === "transfer" && !tujuan;

  // Data: isi kode QRIS untuk bayar selisih.
  const [kodeQr, setKodeQr] = useState(() => `${pesanan.kode}-${Date.now()}`);
  // Data: sisa waktu QR sebelum kedaluwarsa.
  const [detik, setDetik] = useState(BATAS_QRIS);
  // Data: true saat pembayaran sedang diproses (tombol dikunci).
  const [proses, setProses] = useState(false);
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Batas bayar QRIS tidak boleh lebih lama dari sisa waktu ganti menu.
  const batas = Math.min(detik, sisa);
  const habis = batas === 0;

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: pesan hilang sendiri setelah 2.6 detik.
  useEffect(() => {
    if (mode !== "qris" || habis) return;
    const t = setInterval(() => setDetik((d) => Math.max(0, d - 1)), 1000);
    return () => clearInterval(t);
  }, [mode, habis, kodeQr]);
  // Otomatis: pesan hilang sendiri setelah 2.6 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  const waktu = formatSisa(batas);
  // Fungsi: buat QR baru setelah yang lama kedaluwarsa.
  const qrBaru = () => { setKodeQr(`${pesanan.kode}-${Date.now()}`); setDetik(BATAS_QRIS); setPesan(`QR baru dibuat. Berlaku ${formatSisa(Math.min(BATAS_QRIS, sisa))}.`); };
  // Fungsi: salin nominal yang harus dibayar.
  const salinNominal = async () => {
    try { await navigator.clipboard.writeText(String(selisih)); setPesan(`Nominal ${rupiah(selisih)} disalin.`); }
    catch { setPesan("Gagal menyalin nominal."); }
  };
  // Fungsi: tombol "Saya Sudah Bayar & Ganti Menu", simpan penggantian.
  const simpanGanti = () => {
    // Dicek ulang saat tombol ditekan: kalau waktu sudah habis, menu TIDAK diganti.
    if (!bolehGanti(ambilPesanan())) { setSisa(0); return; }
    setProses(true);
    // Verifikasi pembayaran QRIS disimulasikan (demo). Tanpa menunggu konfirmasi dapur.
    setTimeout(() => {
      const h = gantiMenu(ambilPesanan(), draf, { kembali: pilihanKembali });
      if (!h.ok) { setProses(false); setSisa(0); return; }
      if (h.selisih < 0 && pilihanKembali.cara === "transfer" && !tempat) {
        catatRefund(pengguna.email, { jumlah: -h.selisih, tujuan: pilihanKembali.tujuan, kode: pesanan.kode });
      }
      hapusDraf(pesanan.kode);
      navigate("/pesanan/ganti/status");
    }, mode === "qris" ? 1400 : 500);
  };

  return (
    <div className="beranda beranda--login rg">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="pesanan" pengguna={pengguna} keranjang={jumlahKeranjang()}
        perluMasuk={(_, aksi) => aksi()} onPesan={setPesan} />

      <main className="rg__wadah">
        {/* Kotak "Kembali Ubah Menu", gaya: .rg__atas */}
        <div className="rg__atas">
          {/* Tautan ke halaman lain "Kembali Ubah Menu", menuju /pesanan/ganti, gaya: .rg__kembali */}
          <Link to="/pesanan/ganti" className="rg__kembali"><Ikon nama="kiri" />Kembali Ubah Menu</Link>
        </div>

        <span className="rg__chip"><Ikon nama="tukar" />PEMBARUAN PESANAN</span>
        {/* Judul besar halaman "Ringkasan Ganti Menu", gaya: .rg__judul */}
        <h1 className="rg__judul">Ringkasan Ganti Menu</h1>
        <p className="rg__sub">Periksa kembali perubahannya. Setelah dikonfirmasi, menu <b>langsung berganti</b> tanpa menunggu dapur.</p>
        {/* Muncul hanya kalau: bolehGanti(pesanan) && sisa > 0 */}
        {bolehGanti(pesanan) && sisa > 0 && (
          <p className={`pm__sisa pm__sisa--ringkasan${sisa <= 30 ? " pm__sisa--kritis" : ""}`}><Ikon nama="jam" />Dapur menunggu keputusanmu: sisa <b>{formatSisa(sisa)}</b>{pesanan.ditahan && <em> (sudah termasuk +1 menit)</em>}</p>
        )}

        {!(bolehGanti(pesanan) && sisa > 0) ? <Tertutup pesanan={ambilPesanan()} /> : !valid ? (
          <div className="psn-kartu psn-tertutup">
            <Ikon nama="info" /><p>Belum ada produk yang dipilih untuk diganti.</p>
            {/* Tautan ke halaman lain "Pilih Menu Pengganti", menuju /pesanan/ganti, gaya: .psn-btn */}
            <Link to="/pesanan/ganti" className="psn-btn psn-btn--oranye">Pilih Menu Pengganti</Link>
          </div>
        ) : (
          <div className="rg__isi">
            {/* Kotak "Perbandingan Menu", gaya: .rg__kiri */}
            <div className="rg__kiri">
              {/* Perbandingan menu */}
              <section className="rg__kartu">
                <div className="rg__kepala">
                  {/* Judul bagian "Perbandingan Menu" */}
                  <h2><Ikon nama="tukar" />Perbandingan Menu <em className="rg__jumlah">{rencana.rincian.length} produk diganti</em></h2>
                  <em>ID: #{pesanan.kode}</em>
                </div>
                <div className="rg__banding-daftar">
                  {/* Diulang untuk setiap isi rencana.rincian (satu tampilan per r) */}
                  {rencana.rincian.map((r) => (
                    <div className="rg__banding" key={r.i}>
                      {/* Kartu "Menu Lama", gaya: .rg__menu */}
                      <article className="rg__menu rg__menu--lama">
                        <div className="rg__menu-atas"><span className="rg__tag">Menu Lama</span><i className="rg__status rg__status--lama"><Ikon nama="silang" /></i></div>
                        <div className="rg__menu-isi">
                          {/* Gambar "r.dari" (dari r.fotoLama) */}
                          <img src={r.fotoLama} alt={r.dari} />
                          <div>
                            {/* Judul kecil (isinya: miring(r.dari)) */}
                            <h3>{miring(r.dari)}</h3>
                            <b>{rupiah(r.hargaLama)}</b>
                            <small>Jumlah: {r.jumlah} Porsi{r.opsiLama ? ` · ${r.opsiLama}` : ""}</small>
                          </div>
                        </div>
                      </article>
                      <span className="rg__panah" aria-hidden="true"><Ikon nama="panah" /></span>
                      {/* Kartu "Menu Pengganti", gaya: .rg__menu */}
                      <article className="rg__menu rg__menu--baru">
                        <div className="rg__menu-atas"><span className="rg__tag">Menu Pengganti</span><i className="rg__status"><Ikon nama="centang" /></i></div>
                        <div className="rg__menu-isi">
                          {/* Gambar "r.ke" (dari r.fotoBaru) */}
                          <img src={r.fotoBaru} alt={r.ke} />
                          <div>
                            {/* Judul kecil (isinya: miring(r.ke)) */}
                            <h3>{miring(r.ke)}</h3>
                            <b>{rupiah(r.hargaBaru)}</b>
                            <small>Jumlah: {r.jumlah} Porsi · <span className={r.selisih < 0 ? "rg__siap" : r.selisih > 0 ? "rg__tambah" : "rg__siap"}>{teksSelisih(r.selisih)}</span></small>
                          </div>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              </section>

              {/* Rincian biaya */}
              <section className="rg__kartu">
                <div className="rg__kepala"><h2><Ikon nama="struk" />Rincian Biaya</h2></div>
                {/* Daftar rincian (label & nilai) "Total Baru", gaya: .rg__rincian */}
                <dl className="rg__rincian">
                  <div><dt><Ikon nama="centang" />{tempat ? "Total Tagihan Awal" : "Sudah Dibayar (Total Awal)"}</dt><dd>{rupiah(rencana.totalLama)}</dd></div>
                  {/* Diulang untuk setiap isi rencana.rincian (satu tampilan per r) */}
                  {rencana.rincian.map((r) => (
                    <div key={r.i}><dt><Ikon nama="tukar" />{r.dari} → {r.ke}{r.jumlah > 1 ? ` × ${r.jumlah}` : ""}</dt><dd className={r.selisih < 0 ? "rg__hijau" : ""}>{r.selisih > 0 ? "+" : r.selisih < 0 ? "−" : ""}{rupiah(Math.abs(r.selisih))}</dd></div>
                  ))}
                  <div><dt><Ikon nama="tambah" />Total Baru</dt><dd><b>{rupiah(rencana.totalBaru)}</b></dd></div>
                </dl>
                <div className={`rg__selisih${mode === "kembali" ? " rg__selisih--hijau" : ""}`}>
                  <div>
                    <b>{{ qris: "Selisih yang Harus Dibayar", tempat: "Selisih Dibayar di Kasir", kembali: "Dana yang Dikembalikan", gratis: "Tanpa Biaya Tambahan" }[mode]}</b>
                    <small>{{ qris: "Pembayaran instan melalui QRIS", tempat: `Ditambahkan ke tagihan ${pesanan.bayar}`, kembali: kembaliKe, gratis: "Total harga menu baru sama dengan sebelumnya" }[mode]}</small>
                  </div>
                  <strong>{mode === "kembali" ? `− ${rupiah(-selisih)}` : selisih ? rupiah(selisih) : "Rp 0"}</strong>
                </div>
                <p className="rg__info"><Ikon nama="info" />{mode === "qris" ? "Setelah pembayaran terverifikasi, menu langsung berganti." : mode === "kembali" ? "Menu langsung berganti dan dana selisih langsung diproses kembali." : "Menu langsung berganti setelah kamu konfirmasi."}{pesanan.potongan ? " Potongan kupon tetap berlaku." : ""}</p>
              </section>
            </div>

            {/* Pembayaran */}
            <aside className="rg__kartu rg__bayar">
              {/* Tampilan berbeda tergantung: mode === "qris" (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
              {mode === "qris" ? (
                <>
                  <span className="rg__chip rg__chip--tengah"><Ikon nama="qr" />QRIS DINAMIS</span>
                  {/* Judul bagian "Bayar selisih dengan QRIS", gaya: .rg__bayar-judul */}
                  <h2 className="rg__bayar-judul">Bayar selisih dengan QRIS</h2>
                  <p className="rg__bayar-sub">Pindai kode QR, lalu menu langsung berganti</p>
                  <div className="rg__nominal">
                    <small>NOMINAL PAS</small>
                    <strong>{rupiah(selisih)}</strong>
                    {/* Tombol "Salin nominal", saat diklik: salin nominal yang harus dibayar */}
                    <button type="button" onClick={salinNominal}><Ikon nama="salin" />Salin nominal</button>
                  </div>
                  <div className={`rg__qr${habis ? " rg__qr--habis" : ""}`}>
                    <div className="rg__qr-kepala"><span><b>QRIS</b> Standar Pembayaran Nasional</span><Ikon nama="perisai" /></div>
                    <div className="rg__qr-gambar">
                      {/* Gambar QRIS contoh */}
                      <QrisDimi isi={kodeQr} />
                      {/* Muncul hanya kalau: habis */}
                      {habis && (
                        <div className="rg__qr-tutup">
                          <p>QR sudah kedaluwarsa</p>
                          {/* Tombol "Buat QR Baru", saat diklik: buat QR baru setelah yang lama kedaluwarsa */}
                          <button type="button" onClick={qrBaru}><Ikon nama="ulang" />Buat QR Baru</button>
                        </div>
                      )}
                    </div>
                    <p className="rg__qr-nama">DIMI DIMSUM · Dapur Sengkaling</p>
                    <div className="rg__dompet">{E_WALLET.map((w) => <span key={w}>{w}</span>)}</div>
                  </div>
                  <p className={`rg__waktu${batas <= 30 ? " rg__waktu--kritis" : ""}`}><Ikon nama="jam" />Batas Waktu Bayar: <b>{waktu}</b></p>
                  {/* Tombol ikon lencana, saat diklik: tombol "Saya Sudah Bayar & Ganti Menu", simpan penggantian, gaya: .rg__tombol */}
                  <button type="button" className="rg__tombol" disabled={habis || proses} onClick={simpanGanti}>
                    {proses ? <><span className="rg__putar" />Memverifikasi pembayaran…</> : <><Ikon nama="lencana" />Saya Sudah Bayar &amp; Ganti Menu</>}
                  </button>
                  <p className="rg__demo">Mode demo: QR ini contoh, tidak menarik uang sungguhan.</p>
                </>
              ) : (
                <>
                  <span className={`rg__chip rg__chip--tengah${mode === "tempat" ? "" : " rg__chip--hijau"}`}>
                    <Ikon nama={mode === "kembali" ? "turun" : mode === "tempat" ? "uang" : "centang"} />
                    {{ tempat: "BAYAR DI KASIR", kembali: "DANA KEMBALI", gratis: "GRATIS" }[mode]}
                  </span>
                  {/* Judul bagian, gaya: .rg__bayar-judul */}
                  <h2 className="rg__bayar-judul">{{ tempat: "Bayar Selisih di Kasir", kembali: "Menu Baru Lebih Murah", gratis: "Tanpa Biaya Tambahan" }[mode]}</h2>
                  <p className="rg__bayar-sub">{{
                    tempat: "Pesananmu dibayar di kasir, jadi selisihnya cukup ditambahkan ke tagihan.",
                    kembali: tempat ? "Menu pengganti lebih murah, jadi tagihanmu di kasir berkurang." : "Menu pengganti lebih murah dari yang sudah kamu bayar. Pilih cara uangmu dikembalikan.",
                    gratis: "Total harga menu pengganti sama, jadi tidak perlu membayar lagi.",
                  }[mode]}</p>
                  {/* Muncul hanya kalau: mode !== "gratis" */}
                  {mode !== "gratis" && (
                    <div className={`rg__nominal${mode === "kembali" ? " rg__nominal--hijau" : ""}`}>
                      <small>{mode === "kembali" ? "DANA KEMBALI" : "TAMBAHAN TAGIHAN"}</small>
                      <strong>{rupiah(Math.abs(selisih))}</strong>
                      <span className="rg__nominal-ket">{mode === "kembali" ? kembaliKe : "Total baru dibayar saat mengambil"}</span>
                    </div>
                  )}
                  {/* Muncul hanya kalau: mode === "kembali" && !tempat */}
                  {mode === "kembali" && !tempat && (
                    <fieldset className="rg__kembali-pilih">
                      <legend>Uang kembali lewat</legend>
                      {/* Label isian "Ambil tunai di kasir", gaya: .caraKembali */}
                      <label className={caraKembali === "tunai" ? "aktif" : ""}>
                        {/* Kolom isian, isinya disimpan saat diketik */}
                        <input type="radio" name="kembali" value="tunai" checked={caraKembali === "tunai"} onChange={() => setCaraKembali("tunai")} />
                        <span><b><Ikon nama="toko" />Ambil tunai di kasir</b><small>Diberikan kasir saat kamu mengambil pesanan. Langsung, tanpa menunggu.</small></span>
                      </label>
                      {/* Label isian "Transfer ke rekening / e-wallet", gaya: .caraKembali */}
                      <label className={caraKembali === "transfer" ? "aktif" : ""}>
                        {/* Kolom isian, isinya disimpan saat diketik */}
                        <input type="radio" name="kembali" value="transfer" checked={caraKembali === "transfer"} onChange={() => setCaraKembali("transfer")} />
                        <span><b><Ikon nama="kartu" />Transfer ke rekening / e-wallet</b><small>Dikirim ke akun tersimpan di Metode Pembayaran, maks. 1×24 jam.</small></span>
                      </label>
                      {/* Tampilan berbeda tergantung: caraKembali === "transfer" && (daftarTujuan.length (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
                      {caraKembali === "transfer" && (daftarTujuan.length ? (
                        <div className="rg__kembali-tujuan" role="radiogroup" aria-label="Pilih rekening atau e-wallet">
                          {/* Diulang untuk setiap isi daftarTujuan (satu tampilan per x) */}
                          {daftarTujuan.map((x) => {
                            const logo = logoBayar(x.logo);
                            return (
                              <button type="button" key={x.id} role="radio" aria-checked={idTujuan === x.id} className={idTujuan === x.id ? "aktif" : ""} onClick={() => setIdTujuan(x.id)}>
                                {logo ? <img src={logo} alt="" /> : <i>{x.nama[0]}</i>}
                                <span><b>{x.nama}</b><small>{x.detail}</small></span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="rg__kembali-kosong">Belum ada rekening / e-wallet tersimpan. <Link to="/pengaturan#pembayaran">Tambah di Metode Pembayaran</Link>, atau pilih ambil tunai di kasir.</p>
                      ))}
                    </fieldset>
                  )}
                  <button type="button" className="rg__tombol" disabled={proses || belumPilihTujuan} onClick={simpanGanti}>
                    {proses ? <><span className="rg__putar" />Mengganti menu…</> : <><Ikon nama="lencana" />Ganti Menu Sekarang</>}
                  </button>
                </>
              )}
              <p className="rg__catatan"><Ikon nama="peringatan" /><span><b>Catatan:</b> Ganti menu hanya bisa 1 kali per pesanan. Pilihan tambahan menu lama tidak ikut ke menu pengganti.</span></p>
            </aside>
          </div>
        )}
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
    </div>
  );
}

/* ================= 3. HASIL GANTI MENU ================= */
export function HalamanStatusGantiSudahLogin() {
  // Belum ada pesanan → kembali ke Pesanan Saya.
  return ambilPesanan() ? <HalamanStatusGantiIsi /> : <Navigate to="/pesanan" replace />;
}

// Bagian: cek akun dulu sebelum menampilkan langkah 3 (status).
function HalamanStatusGantiIsi() {
  // Data: pesanan yang sedang aktif.
  const [pesanan] = useState(ambilPesanan);
  const g = pesanan.ganti;

  if (!pesanan.sudahDiganti || !g) {
    return (
      <Kerangka langkah={3} judul="Hasil Ganti Menu" sub="">
        {/* Kotak "Pesanan ini belum pernah diganti menunya", gaya: .psn-kartu */}
        <div className="psn-kartu psn-tertutup">
          <Ikon nama="info" /><p>Pesanan ini belum pernah diganti menunya.</p>
          {/* Tautan ke halaman lain, menuju bolehGanti(pesanan) ? "/pesanan/ganti" : "/pesanan/detail", gaya: .psn-btn */}
          <Link to={bolehGanti(pesanan) ? "/pesanan/ganti" : "/pesanan/detail"} className="psn-btn psn-btn--oranye">{bolehGanti(pesanan) ? "Ganti Menu Sekarang" : "Kembali ke Detail Pesanan"}</Link>
        </div>
      </Kerangka>
    );
  }

  const tempat = bayarDiTempat(pesanan);
  return (
    <Kerangka langkah={4} judul="Menu Berhasil Diganti" sub={`Pesanan #${pesanan.kode}`}>
      {/* Bagian halaman "Berhasil", gaya: .psn-kartu */}
      <section className="psn-kartu psn-status psn-status--hijau">
        <span className="psn-status__ikon"><Ikon nama="centang" /></span>
        <span className="psn-label psn-label--hijau">Berhasil</span>
        {/* Judul bagian "Menu Pesananmu Sudah Diganti!" */}
        <h2>Menu Pesananmu Sudah Diganti!</h2>
        <p>{g.rincian.length} produk langsung diganti tanpa menunggu dapur. Dapur akan menyiapkan menu baru untukmu.</p>
        {/* Kotak "Menu Lama", gaya: .psn-banding-daftar */}
        <div className="psn-banding-daftar">
          {/* Diulang untuk setiap isi g.rincian (satu tampilan per r) */}
          {g.rincian.map((r) => (
            <div className="psn-banding" key={r.i}>
              <div className="psn-banding__menu psn-banding__menu--lama">
                {/* Gambar (dari r.fotoLama) */}
                <img src={r.fotoLama} alt="" />
                <div><small>Menu Lama</small><b>{miring(r.dari)}</b><span>{r.jumlah} porsi · {rupiah(r.hargaLama)}</span></div>
              </div>
              <span className="psn-banding__panah"><Ikon nama="panah" /></span>
              <div className="psn-banding__menu">
                {/* Gambar (dari r.fotoBaru) */}
                <img src={r.fotoBaru} alt="" />
                <div><small>Menu Baru</small><b>{miring(r.ke)}</b><span>{r.jumlah} porsi · {rupiah(r.hargaBaru)}</span></div>
              </div>
            </div>
          ))}
        </div>
        <p className="psn-status__bayar">
          {g.selisih > 0
            ? <>Selisih {tempat ? "dibayar di kasir" : "sudah dibayar"}: <b>{rupiah(g.selisih)}</b>{tempat ? "" : " (QRIS)"}</>
            : g.selisih < 0
              ? <>{teksKembali(g.kembali || { cara: tempat ? "kurangi" : "tunai" }, -g.selisih)}.</>
              : <>Tanpa biaya tambahan</>}
        </p>
        <p className="psn-status__bayar">Total pesanan sekarang: <b>{rupiah(pesanan.total)}</b></p>
        {/* Tautan ke halaman lain "Kembali ke Detail Pesanan", menuju /pesanan/detail, gaya: .psn-btn */}
        <Link to="/pesanan/detail" className="psn-btn psn-btn--oranye">Kembali ke Detail Pesanan</Link>
      </section>
    </Kerangka>
  );
}
