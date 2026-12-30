// ===== Keranjang Belanja — SUDAH LOGIN =====
// Alamat: /keranjang
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanKeranjangBelanjaBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Keranjang Belanja: daftar menu di keranjang, ubah jumlah, catatan dapur, voucher, ringkasan harga, tombol Bayar.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanKeranjangBelanja.css.
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanKeranjangBelanjaSudahLogin.css (di folder yang sama).
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import { menu, rupiah } from "../Bersama/dataMenu.js";
import { slug } from "../Bersama/dataDetail.js";
import { ambilSesi } from "../../utils/akunDemo.js";
import {
  ambilKeranjang, aturPilihKeranjang, dipilih, hapusDariKeranjang, kosongkanKeranjang, tambahKeranjang,
  ubahCatatanKeranjang, ubahJumlahKeranjang, sesiBerikutnya, bolehTambahPorsi,
} from "../../utils/keranjangDemo.js";
import { hitungVoucher, semuaVoucher, simpanVoucher, voucherDiklaim } from "../../utils/voucherDemo.js";
import { ambilMember, infoMember, rincianPoin } from "../../utils/memberDemo.js";
import { miring } from "../../utils/miring.jsx";
import "../Bersama/HalamanBeranda.css";
import "../Bersama/HalamanStatusKeranjang.css";
import "../Bersama/HalamanKeranjangBelanja.css";
import "./HalamanKeranjangBelanjaSudahLogin.css";
import { fotoPaket } from "../Bersama/dataPromo.js";

// ===== Keranjang Belanja (halaman keranjang lengkap sebelum pembayaran) =====
// Isi keranjang sama dengan Status Keranjang (keranjangDemo.js). Voucher memakai kode dari halaman Promo.

