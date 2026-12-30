// ----- Isi file ini -----
// • Mode HP (/hp): website ditampilkan di dalam bingkai HP untuk presentasi di laptop.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanModeHp.css.

import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./HalamanModeHp.css";

// ===== Mode HP untuk presentasi di laptop =====
// Buka /hp → website Dimi tampil di dalam bingkai HP (ukuran layar HP sungguhan),
// tetap bisa diklik, digulir, dan berpindah halaman seperti di HP.

const PERANGKAT = [
  { id: "iphone", nama: "iPhone 14", w: 390, h: 844 },
  { id: "android", nama: "Samsung Galaxy S20", w: 360, h: 800 },
  { id: "kecil", nama: "HP Layar Kecil", w: 375, h: 667 },
];

// Bagian: halaman bingkai HP.
export default function HalamanModeHp() {
  const navigate = useNavigate();
  const [cari] = useSearchParams();
  // Data: jenis HP yang dipilih (ukuran layar).
  const [hp, setHp] = useState(PERANGKAT[0]);
  // Data: halaman yang dibuka di dalam bingkai HP.
  const [jalur, setJalur] = useState(cari.get("halaman") || "/beranda");
  // Data: besar kecil bingkai supaya muat di layar.
  const [skala, setSkala] = useState(1);
  const bingkai = useRef(null);

  // Bingkai HP diperkecil otomatis supaya muat di layar laptop.
  useEffect(() => {
    // Fungsi: hitung ulang ukuran (bingkai / jam).
    const atur = () => setSkala(Math.min(1, (window.innerHeight - 110) / (hp.h + 28), (window.innerWidth - 40) / (hp.w + 28)));
    atur();
    window.addEventListener("resize", atur);
    return () => window.removeEventListener("resize", atur);
  }, [hp]);

  // Esc = keluar dari Mode HP (juga saat kursor sedang di dalam layar HP).
  const keluar = () => navigate(jalur.startsWith("/hp") ? "/" : jalur);
  const keluarRef = useRef(keluar);
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => { keluarRef.current = keluar; });
  // Otomatis: pasang tombol keyboard (misalnya Esc untuk menutup).
  useEffect(() => {
    // Fungsi: tekan tombol Esc untuk menutup jendela.
    const esc = (e) => e.key === "Escape" && keluarRef.current();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  // Fungsi: pasang tombol Esc untuk keluar dari mode HP.
  const pasangEsc = () => {
    try {
      bingkai.current.contentWindow.addEventListener("keydown", (e) => {
        // Esc di dalam HP hanya keluar bila tidak sedang menutup jendela pop-up di website.
        if (e.key === "Escape" && !bingkai.current.contentDocument.querySelector("[role=dialog], .pa-jendela, .kw")) keluarRef.current();
      });
    } catch { /* abaikan */ }
  };

  // Data: jam di status bar HP.
  const [jam, setJam] = useState("");
  // Otomatis: diulang setiap 30 detik (misalnya hitung mundur / ganti slide).
  useEffect(() => {
    // Fungsi: hitung ulang ukuran (bingkai / jam).
    const atur = () => setJam(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }));
    atur();
    const t = setInterval(atur, 30000);
    return () => clearInterval(t);
  }, []);
  const STATUS = 34;

  // Alamat halaman di dalam HP ikut ditampilkan di atas.
  useEffect(() => {
    const t = setInterval(() => {
      try {
        const lok = bingkai.current?.contentWindow?.location;
        if (lok) setJalur(lok.pathname + lok.hash);
      } catch { /* abaikan */ }
    }, 500);
    return () => clearInterval(t);
  }, []);

  // Fungsi: pindah halaman di dalam bingkai HP.
  const ke = (j) => { try { bingkai.current.contentWindow.location.href = j; } catch { /* abaikan */ } };

  return (
    <main className="mhp">
      {/* Bagian atas (header) "Mode HP", gaya: .mhp__atas */}
      <header className="mhp__atas">
        {/* Kotak "Mode HP", gaya: .mhp__judul */}
        <div className="mhp__judul"><b>Mode HP</b><span>Pratinjau tampilan website Dimi di layar HP</span></div>
        {/* Kotak "Keluar Mode HP (Esc", gaya: .mhp__kontrol */}
        <div className="mhp__kontrol">
          {/* Tombol */}
          <button type="button" onClick={() => { try { bingkai.current.contentWindow.history.back(); } catch { /* abaikan */ } }} aria-label="Kembali">←</button>
          {/* Tombol "Beranda", saat diklik: pindah halaman di dalam bingkai HP */}
          <button type="button" onClick={() => ke("/beranda")}>Beranda</button>
          {/* Tombol */}
          <button type="button" onClick={() => { try { bingkai.current.contentWindow.location.reload(); } catch { /* abaikan */ } }} aria-label="Muat ulang">⟳</button>
          {/* Pilihan dropdown, isinya disimpan saat diketik */}
          <select value={hp.id} onChange={(e) => setHp(PERANGKAT.find((p) => p.id === e.target.value))} aria-label="Pilih jenis HP">
            {/* Diulang untuk setiap isi PERANGKAT (satu tampilan per p) */}
            {PERANGKAT.map((p) => <option key={p.id} value={p.id}>{p.nama} ({p.w}×{p.h})</option>)}
          </select>
          {/* Tombol "Keluar Mode HP (Esc", saat diklik: jalankan keluar, gaya: .mhp__keluar */}
          <button type="button" className="mhp__keluar" onClick={keluar}>Keluar Mode HP (Esc)</button>
        </div>
      </header>

      <div className="mhp__panggung">
        {/* Wadah seukuran HP setelah diperkecil, supaya posisinya tetap di tengah layar. */}
        <div style={{ width: (hp.w + 28) * skala, height: (hp.h + 28) * skala }}>
          {/* Kotak, gaya: .mhp__hp */}
          <div className="mhp__hp" style={{ width: hp.w + 28, height: hp.h + 28, transform: `scale(${skala})` }}>
            {/* Kotak, gaya: .mhp__layar */}
            <div className="mhp__layar" style={{ width: hp.w, height: hp.h }}>
              <div className="mhp__status" style={{ height: STATUS }}>
                <b>{jam}</b><span className="mhp__poni" aria-hidden="true" /><i aria-hidden="true">▂▄▆ 5G ▮</i>
              </div>
              <iframe ref={bingkai} title="Website Dimi di layar HP" src={cari.get("halaman") || "/beranda"}
                onLoad={pasangEsc} style={{ width: hp.w, height: hp.h - STATUS }} />
            </div>
          </div>
        </div>
      </div>
      <p className="mhp__alamat">{jalur}</p>
    </main>
  );
}
