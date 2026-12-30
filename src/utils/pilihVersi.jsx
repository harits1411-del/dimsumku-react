import { ambilSesi } from "./akunDemo.js";

// ===== Pemilih versi halaman =====
// pilihVersi(A, B) → sudah login tampilkan A, belom login tampilkan B.
// Dipakai App.jsx untuk memasangkan halaman dari folder pages/SudahLogin dan pages/BelomLogin.
// Mode presentasi (/sudah-login/..., /belom-login/...) ikut terbaca lewat ambilSesi().
export function pilihVersi(SudahLogin, BelomLogin) {
  function Halaman(props) {
    return ambilSesi() ? <SudahLogin {...props} /> : <BelomLogin {...props} />;
  }
  Halaman.displayName = `Pilih(${SudahLogin.name || "SudahLogin"})`;
  return Halaman;
}
