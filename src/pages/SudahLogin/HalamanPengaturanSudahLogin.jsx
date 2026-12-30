// ===== Profil & Pengaturan — SUDAH LOGIN =====
// Alamat: /pengaturan
// Ubah tampilan halaman ini untuk pengunjung yang sudah login DI FILE INI.
// Versi belom login ada di folder BelomLogin/HalamanPengaturanBelomLogin.jsx. Pemilihan versi ada di App.jsx.
// Ikon, Jendela, MenuAkun, JUMLAH_KUPON di file ini juga dipakai halaman lain (AturFoto, MetodeBayar, Notifikasi, Bantuan, dll.).
// ----- Isi file ini -----
// • Profil & Pengaturan: menu akun di kiri (Profil, Notifikasi, Metode Pembayaran, Voucher & Poin, Keamanan, Bantuan), isi tab di kanan.
// • Ubah TULISAN / susunan: cari teksnya di bagian return ( ... ) fungsi utama di bawah.
// • Ubah WARNA / UKURAN untuk dua versi sekaligus: SudahLogin/HalamanPengaturanSudahLogin.css (versi login) / BelomLogin/HalamanPengaturanBelomLogin.css (versi tamu).
// • Ubah WARNA / UKURAN khusus versi ini saja: HalamanPengaturanSudahLogin.css (di folder yang sama).
import { kunciKlaim } from "../../utils/voucherDemo.js";
import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import HeaderDimi from "../../components/HeaderDimi/HeaderDimi.jsx";
import {
  ambilProfil, ambilSesi, keluar, simpanProfil,
} from "../../utils/akunDemo.js";
import { LEVEL_MEMBER, POIN_MAKS_TRANSAKSI, POIN_PER_RIBU, POIN_ULASAN, infoMember, nomorMember, sinkronPoin, tukarPoin, tukarTersedia, voucherMember } from "../../utils/memberDemo.js";
import { daftarSelesai } from "../../utils/pesananDemo.js";
import { jumlahKeranjang } from "../../utils/keranjangDemo.js";
import { ambilAlamat } from "../../utils/alamatDemo.js";
import { jumlahBelumDibaca } from "../../utils/notifDemo.js";
import { kodeRahasia, voucher } from "../Bersama/dataPromo.js";
import "../Bersama/HalamanBeranda.css";
import { mataUangAktif, sumberKurs } from "../../utils/mataUang.js";
import { BAHASA_UTAMA, TEMA, namaBahasa, rapikanTampilan, terapkanBahasa, terapkanTema } from "../../utils/tampilan.js";
import KeamananAkun from "../Bersama/KeamananAkun.jsx";
import BantuanAkun from "../Bersama/BantuanAkun.jsx";
import MetodeBayar from "../Bersama/MetodeBayar.jsx";
import AturFoto, { rapikanBingkai } from "../Bersama/AturFoto.jsx";
import "./HalamanPengaturanSudahLogin.css";
import "../Bersama/AturFoto.css";

import { miring } from "../../utils/miring.jsx";
// ===== Penyimpanan per akun (versi demo, di browser) =====
const baca = (kunci, cadangan) => {
  try { const v = JSON.parse(localStorage.getItem(kunci)); return v ?? cadangan; } catch { return cadangan; }
};
// Fungsi: simpan data ke penyimpanan browser.
const tulis = (kunci, nilai) => {
  try { localStorage.setItem(kunci, JSON.stringify(nilai)); return true; } catch { return false; }
};

const KUNCI_PREF = "dimi-preferensi";
// Pilihan tab Preferensi (sama dengan versi tamu, tersimpan di kunci yang sama).
const WILAYAH = ["Malang Raya - Dapur Sengkaling", "Kota Malang - Dapur Lowokwaru", "Kota Batu - Dapur Batu"];


/** Sisa waktu kloter (sampai 23:59) → "3 Jam 40 Mnt". */
function sisaKloter() {
  const kini = new Date();
  const akhir = new Date(kini);
  akhir.setHours(23, 59, 0, 0);
  const menit = Math.max(0, Math.floor((akhir - kini) / 60000));
  return `${Math.floor(menit / 60)} Jam ${menit % 60} Mnt`;
}

/** "081234567890" → "0812-3456-7890" (hanya untuk tampilan). */
const rapikanWa = (t) => t.replace(/[^\d+]/g, "").replace(/^\+?62/, "0");
// Fungsi: cek nomor WhatsApp benar (08xxxxxxxxx).
const waValid = (t) => /^08\d{8,12}$/.test(rapikanWa(t));

