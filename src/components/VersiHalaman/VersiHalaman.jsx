import { Fragment, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ambilModePresentasi, aturModePresentasi } from "../../utils/akunDemo.js";
import "./VersiHalaman.css";

// ===== Versi halaman untuk presentasi =====
// <VersiHalaman mode="login">  → halaman tampil seperti SUDAH LOGIN (pakai akun asli, atau akun contoh demo@dimi.id)
// <VersiHalaman mode="tamu">   → halaman tampil seperti BELOM LOGIN
// Mode dipasang sebelum halaman digambar, lalu tetap berlaku saat pindah halaman.
// siapkan (opsional): fungsi untuk menyiapkan data contoh, misalnya pesanan aktif untuk halaman Pesanan.

export default function VersiHalaman({ mode, siapkan, children }) {
  if (ambilModePresentasi() !== mode) aturModePresentasiDiam(mode);
  // Data contoh yang dibutuhkan halaman (misalnya pesanan aktif) dibuat dulu bila belum ada.
  if (mode === "login" && siapkan) siapkan();
  // key = mode → halaman dibuat ulang saat berpindah versi, jadi tidak membawa data versi sebelumnya.
  return <Fragment key={mode}>{children}</Fragment>;
}

/** Pasang mode tanpa memicu render ulang di tengah proses render. */
function aturModePresentasiDiam(mode) {
  try { sessionStorage.setItem("dimi-mode-presentasi", mode); } catch { /* abaikan */ }
  queueMicrotask(() => window.dispatchEvent(new Event("dimi-mode-presentasi")));
}

/** Penanda kecil di pojok kiri bawah selama mode presentasi aktif: ganti versi / matikan. */
export function PenandaPresentasi() {
  const [mode, setMode] = useState(ambilModePresentasi);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const segar = () => setMode(ambilModePresentasi());
    window.addEventListener("dimi-mode-presentasi", segar);
    return () => window.removeEventListener("dimi-mode-presentasi", segar);
  }, []);
  if (!mode) return null;

  const dasar = pathname.replace(/^\/(sudah-login|belom-login)(?=\/|$)/, "") || "/";
  const ganti = () => {
    const baru = mode === "login" ? "tamu" : "login";
    aturModePresentasi(baru);
    navigate(`/${baru === "login" ? "sudah-login" : "belom-login"}${dasar}${search}`, { replace: true });
  };
  const matikan = () => { aturModePresentasi(null); navigate(dasar + search, { replace: true }); };

  return (
    <div className={`vh-penanda vh-penanda--${mode}`} role="status" translate="no">
      <span className="vh-penanda__titik" />
      <b>{mode === "login" ? "Sudah Login" : "Belom Login"}</b>
      <button type="button" onClick={ganti}>Ganti ke {mode === "login" ? "Belom Login" : "Sudah Login"}</button>
      <Link to="/presentasi">Daftar Halaman</Link>
      <button type="button" className="vh-penanda__x" aria-label="Matikan mode presentasi" title="Matikan mode presentasi" onClick={matikan}>×</button>
    </div>
  );
}
