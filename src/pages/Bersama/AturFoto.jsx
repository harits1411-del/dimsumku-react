// ----- Isi file ini -----
// • Jendela atur foto profil (zoom, geser). Foto profil selalu memakai bingkai oranye. Dipakai di Pengaturan versi sudah login.

import { useEffect, useRef, useState } from "react";
import { Ikon, Jendela } from "../SudahLogin/HalamanPengaturanSudahLogin.jsx";

import { miring } from "../../utils/miring.jsx";
// ===== Jendela "Atur Foto Profil" =====
// Setelah memilih foto: geser posisi, atur ukuran (zoom),
// lihat perkiraan ukuran file, lalu "Simpan Perubahan" langsung menyimpan foto.

// Pilihan "Bingkai Oranye / Tanpa Bingkai" sudah dihapus: foto profil SELALU berbingkai oranye.
// Fungsi: kembalikan bingkai yang dipakai (selalu "oranye", juga untuk akun lama yang dulu memilih "tanpa").
export const rapikanBingkai = () => "oranye";

const SISI = 260; // ukuran lingkaran potong di layar (px)
const KELUARAN = 320; // ukuran foto yang disimpan (px)
const ZOOM_MAKS = 4;

// Fungsi: ubah ukuran file jadi KB.
const kb = (byte) => (byte >= 1024 * 1024 ? `${(byte / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(byte / 1024))} KB`);
// Fungsi: hitung ukuran foto (byte).
const byteDataUrl = (url) => Math.round(((url.length - url.indexOf(",") - 1) * 3) / 4);

