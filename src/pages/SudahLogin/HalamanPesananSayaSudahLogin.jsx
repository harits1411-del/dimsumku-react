// ===== Pesanan Saya — SUDAH LOGIN =====
// Alamat: /pesanan
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanPesananSayaBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Pesanan Saya: pesanan aktif (hitung mundur), riwayat pesanan, saring tanggal/status, cari nomor pesanan, unduh struk, beli lagi.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanPesananSaya.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanPesananSayaSudahLogin.css (di folder yang sama).
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import { ambilSesi } from "../../utils/akunDemo.js";
import { DAPUR } from "../../utils/alamatDemo.js";
import { jumlahKeranjang, tambahKeranjang } from "../../utils/keranjangDemo.js";
import { MENIT_SIAP, ambilPesanan, ambilRiwayat, cariMenu, daftarSelesai, sisaDetik, sudahSelesai } from "../../utils/pesananDemo.js";
import { sinkronPoin } from "../../utils/memberDemo.js";
import { voucher } from "../Bersama/dataPromo.js";
import { slug } from "../Bersama/dataDetail.js";
import { miring } from "../../utils/miring.jsx";
import { rupiah } from "../Bersama/BagianPesanan.jsx";
import { unduhStrukPdf } from "../../utils/strukPdf.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanPesananSaya.css";
import "./HalamanPesananSayaSudahLogin.css";
import { JendelaUlasan, ulasanPesanan } from "../Bersama/UlasanPesanan.jsx";

// ===== Halaman Pesanan Saya (daftar pesanan aktif + riwayat) =====
// Pesanan aktif diambil dari pesanan demo yang sama dengan halaman Rincian Pesanan (/pesanan/detail),
// jadi status & menunya selalu cocok. Riwayat berisi 2 pesanan contoh yang sudah selesai.

