import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ambilNotif, ambilPrefNotif, notifTampil, sedangBisu, simpanNotif, waktuLalu } from "../../utils/notifDemo.js";
import { miring } from "../../utils/miring.jsx";
import "./LoncengNotif.css";

// ===== Lonceng notifikasi di header =====
// Diklik → muncul panel kecil berisi notifikasi (pesanan, pembayaran, promo) TANPA pindah halaman.
// Notifikasi bisa dibuka untuk dibaca lengkap dan ditandai sudah dibaca.

const JALUR = {
  lonceng: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  kukus: <><path d="M4 12h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z" /><path d="M9 4c1 1-1 2 0 3M13 4c1 1-1 2 0 3" /></>,
  truk: <><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></>,
  api: <path d="M12 3c3 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7Z" />,
  perisai: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  cek: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.7L16 10" /></>,
  bisu: <><path d="M6 16V11a6 6 0 0 1 9.5-4.9M18 11v5l1.5 2H9" /><path d="M3 3l18 18" /></>,
  ceklis: <path d="m4 12 4 4L20 6" />,
  keluar: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>,
};
const IKON_JENIS = { kloter: "kukus", kurir: "truk", voucher: "api", ongkir: "truk", siap: "kukus", poin: "api", level: "cek", bayar: "perisai", selesai: "cek", masuk: "perisai", keluar: "keluar" };
const TAB = [
  { id: "semua", label: "Semua" },
  { id: "pesanan", label: "Transaksi" },
  { id: "promo", label: "Promo" },
  { id: "akun", label: "Akun" },
];

function Ikon({ nama }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {JALUR[nama]}
    </svg>
  );
}

/**
 * Tombol lonceng + panel notifikasi.
 * props: pengguna (null = tamu), perluMasuk(alasan, aksi) untuk tamu.
 */
export default function LoncengNotif({ pengguna, perluMasuk }) {
  const email = pengguna?.email;
  const [buka, setBuka] = useState(false);
  const [daftar, setDaftar] = useState(() => (email ? ambilNotif(email) : []));
  const [tab, setTab] = useState("semua");
  const [terbuka, setTerbuka] = useState(null); // id notifikasi yang sedang dibaca lengkap
  const wadah = useRef(null);

  const pref = ambilPrefNotif();
  const senyap = pref.matikanSemua || sedangBisu(pref);
  const tampil = notifTampil(daftar, pref).sort((a, b) => b.waktu - a.waktu);
  const belum = tampil.filter((n) => !n.dibaca).length;
  const isi = tampil.filter((n) => tab === "semua" || n.kategori === tab);

  // Tutup saat klik di luar panel atau tekan Esc.
  useEffect(() => {
    if (!buka) return;
    const luar = (e) => { if (!wadah.current?.contains(e.target)) setBuka(false); };
    const esc = (e) => e.key === "Escape" && setBuka(false);
    document.addEventListener("pointerdown", luar);
    window.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", luar); window.removeEventListener("keydown", esc); };
  }, [buka]);

  const alihkan = () => {
    if (!pengguna) return perluMasuk("Untuk melihat notifikasi,", () => {});
    if (!buka) { setDaftar(ambilNotif(email)); setTerbuka(null); }
    setBuka(!buka);
  };

  const simpan = (baru) => { setDaftar(baru); simpanNotif(email, baru); };
  const bacaSatu = (n) => {
    setTerbuka(terbuka === n.id ? null : n.id);
    if (!n.dibaca) simpan(daftar.map((x) => (x.id === n.id ? { ...x, dibaca: true } : x)));
  };
  const bacaSemua = () => simpan(daftar.map((x) => ({ ...x, dibaca: true })));

  return (
    <div className="lonceng" ref={wadah}>
      <button type="button" className="beranda__bulat" aria-label={belum ? `Notifikasi, ${belum} belum dibaca` : "Notifikasi"}
        aria-expanded={buka} aria-haspopup="dialog" onClick={alihkan}>
        <Ikon nama="lonceng" />
        {pengguna && !senyap && belum > 0 && <span className="beranda__titik-merah" aria-hidden="true" />}
      </button>

      {buka && (
        <div className="lonceng__panel" role="dialog" aria-label="Notifikasi">
          <div className="lonceng__kepala">
            <div><b>Notifikasi</b>{belum > 0 && <em>{belum} baru</em>}</div>
            <button type="button" disabled={!belum} onClick={bacaSemua}><Ikon nama="ceklis" />Tandai semua dibaca</button>
          </div>

          <div className="lonceng__tab" role="tablist">
            {TAB.map((t) => {
              const n = tampil.filter((x) => (t.id === "semua" || x.kategori === t.id) && !x.dibaca).length;
              return (
                <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "aktif" : ""}
                  onClick={() => { setTab(t.id); setTerbuka(null); }}>
                  {t.label}{n > 0 && <i>{n}</i>}
                </button>
              );
            })}
          </div>

          {senyap && (
            <p className="lonceng__senyap"><Ikon nama="bisu" />{pref.matikanSemua ? "Semua notifikasi sedang dimatikan." : "Notifikasi sedang dibisukan sementara."}</p>
          )}

          <ul className="lonceng__daftar">
            {isi.map((n) => {
              const lengkap = terbuka === n.id;
              return (
                <li key={n.id}>
                  <button type="button" className={`lonceng__item${n.dibaca ? "" : " lonceng__item--baru"}${lengkap ? " lonceng__item--buka" : ""}`}
                    aria-expanded={lengkap} onClick={() => bacaSatu(n)}>
                    <span className={`lonceng__ikon lonceng__ikon--${n.kategori === "promo" ? "promo" : n.jenis === "bayar" || n.jenis === "selesai" || n.jenis === "masuk" ? "hijau" : n.jenis === "keluar" ? "abu" : "oranye"}`}>
                      <Ikon nama={IKON_JENIS[n.jenis] || "lonceng"} />
                    </span>
                    <span className="lonceng__teks">
                      <small>{n.label}{n.kode && ` • #${n.kode}`} • {waktuLalu(n.waktu)}</small>
                      <b>{miring(n.judul)}</b>
                      <span className={lengkap ? "" : "lonceng__ringkas"}>{miring(n.isi)}</span>
                      {lengkap && n.kodeVoucher && <span className="lonceng__kode">Kode: <b>{n.kodeVoucher}</b></span>}
                      {lengkap && n.item && <span className="lonceng__kode">{n.item.join(", ")}</span>}
                      {lengkap && n.status && <span className="lonceng__kode">Status: {miring(n.status)}</span>}
                    </span>
                    {!n.dibaca && <i className="lonceng__titik" aria-label="Belum dibaca" />}
                  </button>
                </li>
              );
            })}
            {!isi.length && <li className="lonceng__kosong">Belum ada notifikasi di sini.</li>}
          </ul>

          <Link to="/notifikasi" className="lonceng__semua" onClick={() => setBuka(false)}>Buka Pusat Notifikasi</Link>
        </div>
      )}
    </div>
  );
}
