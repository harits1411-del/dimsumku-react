// ===== Detail Pesanan — SUDAH LOGIN =====
// Alamat: /pesanan/detail
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanDetailPesananBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Detail Pesanan: status pesanan, progres (diterima → dikukus → siap), menu yang dipesan, info pengambilan, ringkasan bayar.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanDetailPesanan.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanDetailPesananSudahLogin.css (di folder yang sama).
import { useCallback, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ambilSesi } from "../../utils/akunDemo.js";
import { DAPUR } from "../../utils/alamatDemo.js";
import {
  ambilPesanan, bayarDiTempat, bolehGanti, cariMenu, itemPesanan, sisaDetik, ulangiDemo, BATAS_MENIT, MENIT_SIAP,
} from "../../utils/pesananDemo.js";
import { Ikon, formatWaktu, rupiah, useHitungMundur, useToast } from "../Bersama/BagianPesanan.jsx";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanDetailPesanan.css";
import "./HalamanDetailPesananSudahLogin.css";

import { miring } from "../../utils/miring.jsx";
/** Halaman Detail Pesanan / Pesanan Saya. */
export default function HalamanDetailPesananSudahLogin() {
  const pengguna = ambilSesi();
  if (!ambilPesanan()) return <Navigate to="/pesanan" replace />;
  return <DetailPesanan />;
}

