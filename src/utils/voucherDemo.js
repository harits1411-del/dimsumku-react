import { ambilSesi } from "./akunDemo.js";
import { pakaiVoucherMember, voucherMember } from "./memberDemo.js";
// ===== Aturan voucher (demo) — dipakai halaman Keranjang Belanja =====
// Kode & syarat sama dengan yang tertulis di halaman Promo.

/** Voucher yang diklaim disimpan PER AKUN (tamu punya tempat sendiri), jadi akun baru mulai tanpa voucher. */
export function kunciKlaim() {
  const email = ambilSesi()?.email?.trim().toLowerCase() || "tamu";
  return `dimi-kupon-diklaim:${email}`;
}
/** (Lama) batas bebas ongkir. Sekarang semua pesanan diambil di toko, jadi tidak ada ongkir. */
export const BATAS_ONGKIR = 50000;

export const ATURAN_VOUCHER = {
  DIMIKUKUS25: { label: "Potongan 25% (maks. Rp 20.000), min. belanja Rp 50.000", min: 50000, hitung: (s) => Math.min(20000, Math.round(s * 0.25)) },
  AMBILHEMAT: { label: "Potongan Rp 5.000 untuk ambil di toko, min. belanja Rp 35.000", min: 35000, hitung: () => 5000 },
  PLATTERSERU: { label: "Potongan 15% tanpa minimal belanja", min: 0, hitung: (s) => Math.round(s * 0.15) },
  DIMIBARU20: { label: "Potongan 20% pengguna baru (maks. Rp 25.000)", min: 0, hitung: (s) => Math.min(25000, Math.round(s * 0.2)) },
};

/** Semua voucher yang bisa dipakai akun ini: promo umum + voucher member (hadiah, tukar poin, kupon level). */
export function semuaVoucher() {
  const email = ambilSesi()?.email;
  return { ...ATURAN_VOUCHER, ...(email ? voucherMember(email) : {}) };
}
export const aturanVoucher = (kode) => semuaVoucher()[kode];

export function voucherDiklaim() {
  try {
    const k = JSON.parse(localStorage.getItem(kunciKlaim()));
    return Array.isArray(k) && aturanVoucher(k[0]) ? k[0] : "";
  } catch { return ""; }
}

/** Setelah bayar: voucher sekali-pakai (hadiah / tukar poin) ditandai terpakai. */
export function selesaikanVoucher(kode) {
  const email = ambilSesi()?.email;
  if (email && kode) pakaiVoucherMember(email, kode);
}

export function simpanVoucher(kode) {
  try { localStorage.setItem(kunciKlaim(), JSON.stringify(kode ? [kode] : [])); } catch { /* abaikan */ }
}

/** Hitung potongan. Mengembalikan { potongan, gratisOngkir, kurang } (kurang = belanja yang masih dibutuhkan). */
export function hitungVoucher(kode, subtotal, _ongkir) {
  const a = aturanVoucher(kode);
  if (!a) return { potongan: 0, gratisOngkir: false, kurang: 0 };
  if (subtotal < a.min) return { potongan: 0, gratisOngkir: false, kurang: a.min - subtotal };
  if (a.ongkir) return { potongan: 0, gratisOngkir: true, kurang: 0 };
  return { potongan: Math.min(subtotal, a.hitung(subtotal)), gratisOngkir: false, kurang: 0 };
}