const JALUR = {
  api: <path d="M12 3c3 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7Z" />,
  jam: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
  lokasi: <><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
  cari: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  kalender: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  catatan: <><path d="M6 3h9l4 4v14H6Z" /><path d="M9 12h7M9 16h5" /></>,
  cabai: <path d="M5 7q2 13 16 14q-4-2-6.5-7.5T9 5ZM9 5q-1-2 1.5-2.5" />,
  pesan: <><path d="M4 5h16v11H9l-5 4Z" /><path d="M8 10h8" /></>,
  kirim: <path d="M21 3 3 10.5l7 2.5 2.5 7Z" />,
  centang: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.7L16 10" /></>,
  unduh: <><path d="M12 4v11M7 10l5 5 5-5" /><path d="M5 20h14" /></>,
  bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
  ulang: <><path d="M4 12a8 8 0 0 1 14-5.3L20 9" /><path d="M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-14 5.3L4 15" /><path d="M4 20v-5h5" /></>,
  headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>,
  wa: <><path d="M4 20l1.3-4A8 8 0 1 1 8 19Z" /><path d="M9 9.5c.5 2.5 2.5 4.5 5 5l1.2-1.2 2 1-.6 1.7c-3.6.2-8-4.2-7.8-7.8l1.7-.6 1 2Z" /></>,
  toko: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z" /><path d="M5 13v7h14v-7" /></>,
  rumah: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></>,
  tiket: <><path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 0 0-4V4H3Z" transform="translate(0 2)" /><path d="M13 6v12" strokeDasharray="2 2" /></>,
  qr: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></>,
  bawah: <path d="m6 9 6 6 6-6" />,
};
// Bagian: gambar ikon garis kecil. Bentuk ikon ada di daftar jalur/JALUR.
function Ikon({ nama }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

/** Ubah data pesanan tersimpan menjadi bentuk kartu riwayat. */
const keRiwayat = (p) => ({
  kode: p.kode, tanggal: new Date(p.dibuatAsli ?? p.dibuat), bayar: p.bayar || "QRIS", ulasan: Object.values(ulasanPesanan(p.kode))[0] || null, total: p.total, asli: p,
  item: (p.item?.length ? p.item : [{ nama: p.menu, jumlah: p.jumlah || 1 }]).map((i) => ({ menu: i.nama, jumlah: i.jumlah, catatan: i.opsi || i.catatan || "", harga: i.harga, hargaNormal: i.hargaNormal, foto: i.foto })),
});
const TAB = [
  { id: "semua", label: "Semua Pesanan" },
  { id: "proses", label: "Sedang Diproses" },
  { id: "selesai", label: "Selesai" },
  { id: "batal", label: "Dibatalkan" },
];
const RENTANG = [
  { id: 30, label: "30 Hari Terakhir" },
  { id: 90, label: "3 Bulan Terakhir" },
  { id: 0, label: "Semua Waktu" },
];

// Fungsi: format tanggal riwayat, contoh 3 Des 2026.
const formatTanggal = (d) =>
  `${d.getDate()} ${d.toLocaleString("id-ID", { month: "short" })} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} WIB`;
// Fungsi: ubah waktu jadi format jam, contoh 14:05.
const jam = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
// Fungsi: harga satu item pesanan.
const hargaItem = (i) => i.harga ?? cariMenu(i.menu)?.harga ?? 0;
// Fungsi: total harga satu pesanan di riwayat.
const totalRiwayat = (r) => r.total ?? r.item.reduce((t, i) => t + hargaItem(i) * i.jumlah, 0);

/** Data pesanan → struk PDF. */
const tunai = (bayar) => bayar === "COD" || bayar === "Tunai di Kasir";
// Fungsi: unduh struk pesanan (PDF).
function unduhStruk(asli) {
  const item = (asli.item?.length ? asli.item : [{ nama: asli.menu, jumlah: asli.jumlah || 1, harga: cariMenu(asli.menu)?.harga || 0 }]);
  unduhStrukPdf({ ...asli, tanggal: new Date(asli.dibuatAsli ?? asli.dibuat), item, lunas: !tunai(asli.bayar) });
}

// Bagian: halaman Pesanan Saya versi SUDAH LOGIN. Susunan tampilannya ada di bagian return ( ... ) di bawah.
export default function HalamanPesananSayaSudahLogin() {
  const navigate = useNavigate();
  const lokasi = useLocation();
  const [pengguna] = useState(() => ambilSesi());
  // Data: pesanan yang sedang aktif.
  const [pesanan] = useState(ambilPesanan);
  const [riwayatSimpan] = useState(ambilRiwayat);
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang, setKeranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: kata pencarian nomor pesanan / nama menu.
  const [cariOrder, setCariOrder] = useState("");
  // Data: tab/kategori yang sedang dipilih.
  const [tab, setTab] = useState("semua");
  // Data: rentang waktu riwayat (30 hari, 90 hari, ...).
  const [rentang, setRentang] = useState(30);
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState(() => (lokasi.state?.baru ? (lokasi.state.bayar === "COD" || lokasi.state.bayar === "Tunai di Kasir" ? `Pesanan #${lokasi.state.baru} dikonfirmasi (bayar tunai di kasir). Masuk antrean dapur.` : `Pembayaran ${lokasi.state.bayar || "QRIS"} (demo) berhasil. Pesanan #${lokasi.state.baru} masuk antrean dapur.`) : ""));
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  // Data: pesanan yang jendela "Beri Ulasan"-nya sedang terbuka (null = tertutup).
  const [ulasBuka, setUlasBuka] = useState(null);
  // Fungsi: tutup jendela ulasan.
  const tutupUlasan = useCallback(() => setUlasBuka(null), []);
  // Data: sisa detik hitung mundur.
  const [sisa, setSisa] = useState(() => (pesanan ? sisaDetik(pesanan) : 0));
  // Data: waktu sekarang, diperbarui tiap detik untuk hitung mundur.
  const [kini, setKini] = useState(() => Date.now());

  // Status pesanan aktif ikut berjalan (dapur mulai memasak setelah timer habis).
  const hitung = useCallback(() => { if (pesanan) setSisa(sisaDetik(pesanan)); setKini(Date.now()); }, [pesanan]);
  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { const t = setInterval(hitung, 1000); return () => clearInterval(t); }, [hitung]);
  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Pesanan yang sudah selesai otomatis memberi Poin Kukus (sekali per pesanan).
  useEffect(() => { if (pengguna?.email) sinkronPoin(pengguna.email, daftarSelesai()); }, [pengguna?.email]);
  // Otomatis: pesan hilang sendiri setelah 2.6 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();

  // Pesanan yang sudah lewat waktunya dianggap sudah tiba → pindah ke riwayat.
  const aktif = pesanan && !sudahSelesai(pesanan, kini) ? pesanan : null;
  const RIWAYAT = [...(pesanan && !aktif ? [pesanan] : []), ...riwayatSimpan].map(keRiwayat);
  const itemAktif = aktif ? (aktif.item?.length ? aktif.item : [{ nama: aktif.menu, jumlah: aktif.jumlah, harga: cariMenu(aktif.menu)?.harga || 0, foto: cariMenu(aktif.menu)?.foto, opsi: "" }]) : [];
  // Hitungan: jumlah harga menu yang dipilih (sebelum potongan).
  const subtotal = aktif ? aktif.subtotal ?? itemAktif.reduce((n, i) => n + i.harga * i.jumlah, 0) : 0;
  const potonganAktif = aktif?.potongan || 0;
  const dikukus = sisa === 0;
  const dibuat = aktif ? new Date(aktif.dibuat) : new Date(kini);
  const tiba = new Date(dibuat.getTime() + MENIT_SIAP * 60000);
  const menitLagi = Math.max(0, Math.round((tiba - kini) / 60000));
  const siap = aktif && kini - aktif.dibuat >= MENIT_SIAP * 60000; // pesanan selesai dikukus & siap diambil di kasir
  const tahap = siap ? 3 : dikukus ? 2 : 1; // 0 Diterima, 1 Diproses, 2 Dikukus, 3 Siap Diambil

  const kata = (cariOrder || cari).trim().toLowerCase();
  // Fungsi: cek pesanan cocok dengan kata pencarian.
  const cocok = (kode, menu) => !kata || `${kode} ${menu.join(" ")}`.toLowerCase().includes(kata);
  const batasWaktu = rentang ? kini - rentang * 86400000 : 0;
  const tampilAktif = !!aktif && (tab === "semua" || tab === "proses") && cocok(aktif.kode, itemAktif.map((i) => i.nama));
  const riwayat = RIWAYAT.filter((r) => (tab === "semua" || tab === "selesai") && r.tanggal.getTime() >= batasWaktu && cocok(r.kode, r.item.map((i) => i.menu)));
  const jumlahTab = { semua: (aktif ? 1 : 0) + RIWAYAT.length, proses: aktif ? 1 : 0, selesai: RIWAYAT.length, batal: 0 };
  const kosongTotal = !aktif && RIWAYAT.length === 0;

  // Fungsi: tombol "Beli Lagi", masukkan menu pesanan lama ke keranjang.
  const beliLagi = (r) => {
    const n = r.item.reduce((t, i) => t + i.jumlah, 0);
    let baru = keranjang;
    for (const i of r.item) {
      const m = cariMenu(i.menu);
      // Beli Lagi memakai harga normal (harga Promo Kilat hanya untuk hari promonya).
      baru = tambahKeranjang(i.jumlah, { nama: i.menu, foto: i.foto || m?.foto, harga: i.hargaNormal ?? hargaItem(i), opsi: i.catatan });
    }
    setKeranjang(baru);
    setPesan(`${n} item dari #${r.kode} masuk keranjang lagi.`);
  };

  return (
    <div className="beranda beranda--login ps">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="pesanan" pengguna={pengguna} cari={cari} onCari={setCari} placeholderCari="Cari dimsum favoritmu..."
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="ps__wadah">
        {/* ===== Judul ===== */}
        <div className="ps__judul">
          <div>
            {/* Judul besar halaman "Pesanan Saya" */}
            <h1>Pesanan Saya</h1>
            <p>Pantau status kukus, kesiapan pesanan, dan riwayat belanja dimsum hangat Anda.</p>
          </div>
          {/* Kotak "Ambil di Toko", gaya: .ps__tujuan */}
          <div className="ps__tujuan">
            <Ikon nama="toko" />
            <span><small>Ambil di Toko</small><b>{DAPUR.nama}</b></span>
          </div>
        </div>

        {/* ===== Saring ===== */}
        <div className="ps__alat">
          {/* Kotak, gaya: .ps__tab */}
          <div className="ps__tab" role="tablist">
            {/* Diulang untuk setiap isi TAB (satu tampilan per t) */}
            {TAB.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "aktif" : ""} onClick={() => setTab(t.id)}>
                {t.label}
                {t.id === "proses" ? (jumlahTab.proses > 0 && <em className="ps__merah">{jumlahTab.proses}</em>) : t.id !== "semua" && <span> ({jumlahTab[t.id]})</span>}
              </button>
            ))}
          </div>
          {/* Label isian, gaya: .ps__cari */}
          <label className="ps__cari">
            <Ikon nama="cari" />
            {/* Kolom isian (contoh isian: "Cari ID order atau menu..."), isinya disimpan saat diketik */}
            <input type="search" placeholder="Cari ID order atau menu..." value={cariOrder} onChange={(e) => setCariOrder(e.target.value)} />
          </label>
          {/* Label isian, gaya: .ps__rentang */}
          <label className="ps__rentang">
            {/* Pilihan dropdown, isinya disimpan saat diketik */}
            <select value={rentang} onChange={(e) => setRentang(Number(e.target.value))}>
              {/* Diulang untuk setiap isi RENTANG (satu tampilan per r) */}
              {RENTANG.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
            <Ikon nama="kalender" />
          </label>
        </div>

        <div className="ps__isi">
          {/* Kotak "PESANAN AKTIF • SEGERA SIAP", gaya: .ps__kiri */}
          <div className="ps__kiri">
            {/* ===== Pesanan aktif ===== */}
            {tampilAktif && (
              <section className="ps__aktif">
                <div className="ps__aktif-pita">
                  <span><Ikon nama="api" />PESANAN AKTIF • SEGERA SIAP</span>
                  <span className="ps__kurir"><Ikon nama="toko" />Ambil di Toko</span>
                </div>
                <div className="ps__aktif-isi">
                  <div className="ps__aktif-kepala">
                    <div>
                      {/* Judul bagian */}
                      <h2>#{aktif.kode}</h2>
                      <span className="ps__chip"><i />Hari ini, {jam(new Date(aktif?.dibuatAsli ?? dibuat))} WIB</span>
                    </div>
                    <span className={`ps__status${dikukus ? "" : " ps__status--antre"}`}>
                      <Ikon nama={siap ? "toko" : "kukus"} />{siap ? "Siap Diambil di Kasir" : dikukus ? "Sedang Dikukus & Disiapkan" : "Masuk Antrean Dapur"}
                    </span>
                  </div>

                  <div className="ps__progres">
                    <div className="ps__progres-atas">
                      <span><Ikon nama="jam" /><b>Estimasi Siap: {jam(tiba)} WIB</b> {menitLagi > 0 && `(± ${menitLagi} menit lagi)`}</span>
                      <small>Dapur Utama Sengkaling, Dau - Malang</small>
                    </div>
                    {/* Daftar bernomor */}
                    <ol>
                      {["Diterima", "Diproses", "Sedang Dikukus", "Siap Diambil"].map((l, i) => {
                        const tujuan = i === 2 ? "/pesanan/dikukus" : i === 3 ? "/pesanan/siap" : null;
                        return (
                          <li key={l} className={i < tahap ? "lewat" : i === tahap ? "kini" : ""}>
                            {tujuan ? <Link to={tujuan} className="ps__langkah-tautan"><i />{l}</Link> : <><i />{l}</>}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {itemAktif.map((i) => (
                    <div key={`${i.nama}-${i.opsi}`} className="ps__item">
                      {i.foto ? <img src={i.foto} alt={i.nama} /> : <span className="ps__item-kosong"><Ikon nama="kukus" /></span>}
                      <div>
                        <b>{miring(i.nama)}</b>
                        <small>{i.jumlah} Porsi{i.opsi ? ` • ${i.opsi}` : ""}</small>
                        {i.catatan && <span className="ps__catatan"><Ikon nama="catatan" />Catatan: {i.catatan}</span>}
                      </div>
                      <strong>{rupiah(i.harga * i.jumlah)}</strong>
                    </div>
                  ))}

                  <div className="ps__total">
                    <dl>
                      <div><dt>Subtotal:</dt><dd>{rupiah(subtotal)}</dd></div>
                      {potonganAktif > 0 && <div><dt>Kupon{aktif.voucher ? ` ${aktif.voucher}` : ""}:</dt><dd className="ps__merah-teks">-{rupiah(potonganAktif)}</dd></div>}
                    </dl>
                    <div className="ps__bayar">
                      <span><small>Total Pembayaran</small><b>{rupiah(aktif.total ?? subtotal - potonganAktif)}</b></span>
                      <span className="ps__lunas"><Ikon nama="qr" />{tunai(aktif.bayar) ? "Tunai di Kasir • Bayar saat mengambil" : `${aktif.bayar || "QRIS"} Lunas`}</span>
                    </div>
                  </div>

                  <div className="ps__aksi">
                    <Link to="/pesanan/detail" className="ps__tautan">Rincian Pesanan</Link>
                    <button type="button" className="ps__tombol ps__tombol--polos" onClick={() => { unduhStruk(aktif); setPesan(`Struk #${aktif.kode} (PDF) diunduh.`); }}><Ikon nama="unduh" />Struk PDF</button>
                    <button type="button" className="ps__tombol ps__tombol--biru" onClick={() => navigate("/pengaturan#bantuan")}><Ikon nama="pesan" />Hubungi Dapur / Kasir</button>
                    <Link to={siap ? "/pesanan/siap" : "/pesanan/dikukus"} className="ps__tombol ps__tombol--oranye"><Ikon nama={siap ? "toko" : "jam"} />{siap ? "Lihat Kode Ambil" : "Lihat Status"}</Link>
                  </div>
                </div>
              </section>
            )}

            {/* ===== Riwayat ===== */}
            {(tab === "semua" || tab === "selesai") && RIWAYAT.length > 0 && (
              <h2 className="ps__sub">Riwayat Pesanan Terdahulu <em>{RIWAYAT.length} Selesai</em></h2>
            )}
            {riwayat.map((r) => (
              <section key={r.kode} className="ps__kartu ps__riwayat">
                <div className="ps__riwayat-kepala">
                  <div><h3>#{r.kode}</h3><small>{formatTanggal(r.tanggal)}</small></div>
                  <span className="ps__selesai"><Ikon nama="centang" />Selesai Diterima</span>
                </div>
                <div className="ps__riwayat-item">
                  {r.item.map((i) => {
                    const m = cariMenu(i.menu);
                    return (
                      <Link key={`${i.menu}-${i.catatan}`} to={`/produk/${slug(i.menu)}`} state={{ dari: "beranda" }} className="ps__mini">
                        {/* Gambar */}
                        <img src={i.foto || m?.foto} alt="" />
                        <span><b>{miring(i.menu)}</b><small>{i.jumlah}x{i.catatan ? ` • ${i.catatan}` : ""}</small><strong>{rupiah(hargaItem(i) * i.jumlah)}</strong></span>
                      </Link>
                    );
                  })}
                </div>
                <div className="ps__riwayat-bawah">
                  <span>Total Belanja: <b>{rupiah(totalRiwayat(r))}</b> <small>({r.bayar})</small></span>
                  <div>
                    <button type="button" className="ps__tombol ps__tombol--polos" onClick={() => { unduhStruk(r.asli); setPesan(`Struk #${r.kode} (PDF) diunduh.`); }}><Ikon nama="unduh" />Unduh Struk PDF</button>
                    {/* Tombol "Beri Ulasan" / "Lihat Ulasan", saat diklik: membuka jendela ulasan pesanan ini */}
                    <button type="button" className="ps__tombol ps__tombol--biru" onClick={() => setUlasBuka(r.asli)}>
                      <Ikon nama="bintang" />{r.ulasan ? `Lihat Ulasan (★${r.ulasan})` : "Beri Ulasan"}
                    </button>
                    <button type="button" className="ps__tombol ps__tombol--oranye" onClick={() => beliLagi(r)}><Ikon nama="ulang" />Beli Lagi</button>
                  </div>
                </div>
              </section>
            ))}
            {kosongTotal ? (
              <section className="ps__kartu ps__belum">
                <span><Ikon nama="kukus" /></span>
                <h2>Belum ada pesanan</h2>
                <p>Pesanan yang kamu bayar dari Keranjang Belanja akan muncul di sini, lengkap dengan status kukus dan kapan siap diambil.</p>
                <div>
                  <Link to="/produk" className="ps__tombol ps__tombol--oranye">Mulai Belanja</Link>
                  <Link to="/keranjang" className="ps__tombol ps__tombol--biru">Buka Keranjang</Link>
                </div>
              </section>
            ) : !tampilAktif && !riwayat.length && (
              <p className="ps__kartu ps__nihil">{tab === "batal" ? "Belum ada pesanan yang dibatalkan." : "Tidak ada pesanan yang cocok dengan pencarian atau rentang waktu ini."}</p>
            )}
          </div>

          {/* ===== Samping ===== */}
          <aside className="ps__kanan">
            <section className="ps__kartu ps__bantu">
              <div className="ps__bantu-kepala">
                <span><Ikon nama="headset" /></span>
                <div><h3>Butuh Bantuan?</h3><small>Layanan Pelanggan Buka 07.00–21.00</small></div>
              </div>
              <p>{aktif ? <>Mengalami kendala pada pesanan <b>#{aktif.kode}</b> atau butuh permintaan kemasan khusus?</> : "Punya pertanyaan soal menu, pengambilan pesanan, atau permintaan kemasan khusus?"}</p>
              <dl>
                <div><dt>Jam Buka Dapur:</dt><dd>07.00–22.00 WIB</dd></div>
                <div><dt>Status Resto:</dt><dd className="ps__hijau"><i />Dapur Aktif Mengukus</dd></div>
              </dl>
              <button type="button" className="ps__tombol ps__tombol--biru ps__penuh" onClick={() => navigate("/pengaturan#bantuan")}><Ikon nama="wa" />Hubungi Layanan Pelanggan</button>
            </section>

            {aktif && (
              <section className="ps__kartu ps__alamat">
                <div className="ps__alamat-kepala">
                  <h3><Ikon nama="lokasi" />Lokasi Pengambilan</h3>
                </div>
                <div className="ps__alamat-isi">
                  <b>{DAPUR.nama}</b>
                  <p>{DAPUR.alamat}</p>
                  <small><Ikon nama="rumah" />Tunjukkan kode #{aktif.kode} ke kasir saat mengambil.</small>
                </div>
              </section>
            )}

            <section className="ps__kartu ps__kupon">
              <div className="ps__kupon-kepala"><span>Kupon Kamu</span><Ikon nama="tiket" /></div>
              <p><b>{voucher.length} Kupon</b> bisa dipakai</p>
              <small>Pakai di pesanan berikutnya untuk potongan harga.</small>
              <div className="ps__kupon-bawah"><span>Kupon Potongan Siap Pakai</span><Link to="/promo">Lihat Promo</Link></div>
            </section>
          </aside>
        </div>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
      {/* Jendela "Beri Ulasan", muncul hanya kalau tombol ulasan di riwayat ditekan */}
      {ulasBuka && <JendelaUlasan pesanan={ulasBuka} pengguna={pengguna} onPesan={setPesan} onTutup={tutupUlasan} />}
    </div>
  );
}
