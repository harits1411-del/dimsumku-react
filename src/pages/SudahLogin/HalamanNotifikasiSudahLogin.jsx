// ===== Notifikasi — SUDAH LOGIN =====
// Alamat: /notifikasi
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanNotifikasiBelomLogin.jsx.
// Bagian yang sama di kedua versi harus diubah di dua file. Pemilihan versi ada di App.jsx.
// ----- Isi file ini -----
// • Pusat Notifikasi: menu akun di kiri, daftar notifikasi (pesanan, promo, keamanan) di kanan, pengaturan notifikasi.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: Bersama/HalamanNotifikasi.css dan SudahLogin/HalamanPengaturanSudahLogin.css (tata letak halaman akun).
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanNotifikasiSudahLogin.css (di folder yang sama).
import { kunciKlaim } from "../../utils/voucherDemo.js";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import { Ikon, JUMLAH_KUPON, MenuAkun } from "./HalamanPengaturanSudahLogin.jsx";
import { ambilProfil, ambilSesi, keluar } from "../../utils/akunDemo.js";
import { ambilAlamat, DAPUR } from "../../utils/alamatDemo.js";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { BATAS_MENIT, MENIT_SIAP, ambilPesanan, sudahSelesai } from "../../utils/pesananDemo.js";
import {
  ambilNotif, ambilPrefNotif, notifKurir, notifTampil, sedangBisu, simpanNotif, simpanPrefNotif, statusKloter, waktuLalu,
} from "../../utils/notifDemo.js";
import { kodeRahasia } from "../Bersama/dataPromo.js";
import { slug } from "../Bersama/dataDetail.js";
import "../Bersama/HalamanBeranda.css";
import "./HalamanPengaturanSudahLogin.css";
import "../Bersama/HalamanNotifikasi.css";
import "./HalamanNotifikasiSudahLogin.css";

import { miring } from "../../utils/miring.jsx";
const KUNCI_KURIR = "dimi-notif-kurir-dikirim";
const TAB = [
  { id: "semua", label: "Semua" },
  { id: "pesanan", label: "Pesanan" },
  { id: "promo", label: "Promo & Kupon" },
  { id: "akun", label: "Keamanan Akun" },
];
const IKON_JENIS = { kloter: "kukus", kurir: "truk", voucher: "api", ongkir: "truk", siap: "keranjang", poin: "hadiah", level: "bintang", bayar: "perisaiCek", selesai: "cekBulat", masuk: "perisaiCek", keluar: "keluar" };

// Fungsi: ambil voucher yang sudah diklaim pengguna.
const bacaKlaim = () => {
  try { const k = JSON.parse(localStorage.getItem(kunciKlaim())); return Array.isArray(k) ? k.slice(0, 1) : []; } catch { return []; }
};

/** Halaman Pusat Notifikasi (/notifikasi) — khusus pengguna yang sudah login. */
export default function HalamanNotifikasiSudahLogin() {
  return <IsiNotifikasi />;
}

