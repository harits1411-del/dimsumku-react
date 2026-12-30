import { useEffect, useState } from "react";
import "./FotoUlasan.css";

// ===== Foto di ulasan pembeli =====
// <FotoUlasan foto={[...]} />  → deretan foto kecil, diklik jadi besar (lightbox).
// <PilihFotoUlasan foto={[]} onUbah={fn} /> → tombol tambah foto di form tulis ulasan.

export const MAKS_FOTO = 3;

/** Perkecil foto ke maks 640 px (JPEG) supaya muat disimpan di browser. */
export function kecilkanFoto(berkas) {
  return new Promise((selesai, gagal) => {
    if (!berkas.type.startsWith("image/")) return gagal(new Error("Berkas harus berupa gambar."));
    if (berkas.size > 10 * 1024 * 1024) return gagal(new Error("Ukuran foto maksimal 10 MB."));
    const url = URL.createObjectURL(berkas);
    const img = new Image();
    img.onload = () => {
      const skala = Math.min(1, 640 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * skala);
      c.height = Math.round(img.height * skala);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      selesai(c.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); gagal(new Error("Foto tidak bisa dibaca.")); };
    img.src = url;
  });
}

/** Lightbox: lihat foto besar, geser kiri/kanan, Esc untuk tutup. */
export function LihatFoto({ foto, awal = 0, judul, onTutup }) {
  const [i, setI] = useState(awal);
  useEffect(() => {
    const tombol = (e) => {
      if (e.key === "Escape") onTutup();
      if (e.key === "ArrowRight") setI((x) => (x + 1) % foto.length);
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + foto.length) % foto.length);
    };
    window.addEventListener("keydown", tombol);
    return () => window.removeEventListener("keydown", tombol);
  }, [foto.length, onTutup]);

  return (
    <div className="fu__layar" role="dialog" aria-modal="true" aria-label="Foto ulasan" onClick={onTutup}>
      <figure className="fu__besar" onClick={(e) => e.stopPropagation()}>
        <img src={foto[i]} alt={`Foto ulasan ${i + 1}`} />
        <figcaption>{judul && <b>{judul}</b>}<span>{i + 1} / {foto.length}</span></figcaption>
        {foto.length > 1 && (
          <>
            <button type="button" className="fu__geser fu__geser--kiri" aria-label="Foto sebelumnya" onClick={() => setI((i - 1 + foto.length) % foto.length)}>‹</button>
            <button type="button" className="fu__geser fu__geser--kanan" aria-label="Foto berikutnya" onClick={() => setI((i + 1) % foto.length)}>›</button>
          </>
        )}
        <button type="button" className="fu__tutup" aria-label="Tutup" onClick={onTutup}>×</button>
      </figure>
    </div>
  );
}

/** Deretan foto kecil di kartu ulasan. */
export default function FotoUlasan({ foto, judul, kecil = false, maks = 4 }) {
  const [buka, setBuka] = useState(-1);
  if (!foto?.length) return null;
  const tampil = foto.slice(0, maks);
  const sisa = foto.length - tampil.length;
  return (
    <>
      <div className={`fu__deret${kecil ? " fu__deret--kecil" : ""}`}>
        {tampil.map((f, i) => (
          <button key={i} type="button" className="fu__mini" aria-label={`Lihat foto ${i + 1}`} onClick={() => setBuka(i)}>
            <img src={f} alt="" loading="lazy" />
            {sisa > 0 && i === tampil.length - 1 && <span>+{sisa}</span>}
          </button>
        ))}
      </div>
      {buka >= 0 && <LihatFoto foto={foto} awal={buka} judul={judul} onTutup={() => setBuka(-1)} />}
    </>
  );
}

/** Tombol tambah foto (maks 3) + pratinjau kecil dengan tombol hapus. */
export function PilihFotoUlasan({ foto, onUbah, onGalat }) {
  const pilih = async (e) => {
    const berkas = [...e.target.files].slice(0, MAKS_FOTO - foto.length);
    e.target.value = "";
    try {
      const baru = await Promise.all(berkas.map(kecilkanFoto));
      onUbah([...foto, ...baru]);
    } catch (err) {
      onGalat?.(err.message);
    }
  };
  return (
    <div className="fu__pilih">
      {foto.map((f, i) => (
        <span key={i} className="fu__mini fu__mini--pilih">
          <img src={f} alt={`Foto ${i + 1}`} />
          <button type="button" aria-label={`Hapus foto ${i + 1}`} onClick={() => onUbah(foto.filter((_, j) => j !== i))}>×</button>
        </span>
      ))}
      {foto.length < MAKS_FOTO && (
        <label className="fu__tambah">
          <input type="file" accept="image/*" multiple onChange={pilih} />
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 8h3l2-2.5h6L17 8h3v11H4Z" /><circle cx="12" cy="13" r="3.5" />
          </svg>
          <span>Tambah Foto</span>
          <small>{foto.length}/{MAKS_FOTO}</small>
        </label>
      )}
    </div>
  );
}
