// ===== Menu Favorit versi DEMO =====
// Belum ada server: daftar favorit disimpan di browser (localStorage),
// terpisah untuk setiap akun (berdasarkan email).

// Akun baru mulai dengan favorit KOSONG. Menu masuk ke sini saat pengguna menekan ikon hati.
const AWAL = [];

// "-v2": favorit lama yang tersimpan di browser (berisi 6 menu contoh) tidak dipakai lagi,
// jadi semua akun mulai dari kosong.
const kunci = (email) => `dimi-favorit-v2:${(email || "tamu").toLowerCase()}`;

/** Daftar nama menu favorit milik akun ini (akun baru: kosong). */
export function ambilFavorit(email) {
  try {
    const isi = JSON.parse(localStorage.getItem(kunci(email)));
    if (Array.isArray(isi)) return isi;
  } catch {
    /* abaikan */
  }
  return [...AWAL];
}

export function simpanFavorit(email, daftar) {
  try {
    localStorage.setItem(kunci(email), JSON.stringify(daftar));
  } catch {
    /* abaikan */
  }
  return daftar;
}

/** Tambah / hapus satu menu dari favorit. Mengembalikan daftar baru. */
export function ubahFavorit(email, nama) {
  const daftar = ambilFavorit(email);
  const baru = daftar.includes(nama) ? daftar.filter((n) => n !== nama) : [...daftar, nama];
  return simpanFavorit(email, baru);
}
