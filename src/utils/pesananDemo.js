// ===== Pesanan versi DEMO =====
// Belum ada server: pesanan disimpan di browser (localStorage) per akun.
// Pesanan baru dibuat saat pembeli menekan "Lanjut ke Pembayaran" di Keranjang Belanja,
// jadi halaman Pesanan Saya KOSONG sampai pembeli benar-benar memesan.
//
// Aturan yang disepakati:
// 1. Ganti menu hanya bisa SELAMA DAPUR BELUM MEMPROSES.
// 2. Pembeli MENGAJUKAN dulu, dapur yang menyetujui / menolak.
// 3. Pilihan menu: HARGA SAMA (gratis) atau LEBIH MAHAL (bayar selisih QRIS).
//    Menu yang lebih murah tidak ditampilkan (supaya tidak perlu refund).
// 4. Ganti menu hanya boleh SEKALI (setelah disetujui, terkunci).

import { menu } from "../pages/Bersama/dataMenu.js";
import { revisiTeks } from "./revisiTeks.js";
import { fotoPaket } from "../pages/Bersama/dataPromo.js";
import { ambilSesi } from "./akunDemo.js";
import { ambilNotif, simpanNotif } from "./notifDemo.js";

const emailSesi = () => (ambilSesi()?.email || "tamu").toLowerCase();
const KUNCI = () => `dimi-pesanan:${emailSesi()}`;
const KUNCI_RIWAYAT = () => `dimi-riwayat-pesanan:${emailSesi()}`;
/** Setelah sekian menit sejak dibuat, pesanan dianggap sudah diambil & selesai. */
export const MENIT_SELESAI = 25; // siap menit ke-5, lalu disimpan hangat di kasir 20 menit
export const BATAS_MENIT = 2; // 2 menit pertama: dimsum diambil dari kukusan sesi & dikemas (masih bisa ganti menu)
export const ONGKIR = 0; // semua pesanan diambil di toko: tanpa ongkir

/** Semua menu yang bisa dipesan (menu Beranda + Dimsum Mentai). */
export const daftarMenu = [
  ...menu.map((m) => ({ nama: m.nama, harga: m.harga, satuan: m.satuan, deskripsi: m.deskripsi, foto: m.foto })),
];

export const cariMenu = (nama) => daftarMenu.find((m) => m.nama === nama);

// Fungsi: foto menu di pesanan selalu diambil dari data menu terbaru (kalau foto menu diganti, pesanan lama ikut berganti).
const segarkanFoto = (p) => (p?.item?.length
  ? { ...p, item: p.item.map((i) => ({ ...i, foto: cariMenu(i.nama)?.foto || fotoPaket(i.nama) || i.foto })) }
  : p);

/** Pesanan aktif terakhir, atau null kalau belum pernah memesan. */
export function ambilPesanan() {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI()));
    if (isi?.kode) return segarkanFoto(revisiTeks(isi));
  } catch {
    /* abaikan */
  }
  return null;
}

export function simpanPesanan(p) {
  try {
    localStorage.setItem(KUNCI(), JSON.stringify(p));
  } catch {
    /* abaikan */
  }
}

/** Riwayat pesanan yang sudah selesai (terbaru di depan). */
export function ambilRiwayat() {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI_RIWAYAT()));
    return Array.isArray(isi) ? isi.map(segarkanFoto) : [];
  } catch {
    return [];
  }
}
function simpanRiwayat(d) {
  try { localStorage.setItem(KUNCI_RIWAYAT(), JSON.stringify(d)); } catch { /* abaikan */ }
}

/** Pesanan selesai: sudah ditandai diambil di kasir, atau sudah lewat batas waktunya. */
export const sudahSelesai = (p, kini = Date.now()) => !!p.diambil || kini - p.dibuat >= MENIT_SELESAI * 60000;

/** Semua pesanan yang sudah selesai (riwayat + pesanan terakhir bila sudah diambil). Dipakai untuk Poin Kukus. */
export function daftarSelesai(kini = Date.now()) {
  const aktif = ambilPesanan();
  return [...(aktif && sudahSelesai(aktif, kini) ? [aktif] : []), ...ambilRiwayat()];
}

