// ===== Status Pesanan (dikukus/siap) — SUDAH LOGIN =====
// Alamat: /pesanan/dikukus & /pesanan/siap
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanStatusPesananBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Status Pesanan: halaman "sedang dikukus" dan "siap diambil" (dipakai /pesanan/dikukus dan /pesanan/siap), QR & kode pengambilan.
// • Ulasan: petunjuk kecil di bawah tombol "Pesanan Sudah Saya Ambil"; setelah diambil, bagian "Bagaimana rasanya?" muncul di kartu "Pesanan Sudah Diambil" (isinya di Bersama/UlasanPesanan.jsx).
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanStatusPesanan.css dan Bersama/HalamanPesananSaya.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanStatusPesananSudahLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { ambilSesi } from "../../utils/akunDemo.js";
import { DAPUR } from "../../utils/alamatDemo.js";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { ambilPesanan, bayarDiTempat, cariMenu, daftarSelesai, lompatTahap, sudahSelesai, tahapPesanan, tandaiDiambil } from "../../utils/pesananDemo.js";
import { ambilMember, sinkronPoin } from "../../utils/memberDemo.js";
import { miring } from "../../utils/miring.jsx";
import { rupiah } from "../Bersama/BagianPesanan.jsx";
import UlasanPesanan from "../Bersama/UlasanPesanan.jsx";
import fotoKukus from "../../assets/images/foto-daftar.jpg";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanPesananSaya.css";
import "../Bersama/HalamanStatusPesanan.css";
import "./HalamanStatusPesananSudahLogin.css";

// ===== Halaman status pesanan: "Sedang Dikukus" (/pesanan/dikukus) & "Siap Diambil" (/pesanan/siap) =====
// Tahap dihitung dari waktu pesanan dibuat (sama dengan progres di Pesanan Saya),
// jadi halaman ini ikut berubah sendiri tiap detik.

const JALUR = {
  kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
  toko: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z" /><path d="M5 13v7h14v-7" /></>,
  jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  lokasi: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  centang: <path d="m5 12 5 5 9-10" />,
  kiri: <path d="m14 7-5 5 5 5" />,
  kanan: <path d="m10 7 5 5-5 5" />,
  api: <path d="M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-2 1-3 1.5-4.5C10.5 9 12 7 12 3Z" />,
  salin: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  uang: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="3" /></>,
  perisai: <><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6Z" /><path d="m9 12 2 2 4-4" /></>,
  bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
  lampu: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" /></>,
};
// Bagian: gambar ikon garis kecil. Bentuk ikon ada di daftar jalur/JALUR.
function Ikon({ nama }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

/** Pola QR contoh (bukan QR asli, hanya untuk demo). */
function Mata({ x, y }) {
  return <g transform={`translate(${x} ${y})`}><rect width="7" height="7" /><rect x="1" y="1" width="5" height="5" fill="#fff" /><rect x="2" y="2" width="3" height="3" /></g>;
}
// Bagian: gambar QR contoh untuk demo pembayaran (bukan QR asli).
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
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} className="sp__qr" role="img" aria-label="Kode QR pengambilan pesanan (demo)">
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#fff" />
      <g fill="#12172b">{kotak}<Mata x={0} y={0} /><Mata x={n - 7} y={0} /><Mata x={0} y={n - 7} /></g>
    </svg>
  );
}