// Bagian: isi halaman Pusat Notifikasi.
function IsiNotifikasi() {
  const navigate = useNavigate();
  const [pengguna] = useState(() => ambilSesi());
  // Hitungan: email akun yang sedang masuk.
  const email = pengguna.email;
  const [profil] = useState(() => ambilProfil(email));
  const [jumlahAlamat] = useState(() => ambilAlamat(email, profil).length);
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  const [toast, setToast] = useState(null); // { teks, urungkan? }
  // Data: daftar notifikasi.
  const [notif, setNotif] = useState(() => ambilNotif(email));
  // Data: jenis notifikasi yang dinyalakan / dimatikan.
  const [pref, setPref] = useState(ambilPrefNotif);
  // Data: tab/kategori yang sedang dipilih.
  const [tab, setTab] = useState("semua");
  // Data: voucher yang sedang dipakai.
  const [klaim, setKlaim] = useState(bacaKlaim);
  // Data: status kloter kukus (dapur) saat ini.
  const [kloter, setKloter] = useState(() => statusKloter());
  const [, setDetak] = useState(0); // segarkan "5 menit lalu" tiap menit
  const panelAtur = useRef(null);

  // Ringkasan pesanan yang sedang berjalan (sama dengan aturan di Pesanan Saya:
  // 0–2 menit diterima, 2–5 menit dikukus, 5 menit+ siap diambil di kasir).
  const pesananAktif = (() => {
    const p = ambilPesanan();
    if (!p || sudahSelesai(p)) return null;
    const lewat = (Date.now() - p.dibuat) / 60000;
    const siapJam = new Date(p.dibuat + MENIT_SIAP * 60000).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    const tahap = lewat >= MENIT_SIAP ? "siap" : lewat >= BATAS_MENIT ? "kukus" : "terima";
    const judulTahap = { terima: "Diterima Dapur", kukus: "Sedang Dikukus", siap: "Siap Diambil" }[tahap];
    const keterangan = tahap === "siap" ? `Ambil di ${DAPUR.nama}` : `Siap sekitar ${siapJam} WIB`;
    return { kode: p.kode, menu: p.item?.[0]?.nama || p.menu, lain: Math.max(0, (p.item?.length || 1) - 1), tahap, judulTahap, keterangan };
  })();

  // Fungsi: simpan daftar notifikasi.
  const simpan = (daftar) => setNotif(simpanNotif(email, daftar));
  // Fungsi: tampilkan notifikasi kecil (toast) di bawah layar.
  const pesan = (teks, urungkan) => setToast({ teks, urungkan });

  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.urungkan ? 5000 : 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // Jam & status kloter diperbarui tiap 30 detik.
  useEffect(() => {
    const t = setInterval(() => { setKloter(statusKloter()); setDetak((x) => x + 1); }, 30000);
    return () => clearInterval(t);
  }, []);

  // Simulasi "real-time": 12 detik setelah halaman dibuka, muncul kabar pesanan siap diambil (sekali per sesi).
  useEffect(() => {
    let sudah = false;
    try { sudah = sessionStorage.getItem(KUNCI_KURIR) === "1"; } catch { /* abaikan */ }
    // Hanya kalau ada pesanan yang sedang berjalan.
    const aktif = ambilPesanan();
    if (sudah || !aktif || sudahSelesai(aktif)) return;
    const t = setTimeout(() => {
      try { sessionStorage.setItem(KUNCI_KURIR, "1"); } catch { /* abaikan */ }
      const baru = notifKurir(aktif.kode);
      setNotif((lama) => simpanNotif(email, [baru, ...lama]));
      const p = ambilPrefNotif();
      if (p.matikanSemua || sedangBisu(p) || !p.statusPesanan) return; // masuk diam-diam
      setToast({ teks: `Notifikasi baru: ${baru.judul}` });
      if ("Notification" in window && Notification.permission === "granted") {
        try { new Notification("Dimi", { body: baru.isi }); } catch { /* abaikan */ }
      }
    }, 12000);
    return () => clearTimeout(t);
  }, [email]);

  // ----- Daftar -----
  const tampil = notifTampil(notif, pref).sort((a, b) => b.waktu - a.waktu);
  // Fungsi: hitung jumlah notifikasi per tab.
  const hitung = (id) => tampil.filter((n) => id === "semua" || n.kategori === id).length;
  const daftar = tampil.filter((n) => tab === "semua" || n.kategori === tab);
  const belumDibaca = tampil.filter((n) => !n.dibaca).length;
  const tersembunyi = notif.length - tampil.length;

  const tandai = (id, dibaca = true) => simpan(notif.map((n) => (n.id === id ? { ...n, dibaca } : n)));
  // Fungsi: tombol "Tandai Semua Sudah Dibaca".
  const tandaiSemua = () => {
    if (!belumDibaca) return pesan("Semua notifikasi sudah dibaca.");
    simpan(notif.map((n) => ({ ...n, dibaca: true })));
    pesan(`${belumDibaca} notifikasi ditandai sudah dibaca.`);
  };
  // Fungsi: hapus satu notifikasi (bisa diurungkan).
  const hapus = (n) => {
    const sebelum = notif;
    simpan(notif.filter((x) => x.id !== n.id));
    pesan("Notifikasi dihapus.", () => { simpan(sebelum); setToast({ teks: "Notifikasi dikembalikan." }); });
  };

  // ----- Aksi tiap notifikasi -----
  const pakaiVoucher = (n) => {
    tandai(n.id);
    const kode = n.kodeVoucher;
    if (klaim.includes(kode)) return pesan(`Kupon ${kode} sudah aktif.`);
    const lama = klaim[0];
    setKlaim([kode]);
    try { localStorage.setItem(kunciKlaim(), JSON.stringify([kode])); } catch { /* abaikan */ }
    pesan(lama
      ? `${lama} dilepas. Sekarang memakai ${kode} (${kodeRahasia[kode]}). Maksimal 1 kupon.`
      : `Kupon ${kode} aktif (${kodeRahasia[kode]}). Otomatis terpotong di keranjang.`);
  };
  // Fungsi: menyalin kode ke clipboard.
  const salinKode = async (n) => {
    tandai(n.id);
    try { await navigator.clipboard.writeText(n.kodeVoucher); pesan(`Kode ${n.kodeVoucher} disalin.`); }
    catch { pesan(`Salin manual kode ini: ${n.kodeVoucher}`); }
  };
  // Fungsi: tombol di kartu notifikasi (Pesan Sekarang, Lihat Pesanan, ...).
  const aksi = (n) => {
    if (n.aksi === "lacak") { tandai(n.id); navigate(n.jenis === "siap" ? "/pesanan/siap" : "/pesanan/dikukus"); }
    if (n.aksi === "detail") { tandai(n.id); navigate("/pesanan/detail"); }
    if (n.aksi === "voucher") pakaiVoucher(n);
    if (n.aksi === "ulang") { tandai(n.id); navigate(`/produk/${slug(n.menuUlang)}`, { state: { dari: "beranda" } }); }
  };

  // ----- Pengaturan notifikasi -----
  const ubahPref = (kunci, judul) => {
    const nyala = !pref[kunci];
    const baru = { ...pref, [kunci]: nyala };
    setPref(baru);
    simpanPrefNotif({ [kunci]: nyala });
    pesan(kunci === "matikanSemua"
      ? (nyala ? "Semua notifikasi dimatikan. Tidak ada titik merah & pemberitahuan baru." : "Notifikasi diaktifkan kembali.")
      : `${judul} ${nyala ? "diaktifkan" : "dimatikan"}.`);
  };
  const bisu = sedangBisu(pref);
  const statusPanel = pref.matikanSemua ? "Mati" : bisu ? "Dibisukan" : "Aktif";

  // Fungsi: pindah ke menu lain di samping (Profil, Metode Pembayaran, ...).
  const keMenu = (id) => {
    if (id === "notifikasi") return window.scrollTo({ top: 0, behavior: "smooth" });
    navigate(id === "profil" ? "/pengaturan" : `/pengaturan#${id}`);
  };
  // Fungsi: keluar dari akun lalu kembali ke halaman Selamat Datang.
  const keluarAkun = () => { keluar(); navigate("/", { replace: true }); };

  return (
    <div className="beranda pa nt beranda--login">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="" pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={(_a, f) => f()} onPesan={(t) => pesan(t)} />

      <main className="pa__wadah">
        {/* Kotak, gaya: .pa__isi */}
        <div className="pa__isi">
          {/* ===== Kiri ===== */}
          <aside className="pa__kiri">
            {/* Bagian halaman, gaya: .pa__kartu */}
            <section className="pa__kartu pa__ringkas">
              <span className="pa__ringkas-foto">
                <span translate="no" className="pa__avatar">{profil.foto ? <img src={profil.foto} alt={`Foto ${profil.nama}`} /> : profil.nama[0]?.toUpperCase()}</span>
                <i title="Email terverifikasi"><Ikon nama="cek" /></i>
              </span>
              <div className="notranslate" translate="no"><h2>{miring(profil.nama)}</h2><p>{profil.email}</p></div>
            </section>
            {/* Menu akun di samping kiri (Profil, Notifikasi, Metode Pembayaran, ...) */}
            <MenuAkun aktif="notifikasi" jumlahAlamat={jumlahAlamat} jumlahKupon={JUMLAH_KUPON}
              titikNotif={belumDibaca > 0 && !pref.matikanSemua && !bisu} onPilih={keMenu} onKeluar={keluarAkun} />
          </aside>

          {/* ===== Kanan ===== */}
          <div className="nt__kanan">
            {/* Kotak "Pusat Notifikasi", gaya: .nt__judul */}
            <div className="nt__judul">
              <div>
                                {/* Judul besar halaman "Pusat Notifikasi" */}
                                <h1>Pusat Notifikasi</h1>
                <p>Kabar pesanan, promo, dan keamanan akun.</p>
              </div>
              {/* Tombol "Tandai Semua Sudah Dibaca", saat diklik: tombol "Tandai Semua Sudah Dibaca", gaya: .nt__tandai-semua */}
              <button type="button" className="nt__tandai-semua" onClick={tandaiSemua} disabled={!belumDibaca}>
                <Ikon nama="cekGanda" />Tandai Semua Sudah Dibaca
              </button>
            </div>

            <div className="nt__atas">
              {/* Status pesanan aktif (isi banner selalu tentang pesanan pengguna) */}
              <section className="nt__kloter" aria-live="polite">
                <span className="nt__kloter-ikon"><Ikon nama={pesananAktif?.tahap === "kukus" ? "kukus" : "keranjang"} />{pesananAktif && <i />}</span>
                {/* Tampilan berbeda tergantung: pesananAktif (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
                {pesananAktif ? (
                  <>
                    <div className="nt__kloter-teks">
                      <p><b>Pesanan Aktif</b><span translate="no">#{pesananAktif.kode}</span></p>
                      {/* Judul bagian (isinya: pesananAktif.judulTahap) */}
                      <h2>{pesananAktif.judulTahap}</h2>
                      <small>{miring(pesananAktif.menu)}{pesananAktif.lain > 0 ? ` +${pesananAktif.lain} menu` : ""} · {pesananAktif.keterangan}</small>
                    </div>
                    {/* Tombol ikon lanjut (panah kanan), saat diklik: pindah halaman, gaya: .nt__banner-tombol */}
                    <button type="button" className="nt__banner-tombol" onClick={() => navigate(pesananAktif.tahap === "siap" ? "/pesanan/siap" : "/pesanan/dikukus")}>
                      {pesananAktif.tahap === "siap" ? "Lihat Kode Ambil" : "Lihat Status"} <Ikon nama="kanan" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="nt__kloter-teks">
                      {/* Judul bagian "Belum ada pesanan" */}
                      <h2>Belum ada pesanan</h2>
                      <small>{kloter.buka
                        ? `Pesan sekarang, siap diambil sekitar ${kloter.estimasi} WIB.`
                        : "Dapur buka lagi pukul 07.00. Pesananmu akan dikukus paling awal."}</small>
                    </div>
                    {/* Tombol "Pesan Sekarang", saat diklik: pindah ke halaman /produk, gaya: .nt__banner-tombol */}
                    <button type="button" className="nt__banner-tombol" onClick={() => navigate("/produk")}>
                      Pesan Sekarang <Ikon nama="kanan" />
                    </button>
                  </>
                )}
              </section>

              {/* Pengaturan cepat */}
              <section className="pa__kartu nt__atur" ref={panelAtur} aria-labelledby="nt-atur-judul">
                <div className="nt__atur-kepala">
                  {/* Judul bagian */}
                  <h2 id="nt-atur-judul"><Ikon nama="slider" />Pengaturan &amp; Matikan Notifikasi</h2>
                  <em className={`nt__status nt__status--${statusPanel.toLowerCase()}`}>{statusPanel}</em>
                </div>
                {[
                  ["matikanSemua", "loncengMati", "Matikan Semua Notifikasi", "Hentikan semua titik merah & pemberitahuan baru"],
                ].map(([k, ikon, judul, sub]) => (
                  <div key={k} className={`nt__atur-baris${k !== "matikanSemua" && pref.matikanSemua ? " nt__atur-baris--redup" : ""}`}>
                    <div><strong><Ikon nama={ikon} />{miring(judul)}</strong><small>{miring(sub)}</small></div>
                    {/* Tombol, saat diklik: jalankan ubahPref */}
                    <button type="button" role="switch" aria-checked={!!pref[k]} aria-label={judul}
                      disabled={k !== "matikanSemua" && pref.matikanSemua}
                      className={`pa__saklar nt__saklar${pref[k] ? " pa__saklar--nyala" : ""}`} onClick={() => ubahPref(k, judul)}>
                      <span />
                    </button>
                  </div>
                ))}
              </section>
            </div>

            {/* Tab */}
            <div className="nt__tab-baris">
              <div className="nt__tab" role="tablist" aria-label="Kategori notifikasi">
                {/* Diulang untuk setiap isi TAB (satu tampilan per t) */}
                {TAB.map((t) => (
                  <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
                    className={tab === t.id ? "aktif" : ""} onClick={() => setTab(t.id)}>
                    {miring(t.label)}<span>{hitung(t.id)}</span>
                  </button>
                ))}
              </div>
              <small className="nt__belum">{belumDibaca ? <><i />{belumDibaca} pesan belum dibaca</> : "Semua pesan sudah dibaca"}</small>
            </div>

            {(pref.matikanSemua || bisu) && (
              <p className="nt__info"><Ikon nama="loncengMati" />
                {pref.matikanSemua ? "Semua notifikasi sedang dimatikan. Notifikasi baru tetap tersimpan di sini tanpa pemberitahuan." : "Notifikasi sedang dibisukan sementara. Pesan baru tetap masuk tanpa suara & titik merah."}
              </p>
            )}
            {/* Muncul hanya kalau: tersembunyi > 0 */}
            {tersembunyi > 0 && (
              <p className="nt__info nt__info--abu"><Ikon nama="info" />{tersembunyi} notifikasi disembunyikan karena kategorinya dimatikan di pengaturan.</p>
            )}

            {/* Daftar */}
            <div className="nt__daftar nt__panel">
              {/* Diulang untuk setiap isi daftar (satu tampilan per n) */}
              {daftar.map((n) => {
                const aktifVoucher = n.kodeVoucher && klaim.includes(n.kodeVoucher);
                return (
                  <article key={n.id} className={`nt__item${n.dibaca ? "" : " nt__item--baru"}`}>
                    <span className={`nt__ikon nt__ikon--${n.jenis}`}><Ikon nama={IKON_JENIS[n.jenis] || "lonceng"} />{!n.dibaca && <i aria-label="Belum dibaca" />}</span>
                    <div className="nt__isi">
                      <div className="nt__meta">
                        <span className={`nt__chip nt__chip--${n.kategori === "promo" ? "promo" : n.jenis === "bayar" || n.jenis === "masuk" ? "hijau" : n.jenis === "selesai" || n.jenis === "keluar" ? "abu" : "oranye"}`}>{miring(n.label)}</span>
                        {/* Muncul hanya kalau: n.label2 */}
                        {n.label2 && <span className="nt__chip nt__chip--ungu">{n.label2}</span>}
                        {n.kode && <span className="nt__chip nt__chip--kode">#{n.kode}</span>}
                        <small>• {waktuLalu(n.waktu)}</small>
                      </div>
                      {/* Judul kecil (isinya: miring(n.judul)) */}
                      <h3>{miring(n.judul)}</h3>
                      <p>{miring(n.isi)}</p>
                      {/* Muncul hanya kalau: n.info */}
                      {n.info && (
                        <p className="nt__kurir"><span><Ikon nama={n.jenis === "kurir" ? "truk" : "keranjang"} />{miring(n.info)}</span><em><i />{miring(n.status)}</em></p>
                      )}
                      {/* Muncul hanya kalau: n.item */}
                      {n.item && <div className="nt__item-menu">{n.item.map((x) => <span key={x}><Ikon nama="kukus" />{x}</span>)}</div>}
                      {n.kodeVoucher && (
                        <div className="nt__kode">
                          <span className="notranslate" translate="no"><Ikon nama="tiket" />{n.kodeVoucher}</span>
                          {/* Tombol "Salin Kode", saat diklik: menyalin kode ke clipboard */}
                          <button type="button" onClick={() => salinKode(n)}>Salin Kode</button>
                        </div>
                      )}
                    </div>
                    <div className="nt__aksi">
                      <div className="nt__aksi-atas">
                        {/* Tombol, saat diklik: jalankan tandai, gaya: .nt__baca */}
                        <button type="button" className="nt__baca" onClick={() => tandai(n.id, !n.dibaca)}>
                          <Ikon nama={n.dibaca ? "cek" : "cekBulat"} />{n.dibaca ? "Sudah Dibaca" : "Tandai Dibaca"}
                        </button>
                        {/* Tombol ikon hapus (tempat sampah), saat diklik: hapus satu notifikasi (bisa diurungkan), gaya: .pa__ikon-tombol */}
                        <button type="button" className="pa__ikon-tombol" aria-label={`Hapus notifikasi ${n.judul}`} title="Hapus" onClick={() => hapus(n)}><Ikon nama="sampah" /></button>
                      </div>
                      {/* Muncul hanya kalau: n.aksi === "lacak" */}
                      {n.aksi === "lacak" && <button type="button" className="nt__tombol nt__tombol--cokelat" onClick={() => aksi(n)}>{n.jenis === "siap" ? "Lihat Kode Ambil" : "Lihat Status"} <Ikon nama="kanan" /></button>}
                      {n.aksi === "voucher" && (
                        <button type="button" className={`nt__tombol nt__tombol--muda${aktifVoucher ? " nt__tombol--aktif" : ""}`} disabled={aktifVoucher} onClick={() => aksi(n)}>
                          {aktifVoucher ? <><Ikon nama="cek" />Kupon Aktif</> : <>Pakai Kupon <Ikon nama="keranjang" /></>}
                        </button>
                      )}
                      {/* Muncul hanya kalau: n.aksi === "detail" */}
                      {n.aksi === "detail" && <button type="button" className="nt__tombol nt__tombol--abu" onClick={() => aksi(n)}>Lihat Detail <Ikon nama="struk" /></button>}
                      {n.aksi === "keamanan" && <button type="button" className="nt__tombol nt__tombol--abu" onClick={() => navigate("/pengaturan#keamanan")}>Cek Keamanan <Ikon nama="kanan" /></button>}
                      {n.aksi === "ulang" && <button type="button" className="nt__tombol nt__tombol--muda" onClick={() => aksi(n)}>Pesan Lagi <Ikon nama="ulang" /></button>}
                    </div>
                  </article>
                );
              })}
              {daftar.length === 0 && (
                <div className="pa__kartu nt__kosong">
                  <Ikon nama="lonceng" />
                  <h3>Belum ada notifikasi di sini</h3>
                  <p>{tab === "promo" && !pref.penawaran ? "Notifikasi promo sedang dimatikan. Nyalakan di panel pengaturan di atas." : "Info sesi, pesanan, dan promo terbaru akan muncul di halaman ini."}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {toast && (
        <div className="beranda__toast nt__toast" role="status">
          {miring(toast.teks)}
          {toast.urungkan && <button type="button" onClick={toast.urungkan}>Urungkan</button>}
        </div>
      )}
    </div>
  );
}