// Bagian: jendela atur foto.
export default function AturFoto({ sumber, info, bingkaiAwal, huruf, onBatal, onSimpan }) {
  const [gambar, setGambar] = useState(null); // {img, w, h}
  // Data: besar perbesaran foto.
  const [zoom, setZoom] = useState(1);
  // Data: posisi geser foto.
  const [geser, setGeser] = useState({ x: 0, y: 0 });
  // Data: bingkai foto (selalu oranye).
  const bingkai = rapikanBingkai(bingkaiAwal);
  // Data: hasil foto setelah diatur.
  const [hasil, setHasil] = useState("");
  const tarik = useRef(null);

  // Otomatis: dijalankan saat halaman dibuka atau saat data di [ ... ] berubah.
  useEffect(() => {
    const img = new Image();
    img.onload = () => setGambar({ img, w: img.naturalWidth, h: img.naturalHeight });
    img.src = sumber;
  }, [sumber]);

  // Skala dasar: sisi terpendek foto pas mengisi lingkaran.
  const dasar = gambar ? SISI / Math.min(gambar.w, gambar.h) : 1;
  const skala = dasar * zoom;
  const lebar = gambar ? gambar.w * skala : SISI;
  const tinggi = gambar ? gambar.h * skala : SISI;

  // Foto tidak boleh digeser sampai ada bagian lingkaran yang kosong.
  const batasi = (p, z = zoom) => {
    if (!gambar) return p;
    // Hitungan: data slide hero yang sedang tampil.
    const s = dasar * z;
    const bx = Math.max(0, (gambar.w * s - SISI) / 2);
    const by = Math.max(0, (gambar.h * s - SISI) / 2);
    return { x: Math.min(bx, Math.max(-bx, p.x)), y: Math.min(by, Math.max(-by, p.y)) };
  };

  // Fungsi: ubah perbesaran.
  const ubahZoom = (z) => {
    const baru = Math.min(ZOOM_MAKS, Math.max(1, z));
    setZoom(baru);
    setGeser((p) => batasi(p, baru));
  };

  // Gambar hasil potongan (dipakai untuk ikon bingkai & perkiraan ukuran file).
  useEffect(() => {
    if (!gambar) return;
    const t = setTimeout(() => {
      const kanvas = document.createElement("canvas");
      kanvas.width = KELUARAN; kanvas.height = KELUARAN;
      const ctx = kanvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, KELUARAN, KELUARAN);
      const sisiAsli = SISI / skala;
      const sx = gambar.w / 2 + (-SISI / 2 - geser.x) / skala;
      const sy = gambar.h / 2 + (-SISI / 2 - geser.y) / skala;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(gambar.img, sx, sy, sisiAsli, sisiAsli, 0, 0, KELUARAN, KELUARAN);
      setHasil(kanvas.toDataURL("image/jpeg", 0.86));
    }, 120);
    return () => clearTimeout(t);
  }, [gambar, skala, geser]);

  // Fungsi: mulai geser foto dengan mouse.
  const mulaiTarik = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    tarik.current = { x: e.clientX, y: e.clientY, awal: geser };
  };
  // Fungsi: saat foto digeser.
  const saatTarik = (e) => {
    if (!tarik.current) return;
    const t = tarik.current;
    setGeser(batasi({ x: t.awal.x + e.clientX - t.x, y: t.awal.y + e.clientY - t.y }));
  };
  // Fungsi: selesai geser foto.
  const selesaiTarik = () => { tarik.current = null; };
  // Fungsi: geser foto dengan tombol panah.
  const geserKeyboard = (e) => {
    const langkah = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!langkah) return;
    e.preventDefault();
    setGeser((p) => batasi({ x: p.x + langkah[0], y: p.y + langkah[1] }));
  };

  // Fungsi: kembalikan posisi foto.
  const ulang = () => { setZoom(1); setGeser({ x: 0, y: 0 }); };
  const persen = Math.round(zoom * 100);
  const terlaluKecil = gambar && Math.min(gambar.w, gambar.h) / zoom < 160;

  return (
    <Jendela judul="Atur Foto Profil" ikon="kamera" onTutup={onBatal}>
      {/* Kotak, gaya: .pf */}
      <div className="pf">
        {/* Kotak, gaya: .pf__kiri */}
        <div className="pf__kiri">
          {/* Kotak */}
          <div className={`pf__potong pf__potong--${bingkai}`} tabIndex={0} aria-label="Geser foto. Gunakan tombol panah untuk memindahkan."
            onPointerDown={mulaiTarik} onPointerMove={saatTarik} onPointerUp={selesaiTarik} onPointerCancel={selesaiTarik}
            onWheel={(e) => ubahZoom(zoom - e.deltaY * 0.0015)} onKeyDown={geserKeyboard}>
            {/* Muncul hanya kalau: gambar */}
            {gambar && (
              <img src={sumber} alt="Pratinjau foto profil" draggable={false}
                style={{ width: lebar, height: tinggi, transform: `translate(calc(-50% + ${geser.x}px), calc(-50% + ${geser.y}px))` }} />
            )}
            <span className="pf__lingkar" aria-hidden="true" />
          </div>
          <p className="pf__petunjuk"><Ikon nama="geser" />Geser foto untuk mengatur posisi</p>

          <div className="pf__zoom">
            {/* Tombol ikon kurangi (-), saat diklik: ubah perbesaran */}
            <button type="button" aria-label="Perkecil" onClick={() => ubahZoom(zoom - 0.2)} disabled={zoom <= 1}><Ikon nama="minus" /></button>
            {/* Kolom isian, isinya disimpan saat diketik */}
            <input type="range" min="1" max={ZOOM_MAKS} step="0.01" value={zoom} aria-label="Ukuran foto"
              onChange={(e) => ubahZoom(parseFloat(e.target.value))}
              style={{ "--isi": `${((zoom - 1) / (ZOOM_MAKS - 1)) * 100}%` }} />
            {/* Tombol ikon tambah (+), saat diklik: ubah perbesaran */}
            <button type="button" aria-label="Perbesar" onClick={() => ubahZoom(zoom + 0.2)} disabled={zoom >= ZOOM_MAKS}><Ikon nama="plus" /></button>
            <b>{persen}%</b>
          </div>
          {/* Tombol, saat diklik: kembalikan posisi foto, gaya: .pf__ulang */}
          <button type="button" className="pf__ulang" onClick={ulang} disabled={zoom === 1 && !geser.x && !geser.y}>Atur ulang posisi &amp; ukuran</button>
        </div>

        <div className="pf__kanan">
          <h3>Ukuran foto</h3>
          {/* Daftar rincian (label & nilai) "File asli", gaya: .pf__ukuran */}
          <dl className="pf__ukuran">
            <div><dt>File asli</dt><dd title={info.nama}>{miring(info.nama)}</dd></div>
            <div><dt>Ukuran asli</dt><dd>{gambar ? `${gambar.w} × ${gambar.h} px` : "…"} • {kb(info.byte)}</dd></div>
            <div><dt>Akan disimpan</dt><dd className="pf__hijau">{KELUARAN} × {KELUARAN} px • {hasil ? kb(byteDataUrl(hasil)) : "…"}</dd></div>
          </dl>
          {/* Muncul hanya kalau: terlaluKecil */}
          {terlaluKecil && <p className="pf__peringatan"><Ikon nama="peringatan" />Foto diperbesar terlalu jauh, hasilnya bisa pecah/buram.</p>}
        </div>
      </div>

      <div className="pa__aksi pf__aksi">
        {/* Tombol "Batalkan", saat diklik: jalankan onBatal, gaya: .pa__batal */}
        <button type="button" className="pa__batal" onClick={onBatal}>Batalkan</button>
        {/* Tombol "Simpan Perubahan", saat diklik: jalankan onSimpan, gaya: .pa__tombol */}
        <button type="button" className="pa__tombol" disabled={!hasil} onClick={() => onSimpan(hasil, bingkai)}>
          <Ikon nama="cek" />Simpan Perubahan
        </button>
      </div>
    </Jendela>
  );
}
