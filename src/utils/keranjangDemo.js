import { MENIT_SIAP, cariMenu } from "./pesananDemo.js";
import { fotoPaket, kunciHari } from "../pages/Bersama/dataPromo.js";
import { sisaKilat } from "./promoKilatDemo.js";
import { revisiTeks } from "./revisiTeks.js";
// ===== Keranjang versi DEMO =====
// Belum ada server: isi keranjang disimpan di browser (sessionStorage, hilang saat tab ditutup)
// supaya angka di ikon keranjang & halaman Status Keranjang sama di semua halaman.

const KUNCI = "dimi-keranjang-isi";
const KUNCI_LAMA = "dimi-keranjang";

/** Isi keranjang: [{ id, nama, foto, harga (per porsi), jumlah, opsi, catatan, waktu, kilat?, hargaNormal? }]
 *  kilat = tanggal Promo Kilat (contoh "2026-12-08") kalau menu ini dibeli dengan harga Promo Kilat. */
export function ambilKeranjang() {
  try {
    const isi = JSON.parse(sessionStorage.getItem(KUNCI));
    // Paket bundling yang dulu masuk keranjang tanpa foto: fotonya dilengkapi otomatis.
    if (!Array.isArray(isi)) return [];
    const hari = kunciHari();
    return isi.map((i) => {
      // Foto selalu diambil dari data menu terbaru (kalau foto menu diganti, keranjang ikut berganti).
      let x = { ...i, foto: cariMenu(i.nama)?.foto || fotoPaket(i.nama) || i.foto };
      // Nama pilihan lama berbahasa Inggris (contoh "Chili Oil") ikut diganti ke nama barunya.
      if (x.opsi) x.opsi = revisiTeks(x.opsi);
      // Promo Kilat dari hari sebelumnya sudah berakhir: harga kembali normal.
      if (x.kilat && x.kilat !== hari) {
        const { kilat: _k, hargaNormal, ...sisa } = x;
        x = { ...sisa, harga: hargaNormal ?? x.harga };
      }
      return x;
    });
  } catch {
    return [];
  }
}

function simpan(isi) {
  try {
    sessionStorage.setItem(KUNCI, JSON.stringify(isi));
    sessionStorage.removeItem(KUNCI_LAMA);
  } catch { /* abaikan */ }
  return isi;
}

/** Jumlah semua porsi di keranjang (untuk angka di ikon tas). */
export function jumlahKeranjang() {
  return ambilKeranjang().reduce((n, i) => n + i.jumlah, 0);
}

/**
 * Tambah menu ke keranjang. Menu yang sama (opsi & catatan sama) digabung jumlahnya.
 * item: { nama, foto, harga, opsi?, catatan? }. Mengembalikan jumlah porsi baru.
 */
export function tambahKeranjang(n = 1, item) {
  if (!item) return jumlahKeranjang();
  const isi = ambilKeranjang();
  const opsi = item.opsi || "";
  const catatan = item.catatan || "";
  // Promo Kilat: jumlah dibatasi sisa jatah akun hari ini (maks. 2 porsi, lihat promoKilatDemo.js).
  if (item.kilat) n = Math.min(n, sisaKilat(isi));
  if (n <= 0) return jumlahKeranjang();
  const sama = isi.find((i) => i.nama === item.nama && i.opsi === opsi && i.catatan === catatan && i.harga === item.harga);
  if (sama) {
    sama.jumlah += n;
    sama.waktu = Date.now();
  } else {
    isi.push({
      id: `k-${Date.now()}-${isi.length}`, nama: item.nama, foto: item.foto, harga: item.harga, jumlah: n, opsi, catatan, waktu: Date.now(),
      ...(item.kilat ? { kilat: item.kilat, hargaNormal: item.hargaNormal } : {}),
    });
  }
  simpan(isi);
  return jumlahKeranjang();
}

/** Menu yang terakhir dimasukkan (untuk pesan "Berhasil Ditambahkan"). */
export const terakhirDitambah = () => [...ambilKeranjang()].sort((a, b) => b.waktu - a.waktu)[0] || null;

export function ubahJumlahKeranjang(id, jumlah) {
  const isi = ambilKeranjang();
  return simpan(isi.map((i) => {
    if (i.id !== id) return i;
    // Promo Kilat: tidak boleh melebihi jatah akun hari ini.
    const batas = i.kilat ? i.jumlah + sisaKilat(isi) : 99;
    return { ...i, jumlah: Math.max(1, Math.min(99, batas, jumlah)) };
  }));
}

/** Boleh menambah 1 porsi lagi untuk menu ini di keranjang? (false kalau jatah Promo Kilat habis) */
export const bolehTambahPorsi = (i, isi = ambilKeranjang()) => !i.kilat || sisaKilat(isi) > 0;

export function hapusDariKeranjang(id) {
  return simpan(ambilKeranjang().filter((i) => i.id !== id));
}

/** Ubah catatan untuk dapur pada satu menu. */
export function ubahCatatanKeranjang(id, catatan) {
  return simpan(ambilKeranjang().map((i) => (i.id === id ? { ...i, catatan: catatan.trim().slice(0, 120) } : i)));
}

/** Centang / hapus centang menu yang mau di-checkout (bawaan: tercentang). */
export const dipilih = (i) => i.dipilih !== false;
export function aturPilihKeranjang(id, nilai) {
  return simpan(ambilKeranjang().map((i) => (id === "semua" || i.id === id ? { ...i, dipilih: nilai } : i)));
}

/** Kosongkan seluruh keranjang. */
export function kosongkanKeranjang() {
  return simpan([]);
}

/**
 * Perkiraan siap diambil bila dibayar sekarang. Dimsum diambil dari kukusan sesi yang sedang
 * berjalan, jadi siap MENIT_SIAP menit setelah bayar (sama dengan halaman status pesanan).
 */
export function sesiBerikutnya(kini) {
  const t = new Date(kini + MENIT_SIAP * 60000);
  t.setSeconds(0, 0);
  const j = t.getHours();
  const nama = j < 11 ? "Pagi" : j < 15 ? "Siang" : j < 18 ? "Sore" : "Malam";
  const nomor = Math.max(1, Math.round((j * 60 + t.getMinutes() - 7 * 60) / 30));
  const menit = MENIT_SIAP;
  return { menit, jam: `${String(j).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`, label: `Sesi Kukus ${nama} #${String(nomor).padStart(2, "0")}` };
}

