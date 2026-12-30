// ===== Keamanan akun versi DEMO (disimpan di browser per akun) =====
// Dipakai tab "Keamanan & Password" di Pengaturan dan langkah verifikasi saat Masuk.

const HARI = 86400000;
const kunci = (email) => `dimi-keamanan:${email.trim().toLowerCase()}`;
const kunciPerangkat = (email) => `dimi-perangkat:${email.trim().toLowerCase()}`;
const KUNCI_ID_PERANGKAT = "dimi-id-perangkat";

const baca = (k, cadangan) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v ?? cadangan; } catch { return cadangan; }
};
const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* abaikan */ } };

// ---------- Pengaturan keamanan ----------
/** { sandiDiubah: waktu, duaLangkah: boolean } */
export function ambilKeamanan(email) {
  const awal = { sandiDiubah: Date.now() - 45 * HARI, duaLangkah: false };
  const isi = baca(kunci(email), null);
  if (isi) return { ...awal, ...isi };
  tulis(kunci(email), awal);
  return awal;
}
export function simpanKeamanan(email, data) {
  const baru = { ...ambilKeamanan(email), ...data };
  tulis(kunci(email), baru);
  return baru;
}

export const hariSejak = (t) => Math.max(0, Math.floor((Date.now() - t) / HARI));
export const teksHariLalu = (t) => {
  const h = hariSejak(t);
  return h === 0 ? "hari ini" : h === 1 ? "kemarin" : `${h} hari lalu`;
};

// ---------- Kekuatan kata sandi ----------
export function kekuatanSandi(s = "") {
  const kriteria = {
    panjang: s.length >= 8,
    kapital: /[A-Z]/.test(s) && /[a-z]/.test(s),
    angka: /\d/.test(s),
    khusus: /[^A-Za-z0-9]/.test(s),
  };
  let skor = Object.values(kriteria).filter(Boolean).length;
  if (!kriteria.panjang) skor = Math.min(skor, 1);
  skor = s ? Math.max(skor, 1) : 0; // ada isi tapi belum memenuhi syarat = Lemah
  const label = ["Belum diisi", "Lemah", "Sedang", "Kuat", "Sangat Kuat"][skor];
  return { skor, kriteria, label };
}

// ---------- Skor keamanan akun ----------
export function skorKeamanan({ sandi, punyaSandi, sandiDiubah, jumlahLain }) {
  const kuat = punyaSandi ? kekuatanSandi(sandi).skor : 4; // akun Google: sandi dikelola Google
  const cek = [
    { id: "sandi", label: punyaSandi ? "Kata sandi kuat" : "Kata sandi dikelola Google", ok: kuat >= 3, nilai: Math.round((kuat / 4) * 50) },
    { id: "baru", label: "Sandi diganti dalam 90 hari", ok: !punyaSandi || hariSejak(sandiDiubah) <= 90, nilai: !punyaSandi || hariSejak(sandiDiubah) <= 90 ? 25 : 0 },
    { id: "perangkat", label: jumlahLain ? `${jumlahLain} perangkat lain masih masuk` : "Hanya perangkat ini yang masuk", ok: jumlahLain === 0, nilai: jumlahLain === 0 ? 25 : jumlahLain <= 2 ? 15 : 0 },
  ];
  const persen = Math.min(100, cek.reduce((a, c) => a + c.nilai, 0));
  const tingkat = persen >= 85 ? { label: "Sangat Aman", warna: "hijau" } : persen >= 65 ? { label: "Aman", warna: "hijau-muda" }
    : persen >= 40 ? { label: "Cukup Aman", warna: "kuning" } : { label: "Rentan", warna: "merah" };
  return { persen, cek, ...tingkat };
}

// ---------- Perangkat login ----------
function idPerangkatIni() {
  let id = baca(KUNCI_ID_PERANGKAT, "");
  if (!id) { id = `p-${Math.random().toString(36).slice(2, 10)}`; tulis(KUNCI_ID_PERANGKAT, id); }
  return id;
}

/** Nama perangkat dari browser yang sedang dipakai, contoh "Chrome di Windows". */
export function deteksiPerangkat(ua = navigator.userAgent) {
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android"
    : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Perangkat";
  const jenis = ["iPhone", "Android"].includes(os) ? "hp" : os === "iPad" ? "tablet" : os === "Windows" ? "pc" : "laptop";
  return { nama: `${browser} di ${os}`, jenis };
}

/** Daftar perangkat yang sedang masuk ke akun. Perangkat ini selalu ada di urutan pertama. */
export function ambilPerangkat(email) {
  const ini = idPerangkatIni();
  // Hanya perangkat yang benar-benar dipakai masuk. Tanpa server, website hanya bisa mengenali
  // browser ini sendiri, jadi contoh perangkat palsu (iPhone, PC Surabaya) tidak ditampilkan lagi
  // dan sisa data contoh dari versi lama ikut dibersihkan.
  let daftar = baca(kunciPerangkat(email), []);
  if (!Array.isArray(daftar)) daftar = [];
  daftar = daftar.filter((d) => d && !String(d.id).startsWith("demo-"));
  const p = deteksiPerangkat();
  const sekarang = { id: ini, nama: p.nama, jenis: p.jenis, lokasi: "", info: "Browser ini", aktif: Date.now(), ini: true };
  daftar = [sekarang, ...daftar.filter((d) => d.id !== ini).map((d) => ({ ...d, ini: false }))];
  tulis(kunciPerangkat(email), daftar);
  return daftar;
}

export function keluarkanPerangkat(email, id) {
  const daftar = ambilPerangkat(email).filter((d) => d.ini || d.id !== id);
  tulis(kunciPerangkat(email), daftar);
  return daftar;
}

export function keluarkanSemuaLain(email) {
  const daftar = ambilPerangkat(email).filter((d) => d.ini);
  tulis(kunciPerangkat(email), daftar);
  return daftar;
}

export function waktuAktif(t) {
  const menit = Math.floor((Date.now() - t) / 60000);
  if (menit < 2) return "Aktif sekarang";
  if (menit < 60) return `Aktif ${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `Aktif ${jam} jam lalu`;
  return `Aktif ${Math.floor(jam / 24)} hari lalu`;
}

// ---------- Nomor WhatsApp ----------
/** "081234567890" → "+62 812-3456-7890" */
export function formatWa(nomor = "") {
  const d = nomor.replace(/\D/g, "").replace(/^62/, "0").replace(/^0/, "");
  if (!d) return "";
  return `+62 ${d.slice(0, 3)}-${d.slice(3, 7)}${d.length > 7 ? `-${d.slice(7)}` : ""}`;
}
