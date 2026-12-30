// ===== Batas Promo Kilat per akun (versi DEMO, tersimpan di browser) =====
// Aturan: setiap akun boleh membeli menu Promo Kilat MAKSIMAL 2 PORSI (semua menu digabung) per hari.
// Jatah dihitung dari: porsi Promo Kilat yang SUDAH DIBAYAR hari ini + porsi Promo Kilat yang ADA DI KERANJANG.
// Jatah kembali penuh setiap pukul 00:00, bersamaan dengan pergantian menu Promo Kilat.
// Ubah angka batas di BATAS_KILAT di bawah.
import { ambilSesi } from "./akunDemo.js";
import { flashHariIni, kunciHari } from "../pages/Bersama/dataPromo.js";

/** Maksimal porsi Promo Kilat per akun per hari. */
export const BATAS_KILAT = 2;

// Fungsi: nama tempat penyimpanan jumlah porsi Promo Kilat yang sudah dibayar (per akun, per hari).
const kunci = (email, hari) => `dimi-kilat:${String(email || "tamu").toLowerCase()}:${hari}`;

/** Apakah menu ini sedang ikut Promo Kilat hari ini? */
export const ikutKilatHariIni = (nama) => flashHariIni().some((f) => f.nama === nama);

/** Porsi Promo Kilat yang sudah dibayar akun ini hari ini. */
export function kilatTerbayar(email = ambilSesi()?.email, hari = kunciHari()) {
  try { return Number(localStorage.getItem(kunci(email, hari))) || 0; } catch { return 0; }
}

/** Porsi Promo Kilat (hari ini) yang sedang ada di keranjang. */
export const kilatDiKeranjang = (isi, hari = kunciHari()) =>
  (isi || []).filter((i) => i.kilat === hari).reduce((n, i) => n + (i.jumlah || 0), 0);

/** Sisa jatah Promo Kilat akun ini hari ini (0 = habis). */
export function sisaKilat(isi, email = ambilSesi()?.email, hari = kunciHari()) {
  return Math.max(0, BATAS_KILAT - kilatTerbayar(email, hari) - kilatDiKeranjang(isi, hari));
}

/** Dipanggil setelah pembayaran: porsi Promo Kilat yang dibayar dicatat ke jatah akun. */
export function catatKilatTerbayar(item, email = ambilSesi()?.email, hari = kunciHari()) {
  const n = kilatDiKeranjang(item, hari);
  if (!n) return;
  try { localStorage.setItem(kunci(email, hari), String(kilatTerbayar(email, hari) + n)); } catch { /* abaikan */ }
}
