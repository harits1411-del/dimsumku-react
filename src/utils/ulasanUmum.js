// ===== Ulasan umum: gabungan ulasan pembeli dari SEMUA menu Dimi =====
// Dipakai bagian "Ulasan Pembeli Terverifikasi" di Detail Produk dan halaman /ulasan.
import { menu } from "../pages/Bersama/dataMenu.js";
import { ambilDetail, slug } from "../pages/Bersama/dataDetail.js";

const ulasanSaya = (s) => {
  try { return JSON.parse(localStorage.getItem(`dimi-ulasan-saya:${s}`)) || []; } catch { return []; }
};

// Urutan waktu contoh → angka supaya bisa diurutkan "terbaru".
const umurHari = (w = "") => {
  if (/baru/i.test(w)) return 0;
  const n = parseInt(w, 10) || 1;
  if (/hari/.test(w)) return n;
  if (/minggu/.test(w)) return n * 7;
  if (/bulan/.test(w)) return n * 30;
  return 99;
};

/** Semua ulasan dari semua menu, masing-masing ditandai nama & foto menunya. */
export function semuaUlasanUmum() {
  const hasil = [];
  const sudah = new Set();
  for (const m of menu) {
    const s = slug(m.nama);
    const d = ambilDetail(s);
    if (!d) continue;
    const produk = { nama: d.nama, slug: s, foto: d.foto, rating: d.rating };
    for (const u of ulasanSaya(s)) hasil.push({ ...u, saya: true, produk });
    // Foto contoh dari pembeli: ulasan pertama 2 foto, ulasan ketiga 1 foto (dari galeri menu itu).
    const g = (d.galeri || []).map((x) => x.foto).filter(Boolean);
    d.ulasanProduk.forEach((u, i) => {
      const foto = u.foto || (i === 0 ? g.slice(0, 2) : i === 2 && u.bintang >= 4 ? g.slice(2, 3) : []);
      hasil.push({ ...u, foto, produk });
    });
    // Ulasan contoh per kategori dipakai beberapa menu: tampilkan sekali saja, di menu pertama.
    for (const u of d.ulasanPembeli || []) {
      const k = `${u.nama}|${u.isi}`;
      if (sudah.has(k)) continue;
      sudah.add(k);
      const waktu = (u.info || "").split("•")[1]?.trim() || "1 minggu lalu";
      hasil.push({ nama: u.nama, bintang: /Verified|Terverifikasi/.test(u.info || "") ? 4 : 5, waktu, isi: u.isi, produk });
    }
  }
  return hasil
    .map((u, i) => ({ ...u, id: `${u.produk.slug}-${u.nama}-${i}`, umur: umurHari(u.waktu), urutan: i }))
    .sort((a, b) => a.umur - b.umur || a.urutan - b.urutan);
}

/** Daftar menu yang punya ulasan (untuk tombol saring). */
export const menuBerulasan = (daftar) => [...new Map(daftar.map((u) => [u.produk.slug, u.produk])).values()];

/** Ringkasan rating dari daftar ulasan: rata-rata, total, jumlah per bintang (5★→1★). */
export function ringkasRating(daftar) {
  const jumlah = [5, 4, 3, 2, 1].map((b) => daftar.filter((u) => u.bintang === b).length);
  const total = daftar.length;
  const rata = total ? daftar.reduce((t, u) => t + u.bintang, 0) / total : 0;
  return { total, jumlah, rata, teks: rata.toFixed(1), persen: jumlah.map((j) => (total ? Math.round((j / total) * 100) : 0)) };
}

/** Rating satu menu (slug atau nama) — dihitung dari ulasan yang sama dengan halaman /ulasan. */
export function ratingMenu(kunci) {
  const s = slug(kunci);
  return ringkasRating(semuaUlasanUmum().filter((u) => u.produk.slug === s));
}