const JALUR = {
  toko: <><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11Z" /><path d="M5 13v7h14v-7" /></>,
  sampah: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  catatan: <><path d="M4 6h10M4 10h7M4 14h5" /><path d="m14 18 6-6-2-2-6 6v2Z" /></>,
  tiket: <><path d="M3 9a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 0 0-4V5H3Z" /><path d="M14 6v12" strokeDasharray="2 2" /></>,
  label: <><path d="M3 12V4h8l10 10-8 8Z" /><circle cx="7.5" cy="8.5" r="1.5" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></>,
  koin: <><circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M9.5 10.5h4a1.5 1.5 0 0 1 0 3h-3" /></>,
  kanan: <path d="M5 12h14M13 6l6 6-6 6" />,
  kiri: <path d="M19 12H5M11 6l-6 6 6 6" />,
  sendok: <path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 6s1 4 3 4v8" />,
  jam: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  perisai: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
  tas: <><path d="M5 8h14l-1 12H6Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
};
// Bagian: gambar ikon garis kecil. Bentuk ikon ada di daftar jalur/JALUR.
function Ikon({ nama }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

// Bagian: halaman Keranjang Belanja versi SUDAH LOGIN. Susunan tampilannya ada di bagian return ( ... ) di bawah.
export default function HalamanKeranjangBelanjaSudahLogin() {
  const navigate = useNavigate();
  const [pengguna] = useState(() => ambilSesi());
  // Data: isi keranjang (menu, jumlah, harga).
  const [isi, setIsi] = useState(ambilKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  // Data: kode voucher yang sedang dipakai.
  const [kode, setKode] = useState(voucherDiklaim);
  // Data: kode voucher yang sedang diketik.
  const [ketik, setKetik] = useState("");
  // Data: true = daftar voucher sedang terbuka.
  const [daftarBuka, setDaftarBuka] = useState(false);
  // Data: pesan kesalahan voucher.
  const [galatKode, setGalatKode] = useState("");
  const [ubahCatatan, setUbahCatatan] = useState(null); // { id, teks }
  // Data: true = jendela konfirmasi "hapus semua" tampil.
  const [yakinHapus, setYakinHapus] = useState(false);
  // Data: waktu sekarang, diperbarui tiap detik untuk hitung mundur.
  const [kini] = useState(() => Date.now());

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  // Otomatis: pesan hilang sendiri setelah 2.8 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();
  // Hitungan: menu di keranjang yang dicentang.
  const terpilih = isi.filter(dipilih);
  // Hitungan: true kalau semua menu dicentang.
  const semuaDipilih = isi.length > 0 && terpilih.length === isi.length;
  // Hitungan: jumlah porsi yang dipilih.
  const porsi = terpilih.reduce((n, i) => n + i.jumlah, 0);
  // Hitungan: jumlah harga menu yang dipilih (sebelum potongan).
  const subtotal = terpilih.reduce((n, i) => n + i.harga * i.jumlah, 0);
  // Semua pesanan diambil di toko: tidak ada ongkir.
  const voucher = kode ? hitungVoucher(kode, subtotal, 0) : { potongan: 0, gratisOngkir: false, kurang: 0 };
  // Hitungan: total yang harus dibayar (setelah potongan).
  const total = Math.max(0, subtotal - voucher.potongan);
  // Hitungan: semua voucher yang tersedia.
  const VOUCHER = semuaVoucher();
  // Hitungan: level member pengguna.
  const levelKu = infoMember(ambilMember(pengguna.email).terkumpul).kini;
  // Hitungan: poin member yang akan didapat.
  const poin = levelKu ? rincianPoin(total, levelKu).jumlah : 0;
  // Hitungan: perkiraan jam siap (kloter kukus berikutnya).
  const sesi = sesiBerikutnya(kini);

  // Hitungan: nama menu yang sudah ada di keranjang.
  const sudahAda = new Set(isi.map((i) => i.nama));
  // Hitungan: menu rekomendasi pelengkap.
  const pelengkap = menu.filter((m) => !sudahAda.has(m.nama) && m.harga <= 30000).slice(-2);

  // Fungsi: pasang voucher dari daftar.
  const pasang = (k) => {
    setKode(k); simpanVoucher(k); setKetik(""); setGalatKode(""); setDaftarBuka(false);
    const h = hitungVoucher(k, subtotal, 0);
    setPesan(h.kurang ? `Kode ${k} dipasang. Belanja ${rupiah(h.kurang)} lagi supaya aktif.` : `Kode ${k} dipakai: ${VOUCHER[k].label}.`);
  };
  // Fungsi: pakai voucher dari kode yang diketik.
  const pakaiKode = (e) => {
    e.preventDefault();
    const k = ketik.trim().toUpperCase();
    if (!k) return setGalatKode("Ketik kode promo dulu.");
    if (!VOUCHER[k]) return setGalatKode("Kode tidak ditemukan. Cek kode di halaman Promo atau Kupon & Skor.");
    pasang(k);
  };
  // Fungsi: lepas voucher.
  const lepasKode = () => { setKode(""); simpanVoucher(""); setPesan("Kupon dilepas."); };
  // Fungsi: simpan catatan dapur untuk satu menu.
  const simpanCatatan = () => { setIsi(ubahCatatanKeranjang(ubahCatatan.id, ubahCatatan.teks)); setUbahCatatan(null); setPesan("Catatan untuk dapur disimpan."); };
  // Fungsi: tambah menu pelengkap (rekomendasi) ke keranjang.
  const tambahPelengkap = (m) =>
    perluMasuk(`Untuk menambahkan ${m.nama},`, () => {
      tambahKeranjang(1, { nama: m.nama, foto: m.foto, harga: m.harga });
      setIsi(ambilKeranjang());
      setPesan(`${m.nama} ditambahkan ke keranjang.`);
    });
  // Fungsi: tombol Bayar, lanjut ke langkah pembayaran.
  const bayar = () =>
    perluMasuk("Untuk melanjutkan pembayaran,", () => {
      if (!terpilih.length) return setPesan("Centang minimal 1 menu untuk dibayar.");
      navigate("/pembayaran");
    });

  return (
    <div className={`beranda kj kb${" beranda--login"}`}>
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="keranjang" pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={isi.reduce((n, i) => n + i.jumlah, 0)} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="kb__wadah">
        {/* Kotak "Keranjang Belanja Anda", gaya: .kb__judul */}
        <div className="kb__judul">
          <div>
            {/* Judul besar halaman "Keranjang Belanja Anda" */}
            <h1>Keranjang Belanja Anda <span>({isi.length} Menu Terpilih)</span></h1>
          </div>
          {/* Muncul hanya kalau: isi.length > 0 */}
          {isi.length > 0 && (
            yakinHapus ? (
              <span className="kb__yakin">Hapus semua menu?
                <button type="button" onClick={() => { setIsi(kosongkanKeranjang()); setYakinHapus(false); setPesan("Keranjang dikosongkan."); }}>Ya, hapus</button>
                {/* Tombol "Batalkan", saat diklik: buka/tutup (jendela konfirmasi "hapus semua" tampil) */}
                <button type="button" onClick={() => setYakinHapus(false)}>Batalkan</button>
              </span>
            ) : (
              <button type="button" className="kb__hapus-semua" onClick={() => setYakinHapus(true)}><Ikon nama="sampah" />Hapus Semua</button>
            )
          )}
        </div>

        {isi.length > 0 && (
          <section className="kb__ongkir kb__ongkir--ambil">
            <span className="kb__ongkir-ikon"><Ikon nama="toko" /></span>
            <div>
              <b>Pesanan diambil langsung di Dapur Sengkaling</b>
              <small>Tanpa ongkir. Tunjukkan kode pesanan ke kasir saat mengambil.</small>
            </div>
          </section>
        )}

        {isi.length === 0 ? (
          <section className="kj__kartu kj__kosong">
            <span><Ikon nama="tas" /></span>
            {/* Judul bagian "Keranjangmu masih kosong" */}
            <h2>Keranjangmu masih kosong</h2>
            <p>Yuk pilih dimsum, siomay, atau cilok favoritmu dulu.</p>
            {/* Tautan ke halaman lain "Pilih Menu", menuju /produk, gaya: .kj__tombol */}
            <Link to="/produk" className="kj__tombol kj__tombol--oranye">Pilih Menu <Ikon nama="kanan" /></Link>
          </section>
        ) : (
          <div className="kb__isi">
            {/* Kotak "Siap ± menit setelah bayar", gaya: .kb__kiri */}
            <div className="kb__kiri">
              <div className="kb__pilih-semua">
                {/* Label isian */}
                <label><input type="checkbox" checked={semuaDipilih} onChange={(e) => setIsi(aturPilihKeranjang("semua", e.target.checked))} />Pilih Semua ({isi.length} item)</label>
                <small>Siap ±{sesi.menit} menit setelah bayar</small>
              </div>

              {isi.map((i) => (
                <article key={i.id} className={`kb__item${dipilih(i) ? "" : " kb__item--mati"}`}>
                  {/* Kolom isian, isinya disimpan saat diketik */}
                  <input type="checkbox" checked={dipilih(i)} aria-label={`Pilih ${i.nama}`} onChange={(e) => setIsi(aturPilihKeranjang(i.id, e.target.checked))} />
                  {/* Tautan ke halaman lain ikon kukus, menuju /produk/${slug(i.nama)} (paket bundling: menuju /promo), gaya: .kb__foto */}
                  <Link to={fotoPaket(i.nama) ? "/promo" : `/produk/${slug(i.nama)}`} className="kb__foto">{i.foto ? <img src={i.foto} alt={i.nama} /> : <Ikon nama="kukus" />}</Link>
                  <div className="kb__info">
                    <div className="kb__baris">
                      {/* Judul bagian (isinya: miring(i.nama)) */}
                      <h2>{miring(i.nama)}</h2>
                      {/* Tombol ikon hapus (tempat sampah), gaya: .kb__sampah */}
                      <button type="button" className="kb__sampah" aria-label={`Hapus ${i.nama}`} onClick={() => { setIsi(hapusDariKeranjang(i.id)); setPesan(`${i.nama} dihapus.`); }}><Ikon nama="sampah" /></button>
                    </div>
                    {/* Muncul hanya kalau: i.opsi */}
                    {i.opsi && <p>{miring(i.opsi)}</p>}
                    {ubahCatatan?.id === i.id ? (
                      <div className="kb__catatan-ubah">
                        {/* Kolom isian, isinya disimpan saat diketik */}
                        <input autoFocus maxLength={120} value={ubahCatatan.teks} placeholder="Contoh: bumbu kacang dipisah"
                          onChange={(e) => setUbahCatatan({ ...ubahCatatan, teks: e.target.value })} onKeyDown={(e) => e.key === "Enter" && simpanCatatan()} />
                        {/* Tombol "Simpan", saat diklik: simpan catatan dapur untuk satu menu */}
                        <button type="button" onClick={simpanCatatan}>Simpan</button>
                        {/* Tombol "Batalkan", saat diklik: ubah data ubahCatatan */}
                        <button type="button" onClick={() => setUbahCatatan(null)}>Batalkan</button>
                      </div>
                    ) : (
                      <span className="kb__catatan"><Ikon nama="catatan" />{i.catatan ? `“${i.catatan}”` : "Tambah catatan untuk dapur"}
                        <button type="button" onClick={() => setUbahCatatan({ id: i.id, teks: i.catatan || "" })}>{i.catatan ? "Ubah" : "Tulis"}</button>
                      </span>
                    )}
                    <div className="kb__baris kb__baris--bawah">
                      <strong>{rupiah(i.harga * i.jumlah)}</strong>
                      <div className="kb__stepper">
                        {/* Tombol ikon kurangi (-), saat diklik: ubah isi keranjang (menu, jumlah, harga) */}
                        <button type="button" disabled={i.jumlah <= 1} onClick={() => setIsi(ubahJumlahKeranjang(i.id, i.jumlah - 1))} aria-label="Kurangi"><Ikon nama="minus" /></button>
                        <b>{i.jumlah}</b>
                        {/* Tombol ikon tambah (+), saat diklik: ubah isi keranjang (menu, jumlah, harga) */}
                        <button type="button" disabled={!bolehTambahPorsi(i, isi)} title={bolehTambahPorsi(i, isi) ? undefined : "Jatah Promo Kilat hari ini sudah penuh (maks. 2 porsi)"} onClick={() => setIsi(ubahJumlahKeranjang(i.id, i.jumlah + 1))} aria-label="Tambah"><Ikon nama="plus" /></button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}

              {pelengkap.length > 0 && (
                <section className="kb__pelengkap">
                  <div className="kb__pelengkap-kepala"><h2><Ikon nama="sendok" />Tambah Menu Pelengkap Sebelum Checkout</h2><small>Sering dibeli bersama</small></div>
                  <div className="kb__pelengkap-daftar">
                    {/* Diulang untuk setiap isi pelengkap (satu tampilan per m) */}
                    {pelengkap.map((m) => (
                      <div key={m.nama} className="kb__pelengkap-item">
                        {/* Gambar (dari m.foto) */}
                        <img src={m.foto} alt="" />
                        <span><b>{miring(m.nama)}</b><strong>{rupiah(m.harga)}{m.satuan && <small> {m.satuan}</small>}</strong></span>
                        {/* Tombol "Tambahkan", saat diklik: tambah menu pelengkap (rekomendasi) ke keranjang */}
                        <button type="button" onClick={() => tambahPelengkap(m)}><Ikon nama="plus" />Tambahkan</button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="kb__kanan">
              {/* Bagian halaman, gaya: .kj__kartu */}
              <section className="kj__kartu kb__voucher">
                <div className="kb__kepala"><h3><Ikon nama="tiket" />Kupon &amp; Promo Dimi</h3>{kode && <small>1 Terpakai</small>}</div>
                {/* Muncul hanya kalau: kode */}
                {kode && (
                  <div className={`kb__kupon${voucher.kurang ? " kb__kupon--kurang" : ""}`}>
                    <Ikon nama="label" />
                    <span>
                      <b className="notranslate" translate="no">{kode}</b>
                      <small>{voucher.kurang ? `Belanja ${rupiah(voucher.kurang)} lagi supaya kupon aktif` : `Potongan ${rupiah(voucher.potongan)}`}</small>
                    </span>
                    {/* Tombol "Lepas", saat diklik: lepas voucher */}
                    <button type="button" onClick={lepasKode}>Lepas</button>
                  </div>
                )}
                {/* Formulir "Gunakan", saat dikirim: pakai voucher dari kode yang diketik, gaya: .kb__kode */}
                <form className="kb__kode" onSubmit={pakaiKode}>
                  {/* Kolom isian, isinya disimpan saat diketik */}
                  <input value={ketik} onChange={(e) => { setKetik(e.target.value); setGalatKode(""); }} placeholder={kode ? "Ganti dengan kode lain?" : "Punya kode promo?"} />
                  {/* Tombol "Gunakan" */}
                  <button type="submit">Gunakan</button>
                </form>
                {/* Muncul hanya kalau: galatKode */}
                {galatKode && <small className="kb__galat">{galatKode}</small>}
                <button type="button" className="kb__lihat-voucher" aria-expanded={daftarBuka} onClick={() => setDaftarBuka(!daftarBuka)}>
                  {daftarBuka ? "Tutup daftar kupon" : `Pilih dari ${Object.keys(VOUCHER).length} kupon tersedia`}
                </button>
                {/* Muncul hanya kalau: daftarBuka */}
                {daftarBuka && (
                  <ul className="kb__daftar-voucher">
                    {Object.entries(VOUCHER).map(([k, a]) => {
                      const h = hitungVoucher(k, subtotal, 0);
                      const hemat = h.potongan;
                      return (
                        <li key={k} className={k === kode ? "aktif" : h.kurang ? "kurang" : ""}>
                          <span>
                            <b>{k}{a.member && <i className="kb__tanda-member">Member</i>}</b>
                            <small>{miring(a.label)}</small>
                            <em>{h.kurang ? `Kurang ${rupiah(h.kurang)} lagi` : hemat ? `Hemat ${rupiah(hemat)}` : "Tidak menambah hemat saat ini"}</em>
                          </span>
                          {/* Tombol, saat diklik: pasang voucher dari daftar */}
                          <button type="button" disabled={k === kode} onClick={() => pasang(k)}>{k === kode ? "Dipakai" : "Pakai"}</button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <small className="kb__petunjuk">Hanya 1 kupon per pesanan. Kupon yang diklaim di <Link to="/promo">halaman Promo</Link> otomatis terpasang di sini.</small>
              </section>

              <section className="kj__kartu kb__rincian">
                <h3>Rincian pembayaran</h3>
                <dl>
                  <div><dt>Subtotal ({terpilih.length} Menu, {porsi} Porsi)</dt><dd>{rupiah(subtotal)}</dd></div>
                  {voucher.potongan > 0 && <div className="kb__merah"><dt><Ikon nama="label" />Kupon {kode}</dt><dd>-{rupiah(voucher.potongan)}</dd></div>}
                  <div><dt>Ambil di Dapur Sengkaling</dt><dd><b className="kb__hijau">Tanpa ongkir</b></dd></div>
                </dl>
                <div className="kb__total">
                  <span><small>Estimasi Total Tagihan</small><b>{rupiah(total)}</b></span>
                  {poin > 0 && <em title={levelKu?.cashback ? `Termasuk cashback ${levelKu.cashback}% Anggota Dimi ${levelKu.nama}` : "10 skor tiap Rp 1.000"}><Ikon nama="koin" />+{poin.toLocaleString("id-ID")} Skor Kukus</em>}
                </div>
                <button type="button" className="kb__bayar" onClick={bayar} disabled={!terpilih.length}>Lanjut ke Pembayaran <Ikon nama="kanan" /></button>
                <Link to="/produk" className="kb__lanjut"><Ikon nama="kiri" />Lanjut Belanja Menu Lain</Link>
              </section>

              <section className="kj__kartu kb__sesi">
                <h3><Ikon nama="jam" />Waktu siap</h3>
                <p>Pesanan dikukus ulang supaya panas di <b>Dapur Sengkaling</b>. Siap diambil <b>±{sesi.menit} menit setelah bayar</b>, sekitar <b>{sesi.jam} WIB</b>.</p>
              </section>
            </aside>
          </div>
        )}
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}
