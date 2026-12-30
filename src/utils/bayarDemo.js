import { formatUang } from "./mataUang.js";
// ===== Metode pembayaran & dompet digital versi DEMO (disimpan di browser per akun) =====
// Belum ada server pembayaran: menghubungkan e-wallet dan saldo hanya simulasi.
// Saldo e-wallet diisi lewat aplikasi e-wallet masing-masing (tidak ada top-up di Dimi).

import { revisiTeks } from "./revisiTeks.js";

const kunciUtama = (email) => `dimi-bayar:${email.trim().toLowerCase()}`;
const kunciDompet = (email) => `dimi-dompet:${email.trim().toLowerCase()}`;
const JAM = 3600000;

const baca = (k, cadangan) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v ?? cadangan; } catch { return cadangan; }
};
const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* abaikan */ } };

// Tanda merek = kotak warna khas + nama (bukan logo resmi). Ganti dengan file logo asli bila tersedia.
export const EWALLET = [
  { id: "gopay", nama: "GoPay", label: "gopay", warna: "#00AED6", ajakan: "Bayar instan dari saldo GoPay" },
  { id: "ovo", nama: "OVO", label: "OVO", warna: "#4C3494", ajakan: "Kumpulkan poin OVO tiap pesanan" },
  { id: "dana", nama: "DANA", label: "DANA", warna: "#118EEA", ajakan: "Hubungkan untuk bayar 1× klik" },
];

export const VA = [
  { id: "bca", kode: "BCA", warna: "#0060AF", nama: "BCA Virtual Account", sub: "Pembayaran dicek otomatis dalam 1 menit" },
  { id: "mandiri", kode: "mandiri", warna: "#003D79", nama: "Mandiri Virtual Account", sub: "Pembayaran dicek otomatis, 24 jam" },
];

export const LAINNYA = [
  { id: "qris", nama: "QRIS Dinamis", ikon: "qr", sub: "Dukungan pembayaran instan semua e-wallet (GoPay, OVO, DANA) & m-banking nasional.", catatan: "Auto-generate saat checkout" },
  { id: "cod", nama: "Tunai di Kasir", ikon: "dompet", sub: "Bayar tunai di kasir Dapur Sengkaling saat mengambil pesanan.", catatan: "Tersedia selama dapur buka" },
];

// ---------- Rekening & dompet lain yang ditambahkan sendiri oleh pembeli ----------
/** Saran nama (pembeli tetap bebas mengetik nama lain). */
export const SARAN_PENYEDIA = {
  ewallet: ["LinkAja", "Jenius Pay", "AstraPay", "i.saku", "Sakuku", "blu by BCA Digital", "Doku", "Flip", "OCTO Pay", "Paydia", "Allo Pay", "Kredivo"],
  bank: ["BCA", "Mandiri", "BNI", "BRI", "BSI", "CIMB Niaga", "Permata", "BTN", "Danamon", "OCBC", "Maybank", "Panin", "Bank Mega", "Muamalat",
    "Bank Jago", "SeaBank", "Jenius (SMBC)", "Allo Bank", "Bank Jatim", "Bank Jateng", "bank bjb", "Bank DKI", "BPD Bali", "Bank Sinarmas", "BTPN Syariah", "Bank Neo Commerce"],
};
const WARNA_DIKENAL = {
  linkaja: "#E82529", "jenius pay": "#00A5DF", jenius: "#00A5DF", "jenius (smbc)": "#00A5DF", astrapay: "#2B57A6", "i.saku": "#E21F26",
  sakuku: "#0060AF", "blu by bca digital": "#00B7EF", doku: "#E1251B", flip: "#FD6542", kredivo: "#F57C00",
  bsi: "#00A39D", "cimb niaga": "#7B1418", permata: "#0A8A43", btn: "#0F4C9C", danamon: "#F7941D", ocbc: "#D7282F", maybank: "#E0A800",
  panin: "#0B4EA2", "bank mega": "#F39200", muamalat: "#5A2D82", "bank jago": "#F2A900", seabank: "#FF5500", "allo bank": "#7A2CE0",
  "bank jatim": "#C8102E", "bank jateng": "#D2232A", "bank bjb": "#0063AF", "bank dki": "#E5332A", bca: "#0060AF", mandiri: "#003D79",
  bni: "#F15A23", bri: "#00529C",
};
const PALET = ["#2563EB", "#0F766E", "#7C3AED", "#BE185D", "#B45309", "#0369A1", "#15803D", "#9333EA"];