/** Menit sejak pesanan dibuat sampai siap diambil di kasir. */
export const MENIT_SIAP = 5; // 2 menit diambil & dikemas dari kukusan sesi berjalan + 3 menit dikukus ulang supaya panas

/**
 * Tahap pesanan saat ini (sama dengan progres di Pesanan Saya):
 * "diproses" (0–2 menit) → "dikukus" (2–5 menit) → "siap" (5–25 menit, disimpan hangat di kasir).
 */
export function tahapPesanan(p, kini = Date.now()) {
  const mulaiKukus = p.dibuat + BATAS_MENIT * 60000;
  const siapPada = p.dibuat + MENIT_SIAP * 60000;
  const batasAmbil = p.dibuat + MENIT_SELESAI * 60000;
  const tahap = kini >= siapPada ? "siap" : kini >= mulaiKukus ? "dikukus" : "diproses";
  return { tahap, mulaiKukus, siapPada, batasAmbil };
}

/** Tandai pesanan sudah diambil di kasir (pesanan lalu pindah ke riwayat "Selesai"). */
export function tandaiDiambil(p) {
  const baru = { ...p, diambil: Date.now() };
  simpanPesanan(baru);
  return baru;
}

/** Khusus demo/presentasi: majukan waktu pesanan supaya langsung masuk tahap tertentu. */
export function lompatTahap(p, tahap) {
  const menit = tahap === "siap" ? MENIT_SIAP : BATAS_MENIT;
  // Waktu asli disimpan di dibuatAsli supaya Poin Kukus tetap dihitung benar.
  const baru = { ...p, dibuatAsli: p.dibuatAsli ?? p.dibuat, dibuat: Math.min(p.dibuat, Date.now() - menit * 60000 - 1000) };
  simpanPesanan(baru);
  return baru;
}

/**
 * Buat pesanan baru dari isi keranjang (dipanggil saat "Lanjut ke Pembayaran").
 * item: [{ nama, jumlah, harga, opsi, catatan, foto }]. Pesanan aktif sebelumnya dipindah ke riwayat.
 */
export function buatPesanan(item, { subtotal, potongan = 0, ongkir = 0, total, voucher = "", bayar = "QRIS", ...lain } = {}) {
  const lama = ambilPesanan();
  if (lama) simpanRiwayat([lama, ...ambilRiwayat()].slice(0, 20));
  const kode = `DIMI-${Math.floor(1000 + Math.random() * 9000)}`;
  const sub = subtotal ?? item.reduce((n, i) => n + i.harga * i.jumlah, 0);
  const baru = {
    kode, menu: item[0].nama, jumlah: item[0].jumlah, item, dibuat: Date.now(), sudahDiganti: false, pengajuan: null,
    subtotal: sub, potongan, ongkir, total: total ?? sub - potongan + ongkir, voucher, bayar, ...lain,
  };
  simpanPesanan(baru);
  // Notifikasi pembayaran masuk ke lonceng.
  const email = ambilSesi()?.email;
  if (email) {
    simpanNotif(email, [{
      id: `bayar-${kode}`, kategori: "pesanan", jenis: "bayar", label: "Pembayaran", kode,
      judul: "Pembayaran Berhasil Dikonfirmasi", waktu: Date.now(), dibaca: false,
      isi: `Pembayaran pesanan #${kode} telah terverifikasi via ${bayar} (demo). Pesanan sudah masuk antrean sesi dapur.`,
      item: item.map((i) => `${i.nama} (${i.jumlah} porsi)`), aksi: "detail",
    }, ...ambilNotif(email)]);
  }
  return baru;
}

/** Mulai ulang demo ganti menu: pesanan baru 1 menu, timer dari awal. */
export function ulangiDemo() {
  const m = cariMenu("Cilok Kuah Pedas") || daftarMenu[0];
  return buatPesanan([{ nama: m.nama, jumlah: 1, harga: m.harga, opsi: "", catatan: "", foto: m.foto }], { ongkir: 0, cara: "ambil" });
}

/** Sisa detik sebelum dapur mulai memasak (0 = sudah diproses). */
export const sisaDetik = (p) =>
  Math.max(0, Math.round((p.dibuat + BATAS_MENIT * 60000 - Date.now()) / 1000));

