// ===== Bagian bersama Beranda =====
// Dipakai oleh HalamanBerandaSudahLogin.jsx, HalamanBerandaBelomLogin.jsx,
// dan halaman lain (Keranjang, Produk, Promo, dll.).
// ----- Isi file ini -----
// • Ikon garis & jendela "Masuk dulu, yuk!" (AjakanMasuk). Dipakai hampir semua halaman.
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { MENIT_SIAP } from "../../utils/pesananDemo.js";

// Fakta singkat tentang cara Dimi bekerja (tanpa klaim yang tidak bisa dibuktikan).
export const keunggulan = [
  { ikon: "perisai", judul: "Halal", isi: "Ayam dan udang." },
  { ikon: "kukus", judul: "Dikukus saat dipesan", isi: "Bukan stok yang dihangatkan berjam-jam." },
  { ikon: "jam", judul: `Siap ±${MENIT_SIAP} menit`, isi: "Dihitung sejak pembayaran berhasil." },
  { ikon: "garpu", judul: "Ambil di Sengkaling", isi: "Dapur Sengkaling, buka 07.00–22.00." },
];

/** Ikon garis sederhana. */
export function Ikon({ nama }) {
  const jalur = {
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    kado: <><rect x="3" y="8" width="18" height="13" rx="1.5" /><path d="M3 12h18M12 8v13M12 8S10.5 3 8 4s-1 4 4 4M12 8s1.5-5 4-4 1 4-4 4" /></>,
    cari: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    tas: <><path d="M5 8h14l-1 13H6Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    keranjang: <><path d="M3 4h2l2.5 11h10L20 7H6.2" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /><path d="M12 9v4M10 11h4" /></>,
    jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    daun: <><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15" /><path d="M5 19 13 11" /></>,
    panah: <path d="M5 12h14M13 6l6 6-6 6" />,
    persen: <><path d="m19 5-14 14" /><circle cx="7" cy="7" r="2" /><circle cx="17" cy="17" r="2" /></>,
    bintang: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    perisai: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    garpu: <><path d="m4 4 16 16" /><path d="M20 4 9 15M5 19l-1 1" /><path d="M15 3c2 0 6 4 6 6l-3 3-6-6Z" /></>,
    kukus: <><path d="M4 13h16a8 8 0 0 1-16 0Z" /><path d="M9 4c0 1.5 1 1.5 1 3M14 4c0 1.5 1 1.5 1 3" /></>,
    motor: <><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M9 17h6l-2-7h-3M15 7h3l2 5" /></>,
    kiri: <path d="m14 7-5 5 5 5" />,
    kanan: <path d="m10 7 5 5-5 5" />,
    orang: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    lonceng: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
    hati: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
    keluar: <><path d="M10 4H5v16h5" /><path d="M14 8l4 4-4 4M18 12H9" /></>,
    masuk: <><path d="M14 4h5v16h-5" /><path d="M10 8l4 4-4 4M14 12H4" /></>,
    gerigi: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>,
    gembok: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  };
  return (
    <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {jalur[nama]}
    </svg>
  );
}

/** Jendela ajakan masuk/daftar untuk pengunjung yang belum login. */
export function AjakanMasuk({ alasan, onTutup }) {
  const navigate = useNavigate();
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => {
    // Fungsi: tekan tombol Esc untuk menutup jendela.
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onTutup]);

  return createPortal(
    <div className="ajakan-latar" onClick={onTutup}>
      <div className="ajakan" role="dialog" aria-modal="true" aria-labelledby="ajakan-judul"
        onClick={(e) => e.stopPropagation()}>
        <span className="ajakan__ikon"><Ikon nama="gembok" /></span>
        <h2 id="ajakan-judul">Masuk dulu, yuk!</h2>
        <p>{alasan} kamu perlu masuk atau daftar akun Dimi terlebih dahulu.</p>
        <button type="button" className="ajakan__utama" onClick={() => navigate("/masuk")}>
          Masuk ke Akun
        </button>
        <button type="button" className="ajakan__kedua" onClick={() => navigate("/daftar")}>
          Daftar Akun Baru — Hemat 20%
        </button>
        <button type="button" className="ajakan__nanti" onClick={onTutup}>Nanti saja, lihat menu dulu</button>
      </div>
    </div>,
    document.body
  );
}