/** Kotak tanda untuk nama penyedia apa pun: warna khas bila dikenal, selain itu warna tetap dari nama. */
export function tandaPenyedia(nama = "") {
  const k = nama.trim().toLowerCase();
  // E-wallet utama: pakai warna & label yang sama dengan kartu di halaman Metode Pembayaran.
  const ew = EWALLET.find((m) => m.nama.toLowerCase() === k || m.id === k);
  if (ew) return { id: ew.id, label: ew.label, warna: ew.warna };
  let hash = 0;
  for (const c of k) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  const kata = nama.trim().split(/\s+/);
  const label = nama.trim().length <= 7 ? nama.trim() : kata.length > 1 ? kata.slice(0, 3).map((w) => w[0]).join("").toUpperCase() : nama.trim().slice(0, 6);
  return { id: k.replace(/[^a-z0-9]/g, ""), label, warna: WARNA_DIKENAL[k] || PALET[hash % PALET.length] };
}

export function tambahAkunBayar(email, { jenis, penyedia, nomor, pemilik }) {
  const d = ambilDompet(email);
  const akun = { id: `a-${Date.now()}`, jenis, penyedia: penyedia.trim(), nomor, pemilik: pemilik?.trim() || "", dibuat: Date.now() };
  return simpan(email, { ...d, akun: [...(d.akun || []), akun] });
}

export function hapusAkunBayar(email, id) {
  const d = ambilDompet(email);
  return simpan(email, { ...d, akun: (d.akun || []).filter((a) => a.id !== id) });
}

/** Nama metode dari id ("bca" → "BCA Virtual Account"). Akun tambahan butuh data dompet. */
export function namaMetode(id, dompet) {
  const tambahan = dompet?.akun?.find((a) => a.id === id);
  if (tambahan) return tambahan.jenis === "bank" ? `Rekening ${tambahan.penyedia}` : tambahan.penyedia;
  return EWALLET.find((m) => m.id === id)?.nama || VA.find((m) => m.id === id)?.nama || LAINNYA.find((m) => m.id === id)?.nama || "QRIS";
}

// ---------- Metode utama ----------
export const ambilUtama = (email) => {
  // Default: belum ada metode utama sampai pembeli menekan "Gunakan" sendiri.
  const id = baca(kunciUtama(email), "");
  const ada = id?.startsWith?.("a-") || [...EWALLET, ...VA, ...LAINNYA].some((m) => m.id === id);
  return ada ? id : "";
};
export const simpanUtama = (email, id) => { tulis(kunciUtama(email), id); return id; };

// ---------- Dompet digital & riwayat ----------
/** Saldo e-wallet mode demo (tidak ada top-up di Dimi; saldo asli diisi lewat aplikasi e-wallet). */
export const SALDO_DEMO = 5000000;