/** Tambahan waktu (detik) saat pembeli sudah memilih menu pengganti: dapur menunggu keputusannya. Hanya sekali per pesanan. */
export const TAMBAHAN_GANTI = 60;

/**
 * Tahan waktu ganti menu: begitu pembeli memilih menu pengganti, dapur menunggu +1 menit.
 * Seluruh jadwal pesanan (mulai kukus, siap) ikut mundur 1 menit; waktu asli disimpan di dibuatAsli.
 */
export function tahanGanti(p) {
  if (!p || p.ditahan || !bolehGanti(p)) return p;
  const baru = { ...p, ditahan: true, dibuatAsli: p.dibuatAsli ?? p.dibuat, dibuat: p.dibuat + TAMBAHAN_GANTI * 1000 };
  simpanPesanan(baru);
  return baru;
}

/** Apakah pembeli masih boleh mengganti menu? (sebelum dapur memproses, dan baru sekali) */
export const bolehGanti = (p) => Boolean(p) && sisaDetik(p) > 0 && !p.sudahDiganti;

/** Daftar produk di pesanan. Pesanan lama tanpa daftar item dianggap 1 produk. */
export function itemPesanan(p) {
  if (Array.isArray(p?.item) && p.item.length) return p.item;
  const m = cariMenu(p?.menu);
  return [{ nama: m?.nama || p?.menu || "", jumlah: p?.jumlah || 1, harga: m?.harga || 0, foto: m?.foto, opsi: "", catatan: "" }];
}

/**
 * Pilihan pengganti untuk produk ke-i: semua menu lain, dikelompokkan dibanding
 * harga per porsi yang SUDAH DIBAYAR (termasuk topping/opsi).
 */
export function pilihanPengganti(p, i = 0) {
  const it = itemPesanan(p)[i] || itemPesanan(p)[0];
  const harga = it.harga || 0;
  const lain = daftarMenu.filter((m) => m.nama !== it.nama);
  return {
    semua: [...lain].sort((a, b) => a.harga - b.harga),
    sama: lain.filter((m) => m.harga === harga),
    upgrade: lain.filter((m) => m.harga > harga).sort((a, b) => a.harga - b.harga),
    murah: lain.filter((m) => m.harga < harga).sort((a, b) => b.harga - a.harga),
  };
}

/** Pesanan dibayar tunai di kasir? Selisih ganti menu lalu ikut dibayar saat mengambil. */
export const bayarDiTempat = (p) => p.bayar === "COD" || p.bayar === "Tunai di Kasir";

/**
 * Hitung rencana ganti menu. perubahan = { [nomor produk]: "Nama Menu Baru" }.
 * Menu pengganti memakai harga dasar (topping/opsi menu lama tidak ikut).
 * selisih > 0 → bayar kekurangan, < 0 → dana dikembalikan.
 */
export function hitungGanti(p, perubahan = {}) {
  const items = itemPesanan(p);
  const rincian = Object.entries(perubahan)
    .filter(([i, n]) => n && items[+i] && cariMenu(n) && n !== items[+i].nama)
    .map(([i, n]) => {
      const it = items[+i];
      const m = cariMenu(n);
      const jumlah = it.jumlah || 1;
      return {
        i: +i, dari: it.nama, ke: m.nama, jumlah, opsiLama: it.opsi || "",
        hargaLama: it.harga, hargaBaru: m.harga,
        fotoLama: it.foto || cariMenu(it.nama)?.foto, fotoBaru: m.foto,
        selisih: (m.harga - it.harga) * jumlah,
      };
    })
    .sort((a, b) => a.i - b.i);
  const subtotalBaru = items.reduce((n, it, i) => {
    const r = rincian.find((x) => x.i === i);
    return n + (r ? r.hargaBaru : it.harga) * (it.jumlah || 1);
  }, 0);
  const totalLama = p.total ?? items.reduce((n, it) => n + it.harga * (it.jumlah || 1), 0);
  const totalBaru = Math.max(0, subtotalBaru - (p.potongan || 0) + (p.ongkir || 0));
  return { rincian, subtotalBaru, totalLama, totalBaru, selisih: totalBaru - totalLama };
}

