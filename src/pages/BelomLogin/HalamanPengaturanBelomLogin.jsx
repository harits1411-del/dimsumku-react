// ===== Profil & Pengaturan — BELOM LOGIN (tamu) =====
// Alamat: /pengaturan
// Ubah tampilan halaman ini untuk pengunjung yang belom login (tamu) DI FILE INI.
// Versi sudah login ada di folder SudahLogin/HalamanPengaturanSudahLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Profil & Pengaturan: menu akun di kiri (Profil, Notifikasi, Metode Pembayaran, Voucher & Poin, Keamanan, Bantuan), isi tab di kanan.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: SudahLogin/HalamanPengaturanSudahLogin.css (versi login) / BelomLogin/HalamanPengaturanBelomLogin.css (versi tamu).
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanPengaturanBelomLogin.css (di folder yang sama).
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AjakanMasuk } from "../Bersama/bagianBeranda.jsx";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import "../Bersama/HalamanBeranda.css";
import "./HalamanPengaturanBelomLogin.css";
import { mataUangAktif, sumberKurs } from "../../utils/mataUang.js";
import { BAHASA_UTAMA, TEMA, namaBahasa, rapikanTampilan, terapkanBahasa, terapkanTema } from "../../utils/tampilan.js";

import { miring } from "../../utils/miring.jsx";
// ===== Pilihan =====
const WILAYAH = ["Malang Raya - Dapur Sengkaling", "Kota Malang - Dapur Lowokwaru", "Kota Batu - Dapur Batu"];
const MENU_TERKUNCI = [
  { ikon: "kartu-id", label: "Profil & Data Diri" },
  { ikon: "kartu", label: "Metode Pembayaran" },
  { ikon: "tiket", label: "Kupon & Skor Kukus" },
];

const KUNCI = "dimi-preferensi";
const AWAL = { bahasa: "id", wilayah: WILAYAH[0], tema: "terang", alarm: true, musiman: true, promo: false };

// Jam buka dapur (dipakai untuk teks pengingat "dapur buka").
const BUKA = 7;
// Fungsi: bulatkan jam untuk tampilan status kloter.
const jamBulat = (j) => `${String(j).padStart(2, "0")}.00`;
// Fungsi: baca pengaturan tamu (bahasa, tema, notifikasi) dari browser.
function ambilPreferensi() {
  try { return rapikanTampilan({ ...AWAL, ...JSON.parse(localStorage.getItem(KUNCI)) }); } catch { return AWAL; }
}
// Fungsi: simpan pengaturan tamu ke browser.
function simpanPreferensi(p) {
  try { localStorage.setItem(KUNCI, JSON.stringify(p)); } catch { /* abaikan */ }
}