function awal(nomor) {
  const kini = Date.now();
  return {
    versiSaldo: 2,
    akun: [],
    ewallet: {
      gopay: { terhubung: true, nomor, saldo: SALDO_DEMO },
      ovo: { terhubung: true, nomor, saldo: SALDO_DEMO },
      dana: { terhubung: false },
    },
    riwayat: [
      { id: "t-9402", judul: "Bayar dengan GoPay", sub: "Pesanan #KL-9402", metode: "gopay", jumlah: -78000, waktu: kini - 2 * JAM },
      { id: "t-9388", judul: "BCA Virtual Account", sub: "Sesi Kotak Beku #KL-9388", metode: "bca", jumlah: -142500, waktu: kini - 26 * JAM },
      { id: "t-9371", judul: "QRIS Dinamis", sub: "Pesanan #KL-9371", metode: "qris", jumlah: -56000, waktu: kini - 3 * 24 * JAM },
      { id: "t-9350", judul: "Refund Ganti Menu", sub: "Selisih harga #KL-9350", metode: "ovo", jumlah: 12000, waktu: kini - 5 * 24 * JAM },
      { id: "t-9333", judul: "Tunai di Kasir", sub: "Pesanan #KL-9333", metode: "cod", jumlah: -84000, waktu: kini - 8 * 24 * JAM },
    ],
  };
}

export function ambilDompet(email, nomorWa = "081234567890") {
  const isi = baca(kunciDompet(email), null);
  if (isi && isi.ewallet) {
    // Akun lama (saldo demo sebelumnya kecil): naikkan sekali ke saldo demo baru.
    if ((isi.versiSaldo || 1) < 2) {
      const ewallet = Object.fromEntries(Object.entries(isi.ewallet).map(([k, w]) => [k, w?.terhubung ? { ...w, saldo: Math.max(w.saldo || 0, SALDO_DEMO) } : w]));
      return revisiTeks({ akun: [], ...simpan(email, { ...isi, ewallet, versiSaldo: 2 }) });
    }
    // Fitur auto-debit sudah dihapus: judul contoh lama ikut dirapikan.
    return revisiTeks({ akun: [], ...isi, riwayat: (isi.riwayat || []).map((r) => (r.judul === "GoPay Auto-debit" ? { ...r, judul: "Bayar dengan GoPay" } : r)) });
  }
  const baru = awal(nomorWa);
  tulis(kunciDompet(email), baru);
  return baru;
}

const simpan = (email, d) => { tulis(kunciDompet(email), d); return d; };

export function hubungkan(email, id, nomor) {
  const d = ambilDompet(email);
  d.ewallet[id] = { terhubung: true, nomor, saldo: SALDO_DEMO };
  return simpan(email, { ...d });
}

export function putuskan(email, id) {
  const d = ambilDompet(email);
  d.ewallet[id] = { terhubung: false };
  return simpan(email, { ...d });
}