/**
 * Ganti menu LANGSUNG (tanpa menunggu konfirmasi dapur) — boleh beberapa produk sekaligus,
 * selama dapur belum memproses. Ganti menu hanya bisa 1 kali per pesanan.
 */
export function gantiMenu(p, perubahan, { kembali } = {}) {
  if (!bolehGanti(p)) return { ok: false, pesanan: p };
  const h = hitungGanti(p, perubahan);
  // Cara uang kembali (bila menu baru lebih murah):
  // - bayar tunai di kasir → cukup bayar lebih sedikit (tidak ada kembalian)
  // - sudah bayar online → "tunai" (diambil di kasir saat mengambil pesanan) atau "transfer" ke rekening/e-wallet tersimpan
  const caraKembali = h.selisih >= 0 ? null
    : bayarDiTempat(p) ? { cara: "kurangi" }
      : kembali?.cara === "transfer" && kembali.tujuan ? { cara: "transfer", tujuan: kembali.tujuan } : { cara: "tunai" };
  if (!h.rincian.length) return { ok: false, pesanan: p };
  const item = itemPesanan(p).map((it, i) => {
    const r = h.rincian.find((x) => x.i === i);
    if (!r) return it;
    const m = cariMenu(r.ke);
    return { ...it, nama: m.nama, harga: m.harga, foto: m.foto, opsi: "", gantiDari: it.nama };
  });
  const baru = {
    ...p, item, menu: item[0].nama, jumlah: item[0].jumlah, subtotal: h.subtotalBaru, total: h.totalBaru,
    sudahDiganti: true, pengajuan: null,
    ganti: { waktu: Date.now(), rincian: h.rincian, selisih: h.selisih, totalLama: h.totalLama, kembali: caraKembali },
  };
  simpanPesanan(baru);
  const email = ambilSesi()?.email;
  if (email) {
    const uang = h.selisih > 0 ? ` Selisih ${rupiahPendek(h.selisih)} ${bayarDiTempat(p) ? "dibayar di kasir" : "sudah dibayar"}.`
      : h.selisih < 0 ? ` ${teksKembali(caraKembali, -h.selisih)}.` : "";
    simpanNotif(email, [{
      id: `ganti-${p.kode}-${Date.now()}`, kategori: "pesanan", jenis: "bayar", label: "Ganti Menu", kode: p.kode,
      judul: "Menu Berhasil Diganti", waktu: Date.now(), dibaca: false,
      isi: `Pesanan #${p.kode}: ${h.rincian.map((r) => `${r.dari} → ${r.ke}`).join(", ")}.${uang}`, aksi: "detail",
    }, ...ambilNotif(email)]);
  }
  return { ok: true, pesanan: baru, ...h };
}

const rupiahPendek = (n) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;

/** Kalimat cara uang kembali, dipakai di halaman & notifikasi. */
export function teksKembali(k, jumlah) {
  const n = rupiahPendek(jumlah);
  if (!k) return "";
  if (k.cara === "kurangi") return `Kamu cukup membayar ${n} lebih sedikit di kasir`;
  if (k.cara === "transfer") return `Uang kembali ${n} ditransfer ke ${k.tujuan.nama} ${k.tujuan.detail} maks. 1×24 jam`;
  return `Uang kembali ${n} diberikan tunai oleh kasir saat kamu mengambil pesanan`;
}

/** Untuk presentasi: pastikan ada pesanan aktif (dibuat ulang bila belum ada / sudah selesai). */
export function siapkanPesananContoh() {
  const p = ambilPesanan();
  return p && !sudahSelesai(p) ? p : ulangiDemo();
}

/** Untuk presentasi halaman hasil ganti menu: pastikan ada pesanan yang sudah diganti. */
export function siapkanPengajuanContoh() {
  let p = siapkanPesananContoh();
  if (!p.sudahDiganti) {
    if (!bolehGanti(p)) p = ulangiDemo();
    const tujuan = pilihanPengganti(p, 0).upgrade[0] || pilihanPengganti(p, 0).semua[0];
    if (tujuan) p = gantiMenu(p, { 0: tujuan.nama }).pesanan;
  }
  return p;
}
