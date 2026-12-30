import { useEffect, useState } from "react";
import "./LaciMenuAkun.css";

const KUNCI = "dimi-menu-akun-buka";
const awal = () => { try { return sessionStorage.getItem(KUNCI) === "1"; } catch { return false; } };

/**
 * Tombol "Menu Akun" (desktop): menampilkan / menyembunyikan sidebar akun di kolom kiri.
 * Saat terbuka, sidebar ada di samping kiri seperti biasa dan isi halaman bergeser ke kanan.
 * Pilihan buka/tutup diingat selama tab browser masih terbuka, jadi tetap sama saat pindah menu.
 */
export default function LaciMenuAkun() {
  const [buka, setBuka] = useState(awal);

  useEffect(() => {
    document.body.classList.toggle("menu-akun-buka", buka);
    try { sessionStorage.setItem(KUNCI, buka ? "1" : "0"); } catch { /* abaikan */ }
  }, [buka]);

  // Lepas class saat halaman akun ditinggalkan.
  useEffect(() => () => document.body.classList.remove("menu-akun-buka"), []);

  return (
    <button type="button" className="laci-akun__tombol" aria-expanded={buka}
      aria-label={buka ? "Sembunyikan menu akun" : "Tampilkan menu akun"} onClick={() => setBuka((b) => !b)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {buka ? <path d="M15 6l-6 6 6 6" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
      </svg>
      {buka ? "Sembunyikan Menu" : "Menu Akun"}
    </button>
  );
}