// Bagian: isi halaman detail pesanan (status, progres, menu, pengambilan, pembayaran).
function DetailPesanan() {
  const navigate = useNavigate();
  const pengguna = ambilSesi();
  // Data: pesanan yang sedang aktif.
  const [pesanan, setPesanan] = useState(ambilPesanan);
  const sisa = useHitungMundur(useCallback(() => sisaDetik(pesanan), [pesanan]));
  // Data: notifikasi kecil di bawah layar.
  const [toast, tampilkan] = useToast();

  // Hitungan: daftar item pesanan.
  const items = itemPesanan(pesanan);
  // Hitungan: jumlah porsi yang dipilih.
  const porsi = items.reduce((n, i) => n + (i.jumlah || 1), 0);
  const g = pesanan.ganti;
  const diproses = sisa === 0;
  const bisa = bolehGanti(pesanan) && !diproses;
  const tunai = bayarDiTempat(pesanan);
  // Fungsi: ubah waktu jadi format jam, contoh 14:05.
  const jam = (ms) => new Date(ms).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const jamSiap = jam(pesanan.dibuat + MENIT_SIAP * 60000);

  // Fungsi: tombol "Mulai ulang demo", hapus pesanan contoh dan mulai dari awal.
  const mulaiUlang = () => {
    setPesanan(ulangiDemo());
    tampilkan(`Demo dimulai ulang: pesanan baru, timer ${BATAS_MENIT} menit.`);
  };

  // ----- isi banner atas tergantung keadaan pesanan -----
  let banner;
  if (pesanan.sudahDiganti && g) {
    banner = {
      jenis: "hijau", ikon: "centang", pill: "MENU BERHASIL DIGANTI",
      judul: `${g.rincian.length} produk sudah diganti`,
      teks: `${g.rincian.map((r) => `${r.dari} → ${r.ke}`).join(", ")}. Ganti menu hanya bisa satu kali, jadi pesanan kini terkunci.`,
      tombol: { label: "Lihat Hasil Ganti Menu", ikon: "panah", ke: "/pesanan/ganti/status" },
    };
  } else if (diproses) {
    banner = {
      jenis: "abu", ikon: "gembok", pill: "SEDANG DIPROSES DAPUR",
      judul: "Menu sudah tidak bisa diganti",
      teks: "Dapur sudah mulai menyiapkan pesananmu, jadi menu terkunci permanen.",
    };
  } else {
    banner = {
      jenis: "peach", ikon: "kukus", pill: "DAPUR BELUM MEMPROSES",
      judul: "Salah pilih menu dimsum?",
      teks: `Kamu bisa mengganti ${items.length > 1 ? "satu atau beberapa produk sekaligus" : "menunya"}, langsung berlaku tanpa menunggu dapur. Harga sama gratis, lebih mahal bayar selisih, lebih murah dana dikembalikan.`,
      tombol: { label: "Ganti Menu", ikon: "tukar", ke: "/pesanan/ganti" },
    };
  }

  const langkah = [
    { ikon: "centang", label: `Selesai • ${jam(pesanan.dibuatAsli ?? pesanan.dibuat)} WIB`, judul: "Pesanan Diterima", sub: tunai ? "Bayar tunai di kasir" : `Pembayaran ${pesanan.bayar || "QRIS"} Terverifikasi`, status: "selesai" },
    {
      ikon: "sendok", label: diproses ? "Selesai" : "Saat Ini •", judul: "Antrean Kukusan Dapur",
      sub: bisa ? "Ganti menu masih bisa" : pesanan.sudahDiganti && !diproses ? "Menu sudah diganti" : "Ganti menu ditutup",
      status: diproses ? "selesai" : "aktif",
    },
    { ikon: "kukus", label: diproses ? "Saat Ini •" : "Langkah 3", judul: "Sedang Dikukus & Diracik", sub: "Menu terkunci permanen", status: diproses ? "aktif" : "nanti" },
    { ikon: "toko", label: "Langkah 4", judul: "Siap Diambil di Kasir", sub: `Sekitar ${jamSiap} WIB`, status: "nanti" },
    { ikon: "senyum", label: "Langkah 5", judul: "Pesanan Diambil & Nikmati", sub: "Tunjukkan kode pesanan ke kasir", status: "nanti" },
  ];

  return (
    <div className="beranda beranda--login psn">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="pesanan" pengguna={pengguna} keranjang={jumlahKeranjang()} perluMasuk={(_, aksi) => aksi()} />
      {/* Isi utama halaman, gaya: .psn-wadah */}
      <main className="psn-wadah">

        {/* ===== Banner status ganti menu ===== */}
        <section className={`psn-banner psn-banner--${banner.jenis}`}>
          <span className="psn-banner__ikon"><Ikon nama={banner.ikon} /></span>
          {/* Kotak, gaya: .psn-banner__teks */}
          <div className="psn-banner__teks">
            {/* Kotak, gaya: .psn-banner__atas */}
            <div className="psn-banner__atas">
              <span className="psn-pill-status">{banner.pill}</span>
              {/* Muncul hanya kalau: bisa */}
              {bisa && <small>Batas ganti: sebelum dapur memproses</small>}
            </div>
            {/* Judul besar halaman (isinya: miring(banner.judul)) */}
            <h1>{miring(banner.judul)}</h1>
            <p>{miring(banner.teks)}</p>
          </div>
          {/* Muncul hanya kalau: bisa */}
          {bisa && (
            <div className="psn-banner__waktu">
              <span>Perkiraan dapur mulai</span>
              <strong><Ikon nama="jam" />{formatWaktu(sisa)}</strong>
            </div>
          )}
          {/* Muncul hanya kalau: banner.tombol */}
          {banner.tombol && (
            <button type="button" className="psn-btn psn-btn--oranye psn-banner__tombol"
              onClick={() => navigate(banner.tombol.ke)}>
              <Ikon nama={banner.tombol.ikon} />{miring(banner.tombol.label)}
            </button>
          )}
        </section>

        {/* ===== Progres pesanan ===== */}
        <section className="psn-kartu psn-progres">
          {/* Kotak "Status Pemesanan", gaya: .psn-progres__kepala */}
          <div className="psn-progres__kepala">
            <div>
              <span className="psn-sub">Status Pemesanan <i className="asing">Real-time</i></span>
              {/* Judul bagian "Progres Pesanan #" */}
              <h2>Progres Pesanan #{pesanan.kode}</h2>
            </div>
            <span className="psn-estimasi"><i />Estimasi Siap: <b>{jamSiap} WIB</b> (±{MENIT_SIAP} menit)</span>
          </div>
          {/* Daftar bernomor, gaya: .psn-langkah */}
          <ol className="psn-langkah">
            {/* Diulang untuk setiap isi langkah (satu tampilan per l) */}
            {langkah.map((l) => (
              <li key={l.judul} className={`psn-langkah--${l.status}`}>
                <span className="psn-langkah__ikon"><Ikon nama={l.status === "selesai" ? "centang" : l.ikon} /></span>
                <span className="psn-langkah__label">{miring(l.label)}</span>
                <strong>{miring(l.judul)}</strong>
                <span className="psn-langkah__sub">{miring(l.sub)}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="psn-grid">
          {/* ===== Kiri: menu ===== */}
          <div className="psn-kolom">
            {/* Bagian halaman "Menu Yang Dipesan", gaya: .psn-kartu */}
            <section className="psn-kartu">
              <div className="psn-kartu__kepala">
                {/* Judul bagian "Menu Yang Dipesan" */}
                <h2><Ikon nama="sendok" />Menu Yang Dipesan</h2>
                <span className={`psn-label ${bisa ? "psn-label--peach" : "psn-label--abu"}`}>
                  {bisa ? "Bisa Diganti" : pesanan.sudahDiganti ? "Sudah Diganti" : "Terkunci"}
                </span>
              </div>
              {/* Diulang untuk setiap isi items (satu tampilan per it) */}
              {items.map((it, i) => {
                const m = cariMenu(it.nama);
                return (
                  <article className="psn-item" key={`${it.nama}-${i}`}>
                    <div className="psn-item__foto">
                      {/* Gambar "it.nama" */}
                      <img src={it.foto || m?.foto} alt={it.nama} />
                      <span>{it.jumlah || 1} Porsi</span>
                    </div>
                    <div className="psn-item__isi">
                      <div className="psn-item__baris">
                        {/* Judul kecil (isinya: miring(it.nama)) */}
                        <h3>{miring(it.nama)}</h3>
                        <strong>{rupiah((it.harga || 0) * (it.jumlah || 1))}</strong>
                      </div>
                      <p>{it.opsi ? miring(it.opsi) : miring(m?.deskripsi || "")}</p>
                      {/* Muncul hanya kalau: it.catatan */}
                      {it.catatan && <p className="psn-item__catatan">Catatan: {miring(it.catatan)}</p>}
                      {it.gantiDari && <span className="psn-label psn-label--hijau">Diganti dari {it.gantiDari}</span>}
                    </div>
                  </article>
                );
              })}
              <div className="psn-catatan">
                <Ikon nama="perisai" />
                <p>
                  <b>Jaminan Kesegaran Kukusan:</b> dimsum baru dikukus ulang setelah {BATAS_MENIT} menit, supaya kamu
                  masih sempat mengganti menu dan pesanan tetap panas saat diambil.
                </p>
              </div>
            </section>

            <div className="psn-aksi">
              <button type="button" className="psn-btn psn-btn--hijau"
                onClick={() => tampilkan("Versi demo: WhatsApp layanan pelanggan belum tersambung.")}>
                <Ikon nama="chat" />Hubungi Dapur / Layanan Pelanggan
              </button>
              <button type="button" className="psn-btn psn-btn--merah"
                onClick={() => tampilkan("Versi demo: fitur batal pesanan belum dibuat.")}>
                <Ikon nama="silang" />Batal Pesanan
              </button>
              <Link to="/beranda" className="psn-btn psn-btn--abu"><Ikon nama="kiri" />Kembali ke Beranda</Link>
            </div>
          </div>

          {/* ===== Kanan: pengambilan & pembayaran ===== */}
          <div className="psn-kolom">
            <section className="psn-kartu">
              <h2 className="psn-judul-kartu"><Ikon nama="toko" />Informasi Pengambilan</h2>
              <div className="psn-kurir">
                <Ikon nama="toko" />
                <div>
                  <div className="psn-item__baris">
                    <b>Ambil di Kasir {DAPUR.nama}</b>
                    <span className="psn-label psn-label--abu">{diproses ? "Sedang Disiapkan" : "Antre Dapur"}</span>
                  </div>
                  <p>Estimasi siap diambil {jamSiap} WIB</p>
                </div>
              </div>
              <div className="psn-alamat">
                <Ikon nama="lokasi" />
                <div>
                  <span>Lokasi Pengambilan</span>
                  <b>{DAPUR.nama}</b>
                  <p>{DAPUR.alamat}</p>
                  <mark>Pemesan: {miring(pengguna.nama)} • tunjukkan kode pesanan ke kasir</mark>
                </div>
              </div>
            </section>

            <section className="psn-kartu psn-bayar">
              <div className="psn-kartu__kepala">
                <h2><Ikon nama="struk" />Ringkasan Pembayaran</h2>
                <span className={`psn-label ${tunai ? "psn-label--abu" : "psn-label--hijau"}`}><Ikon nama={tunai ? "uang" : "centang"} />{tunai ? "BAYAR DI KASIR" : `LUNAS (${pesanan.bayar || "QRIS"})`}</span>
              </div>
              <dl>
                <div><dt>Subtotal Menu ({porsi} Porsi)</dt><dd>{rupiah(pesanan.subtotal ?? items.reduce((n, i) => n + i.harga * (i.jumlah || 1), 0))}</dd></div>
                {pesanan.potongan > 0 && <div><dt>Kupon {pesanan.voucher}</dt><dd>−{rupiah(pesanan.potongan)}</dd></div>}
                <div><dt>Ambil di {DAPUR.nama}</dt><dd><span className="psn-label psn-label--hijau">Tanpa Ongkir</span></dd></div>
                {g && g.selisih !== 0 && (
                  <div className="psn-bayar__selisih"><dt>{g.selisih > 0 ? "Selisih Ganti Menu (sudah termasuk)" : g.kembali?.cara === "transfer" ? `Uang Kembali (transfer ke ${g.kembali.tujuan.nama})` : g.kembali?.cara === "kurangi" ? "Potongan Ganti Menu (bayar lebih sedikit)" : "Uang Kembali (ambil tunai di kasir)"}</dt><dd>{g.selisih > 0 ? "+" : "−"}{rupiah(Math.abs(g.selisih))}</dd></div>
                )}
                <div><dt>Biaya Layanan &amp; Pengemasan</dt><dd><span className="psn-label psn-label--hijau">Gratis</span></dd></div>
              </dl>
              <div className="psn-bayar__total">
                <div><span>Total Transaksi</span><small>Metode: {pesanan.bayar || "QRIS"}</small></div>
                <div><strong>{rupiah(pesanan.total)}</strong><small>{tunai ? "Dibayar saat mengambil" : "Telah Dibayar Penuh"}</small></div>
              </div>
            </section>

            <div className="psn-catatan psn-catatan--peach">
              <Ikon nama="lonceng" />
              <p>
                Ganti ke menu <b>harga sama</b> gratis. <b>Lebih mahal</b>: bayar selisihnya. <b>Lebih murah</b>: uang kembali
                diambil tunai di kasir, atau ditransfer ke rekening/e-wallet tersimpan maks. 1×24 jam. Ganti menu langsung berlaku tanpa menunggu dapur.
              </p>
            </div>
          </div>
        </div>

        <p className="psn-demo">
          Mode demo: pesanan & timer disimpan di browser.{" "}
          <button type="button" onClick={mulaiUlang}><Ikon nama="ulang" />Mulai ulang demo</button>
        </p>
      </main>
      {toast}
    </div>
  );
}