// Fungsi: ubah waktu jadi format jam, contoh 14:05.
const jam = (t) => new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
// Fungsi: ubah waktu jadi format mm:ss.
const mmss = (ms) => {
  const d = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(d / 60)).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`;
};
const LANGKAH = ["Diterima", "Diproses", "Sedang Dikukus", "Siap Diambil"];

/** halaman: "dikukus" | "siap" */
export default function HalamanStatusPesananSudahLogin({ halaman }) {
  const navigate = useNavigate();
  const [pengguna] = useState(() => ambilSesi());
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: pesanan yang sedang aktif.
  const [pesanan, setPesanan] = useState(() => (ambilPesanan()));
  // Data: waktu sekarang, diperbarui tiap detik untuk hitung mundur.
  const [kini, setKini] = useState(() => Date.now());

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { const t = setInterval(() => setKini(Date.now()), 1000); return () => clearInterval(t); }, []);
  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, [halaman]);
  // Otomatis: pesan hilang sendiri setelah 2.6 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => (aksi());
  const kepala = (
    <HeaderDimi aktif="pesanan" pengguna={pengguna} cari={cari} onCari={setCari} placeholderCari="Cari dimsum favoritmu..."
      keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />
  );

  // Hitungan: data yang sedang aktif.
  const aktif = pesanan && !sudahSelesai(pesanan, kini) ? pesanan : null;
  const selesaiBaru = pesanan?.diambil && kini - pesanan.diambil < 10 * 60000;

  // ----- Tidak ada pesanan berjalan -----
  if (!aktif) {
    return (
      <div className="beranda beranda--login ps sp">
        {kepala}
        <main className="ps__wadah">
          {/* Tautan ke halaman lain "Kembali ke Pesanan Saya", menuju /pesanan, gaya: .sp__kembali */}
          <Link to="/pesanan" className="sp__kembali"><Ikon nama="kiri" />Kembali ke Pesanan Saya</Link>
          {/* Bagian halaman "Lihat Riwayat", gaya: .sp__kartu */}
          <section className={`sp__kartu sp__kosong${selesaiBaru ? " sp__selesai" : ""}`}>
            <span className="sp__ikon-besar sp__ikon-besar--hijau"><Ikon nama={selesaiBaru ? "centang" : "kukus"} /></span>
            {/* Judul besar halaman */}
            <h1>{selesaiBaru ? "Pesanan Sudah Diambil" : "Belum Ada Pesanan Berjalan"}</h1>
            <p>{selesaiBaru
              ? <>Terima kasih! Pesanan <b>#{pesanan.kode}</b> sudah kamu ambil di {DAPUR.nama}. Selamat menikmati dimsum hangatnya.</>
              : "Pesanan yang sedang dikukus atau siap diambil akan tampil di halaman ini."}</p>
            {/* Bagian "Bagaimana rasanya?" (ulasan), muncul hanya kalau pesanan baru saja diambil */}
            {selesaiBaru && <UlasanPesanan pesanan={pesanan} pengguna={pengguna} onPesan={setPesan} />}
            {/* Kotak "Lihat Riwayat", gaya: .sp__aksi */}
            <div className="sp__aksi">
              {/* Tautan ke halaman lain "Lihat Riwayat", menuju /pesanan, gaya: .ps__tombol */}
              <Link to="/pesanan" className="ps__tombol ps__tombol--polos">Lihat Riwayat</Link>
              {/* Tautan ke halaman lain "Pesan Lagi", menuju /produk, gaya: .ps__tombol */}
              <Link to="/produk" className="ps__tombol ps__tombol--oranye">Pesan Lagi</Link>
            </div>
          </section>
        </main>
        {/* Muncul hanya kalau ada notifikasi kecil */}
        {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      </div>
    );
  }

  const { tahap, mulaiKukus, siapPada, batasAmbil } = tahapPesanan(aktif, kini);
  const urutan = { diproses: 1, dikukus: 2, siap: 3 }[tahap];
  const item = aktif.item?.length ? aktif.item : [{ nama: aktif.menu, jumlah: aktif.jumlah, harga: cariMenu(aktif.menu)?.harga || 0, foto: cariMenu(aktif.menu)?.foto }];
  // Hitungan: jumlah porsi yang dipilih.
  const porsi = item.reduce((n, i) => n + (i.jumlah || 1), 0);
  // Hitungan: total yang harus dibayar (setelah potongan).
  const total = aktif.total ?? item.reduce((n, i) => n + i.harga * i.jumlah, 0);
  const tunai = bayarDiTempat(aktif);

  // Persentase proses kukus (2 → 5 menit).
  const persen = Math.min(100, Math.max(0, Math.round(((kini - mulaiKukus) / (siapPada - mulaiKukus)) * 100)));

  // Fungsi: tombol demo, lompat ke tahap "dikukus" atau "siap".
  const lompat = (ke) => { setPesanan(lompatTahap(aktif, ke)); setPesan(ke === "siap" ? "Mode demo: pesanan langsung siap diambil." : "Mode demo: dapur langsung mulai mengukus."); if (ke !== halaman) navigate(`/pesanan/${ke}`); };
  // Fungsi: tombol "Sudah Diambil", selesaikan pesanan.
  const ambil = () => {
    setPesanan(tandaiDiambil(aktif));
    const sebelum = ambilMember(pengguna.email).poin;
    const d = sinkronPoin(pengguna.email, daftarSelesai());
    const dapat = d.poin - sebelum;
    setPesan(d.naikKe ? `Selamat! Kamu naik ke Anggota Dimi ${d.naikKe.nama}.` : dapat > 0 ? `Pesanan diambil. +${dapat} Skor Kukus!` : `Pesanan #${aktif.kode} ditandai sudah diambil.`);
  };
  // Fungsi: menyalin kode ke clipboard.
  const salinKode = () => {
    try { navigator.clipboard?.writeText(aktif.kode); } catch { /* abaikan */ }
    setPesan(`Kode ${aktif.kode} disalin.`);
  };

  const progres = (
    <ol className="sp__langkah">
      {LANGKAH.map((l, i) => {
        const tujuan = i === 2 ? "/pesanan/dikukus" : i === 3 ? "/pesanan/siap" : null;
        const kelas = i < urutan ? "lewat" : i === urutan ? "kini" : "";
        const isi = <><i>{i < urutan ? <Ikon nama="centang" /> : i + 1}</i><span>{l}</span></>;
        return <li key={l} className={kelas}>{tujuan ? <Link to={tujuan}>{isi}</Link> : isi}</li>;
      })}
    </ol>
  );

  const ringkas = (
    <section className="sp__kartu sp__ringkas">
      <h3>Isi Pesanan <small>{porsi} Porsi</small></h3>
      <ul>
        {item.map((i) => (
          <li key={`${i.nama}-${i.opsi || ""}`}>
            {i.foto ? <img src={i.foto} alt="" /> : <span className="sp__foto-kosong"><Ikon nama="kukus" /></span>}
            <div><b>{miring(i.nama)}</b><small>{i.jumlah} Porsi{i.opsi ? ` • ${i.opsi}` : ""}</small></div>
            <strong>{rupiah(i.harga * i.jumlah)}</strong>
          </li>
        ))}
      </ul>
      <div className="sp__total"><span>Total</span><b>{rupiah(total)}</b></div>
      <span className={`sp__bayar${tunai ? " sp__bayar--tunai" : ""}`}>{tunai ? `Bayar tunai ${rupiah(total)} di kasir` : `${aktif.bayar || "QRIS"} • Lunas`}</span>
    </section>
  );

  return (
    <div className="beranda beranda--login ps sp">
      {kepala}
      <main className="ps__wadah">
        {/* Tautan ke halaman lain "Kembali ke Pesanan Saya", menuju /pesanan, gaya: .sp__kembali */}
        <Link to="/pesanan" className="sp__kembali"><Ikon nama="kiri" />Kembali ke Pesanan Saya</Link>

        {halaman === "dikukus" ? (
          /* ===================== SEDANG DIKUKUS ===================== */
          <div className="sp__isi">
            {/* Kotak, gaya: .sp__kiri */}
            <div className="sp__kiri">
              {/* Bagian halaman, gaya: .sp__kartu */}
              <section className="sp__kartu sp__utama">
                <div className="sp__pita"><span><Ikon nama="api" />{tahap === "diproses" ? "DIPROSES" : tahap === "dikukus" ? "SEDANG DIKUKUS" : "SELESAI DIKUKUS"}</span><span>#{aktif.kode}</span></div>
                <div className="sp__utama-isi">
                  <div className="sp__foto"><img src={fotoKukus} alt="Dimsum dikukus di dapur Dimi" /><span className="sp__uap" aria-hidden="true"><i /><i /><i /></span></div>
                  <div className="sp__teks">
                    {/* Tampilan berbeda tergantung: tahap === "diproses" (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
                    {tahap === "diproses" ? (
                      <>
                        {/* Judul besar halaman "Dapur Sedang Menyiapkan Pesananmu" */}
                        <h1>Dapur Sedang Menyiapkan Pesananmu</h1>
                        <p>Dimsum diambil dari kukusan dan dikemas. Dikukus ulang mulai pukul <b>{jam(mulaiKukus)} WIB</b>, siap sekitar <b>{jam(siapPada)} WIB</b>.</p>
                        <div className="sp__hitung"><small>Mulai dikukus dalam</small><b>{mmss(mulaiKukus - kini)}</b></div>
                      </>
                    ) : tahap === "dikukus" ? (
                      <>
                        {/* Judul besar halaman "Pesananmu Sedang Dikukus" */}
                        <h1>Pesananmu Sedang Dikukus</h1>
                        <p>Dimsum dikukus ulang sebentar di {DAPUR.nama} supaya panas saat kamu ambil, lalu disimpan hangat di kasir.</p>
                        <div className="sp__hitung"><small>Siap diambil dalam</small><b>{mmss(siapPada - kini)}</b><em>sekitar {jam(siapPada)} WIB</em></div>
                        <div className="sp__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={persen}><i style={{ width: `${persen}%` }} /></div>
                        <small className="sp__bar-teks">{persen}% siap</small>
                      </>
                    ) : (
                      <>
                        {/* Judul besar halaman "Pengukusan Selesai!" */}
                        <h1>Pengukusan Selesai!</h1>
                        <p>Pesananmu sudah matang dan disimpan hangat di kasir {DAPUR.nama}.</p>
                        {/* Tautan ke halaman lain "Lihat Kode Pengambilan", menuju /pesanan/siap, gaya: .ps__tombol */}
                        <Link to="/pesanan/siap" className="ps__tombol ps__tombol--oranye">Lihat Kode Pengambilan <Ikon nama="kanan" /></Link>
                      </>
                    )}
                  </div>
                </div>
                {progres}
              </section>

              <section className="sp__kartu sp__catatan">
                {/* Judul kecil "Sambil menunggu" */}
                <h3><Ikon nama="lampu" />Sambil menunggu</h3>
                {/* Daftar "Pesanan disimpan hangat di kasir sampai" */}
                <ul>
                  <li>Kamu tidak perlu datang sekarang. Halaman ini otomatis berubah saat pesanan siap.</li>
                  <li>{aktif.sudahDiganti ? "Menu sudah kamu ganti. Ganti menu hanya bisa 1 kali per pesanan." : tahap === "diproses" ? <>Masih bisa <b>ganti menu</b> sampai pukul <b>{jam(mulaiKukus)} WIB</b> lewat Pesanan Saya.</> : "Ganti menu sudah tidak bisa karena pesanan sudah dikukus."}</li>
                  <li>Pesanan disimpan hangat di kasir sampai <b>{jam(batasAmbil)} WIB</b>.</li>
                </ul>
              </section>
            </div>

            <aside className="sp__kanan">
              {ringkas}
              {tahap !== "siap" && (
                <button type="button" className="sp__demo" onClick={() => lompat("siap")}>Lewati ke Siap Diambil (mode demo)</button>
              )}
            </aside>
          </div>
        ) : (
          /* ===================== SIAP DIAMBIL ===================== */
          <div className="sp__isi">
            {/* Kotak "Pesanan Belum Siap", gaya: .sp__kiri */}
            <div className="sp__kiri">
              {/* Tampilan berbeda tergantung: tahap !== "siap" (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
              {tahap !== "siap" ? (
                <section className="sp__kartu sp__kosong">
                  <span className="sp__ikon-besar"><Ikon nama="kukus" /></span>
                  {/* Judul besar halaman "Pesanan Belum Siap" */}
                  <h1>Pesanan Belum Siap</h1>
                  <p>Pesanan <b>#{aktif.kode}</b> masih {tahap === "dikukus" ? "dikukus" : "disiapkan dapur"}. Perkiraan siap pukul <b>{jam(siapPada)} WIB</b>.</p>
                  {progres}
                  <div className="sp__aksi">
                    {/* Tautan ke halaman lain "Pantau Proses Kukus", menuju /pesanan/dikukus, gaya: .ps__tombol */}
                    <Link to="/pesanan/dikukus" className="ps__tombol ps__tombol--oranye">Pantau Proses Kukus <Ikon nama="kanan" /></Link>
                  </div>
                </section>
              ) : (
                <section className="sp__kartu sp__utama sp__utama--siap">
                  <div className="sp__pita sp__pita--hijau"><span><Ikon nama="centang" />SIAP DIAMBIL</span><span>Disimpan hangat sampai {jam(batasAmbil)} WIB</span></div>
                  <div className="sp__siap">
                    <div className="sp__siap-teks">
                      {/* Judul besar halaman "Pesananmu Siap Diambil!" */}
                      <h1>Pesananmu Siap Diambil!</h1>
                      <p>Datang ke kasir {DAPUR.nama} dan tunjukkan kode atau QR ini.</p>
                      <div className="sp__kode">
                        <small>Kode Pengambilan</small>
                        <b translate="no">#{aktif.kode}</b>
                        {/* Tombol "Salin", saat diklik: menyalin kode ke clipboard */}
                        <button type="button" onClick={salinKode}><Ikon nama="salin" />Salin</button>
                      </div>
                      {/* Muncul hanya kalau: aktif.ganti?.kembali?.cara === "tunai" && aktif.ganti.selisih < 0 */}
                      {aktif.ganti?.kembali?.cara === "tunai" && aktif.ganti.selisih < 0 && (
                        <p className="sp__kembalian"><Ikon nama="uang" /><span>Minta <b>uang kembali Rp {(-aktif.ganti.selisih).toLocaleString("id-ID")}</b> ke kasir (dari ganti menu).</span></p>
                      )}
                      {/* Muncul hanya kalau: aktif.ganti?.kembali?.cara === "kurangi" && aktif.ganti.selisih < 0 */}
                      {aktif.ganti?.kembali?.cara === "kurangi" && aktif.ganti.selisih < 0 && (
                        <p className="sp__kembalian"><Ikon nama="uang" /><span>Bayar di kasir <b>Rp {aktif.total.toLocaleString("id-ID")}</b> (sudah dikurangi ganti menu).</span></p>
                      )}
                      <div className="sp__hitung sp__hitung--kecil"><small>Sisa waktu pengambilan</small><b>{mmss(batasAmbil - kini)}</b></div>
                    </div>
                    <div className="sp__qr-wadah">
                      {/* Gambar QR contoh */}
                      <QrDemo isi={aktif.kode} />
                      <small>QR contoh untuk demo</small>
                    </div>
                  </div>
                  {progres}
                </section>
              )}

              <section className="sp__kartu sp__lokasi">
                {/* Judul kecil "Lokasi Pengambilan" */}
                <h3><Ikon nama="lokasi" />Lokasi Pengambilan</h3>
                <b>{DAPUR.nama}</b>
                <p>{DAPUR.alamat}</p>
                <div className="sp__lokasi-info">
                  <span><Ikon nama="jam" />Buka 07.00–22.00 WIB</span>
                  <span><Ikon nama="perisai" />Box bersegel & higienis</span>
                </div>
              </section>
            </div>

            <aside className="sp__kanan">
              {ringkas}
              {tahap === "siap" ? (
                <>
                  <button type="button" className="ps__tombol ps__tombol--oranye sp__ambil" onClick={ambil}>
                    <Ikon nama="centang" />Pesanan Sudah Saya Ambil
                  </button>
                  {/* Petunjuk kecil: ulasan bisa diberikan setelah pesanan diambil */}
                  <p className="sp__ambil-info"><Ikon nama="bintang" /><span>Setelah diambil, kamu bisa memberi <b>ulasan</b> dan dapat <b>+100 Skor Kukus</b>.</span></p>
                </>
              ) : (
                <button type="button" className="sp__demo" onClick={() => lompat("siap")}>Lewati ke Siap Diambil (mode demo)</button>
              )}
            </aside>
          </div>
        )}
      </main>
      {/* Muncul hanya kalau ada notifikasi kecil */}
      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
    </div>
  );
}