/** Ikon garis halaman pengaturan (sudah login). */
export function Ikon({ nama }) {
  const jalur = {
    akun: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18.5a6 6 0 0 1 11 0" /></>,
    orang: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    "kartu-id": <><rect x="3" y="5" width="18" height="15" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6 16a3 3 0 0 1 6 0M14 10h4M14 14h4M9 5V3h6v2" /></>,
    pin: <><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
    lonceng: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>,
    bel: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0M2 6l2-2M22 6l-2-2" /></>,
    kartu: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></>,
    gembok: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><rect x="9.5" y="11" width="5" height="4" rx="1" /><path d="M10.5 11V9.8a1.5 1.5 0 0 1 3 0V11" /></>,
    tiket: <><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z" /><path d="M9 6v12" strokeDasharray="2 2" /></>,
    tanya: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" /></>,
    keluar: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>,
    kanan: <path d="m9 6 6 6-6 6" />,
    kamera: <><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13" r="3.5" /></>,
    telepon: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
    kalender: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
    lencana: <><path d="M12 2.5 14.6 5l3.5-.4.4 3.5L21 10.7 19.6 14l.6 3.5-3.4 1L15 21.5l-3-1.6-3 1.6-1.8-3.1-3.4-1 .6-3.5L3 10.7l2.5-2.6.4-3.5 3.5.4Z" /><path d="m8.5 12 2.3 2.3L15.5 9.7" /></>,
    cek: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    pensil: <path d="M4 20h4L19 9l-4-4L4 16ZM13.5 6.5l4 4" />,
    sampah: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" /></>,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" fill="currentColor" />,
    jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    pinTambah: <><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 2-.8 4-2 6" /><path d="M12 6v6M9 9h6M18 16v6M15 19h6" /></>,
    truk: <><path d="M2 6h11v10H2ZM13 9h4l4 4v3h-8Z" /><circle cx="6" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
    persen: <path d="M19 5 5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />,
    stopwatch: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M10 2h4" /></>,
    peringatan: <><path d="M12 3 2 21h20Z" /><path d="M12 10v5M12 18h.01" /></>,
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    mata: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    mataTutup: <><path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.8M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.4-1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
    hadiah: <><rect x="3" y="8" width="18" height="13" rx="1.5" /><path d="M3 12h18M12 8v13M12 8S10.5 3 8 4s-1 4 4 4M12 8s1.5-5 4-4 1 4-4 4" /></>,
    silang: <path d="M6 6l12 12M18 6 6 18" />,
    bawah: <path d="m6 9 6 6 6-6" />,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    titik3: <><circle cx="12" cy="5" r="1.4" fill="currentColor" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /><circle cx="12" cy="19" r="1.4" fill="currentColor" /></>,
    dompet: <><path d="M4 7a2 2 0 0 1 2-2h12v4" /><path d="M4 7v11a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2Z" /><circle cx="16" cy="14.5" r="1.2" /></>,
    bank: <><path d="M3 9.5 12 4l9 5.5M4 20h16M6 10v7M10 10v7M14 10v7M18 10v7" /></>,
    cekBulat: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.7L16 10" /></>,
    qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" /></>,
    headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /><path d="M19 19a3 3 0 0 1-3 3h-3" /></>,
    salju: <path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7M9 4l3 2 3-2M9 20l3-2 3 2M3.5 10.5 6 12l-2.5 1.5M20.5 10.5 18 12l2.5 1.5" />,
    surat: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    perisai: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
    kunci: <><circle cx="8" cy="15" r="4" /><path d="m10.8 12.2 8.7-8.7M16 7l3 3M14 9l2 2" /></>,
    disket: <><path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M7 3v5h8V3M7 21v-7h10v7" /></>,
    hp: <><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M11 18h2" /></>,
    tablet: <><rect x="4" y="2" width="16" height="20" rx="2.5" /><path d="M11 18h2" /></>,
    laptop: <><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M2 19h20" /></>,
    perangkat: <><rect x="2" y="4" width="14" height="10" rx="1.5" /><path d="M5 18h8M9 14v4" /><rect x="17" y="8" width="5" height="12" rx="1" /></>,
    pesan: <><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1Z" /><path d="M8 10h8M8 13h5" /></>,
    geser: <><path d="M12 3v18M3 12h18" /><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" /></>,
    minus: <path d="M5 12h14" />,
    plus: <path d="M12 5v14M5 12h14" />,
    bulan: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />,
    matahari: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    layar: <><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    peta: <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15" />,
    cari: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    target: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    rumah: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></>,
    gedung: <><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" /></>,
    kos: <><path d="M3 21V10l6-4 6 4v11M15 21V6l6-3v18M3 21h18" /><path d="M7 14h4" /></>,
    rambu: <><path d="M12 3v18M5 6h12l2 2.5L17 11H5ZM19 13H7l-2 2.5L7 18h12" /></>,
    lingkaran: <circle cx="12" cy="12" r="8" />,
    kilat: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
    gps: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2" /></>,
    perisaiCek: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m8.5 12 2.3 2.3 4.7-4.6" /></>,
    urut: <path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4" />,
    lampu: <><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z" /></>,
    cekGanda: <path d="m2 12.5 4.5 4.5L15 8.5M10 16.5l.5.5L20 7.5" />,
    slider: <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4" />,
    loncengMati: <><path d="M6 16V11a6 6 0 0 1 9.5-4.9M18 11v5l1.5 2H8" /><path d="M10 20a2 2 0 0 0 4 0M3 3l18 18" /></>,
    bisu: <><path d="M11 5 6 9H3v6h3l5 4Z" /><path d="m16 9 5 6M21 9l-5 6" /></>,
    gerigi: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
    keranjang: <><path d="M3 4h2l2.4 11h10.2L20 7H6.2" /><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></>,
    struk: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
    ulang: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
    salin: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
    api: <path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-3 3 0-2-1-4-3-6 0 4-4 6-4 12 0 4 3 7 7 7Z" />,
    cekBulat: <><circle cx="12" cy="12" r="9" /><path d="m8 12.2 2.7 2.7L16 9.6" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Jendela pop-up umum. */
export function Jendela({ judul, ikon, bahaya, kecil, onTutup, children }) {
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => {
    // Fungsi: tekan tombol Esc untuk menutup jendela.
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);
  return createPortal(
    <div className="ajakan-latar" onClick={onTutup}>
      <div className={`pa-jendela${bahaya ? " pa-jendela--bahaya" : ""}${kecil ? " pa-jendela--kecil" : ""}`} role="dialog" aria-modal="true" aria-labelledby="pa-jendela-judul"
        onClick={(e) => e.stopPropagation()}>
        <div className="pa-jendela__kepala">
          <span className="pa-jendela__ikon"><Ikon nama={ikon} /></span>
          <h2 id="pa-jendela-judul">{miring(judul)}</h2>
          <button type="button" className="pa-jendela__tutup" aria-label="Tutup" onClick={onTutup}><Ikon nama="silang" /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

/**
 * Dropdown pilihan yang SELALU membuka ke bawah (pengganti <select> bawaan browser,
 * yang otomatis membuka ke atas bila ruang di bawah tidak cukup). Daftarnya bisa digulir.
 * grup: [{ label, isi: [{ nilai, nama }] }]
 */
function PilihBawah({ nilai, grup, onPilih, label, notranslate }) {
  // Data: true = daftar/jendela sedang terbuka.
  const [buka, setBuka] = useState(false);
  const wadah = useRef(null);
  const semua = grup.flatMap((g) => g.isi);
  // Hitungan: menu di keranjang yang dicentang.
  const terpilih = semua.find((o) => o.nilai === nilai) || semua[0];
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => {
    if (!buka) return undefined;
    // Fungsi: menutup daftar pilihan saat klik di luar.
    const luar = (e) => { if (!wadah.current?.contains(e.target)) setBuka(false); };
    // Fungsi: tekan tombol Esc untuk menutup jendela.
    const esc = (e) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", luar);
    window.addEventListener("keydown", esc);
    // Gulir daftar ke pilihan yang aktif.
    wadah.current?.querySelector(".pa-pilih__opsi.aktif")?.scrollIntoView({ block: "nearest" });
    return () => { document.removeEventListener("mousedown", luar); window.removeEventListener("keydown", esc); };
  }, [buka]);
  return (
    <span className={`pa-pilih${buka ? " pa-pilih--buka" : ""}${notranslate ? " notranslate" : ""}`} ref={wadah} translate={notranslate ? "no" : undefined}>
      {/* Tombol ikon bawah, saat diklik: buka/tutup (daftar/jendela sedang terbuka), gaya: .pa-pilih__tombol */}
      <button type="button" className="pa-pilih__tombol" aria-haspopup="listbox" aria-expanded={buka} aria-label={label}
        onClick={() => setBuka((b) => !b)}>
        <span>{terpilih?.nama}</span><Ikon nama="bawah" />
      </button>
      {/* Muncul hanya kalau: buka */}
      {buka && (
        <span className="pa-pilih__daftar" role="listbox" aria-label={label}>
          {/* Diulang untuk setiap isi grup (satu tampilan per g) */}
          {grup.map((g) => (
            <Fragment key={g.label || "semua"}>
              {/* Muncul hanya kalau: g.label */}
              {g.label && <span className="pa-pilih__grup">{g.label}</span>}
              {g.isi.map((o) => (
                <button key={o.nilai} type="button" role="option" aria-selected={o.nilai === nilai}
                  className={`pa-pilih__opsi${o.nilai === nilai ? " aktif" : ""}`}
                  onClick={() => { onPilih(o.nilai); setBuka(false); }}>
                  {/* Muncul hanya kalau: o.nama}{o.nilai === nilai */}
                  {o.nama}{o.nilai === nilai && <Ikon nama="cek" />}
                </button>
              ))}
            </Fragment>
          ))}
        </span>
      )}
    </span>
  );
}

/** Menu kiri akun (dipakai Pengaturan & Notifikasi). */
export function MenuAkun({ aktif, onPilih, _jumlahAlamat, titikNotif, jumlahKupon, onKeluar }) {
  const daftar = [
    { id: "profil", ikon: "kartu-id", label: "Profil Saya", grup: "Akun" },
    { id: "notifikasi", ikon: "lonceng", label: "Notifikasi", titik: titikNotif },
    { id: "pembayaran", ikon: "kartu", label: "Metode Pembayaran", grup: "Pembayaran" },
    { id: "voucher", ikon: "tiket", label: "Kupon & Skor", teks: `${jumlahKupon} Kupon` },
    { id: "keamanan", ikon: "gembok", label: "Keamanan & Password", grup: "Keamanan & Bantuan" },
    { id: "bantuan", ikon: "tanya", label: "Bantuan" },
  ];
  // Di HP menu berupa deretan tombol geser: geser otomatis ke tombol yang sedang aktif.
  const navRef = useRef(null);
  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    const nav = navRef.current;
    const tombol = nav?.querySelector("button.aktif");
    if (nav && tombol && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = tombol.offsetLeft - nav.clientWidth / 2 + tombol.offsetWidth / 2;
  }, [aktif]);
  return (
    <nav className="pa__kartu pa__menu" aria-label="Menu akun" ref={navRef}>
      {/* Diulang untuk setiap isi daftar (satu tampilan per m) */}
      {daftar.map((m) => (
        <Fragment key={m.id}>
        {/* Muncul hanya kalau: m.grup */}
        {m.grup && <span className="pa__menu-grup">{m.grup}</span>}
        <button type="button" className={aktif === m.id ? "aktif" : ""}
          aria-current={aktif === m.id ? "page" : undefined} onClick={() => onPilih(m.id)}>
          <Ikon nama={m.ikon} /><span>{miring(m.label)}</span>
          {m.lencana ? <em className="pa__lencana">{m.lencana}</em>
            : m.teks ? <em className="pa__teks-oranye">{miring(m.teks)}</em>
            : m.titik ? <i className="pa__titik" title="Izin notifikasi browser belum diberikan" />
            : <Ikon nama="kanan" />}
        </button>
        </Fragment>
      ))}
      <hr />
      {/* Tombol "Keluar dari Akun", saat diklik: jalankan onKeluar, gaya: .pa__keluar */}
      <button type="button" className="pa__keluar" onClick={onKeluar}><Ikon nama="keluar" /><span>Keluar dari Akun</span></button>
    </nav>
  );
}

/** Judul halaman mengikuti tab yang dibuka, supaya sama dengan menu kiri & menu akun. */
const JUDUL_TAB = {
  profil: { judul: "Profil Saya", sub: "Kelola data diri, foto profil, bahasa, dan tema akun Dimi Anda." },
  preferensi: { judul: "Bahasa & Tema", sub: "Atur bahasa, wilayah layanan, dan tema website Dimi." },
  pembayaran: { judul: "Metode Pembayaran", sub: "Pilih metode pembayaran utama untuk checkout lebih cepat." },
  keamanan: { judul: "Keamanan & Password", sub: "Jaga akun Dimi kamu tetap aman dengan kata sandi yang kuat." },
  voucher: { judul: "Kupon & Skor", sub: "Lihat kupon yang bisa dipakai dan kumpulkan Skor Kukus." },
  bantuan: { judul: "Bantuan", sub: "Temukan jawaban atas pertanyaan yang sering ditanyakan pelanggan Dimi." },
};

/** Jumlah kupon yang bisa dipakai (voucher promo + kupon sambutan). */
export const JUMLAH_KUPON = voucher.length + 1;

/** Halaman Pengaturan versi SUDAH LOGIN. */
export default function HalamanPengaturanSudahLogin() {
  const navigate = useNavigate();
  // Data: akun yang sedang masuk.
  const [pengguna, setPengguna] = useState(() => ambilSesi());
  // Hitungan: email akun yang sedang masuk.
  const email = pengguna.email;
  // Data: jumlah barang di keranjang (angka di ikon tas).
  const [keranjang] = useState(jumlahKeranjang);
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: tulisan notifikasi kecil di bawah layar (toast). Kosong = tidak tampil.
  const [pesan, setPesan] = useState("");
  // Data: sisa waktu kloter kukus berikutnya.
  const [kloter, setKloter] = useState(sisaKloter);
  // Menu kiri = tab. Sorotan hanya berubah saat menu diklik, tidak saat halaman digulir.
  const TAB = ["profil", "preferensi", "pembayaran", "keamanan", "voucher", "bantuan"];
  // Fungsi: tentukan tab yang dibuka dari alamat, contoh /pengaturan#keamanan.
  const tabDariHash = (h) => (TAB.includes(h.slice(1)) && h !== "#preferensi" ? h.slice(1) : "profil");

  // ----- Profil -----
  const [profil, setProfil] = useState(() => ambilProfil(email));
  // Data: isi formulir data diri yang sedang diedit.
  const [form, setForm] = useState(() => ({ nama: profil.nama, whatsapp: profil.whatsapp, lahir: profil.lahir }));
  // Data: pesan kesalahan formulir data diri.
  const [galatProfil, setGalatProfil] = useState({});
  const inputFoto = useRef(null);
  const [aturFoto, setAturFoto] = useState(null); // {sumber, info}

  // ----- Member & Poin Kukus -----
  // Saat halaman dibuka, pesanan yang sudah selesai diberi poin (sekali per pesanan).
  const [member, setMember] = useState(() => sinkronPoin(email, daftarSelesai()));
  const POIN = member.poin; // saldo yang bisa ditukar
  const TERKUMPUL = member.terkumpul; // total poin yang pernah didapat → menentukan level
  // Fungsi: tukar poin member dengan hadiah.
  const tukar = (id) => {
    const h = tukarPoin(email, id);
    setPesan(h.pesan);
    if (h.ok) setMember(h.data);
  };

  // ----- Alamat -----
  const [alamat] = useState(() => ambilAlamat(email, ambilProfil(email)));

  // ----- Notifikasi, bayar, voucher -----
  // Preferensi tampilan: diubah dulu di form, baru tersimpan saat tombol Simpan ditekan.
  const AWAL_TAMPILAN = { bahasa: "id", wilayah: WILAYAH[0], tema: "terang" };
  // Data: bahasa, wilayah & tema yang sedang dipilih.
  const [tampilan, setTampilan] = useState(() => rapikanTampilan({ ...AWAL_TAMPILAN, ...baca(KUNCI_PREF, {}) }));
  // Data: pilihan tampilan yang terakhir disimpan.
  const [tampilanTersimpan, setTampilanTersimpan] = useState(tampilan);
  // Data: voucher yang sedang dipakai.
  const [klaim, setKlaim] = useState(() => { const k = baca(kunciKlaim(), []); return Array.isArray(k) && k.length ? [k[0]] : []; });

  // ----- Keamanan -----

  const lokasi = useLocation();
  // Tab dibaca dari alamat halaman, contoh /pengaturan#notifikasi → tab Notifikasi.
  const aktif = tabDariHash(lokasi.hash);
  // Notifikasi sekarang punya halaman sendiri (/notifikasi).
  useEffect(() => { if (lokasi.hash === "#notifikasi") navigate("/notifikasi", { replace: true }); }, [lokasi.hash, navigate]);
  // Otomatis: halaman digulir ke paling atas saat dibuka.
  useEffect(() => { window.scrollTo(0, 0); }, [aktif]);
  // Bahasa & Tema kini bagian dari Profil: /pengaturan#preferensi langsung menggulir ke kartunya.
  useEffect(() => {
    const tujuan = { "#preferensi": "pa-preferensi", "#member": "pa-member" }[lokasi.hash];
    if (!tujuan) return;
    const t = setTimeout(() => document.getElementById(tujuan)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    return () => clearTimeout(t);
  }, [lokasi.hash]);
  // Otomatis: pesan hilang sendiri setelah 3 detik.
  useEffect(() => {
    const t = setInterval(() => setKloter(sisaKloter()), 30000);
    return () => clearInterval(t);
  }, []);

  // Otomatis: pesan hilang sendiri setelah 3 detik.
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 3000);
    return () => clearTimeout(t);
  }, [pesan]);

  // Fungsi: pindah tab di menu samping.
  const pilihTab = (id) => navigate(id === "profil" ? "/pengaturan" : `/pengaturan#${id}`);
  // Fungsi: aksi yang butuh akun. Versi SUDAH LOGIN → aksi langsung dijalankan.
  const perluMasuk = (_alasan, aksi) => aksi();

  // ===== Profil =====
  const adaUbahProfil = form.nama !== profil.nama || form.whatsapp !== profil.whatsapp || form.lahir !== profil.lahir;
  // Fungsi: ubah satu isian formulir data diri.
  const ubahForm = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setGalatProfil((g) => ({ ...g, [k]: "" })); };

  // Fungsi: tombol "Simpan Perubahan" data diri.
  const simpanDataProfil = (e) => {
    e.preventDefault();
    const g = {};
    if (form.nama.trim().length < 3) g.nama = "Nama minimal 3 huruf.";
    if (form.whatsapp && !waValid(form.whatsapp)) g.whatsapp = "Nomor WhatsApp tidak valid. Contoh: 0812-3456-7890.";
    if (form.lahir && form.lahir > new Date().toISOString().slice(0, 10)) g.lahir = "Tanggal lahir tidak boleh di masa depan.";
    setGalatProfil(g);
    if (Object.keys(g).length) return;
    const baru = simpanProfil(email, { nama: form.nama.trim(), whatsapp: form.whatsapp.trim(), lahir: form.lahir });
    setProfil(baru);
    setForm({ nama: baru.nama, whatsapp: baru.whatsapp, lahir: baru.lahir });
    setPengguna(ambilSesi());
    setPesan("Perubahan profil berhasil disimpan.");
  };

  // Fungsi: tombol "Batalkan", kembalikan formulir seperti semula.
  const batalProfil = () => {
    setForm({ nama: profil.nama, whatsapp: profil.whatsapp, lahir: profil.lahir });
    setGalatProfil({});
  };

  // Fungsi: pilih foto profil dari komputer.
  const pilihFoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setPesan("Format foto harus JPG, PNG, atau WEBP.");
    if (file.size > 2 * 1024 * 1024) return setPesan(`Ukuran foto ${(file.size / 1024 / 1024).toFixed(1)} MB, maksimal 2MB.`);
    const pembaca = new FileReader();
    pembaca.onload = () => {
      // Pastikan file benar-benar gambar yang bisa dibaca, baru buka jendela pratinjau.
      const img = new Image();
      img.onload = () => setAturFoto({ sumber: pembaca.result, info: { nama: file.name, byte: file.size } });
      img.onerror = () => setPesan("Foto tidak bisa dibaca. Coba file lain.");
      img.src = pembaca.result;
    };
    pembaca.readAsDataURL(file);
  };

  // Atur ulang foto yang sudah ada (klik foto profil).
  const aturFotoLama = () => {
    if (!profil.foto) return inputFoto.current?.click();
    setAturFoto({ sumber: profil.foto, info: { nama: "Foto profil saat ini", byte: Math.round(((profil.foto.length - profil.foto.indexOf(",") - 1) * 3) / 4) } });
  };

  // Fungsi: simpan foto profil hasil atur.
  const simpanFoto = (foto, bingkai) => {
    const baru = simpanProfil(email, { foto, bingkai });
    setProfil(baru);
    setPengguna(ambilSesi());
    setAturFoto(null);
    setPesan("Foto profil berhasil disimpan.");
  };

  // Fungsi: hapus foto profil.
  const hapusFoto = () => {
    if (!profil.foto) return setPesan("Belum ada foto profil.");
    setProfil(simpanProfil(email, { foto: "" }));
    setPengguna(ambilSesi());
    setPesan("Foto profil dihapus.");
  };

  // ===== Preferensi =====
  const adaUbahTampilan = ["bahasa", "wilayah", "tema"].some((k) => tampilan[k] !== tampilanTersimpan[k]);
  // Fungsi: simpan bahasa, wilayah & tema.
  const simpanTampilan = () => {
    const baru = { bahasa: tampilan.bahasa, wilayah: tampilan.wilayah, tema: tampilan.tema };
    tulis(KUNCI_PREF, { ...baca(KUNCI_PREF, {}), ...baru });
    const gantiBahasa = tampilan.bahasa !== tampilanTersimpan.bahasa;
    setTampilanTersimpan({ ...tampilan });
    terapkanTema(tampilan.tema, { halus: true });
    if (gantiBahasa) {
      setPesan(`Menerapkan ${namaBahasa(tampilan.bahasa)}…`);
      setTimeout(() => terapkanBahasa(tampilan.bahasa, { muatUlang: true }), 700);
    } else setPesan("Pengaturan bahasa, wilayah, dan tema berhasil disimpan.");
  };


  // ===== Pembayaran =====


  // ===== Voucher =====
  const semuaVoucher = [
    ...voucher.map((v) => ({ kode: v.kode, judul: v.judul, isi: v.isi })),
    { kode: "DIMIBARU20", judul: "Potongan 20%", isi: "Kupon sambutan untuk pengguna baru. Berlaku untuk semua menu Dimi." },
  ];
  // Voucher khusus member: hadiah naik level, hasil tukar poin, dan kupon level.
  const vMember = Object.entries(voucherMember(email)).map(([kode, a]) => ({ kode, isi: a.label, sekali: a.sekali }));
  // Fungsi: pakai voucher.
  const pakaiVoucher = (kode) => {
    const lama = klaim[0];
    setKlaim([kode]);
    tulis(kunciKlaim(), [kode]);
    const ket = kodeRahasia[kode] || "kupon member";
    setPesan(lama ? `${lama} dilepas. Sekarang memakai ${kode} (${ket}).` : `Kupon ${kode} aktif (${ket}). Otomatis terpasang di keranjang.`);
  };
  // Fungsi: lepas voucher yang sedang dipakai.
  const lepasVoucher = () => {
    setPesan(`Kupon ${klaim[0]} dilepas.`);
    setKlaim([]);
    tulis(kunciKlaim(), []);
  };

  // ===== Keamanan =====

  // ===== Keluar & hapus akun =====
  const keluarAkun = () => {
    keluar();
    navigate("/", { replace: true });
  };

  // Bagian: foto profil (atau huruf depan nama bila belum ada foto).
  const avatar = (besar) => (
    <span translate="no" className={`pa__avatar${besar ? " pa__avatar--besar" : ""}${rapikanBingkai(profil.bingkai) === "tanpa" ? " pa__avatar--polos" : ""}`}>
      {profil.foto ? <img src={profil.foto} alt={`Foto ${profil.nama}`} /> : profil.nama[0]?.toUpperCase()}
    </span>
  );

  return (
    <div className="beranda pa beranda--login">
      {/* Header atas: logo, menu Beranda/Produk/Promo/Pesanan, kolom cari, keranjang, lonceng, akun */}
      <HeaderDimi aktif="" pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={perluMasuk} onPesan={setPesan} />

      <main className="pa__wadah">
        {/* Muncul hanya kalau: !["pembayaran", "keamanan", "bantuan"].includes(aktif) */}
        {!["pembayaran", "keamanan", "bantuan"].includes(aktif) && (
        <div className="pa__judul-baris">
          <div>
            {/* Judul besar halaman */}
            <h1>{miring(JUDUL_TAB[aktif].judul)}</h1>
            <p>{miring(JUDUL_TAB[aktif].sub)}</p>
          </div>
        </div>
        )}

        <div className="pa__isi">
          {/* ===== Kiri ===== */}
          <aside className="pa__kiri">
            {/* Bagian halaman "Member", gaya: .pa__kartu */}
            <section className="pa__kartu pa__ringkas">
              <span className="pa__ringkas-foto">{avatar(false)}<i title="Email terverifikasi"><Ikon nama="cek" /></i></span>
              <div className="notranslate" translate="no">
                {/* Judul bagian (isinya: miring(profil.nama)) */}
                <h2>{miring(profil.nama)}</h2><p>{profil.email}</p>
                <span className={`pa__lencana-member pa__lencana-member--${infoMember(TERKUMPUL).kini.id}`}><Ikon nama="bintang" />Anggota Dimi {infoMember(TERKUMPUL).kini.nama}</span>
              </div>
            </section>

            <MenuAkun aktif={aktif} jumlahAlamat={alamat.length} titikNotif={jumlahBelumDibaca(email) > 0} jumlahKupon={JUMLAH_KUPON}
              onKeluar={keluarAkun} onPilih={(id) => (id === "alamat" || id === "notifikasi" ? navigate(`/${id}`) : pilihTab(id))} />

          </aside>

          {/* ===== Kanan ===== */}
          <div className="pa__kanan">
            {/* ----- Profil ----- */}
            {aktif === "profil" && (
            <section className="pa__kartu pa__bagian" id="pa-profil">
              <div className="pa__kepala">
                <div><h2>Informasi profil</h2><p>Data ini dipakai untuk konfirmasi pesanan dan kabar lewat WhatsApp.</p></div>
                <Ikon nama="orang" />
              </div>

              <div className="pa__foto">
                {/* Tombol (isinya: avatar(true)), saat diklik: jalankan aturFotoLama, gaya: .pa__foto-klik */}
                <button type="button" className="pa__foto-klik" onClick={aturFotoLama} title={profil.foto ? "Atur posisi & ukuran foto" : "Pilih foto profil"}>
                  {avatar(true)}<span className="pa__foto-pensil"><Ikon nama={profil.foto ? "pensil" : "kamera"} /></span>
                </button>
                <div>
                  <div className="pa__foto-tombol">
                    {/* Tombol "Ubah Foto", saat diklik: jalankan click, gaya: .pa__tombol-putih */}
                    <button type="button" className="pa__tombol-putih" onClick={() => inputFoto.current?.click()}><Ikon nama="kamera" />Ubah Foto</button>
                    {/* Tombol "Hapus Foto", saat diklik: hapus foto profil, gaya: .pa__tautan */}
                    <button type="button" className="pa__tautan" onClick={hapusFoto}>Hapus Foto</button>
                  </div>
                  <small>Maksimal ukuran 2MB. Format file: JPG, PNG, atau WEBP resolusi jernih.</small>
                  {/* Kolom isian, isinya disimpan saat diketik */}
                  <input ref={inputFoto} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pilihFoto} />
                </div>
              </div>

              <form onSubmit={simpanDataProfil} noValidate>
                <div className="pa__dua">
                  {/* Label isian "Nama Lengkap", gaya: .pa__isian */}
                  <label className="pa__isian">
                    <span>Nama Lengkap</span>
                    {/* Kolom isian, isinya disimpan saat diketik, gaya: .galatProfil.nama */}
                    <input value={form.nama} autoComplete="name" className={galatProfil.nama ? "galat" : ""} onChange={(e) => ubahForm("nama", e.target.value)} />
                    {/* Muncul hanya kalau: galatProfil.nama */}
                    {galatProfil.nama && <small className="pa__galat">{miring(galatProfil.nama)}</small>}
                  </label>
                  {/* Label isian "Surel" (surel = email), gaya: .pa__isian */}
                  <label className="pa__isian">
                    <span>Surel <em className="pa__terverifikasi"><Ikon nama="lencana" />Terverifikasi</em></span>
                    {/* Kolom isian */}
                    <input value={profil.email} readOnly title="Email akun tidak bisa diubah" />
                  </label>
                  {/* Label isian "Nomor WhatsApp", gaya: .pa__isian */}
                  <label className="pa__isian">
                    <span>Nomor WhatsApp <small>Dipakai untuk kabar pesanan</small></span>
                    <span className="pa__ikon-isian">
                      <Ikon nama="telepon" />
                      {/* Kolom isian (contoh isian: "0812-3456-7890"), isinya disimpan saat diketik, gaya: .galatProfil.whatsapp */}
                      <input value={form.whatsapp} inputMode="tel" placeholder="0812-3456-7890" autoComplete="tel"
                        className={galatProfil.whatsapp ? "galat" : ""} onChange={(e) => ubahForm("whatsapp", e.target.value)} />
                    </span>
                    {/* Muncul hanya kalau: galatProfil.whatsapp */}
                    {galatProfil.whatsapp && <small className="pa__galat">{galatProfil.whatsapp}</small>}
                  </label>
                  {/* Label isian "Tanggal Lahir", gaya: .pa__isian */}
                  <label className="pa__isian">
                    <span>Tanggal Lahir</span>
                    <span className="pa__ikon-isian">
                      <Ikon nama="kalender" />
                      {/* Kolom isian, isinya disimpan saat diketik, gaya: .galatProfil.lahir */}
                      <input type="date" value={form.lahir} max={new Date().toISOString().slice(0, 10)}
                        className={galatProfil.lahir ? "galat" : ""} onChange={(e) => ubahForm("lahir", e.target.value)} />
                    </span>
                    {/* Muncul hanya kalau: galatProfil.lahir */}
                    {galatProfil.lahir && <small className="pa__galat">{galatProfil.lahir}</small>}
                  </label>
                </div>
                <div className="pa__aksi">
                  {/* Muncul hanya kalau: adaUbahProfil */}
                  {adaUbahProfil && <small className="pa__belum">Ada perubahan yang belum disimpan</small>}
                  <button type="button" className="pa__batal" disabled={!adaUbahProfil} onClick={batalProfil}>Batalkan</button>
                  {/* Tombol "Simpan Perubahan", gaya: .pa__tombol */}
                  <button type="submit" className="pa__tombol" disabled={!adaUbahProfil}><Ikon nama="cek" />Simpan Perubahan</button>
                </div>
              </form>
            </section>
            )}


            {/* ----- Anggota Dimi (bagian dari Profil, tanpa halaman baru) ----- */}
            {aktif === "profil" && (() => {
              const m = infoMember(TERKUMPUL);
              const iKini = LEVEL_MEMBER.findIndex((l) => l.id === m.kini.id);
              return (
              <section className="pa__kartu pa__bagian pa__member" id="pa-member">
                <div className="pa__kepala">
                  <div><h2>Anggota Member</h2><p>Kumpulkan Skor Kukus dari setiap pesanan, tukar jadi kupon, dan naik level untuk keuntungan lebih.</p></div>
                  <Ikon nama="lencana" />
                </div>
                <div className={`pa__member-kartu pa__member-kartu--${m.kini.id}`}>
                  <div className="pa__member-atas">
                    <span><Ikon nama="bintang" />Anggota Dimi {m.kini.nama}</span>
                    <small translate="no">{nomorMember(email)}</small>
                  </div>
                  <strong className="notranslate" translate="no">{miring(profil.nama)}</strong>
                  <div className="pa__member-bawah">
                    <div><small>Saldo Skor</small><b>{POIN.toLocaleString("id-ID")}</b></div>
                    <div><small>Total Terkumpul</small><b>{TERKUMPUL.toLocaleString("id-ID")}</b></div>
                    <div><small>Member sejak</small><b>{new Date(member.sejak).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</b></div>
                  </div>
                </div>
                <div className="pa__member-progres">
                  <div className="pa__member-progres-teks">
                    <span>{m.lanjut ? <>Menuju <b>{m.lanjut.nama}</b></> : <b>Level tertinggi</b>}</span>
                    <small>{m.lanjut ? `${(m.lanjut.min - TERKUMPUL).toLocaleString("id-ID")} skor terkumpul lagi` : "Terima kasih sudah setia!"}</small>
                  </div>
                  <div className="pa__poin-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={m.persen}><span style={{ width: `${m.persen}%` }} /></div>
                  {/* Daftar bernomor, gaya: .pa__member-level */}
                  <ol className="pa__member-level">
                    {/* Diulang untuk setiap isi LEVEL_MEMBER (satu tampilan per l) */}
                    {LEVEL_MEMBER.map((l) => (
                      <li key={l.id} className={TERKUMPUL >= l.min ? (l.id === m.kini.id ? "kini" : "lewat") : ""}>
                        <i />{l.nama}<small>{l.min.toLocaleString("id-ID")}+</small>
                      </li>
                    ))}
                  </ol>
                  <p className="pa__member-catatan">Level dihitung dari <b>total skor terkumpul</b>, jadi tidak turun walau skor ditukar jadi kupon.</p>
                </div>

                <div className="pa__member-untung">
                  {/* Judul kecil "Keuntunganmu sebagai Member" */}
                  <h3>Keuntunganmu sebagai Anggota Dimi {m.kini.nama}</h3>
                  {/* Diulang untuk setiap isi LEVEL_MEMBER.slice(0, iKini + 1) (satu tampilan per l) */}
                  {LEVEL_MEMBER.slice(0, iKini + 1).map((l, k) => (
                    <div key={l.id} className={`pa__untung-grup${k === iKini ? " pa__untung-grup--kini" : ""}`}>
                      <small>{k === 0 ? "Keuntungan Perunggu" : `Tambahan dari ${l.nama}`}{k === iKini && k > 0 ? " · baru" : ""}</small>
                      {/* Daftar */}
                      <ul>{l.untung.map((u) => <li key={u}><Ikon nama="cekBulat" />{u}</li>)}</ul>
                    </div>
                  ))}
                  <p className="pa__member-aturan"><Ikon nama="info" /><span>{POIN_PER_RIBU} skor tiap Rp 1.000 (maks. {POIN_MAKS_TRANSAKSI.toLocaleString("id-ID")} skor dasar per transaksi){m.kini.cashback ? <>, ditambah <b>cashback {m.kini.cashback}% skor</b></> : null}. Skor masuk otomatis setelah pesanan selesai diambil.</span></p>
                  {/* Muncul hanya kalau: m.lanjut */}
                  {m.lanjut && (
                    <div className="pa__untung-lanjut">
                      <small><Ikon nama="hadiah" />Yuk, tingkatkan levelmu ke Anggota Dimi {m.lanjut.nama}!</small>
                      <p>Tinggal <b>{(m.lanjut.min - TERKUMPUL).toLocaleString("id-ID")} skor</b> lagi untuk membuka keuntungan yang lebih seru. Terus belanja dan tulis ulasan, ya!</p>
                    </div>
                  )}
                </div>

                <div className="pa__cara">
                  {/* Judul kecil "Cara pakai Anggota Member" */}
                  <h3>Cara pakai Anggota Member</h3>
                  {/* Daftar bernomor "Belanja" */}
                  <ol>
                    <li><span><Ikon nama="keranjang" /></span><div><b>Belanja</b><small>Pesan dan ambil di toko seperti biasa.</small></div></li>
                    <li><span><Ikon nama="bintang" /></span><div><b>Kumpulkan</b><small>Skor masuk otomatis setelah pesanan diambil.</small></div></li>
                    <li><span><Ikon nama="tiket" /></span><div><b>Hemat</b><small>Tukar skor jadi kupon, lalu pakai di keranjang.</small></div></li>
                  </ol>
                  {/* Tombol ikon tiket, saat diklik: pindah ke halaman /pengaturan#voucher, gaya: .pa__tombol */}
                  <button type="button" className="pa__tombol pa__tombol--kecil" onClick={() => navigate("/pengaturan#voucher")}><Ikon nama="tiket" />Tukar Skor &amp; Lihat Kupon</button>
                </div>

                <details className="pa__semua-level">
                  <summary>Lihat keuntungan semua level</summary>
                  <div className="pa__semua-level-isi">
                    {/* Diulang untuk setiap isi LEVEL_MEMBER (satu tampilan per l) */}
                    {LEVEL_MEMBER.map((l, k) => (
                      <div key={l.id} className={`pa__level-kartu pa__level-kartu--${l.id}${l.id === m.kini.id ? " pa__level-kartu--kini" : ""}`}>
                        <strong><i aria-hidden="true" />{l.nama}{l.id === m.kini.id && <span className="pa__level-kamu">Level kamu</span>}</strong>
                        <small>{k === 0 ? "Otomatis setelah daftar & masuk" : `${l.min.toLocaleString("id-ID")} skor terkumpul`}</small>
                        {/* Muncul hanya kalau: k > 0 */}
                        {k > 0 && <em>Semua keuntungan {LEVEL_MEMBER[k - 1].nama}, ditambah:</em>}
                        <ul>{l.untung.map((u) => <li key={u}>{u}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                </details>
              </section>
              );
            })()}

            {/* ----- Preferensi ----- */}
            {aktif === "profil" && (
            <section className="pa__kartu pa__bagian" id="pa-preferensi">
              <div className="pa__kepala">
                <div><h2>Bahasa, Wilayah &amp; Tema</h2><p>Atur bahasa website, dapur pengirim, dan warna tampilan.</p></div>
                <Ikon nama="globe" />
              </div>
              <div className="pa__dua">
                <div className="pa__isian">
                  <span>Pilihan Bahasa</span>
                  <PilihBawah label="Pilihan Bahasa" notranslate nilai={tampilan.bahasa}
                    onPilih={(v) => setTampilan((t) => ({ ...t, bahasa: v }))}
                    grup={[{ isi: BAHASA_UTAMA.map((b) => ({ nilai: b.kode, nama: b.nama })) }]} />
                  <small className="catatan-uang" translate="no">
                    Mata uang: <b>{mataUangAktif(tampilan.bahasa).kode}</b>
                    {mataUangAktif(tampilan.bahasa).kode !== "IDR" && <> · {sumberKurs()} · pembayaran tetap dalam Rupiah</>}
                  </small>
                </div>
                <div className="pa__isian">
                  <span>Wilayah Layanan Pre-Order</span>
                  <PilihBawah label="Wilayah Layanan Pre-Order" nilai={tampilan.wilayah}
                    onPilih={(v) => setTampilan((t) => ({ ...t, wilayah: v }))}
                    grup={[{ isi: WILAYAH.map((w) => ({ nilai: w, nama: w })) }]} />
                </div>
              </div>
              <span className="pa__label-tema">Tema Tampilan</span>
              <div className="pa__dua" role="radiogroup" aria-label="Tema tampilan">
                {TEMA.map((t) => (
                  <label key={t.id} className={`pa__tema${tampilan.tema === t.id ? " pa__tema--aktif" : ""}`}>
                    <input type="radio" name="tema" checked={tampilan.tema === t.id} onChange={() => setTampilan((x) => ({ ...x, tema: t.id }))} />
                    <Ikon nama={t.ikon} />
                    <span><strong>{miring(t.judul)}</strong><small>{miring(t.sub)}</small></span>
                  </label>
                ))}
              </div>
              <div className="pa__aksi">
                {adaUbahTampilan && <small className="pa__belum">Ada perubahan yang belum disimpan</small>}
                <button type="button" className="pa__batal" disabled={!adaUbahTampilan} onClick={() => setTampilan({ ...tampilanTersimpan })}>Batalkan</button>
                <button type="button" className="pa__tombol" disabled={!adaUbahTampilan} onClick={simpanTampilan}>
                  <Ikon nama="cek" />{adaUbahTampilan ? "Simpan Pengaturan" : "Tersimpan"}
                </button>
              </div>
            </section>
            )}


            {/* ----- Pembayaran ----- */}
            {aktif === "pembayaran" && <MetodeBayar email={email} profil={profil} setPesan={setPesan} />}

            {/* ----- Keamanan ----- */}
            {aktif === "keamanan" && (
              <KeamananAkun email={email} setPesan={setPesan} />
            )}

            {/* ----- Voucher & poin ----- */}
            {aktif === "voucher" && (
            <section className="pa__kartu pa__bagian" id="pa-voucher">
              <div className="pa__kepala">
                <div><h2>Kupon &amp; skor</h2><p>Pakai 1 kupon untuk pesanan berikutnya dan kumpulkan Skor Kukus dari setiap pesanan.</p></div>
                <Ikon nama="tiket" />
              </div>
              <div className="pa__poin">
                <div><small>Saldo Skor Kukus</small><strong>{POIN.toLocaleString("id-ID")} Skor</strong></div>
                <p><Ikon nama="hadiah" />Anggota Dimi {infoMember(TERKUMPUL).kini.nama} · total terkumpul {TERKUMPUL.toLocaleString("id-ID")} skor. Tukar skor jadi kupon di bawah ini.</p>
              </div>

              <h3 className="pa__sub-judul">Tukar skor jadi kupon</h3>
              <div className="pa__tukar">
                {tukarTersedia(TERKUMPUL).map((x) => {
                  const lv = LEVEL_MEMBER.find((l) => l.id === x.level);
                  const cukup = POIN >= x.poin;
                  return (
                    <div key={x.id} className={`pa__tukar-kartu${x.boleh ? "" : " pa__tukar-kartu--kunci"}`}>
                      <b>Rp {x.nilai.toLocaleString("id-ID")}</b>
                      <small>{x.poin.toLocaleString("id-ID")} skor</small>
                      <em>{x.level === "perunggu" ? "Semua anggota" : `Anggota Dimi ${lv.nama} ke atas`}</em>
                      {/* Tombol, saat diklik: tukar poin member dengan hadiah */}
                      <button type="button" disabled={!x.boleh || !cukup} onClick={() => tukar(x.id)}>
                        {!x.boleh ? `Khusus ${lv.nama}` : cukup ? "Tukar" : `Kurang ${(x.poin - POIN).toLocaleString("id-ID")}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              {vMember.length > 0 && <>
                <h3 className="pa__sub-judul">Kupon member kamu</h3>
                <div className="pa__voucher">
                  {vMember.map((v) => {
                    const dipakai = klaim.includes(v.kode);
                    return (
                      <div key={v.kode} className={`pa__voucher-kartu pa__voucher-kartu--member${dipakai ? " pa__voucher-kartu--aktif" : ""}`}>
                        <div><strong>{v.sekali ? "KUPON MEMBER · SEKALI PAKAI" : "KUPON LEVEL · BISA DIPAKAI BERULANG"}</strong><code className="notranslate" translate="no">{v.kode}</code><small>{miring(v.isi)}</small></div>
                        {dipakai
                          ? <button type="button" className="pa__batal" onClick={lepasVoucher}>Lepas</button>
                          : <button type="button" className="pa__tombol pa__tombol--kecil" onClick={() => pakaiVoucher(v.kode)}>Pakai</button>}
                      </div>
                    );
                  })}
                </div>
              </>}

              <h3 className="pa__sub-judul">Promo Dimi</h3>
              <div className="pa__voucher">
                {semuaVoucher.map((v) => {
                  const dipakai = klaim.includes(v.kode);
                  return (
                    <div key={v.kode} className={`pa__voucher-kartu${dipakai ? " pa__voucher-kartu--aktif" : ""}`}>
                      <div><strong>{miring(v.judul)}</strong><code className="notranslate" translate="no">{v.kode}</code><small>{miring(v.isi)}</small></div>
                      {dipakai
                        ? <button type="button" className="pa__batal" onClick={lepasVoucher}>Lepas</button>
                        : <button type="button" className="pa__tombol pa__tombol--kecil" onClick={() => pakaiVoucher(v.kode)}>Pakai</button>}
                    </div>
                  );
                })}
              </div>
              <Link to="/promo" className="pa__tautan pa__oranye">Lihat semua promo hari ini <Ikon nama="kanan" /></Link>

              <h3 className="pa__sub-judul">Riwayat skor</h3>
              {(member.riwayat || []).length ? (
                <ul className="pa__riwayat-poin">
                  {member.riwayat.map((r) => (
                    <li key={`${r.waktu}-${r.ket}`}>
                      <span><b>{r.ket}</b><small>{new Date(r.waktu).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></span>
                      <strong className={r.jumlah < 0 ? "pa__poin-keluar" : "pa__poin-masuk"}>{r.jumlah > 0 ? "+" : ""}{r.jumlah.toLocaleString("id-ID")}</strong>
                    </li>
                  ))}
                </ul>
              ) : <p className="pa__kosong-poin">Belum ada skor. Skor masuk setelah pesanan selesai diambil, atau +{POIN_ULASAN} skor saat menulis ulasan menu yang sudah dibeli.</p>}
            </section>
            )}

            {/* ----- Bantuan ----- */}
            {aktif === "bantuan" && <BantuanAkun profil={profil} setPesan={setPesan} />}

          </div>
        </div>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}



      {aturFoto && (
        <AturFoto sumber={aturFoto.sumber} info={aturFoto.info} bingkaiAwal={profil.bingkai} huruf={profil.nama[0]?.toUpperCase()}
          onBatal={() => setAturFoto(null)} onSimpan={simpanFoto} />
      )}
    </div>
  );
}