// ---------- Format ----------
export const rupiah = (n) => formatUang(n, { tanda: true });
export const rupiahPolos = (n) => formatUang(Math.abs(n));
/** "1234567890" → "•••• 7890" */
export const samarkanRekening = (n = "") => `•••• ${n.replace(/\D/g, "").slice(-4)}`;
/** "081234567890" → "+62 812-****-7890" */
export function samarkanNomor(nomor = "") {
  const d = nomor.replace(/\D/g, "").replace(/^62/, "0").replace(/^0/, "");
  if (d.length < 7) return nomor;
  return `+62 ${d.slice(0, 3)}-****-${d.slice(-4)}`;
}
export function tanggalTransaksi(t) {
  const d = new Date(t);
  const hari = Math.floor((Date.now() - t) / (24 * JAM));
  const jam = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  if (hari === 0 && new Date().toDateString() === d.toDateString()) return `Hari ini, ${jam}`;
  if (hari <= 1) return `Kemarin, ${jam}`;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

// ===== Logo resmi (opsional) =====
// Taruh file logo resmi di src/assets/logo-bayar/ dengan nama sesuai id metode,
// contoh: gopay.png, ovo.svg, dana.png, bca.png, mandiri.png, bni.png, bri.png, qris.png.
// Hanya file yang benar-benar ada yang dipakai; metode tanpa file tetap memakai kotak warna + nama.
const FILE_LOGO = import.meta.glob("../assets/logo-bayar/*.{png,svg,webp,jpg}", { eager: true, query: "?url", import: "default" });
const LOGO = Object.fromEntries(
  Object.entries(FILE_LOGO).map(([jalur, url]) => [jalur.split("/").pop().replace(/\.[a-z]+$/, "").toLowerCase(), url]),
);
/** URL logo resmi untuk id metode (mis. "gopay", "bca"), atau null bila belum ada filenya. */
export const logoBayar = (id = "") => LOGO[String(id).toLowerCase().replace(/[^a-z0-9]/g, "")] || null;

// ---------- Tujuan uang kembali (dana kembali ganti menu) ----------
/**
 * Rekening / e-wallet tersimpan yang bisa menerima uang kembali:
 * e-wallet yang terhubung + rekening/e-wallet yang ditambahkan sendiri di Metode Pembayaran.
 * (Nomor Virtual Account tidak bisa menerima uang, jadi tidak termasuk.)
 */
export function tujuanRefund(email) {
  const d = ambilDompet(email);
  const ew = EWALLET.filter((m) => d.ewallet?.[m.id]?.terhubung).map((m) => ({
    id: m.id, nama: m.nama, detail: samarkanNomor(d.ewallet[m.id].nomor), logo: m.id,
  }));
  const akun = (d.akun || []).map((a) => ({
    id: a.id, nama: a.jenis === "bank" ? `Rekening ${a.penyedia}` : a.penyedia,
    detail: `${samarkanRekening(a.nomor)}${a.pemilik ? ` · a.n. ${a.pemilik}` : ""}`, logo: a.penyedia,
  }));
  return [...ew, ...akun];
}

/** Catat uang kembali ke riwayat transaksi Metode Pembayaran (masuk ke saldo e-wallet bila e-wallet). */
export function catatRefund(email, { jumlah, tujuan, kode }) {
  const d = ambilDompet(email);
  const ewallet = d.ewallet?.[tujuan.id]?.terhubung
    ? { ...d.ewallet, [tujuan.id]: { ...d.ewallet[tujuan.id], saldo: (d.ewallet[tujuan.id].saldo || 0) + jumlah } }
    : d.ewallet;
  const baris = { id: `t-${Date.now()}`, judul: "Refund Ganti Menu", sub: `Selisih harga #${kode} → ${tujuan.nama}`, metode: tujuan.id, jumlah, waktu: Date.now() };
  return simpan(email, { ...d, ewallet, riwayat: [baris, ...(d.riwayat || [])] });
}

// ---------- Bayar pesanan langsung dari saldo e-wallet (GoPay / OVO / DANA) ----------
/** Info e-wallet untuk checkout: terhubung? saldo? */
export function infoEwallet(email) {
  const d = ambilDompet(email);
  return EWALLET.map((m) => ({ ...m, terhubung: Boolean(d.ewallet?.[m.id]?.terhubung), saldo: d.ewallet?.[m.id]?.saldo || 0, nomor: d.ewallet?.[m.id]?.nomor || "" }));
}

/** Potong saldo e-wallet untuk membayar pesanan, lalu catat di riwayat Metode Pembayaran. */
export function bayarEwallet(email, id, jumlah, kode) {
  const d = ambilDompet(email);
  const w = d.ewallet?.[id];
  if (!w?.terhubung) return { ok: false, pesan: "E-wallet belum terhubung." };
  if ((w.saldo || 0) < jumlah) return { ok: false, pesan: "Saldo tidak cukup." };
  const nama = EWALLET.find((m) => m.id === id)?.nama || id;
  const baris = { id: `t-${Date.now()}`, judul: `Bayar dengan ${nama}`, sub: `Pesanan #${kode}`, metode: id, jumlah: -jumlah, waktu: Date.now() };
  simpan(email, { ...d, ewallet: { ...d.ewallet, [id]: { ...w, saldo: w.saldo - jumlah } }, riwayat: [baris, ...(d.riwayat || [])] });
  return { ok: true };
}
