import { useEffect, useState } from "react";
import "./IntroDimi.css";

// ===== Animasi pembuka sebelum halaman Selamat Datang =====
// Terinspirasi gaya poster: latar oranye, kukusan dilihat dari atas, daun tropis, nama besar, pita melengkung.
// Tampil sekali per sesi browser (tidak mengganggu kalau pengunjung bolak-balik), dan bisa dilewati.

const KUNCI = "dimi-intro-tampil";
const DURASI = 3600; // ms sampai animasi selesai

const sudahTampil = () => {
  try { return sessionStorage.getItem(KUNCI) === "1"; } catch { return false; }
};
const tandai = () => {
  try { sessionStorage.setItem(KUNCI, "1"); } catch { /* abaikan */ }
};
const kurangiGerak = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Pelepah daun tropis (digambar sendiri). */
function Pelepah() {
  const helai = [];
  for (let i = 1; i <= 16; i++) {
    const t = i / 17, x = t * 100, y = -Math.sin(t * Math.PI) * 6, p = 26 * Math.sin(t * Math.PI) * 0.9 + 4;
    for (const s of [-1, 1]) {
      helai.push(<path key={`${i}${s}`} d={`M${x} ${y} Q${x + p * 0.15} ${y + s * p * 0.6} ${x + p * 0.55} ${y + s * p} Q${x + p * 0.5} ${y + s * p * 0.45} ${x + 3} ${y}Z`} />);
    }
  }
  return (
    <svg viewBox="-2 -32 120 64" aria-hidden="true">
      <path d="M0 0 Q50 -12 100 0" strokeWidth="1.6" fill="none" className="intro__tangkai" />
      {helai}
    </svg>
  );
}

/** Kukusan bambu dilihat dari atas, berisi dimsum. */
function Kukusan() {
  const isi = [[0, 0], [-34, -20], [34, -20], [-34, 22], [34, 22], [0, -40], [0, 42]];
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden="true">
      <circle r="104" fill="#c98a45" />
      <circle r="96" fill="#e3b06c" />
      <circle r="90" fill="none" stroke="#b7783a" strokeWidth="3" strokeDasharray="10 6" />
      <circle r="84" fill="#f6e3bf" />
      {isi.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><g className="intro__dimsum" style={{ "--i": i }}>
          <circle r="17" fill="#fbf1dc" stroke="#e9d4ad" strokeWidth="1.5" />
          {[0, 60, 120, 180, 240, 300].map((r) => <path key={r} d="M0 0 L0 -15" stroke="#e7cfa3" strokeWidth="1.4" transform={`rotate(${r})`} />)}
          <circle r="5.5" fill="#f0782a" />
        </g></g>
      ))}
    </svg>
  );
}

export default function IntroDimi() {
  const [tampil, setTampil] = useState(() => !sudahTampil() && !kurangiGerak());
  const [keluar, setKeluar] = useState(false);

  useEffect(() => {
    if (!tampil) return;
    tandai();
    document.body.style.overflow = "hidden";
    const t1 = setTimeout(() => setKeluar(true), DURASI - 700);
    const t2 = setTimeout(() => setTampil(false), DURASI);
    const esc = (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") lewati(); };
    window.addEventListener("keydown", esc);
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [tampil]);

  function lewati() {
    setKeluar(true);
    setTimeout(() => setTampil(false), 600);
  }

  if (!tampil) return null;

  return (
    <div className={`intro${keluar ? " intro--keluar" : ""}`} role="presentation" onClick={lewati}>
      <div className="intro__daun" aria-hidden="true">
        {[{ x: -8, y: -10, r: 35 }, { x: 70, y: -16, r: 145 }, { x: 82, y: 58, r: 210 }, { x: -12, y: 60, r: -30 }, { x: 34, y: 86, r: -80 }, { x: 40, y: -22, r: 100 }].map((d, i) => (
          <span key={i} style={{ left: `${d.x}%`, top: `${d.y}%`, "--r": `${d.r}deg`, "--i": i }}><Pelepah /></span>
        ))}
      </div>

      <div className="intro__tengah">
        <div className="intro__kukusan">
          <Kukusan />
          <span className="intro__uap intro__uap--1" /><span className="intro__uap intro__uap--2" /><span className="intro__uap intro__uap--3" />
        </div>
        <h1 className="intro__judul" aria-label="Dimi">
          {"DIMI".split("").map((h, i) => <span key={i} style={{ "--i": i }}>{h}</span>)}
        </h1>
        <svg className="intro__pita" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-40 120 C 260 20, 420 360, 760 230 S 1240 40, 1640 260" />
        </svg>
        <p className="intro__sub">dimsum hangat setiap hari</p>
      </div>

      <button type="button" className="intro__lewati" onClick={(e) => { e.stopPropagation(); lewati(); }}>Lewati</button>
    </div>
  );
}