/** Ikon garis halaman pengaturan. */
function Ikon({ nama }) {
  const jalur = {
    orang: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    akun: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18.5a6 6 0 0 1 11 0" /></>,
    masuk: <><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><path d="M10 17l5-5-5-5M15 12H3" /></>,
    keluar: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>,
    atur: <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4" />,
    lonceng: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>,
    tanya: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" /></>,
    kanan: <path d="m9 6 6 6-6 6" />,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    "kartu-id": <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M6 16a3 3 0 0 1 6 0M15 9h3M15 13h3" /></>,
    pin: <><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
    kartu: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>,
    tiket: <><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4Z" /><path d="M9 5v14" strokeDasharray="2 2" /></>,
    lencana: <><path d="M12 2.5 14.6 5l3.5-.4.4 3.5L21 10.7 19.6 14l.6 3.5-3.4 1L15 21.5l-3-1.6-3 1.6-1.8-3.1-3.4-1 .6-3.5L3 10.7l2.5-2.6.4-3.5 3.5.4Z" /><path d="m8.5 12 2.3 2.3L15.5 9.7" /></>,
    centang: <><circle cx="12" cy="12" r="9" /><path d="m8 12.2 2.7 2.7L16 9.6" /></>,
    cek: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    bawah: <path d="m6 9 6 6 6-6" />,
    bulan: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />,
    matahari: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    layar: <><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4M9 11a3 3 0 0 0 6 0Z" /></>,
    bel: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0M2 6l2-2M22 6l-2-2" /></>,
    alarm: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2M5 3 2 6M19 3l3 3" /></>,
    toa: <><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1Z" /><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    struk: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" /><path d="M9 8h6M9 12h6" /></>,
    jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    ulang: <><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 5v6h-6" /></>,
    kukus: <><path d="M3 11h18v3a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Z" /><path d="M8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3M16 7c0-1.5 1-1.5 1-3" /></>,
    toko: <><path d="M4 10v10h16V10M3 10l2-6h14l2 6Z" /><path d="M9 20v-5h6v5" /></>,
    wa: <><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7Z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2Z" /></>,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Saklar on/off. */
function Saklar({ nyala, onUbah, label }) {
  return (
    <button type="button" role="switch" aria-checked={nyala} aria-label={label}
      className={`atur__saklar${nyala ? " atur__saklar--nyala" : ""}`} onClick={onUbah}>
      <span />
    </button>
  );
}

/** Halaman Pengaturan (/pengaturan): sudah login → PengaturanLogin, belum login → versi tamu. */
export default function HalamanPengaturanBelomLogin() {
  return <PengaturanTamu />;
}

/** Halaman Pengaturan & Preferensi versi tamu. */
function PengaturanTamu() {
  const navigate = useNavigate();
  const lokasi = useLocation();
  const pengguna = null;
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: alasan jendela "Masuk dulu, yuk!". null = jendela tertutup.
  const [ajakan, setAjakan] = useState(null);
  // Data: pengaturan yang terakhir disimpan.
  const [tersimpan, setTersimpan] = useState(ambilPreferensi);
  const [pref, setPref] = useState(ambilPreferensi);
  // Data: bagian yang sedang dibuka (Preferensi / Notifikasi).
  const [aktif, setAktif] = useState(() => (["#notifikasi", "#status-sesi"].includes(lokasi.hash) ? "notifikasi" : "preferensi"));
  // Data: izin notifikasi browser (diizinkan / ditolak).
  const [izin, setIzin] = useState(() => ("Notification" in window ? Notification.permission : "tidak-ada"));
  // Data: true = petunjuk notifikasi WhatsApp terbuka.
  const [caraWa, setCaraWa] = useState(false);
  const bagianIsi = useRef(null);

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Otomatis: pesan hilang sendiri setelah 2.8 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: aksi yang butuh akun. Versi TAMU → muncul jendela "Masuk dulu, yuk!".
  const perluMasuk = (alasan) => setAjakan(alasan);
  // Fungsi: ubah satu pilihan pengaturan.
  const ubah = (kunci, nilai) => setPref((p) => ({ ...p, [kunci]: nilai }));
  const adaPerubahan = ["bahasa", "wilayah", "tema"].some((k) => pref[k] !== tersimpan[k]);

  // Fungsi: tombol simpan pengaturan.
  const simpan = () => {
    const baru = { ...tersimpan, bahasa: pref.bahasa, wilayah: pref.wilayah, tema: pref.tema };
    simpanPreferensi(baru);
    setTersimpan(baru);
    terapkanTema(baru.tema, { halus: true });
    if (baru.bahasa !== tersimpan.bahasa) {
      setPesan(`Menerapkan ${namaBahasa(baru.bahasa)}…`);
      setTimeout(() => terapkanBahasa(baru.bahasa, { muatUlang: true }), 700);
    } else setPesan("Pengaturan tampilan & wilayah berhasil disimpan.");
  };

  // Saklar notifikasi langsung tersimpan.
  const ubahSaklar = async (kunci) => {
    const nyala = !pref[kunci];
    if (kunci === "alarm" && nyala && "Notification" in window) {
      const izin = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
      setIzin(izin);
      if (izin === "denied") {
        setPesan("Notifikasi diblokir browser. Izinkan lewat ikon gembok di samping alamat website.");
        return;
      }
      if (izin === "granted") {
        try { new Notification("Dimi", { body: `Pengingat dapur buka aktif! Kamu akan diingatkan saat dapur buka pukul ${jamBulat(BUKA)}.` }); } catch { /* abaikan */ }
      }
    }
    const baru = { ...pref, [kunci]: nyala };
    setPref(baru);
    const simpanBaru = { ...tersimpan, [kunci]: nyala };
    setTersimpan(simpanBaru);
    simpanPreferensi(simpanBaru);
    const nama = { alarm: "Pengingat dapur buka", musiman: "Info menu baru", promo: "Info promo & kupon" }[kunci];
    setPesan(`${nama} ${nyala ? "diaktifkan" : "dimatikan"}.`);
  };

  // Fungsi: pindah bagian di menu samping.
  const gantiBagian = (id) => {
    setAktif(id);
    window.history.replaceState(null, "", id === "notifikasi" ? "#notifikasi" : window.location.pathname);
    if (window.innerWidth <= 900) bagianIsi.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Fungsi: minta izin notifikasi ke browser.
  const mintaIzin = async () => {
    if (!("Notification" in window)) { setPesan("Browser ini belum mendukung notifikasi."); return; }
    if (Notification.permission === "denied") {
      setIzin("denied");
      setPesan("Notifikasi diblokir browser. Izinkan lewat ikon gembok di samping alamat website.");
      return;
    }
    const hasil = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    setIzin(hasil);
    if (hasil === "granted") {
      try { new Notification("Dimi", { body: "Notifikasi browser Dimi sudah aktif." }); } catch { /* abaikan */ }
      setPesan("Notifikasi browser diizinkan.");
    } else if (hasil === "denied") setPesan("Notifikasi diblokir browser. Izinkan lewat ikon gembok di samping alamat website.");
  };

  // Fungsi: fitur khusus anggota → memunculkan ajakan masuk.
  const bukaTerkunci = (label) =>
    perluMasuk(`Untuk membuka ${label},`);

  return (
    <div className={`beranda atur${""}`}>
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="" pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="atur__wadah">
        {/* ===== Judul ===== */}
        <div className="atur__judul-baris">
          <div>
            {/* Judul besar halaman */}
            <h1>{aktif === "notifikasi" ? "Notifikasi" : "Pengaturan Bahasa & Tema"}</h1>
            <p>{aktif === "notifikasi"
              ? "Atur pengingat dari Dimi: dapur buka, menu baru, dan promo."
              : "Sesuaikan pengaturan dasar atau masuk untuk mengelola profil lengkap Anda."}</p>
          </div>
        </div>

        <div className="atur__isi">
          {/* ===== Kiri ===== */}
          <aside className="atur__kiri">
            {/* Bagian halaman "Kamu belum masuk", gaya: .atur__kartu */}
            <section className="atur__kartu atur__profil">
              <>
                <span translate="no" className="atur__avatar"><Ikon nama="akun" /></span>
                {/* Judul bagian "Kamu belum masuk" */}
                <h2>Kamu belum masuk</h2>
                <p>Masuk ke akun Dimi untuk menyimpan alamat, memantau pesanan, dan mengumpulkan Skor Kukus.</p>
                {/* Tombol "Masuk ke Akun", saat diklik: pindah ke halaman /masuk, gaya: .atur__tombol */}
                <button type="button" className="atur__tombol" onClick={() => navigate("/masuk")}>
                  <Ikon nama="masuk" />Masuk ke Akun
                </button>
                {/* Tautan ke halaman lain "Belum punya akun? Daftar", menuju /daftar, gaya: .atur__daftar */}
                <Link to="/daftar" className="atur__daftar">Belum punya akun? Daftar</Link>
              </>
            </section>

            <nav className="atur__kartu atur__menu" aria-label="Menu pengaturan">
              {/* Tombol ikon atur, saat diklik: pindah bagian di menu samping, gaya: .aktif */}
              <button type="button" className={aktif === "preferensi" ? "aktif" : ""} onClick={() => gantiBagian("preferensi")}>
                <Ikon nama="atur" /><span>Bahasa &amp; Tema</span><Ikon nama="kanan" />
              </button>
              {/* Tombol "Notifikasi", saat diklik: pindah bagian di menu samping, gaya: .aktif */}
              <button type="button" className={aktif === "notifikasi" ? "aktif" : ""} onClick={() => gantiBagian("notifikasi")}>
                <Ikon nama="lonceng" /><span>Notifikasi</span>{aktif === "notifikasi" ? <i className="atur__titik" /> : <Ikon nama="kanan" />}
              </button>
              {/* Tombol ikon tanya, saat diklik: pindah ke halaman /bantuan */}
              <button type="button" onClick={() => navigate("/bantuan")}>
                <Ikon nama="tanya" /><span>Bantuan</span><Ikon nama="kanan" />
              </button>

              <div className="atur__menu-judul">
                <span>{"Perlu Masuk Akun"}</span>
                <Ikon nama="gembok" />
              </div>
              {/* Diulang untuk setiap isi MENU_TERKUNCI (satu tampilan per m) */}
              {MENU_TERKUNCI.map((m) => (
                <button key={m.label} type="button" className={"terkunci"} onClick={() => bukaTerkunci(m.label)}>
                  <Ikon nama={m.ikon} /><span>{miring(m.label)}</span><Ikon nama={"gembok"} />
                </button>
              ))}
            </nav>

            {aktif !== "notifikasi" && (
              <section className="atur__untung">
                {/* Judul bagian "Keuntungan Anggota Member" */}
                <h2><span><Ikon nama="lencana" /></span>Keuntungan Anggota Member</h2>
                {/* Daftar "Kumpulkan Poin Kukus setiap pesanan" */}
                <ul>
                  <li><Ikon nama="centang" />Kumpulkan Skor Kukus setiap pesanan</li>
                  <li><Ikon nama="centang" />Pembaruan status kukusan secara langsung via WhatsApp</li>
                  <li><Ikon nama="centang" />Simpan riwayat pesanan & unduh struk PDF</li>
                </ul>
              </section>
            )}
          </aside>

          {/* ===== Kanan ===== */}
          <div className="atur__kanan" ref={bagianIsi}>
            {aktif === "notifikasi" ? <StatusSesi pref={pref} izin={izin} onSaklar={ubahSaklar}
              onIzin={mintaIzin} caraWa={caraWa} onCaraWa={() => setCaraWa((v) => !v)} onMasuk={() => navigate("/masuk")}
              /> : (
              <>
                {/* Bagian halaman "Konfigurasi bahasa tampilan dan tema website", gaya: .atur__kartu */}
                <section className="atur__kartu atur__panel">
                  <div className="atur__panel-kepala">
                    <div>
                      {/* Judul bagian */}
                      <h2>Bahasa, Wilayah &amp; Tema</h2>
                      <p>Konfigurasi bahasa tampilan dan tema website{" tanpa perlu masuk akun"}.</p>
                    </div>
                    <Ikon nama="globe" />
                  </div>

                  <div className="atur__dua">
                    {/* Label isian "Pilihan Bahasa", gaya: .atur__pilih */}
                    <label className="atur__pilih">
                      <span>Pilihan Bahasa</span>
                      <span className="atur__select">
                        {/* Pilihan dropdown, isinya disimpan saat diketik, gaya: .notranslate */}
                        <select className="notranslate" translate="no" value={pref.bahasa} onChange={(e) => ubah("bahasa", e.target.value)}>
                          {/* Diulang untuk setiap isi BAHASA_UTAMA (satu tampilan per b) */}
                          {BAHASA_UTAMA.map((b) => <option key={b.kode} value={b.kode}>{b.nama}</option>)}
                        </select>
                        <Ikon nama="bawah" />
                      </span>
                      <small className="catatan-uang" translate="no">
                        Mata uang: <b>{mataUangAktif(pref.bahasa).kode}</b>
                        {/* Muncul hanya kalau: mataUangAktif(pref.bahasa).kode !== "IDR" */}
                        {mataUangAktif(pref.bahasa).kode !== "IDR" && <> · {sumberKurs()} · pembayaran tetap dalam Rupiah</>}
                      </small>
                    </label>
                    {/* Label isian "Wilayah Layanan Pre-Order", gaya: .atur__pilih */}
                    <label className="atur__pilih">
                      <span>Wilayah Layanan Pre-Order</span>
                      <span className="atur__select">
                        {/* Pilihan dropdown, isinya disimpan saat diketik */}
                        <select value={pref.wilayah} onChange={(e) => ubah("wilayah", e.target.value)}>
                          {/* Diulang untuk setiap isi WILAYAH (satu tampilan per w) */}
                          {WILAYAH.map((w) => <option key={w}>{w}</option>)}
                        </select>
                        <Ikon nama="bawah" />
                      </span>
                    </label>
                  </div>

                  <span className="atur__label">Tema Tampilan</span>
                  <div className="atur__dua" role="radiogroup" aria-label="Tema tampilan">
                    {/* Diulang untuk setiap isi TEMA (satu tampilan per t) */}
                    {TEMA.map((t) => (
                      <label key={t.id} className={`atur__tema${pref.tema === t.id ? " atur__tema--aktif" : ""}`}>
                        {/* Kolom isian, isinya disimpan saat diketik */}
                        <input type="radio" name="tema" checked={pref.tema === t.id} onChange={() => ubah("tema", t.id)} />
                        <Ikon nama={t.ikon} />
                        <span><strong>{miring(t.judul)}</strong><small>{miring(t.sub)}</small></span>
                      </label>
                    ))}
                  </div>

                  <div className="atur__simpan">
                    {/* Muncul hanya kalau: adaPerubahan */}
                    {adaPerubahan && <small>Ada perubahan yang belum disimpan</small>}
                    <button type="button" className="atur__tombol" disabled={!adaPerubahan} onClick={simpan}>
                      <Ikon nama="cek" />{adaPerubahan ? "Simpan Pengaturan" : "Tersimpan"}
                    </button>
                  </div>
                </section>

                <section className="atur__kartu atur__panel">
                  <div className="atur__panel-kepala">
                    <div>
                      {/* Judul bagian "Pratinjau Fitur Anggota (Perlu Masuk" */}
                      <h2>Pratinjau Fitur Anggota (Perlu Masuk)</h2>
                      <p>Akses penuh ke buku alamat, metode pembayaran cepat, dan kupon potongan member.</p>
                    </div>
                    <Ikon nama="gembok" />
                  </div>
                  <div className="atur__dua">
                    {/* Tombol "Riwayat Pesanan", saat diklik: fitur khusus anggota → memunculkan ajakan masuk, gaya: .atur__fitur */}
                    <button type="button" className="atur__fitur" onClick={() => bukaTerkunci("Riwayat Pesanan")}>
                      <strong><Ikon nama="struk" />Riwayat Pesanan</strong>
                      <p>Lihat semua pesanan yang pernah kamu ambil di Dapur Sengkaling dan unduh struk PDF-nya.</p>
                      <small>Status: Terkunci <Ikon nama="gembok" /></small>
                    </button>
                    {/* Tombol "Tukarkan reward poin kukusan dengan porsi dimsum gratis dan nikmati", saat diklik: fitur khusus anggota → memunculkan ajakan masuk, gaya: .atur__fitur */}
                    <button type="button" className="atur__fitur" onClick={() => bukaTerkunci("Kupon & Skor Kukus")}>
                      <strong><Ikon nama="tiket" />Kupon &amp; Skor Kukus</strong>
                      <p>Tukarkan reward skor kukusan dengan porsi dimsum gratis dan nikmati potongan spesial member.</p>
                      <small>Status: Terkunci <Ikon nama="gembok" /></small>
                    </button>
                  </div>
                  <div className="atur__ajak">
                    <span><Ikon nama="info" />Sudah memiliki akun Dimi sebelumnya?</span>
                    {/* Tombol "Masuk untuk Mengakses", saat diklik: pindah ke halaman /masuk, gaya: .atur__tombol */}
                    <button type="button" className="atur__tombol" onClick={() => navigate("/masuk")}>
                      <Ikon nama="masuk" />Masuk untuk Mengakses
                    </button>
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}
      {ajakan && <AjakanMasuk alasan={ajakan} onTutup={() => setAjakan(null)} />}
    </div>
  );
}

/** Isi kanan "Notifikasi" (versi tamu): notifikasi browser dan WhatsApp. */
function StatusSesi({ pref, izin, onSaklar, onIzin, caraWa, onCaraWa, onMasuk }) {
  const NOTIF = [
    { kunci: "alarm", judul: "Pengingat Dapur Buka", sub: `Pop-up browser saat dapur buka pukul ${jamBulat(BUKA)}.` },
    { kunci: "musiman", judul: "Menu Baru & Musiman", sub: "Kabar saat ada menu baru atau menu edisi terbatas di Dimi." },
    { kunci: "promo", judul: "Promo & Kupon Baru", sub: "Info potongan harga dan kupon yang baru dibuka." },
  ];
  const teksIzin = { granted: "Notifikasi browser sudah diizinkan.", denied: "Diblokir. Izinkan lewat ikon gembok di samping alamat website.", default: "Klik untuk mengizinkan notifikasi di browser ini.", "tidak-ada": "Browser ini belum mendukung notifikasi." }[izin];

  return (
    <>
      {/* ===== Notifikasi browser ===== */}
      <section className="atur__kartu atur__panel">
        {/* Kotak "Notifikasi browser", gaya: .sesi__kepala */}
        <div className="sesi__kepala">
          {/* Kotak "Notifikasi browser", gaya: .sesi__judul-ikon */}
          <div className="sesi__judul-ikon">
            <span className="atur__notif-ikon atur__notif-ikon--oranye"><Ikon nama="bel" /></span>
            <div>
              {/* Judul bagian "Notifikasi browser" */}
              <h2>Notifikasi browser</h2>
              <small>Pengingat otomatis, tanpa spam</small>
            </div>
          </div>
        </div>
        <p className="sesi__intro">Dapatkan pemberitahuan langsung di layar saat dapur buka, ada menu baru, atau ada promo.</p>
        {/* Kotak, gaya: .sesi__notif */}
        <div className="sesi__notif">
          {/* Diulang untuk setiap isi NOTIF (satu tampilan per n) */}
          {NOTIF.map((n) => (
            <div key={n.kunci} className="sesi__notif-baris">
              <div><strong>{n.judul}</strong><small>{n.sub}</small></div>
              {/* Bagian Saklar */}
              <Saklar nyala={!!pref[n.kunci]} label={n.judul} onUbah={() => onSaklar(n.kunci)} />
            </div>
          ))}
        </div>
        {/* Kotak, gaya: .sesi__izin */}
        <div className="sesi__izin">
          {/* Tombol, saat diklik: jalankan onIzin, gaya: .atur__tombol */}
          <button type="button" className="atur__tombol" disabled={izin === "granted" || izin === "tidak-ada"} onClick={onIzin}>
            <Ikon nama={izin === "granted" ? "cek" : "lonceng"} />{izin === "granted" ? "Notifikasi Diizinkan" : "Izinkan Notifikasi Browser"}
          </button>
          <small>{teksIzin}</small>
        </div>
      </section>

      {/* ===== WhatsApp (perlu masuk) ===== */}
      <section className="atur__kartu atur__panel sesi__wa">
        <span className="sesi__wa-ikon"><Ikon nama="gembok" /></span>
        {/* Kotak "Fitur Khusus Member", gaya: .sesi__wa-isi */}
        <div className="sesi__wa-isi">
          <span className="sesi__wa-tag">Fitur Khusus Member</span>
          {/* Judul bagian "Notifikasi WhatsApp otomatis setelah masuk" */}
          <h2>Notifikasi WhatsApp otomatis setelah masuk</h2>
          <p>Dapatkan pesan WhatsApp saat pesananmu selesai dikukus dan siap diambil di kasir Dapur Sengkaling, lengkap dengan kode ambilnya.</p>
          {/* Muncul hanya kalau: caraWa */}
          {caraWa && (
            <ol className="sesi__cara">
              <li>Masuk atau daftar akun Dimi dengan nomor WhatsApp-mu.</li>
              <li>Pesan dan bayar menu seperti biasa.</li>
              <li>Saat pesanan siap, Dimi mengirim pesan WhatsApp berisi kode ambil.</li>
            </ol>
          )}
        </div>
        {/* Kotak "Masuk untuk Mengaktifkan", gaya: .sesi__wa-aksi */}
        <div className="sesi__wa-aksi">
          {/* Tombol "Masuk untuk Mengaktifkan", saat diklik: jalankan onMasuk, gaya: .atur__tombol */}
          <button type="button" className="atur__tombol" onClick={onMasuk}><Ikon nama="masuk" />Masuk untuk Mengaktifkan</button>
          {/* Tombol, saat diklik: jalankan onCaraWa, gaya: .sesi__tautan */}
          <button type="button" className="sesi__tautan" aria-expanded={caraWa} onClick={onCaraWa}>
            {caraWa ? "Tutup Cara Kerja" : "Lihat Cara Kerja Notifikasi"}
          </button>
        </div>
      </section>
    </>
  );
}
