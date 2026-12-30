// ===== Akun versi DEMO =====
// Belum ada server, jadi akun disimpan di browser (localStorage).
// Artinya: akun hanya ada di browser & laptop tempat ia dibuat,
// dan kata sandi TIDAK aman. Jangan pakai kata sandi asli.

import { catatAktivitasAkun } from "./notifDemo.js";
import { deteksiPerangkat } from "./keamananDemo.js";
import { gabungMember } from "./memberDemo.js";

const KUNCI_AKUN = "dimi-akun";
const KUNCI_SESI = "dimi-sesi";

/** Akun bawaan untuk presentasi — selalu bisa dipakai. */
export const AKUN_CONTOH = {
  nama: "Pelanggan Dimi",
  email: "demo@dimi.id",
  whatsapp: "081234567890",
  sandi: "dimi1234",
};

function baca(tempat, kunci, cadangan) {
  try {
    const isi = tempat.getItem(kunci);
    return isi ? JSON.parse(isi) : cadangan;
  } catch {
    return cadangan;
  }
}

function tulis(tempat, kunci, nilai) {
  try {
    tempat.setItem(kunci, JSON.stringify(nilai));
  } catch {
    /* penyimpanan diblokir (mis. mode privat) — abaikan */
  }
}

const KUNCI_SANDI_CONTOH = "dimi-sandi-contoh";
const akunContoh = () => ({ ...AKUN_CONTOH, sandi: baca(localStorage, KUNCI_SANDI_CONTOH, AKUN_CONTOH.sandi) });
const daftarSemua = () => [akunContoh(), ...baca(localStorage, KUNCI_AKUN, [])];

/** Nama orang diawali huruf kapital di setiap kata (revisi guru): "abe saputra" → "Abe Saputra". */
export const rapikanNama = (nama = "") =>
  nama.trim().replace(/\s+/g, " ").replace(/(^|[\s(.'-])(\p{Ll})/gu, (m, a, h) => a + h.toUpperCase());

// Samakan nomor WA: "+62 812-3456" / "62812..." → "0812..."
const rapikanNomor = (t) => t.replace(/[\s-]/g, "").replace(/^\+?62/, "0");

/** Simpan akun baru. Mengembalikan pesan galat, atau null jika berhasil. */
export function daftarAkun({ nama, email, sandi }) {
  const e = email.trim().toLowerCase();
  const akun = baca(localStorage, KUNCI_AKUN, []);
  // Akun yang tadinya hanya masuk lewat Google (belum punya kata sandi) boleh dilengkapi lewat formulir daftar.
  const iGoogle = akun.findIndex((a) => a.email === e && a.google && !a.sandi);
  if (iGoogle >= 0) {
    akun[iGoogle] = { ...akun[iGoogle], nama: rapikanNama(nama) || akun[iGoogle].nama, sandi };
    tulis(localStorage, KUNCI_AKUN, akun);
    return null;
  }
  if (daftarSemua().some((a) => a.email === e)) return "Surel ini sudah terdaftar. Silakan masuk.";
  akun.push({ nama: rapikanNama(nama), email: e, sandi, dibuat: Date.now() });
  tulis(localStorage, KUNCI_AKUN, akun);
  return null;
}

/** Tanggal akun didaftarkan (ms), atau undefined untuk akun lama yang belum mencatatnya. */
export function tanggalDaftar(email = "") {
  const e = email.trim().toLowerCase();
  return daftarSemua().find((a) => a.email === e)?.dibuat;
}

/** Akun yang dulu masuk lewat Google (sebelum perbaikan) belum tercatat di daftar akun,
 *  tapi datanya (member, pesanan, profil...) tersimpan dengan kunci "dimi-...:<email>". */
function punyaDataAkun(e) {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (k.startsWith("dimi-") && k.toLowerCase().endsWith(`:${e}`)) return true;
    }
  } catch { /* abaikan */ }
  return false;
}

/** Catat akun ke daftar akun bila belum ada (misal masuk lewat Google, tanpa kata sandi). */
function pastikanAkun({ nama = "", email = "" }) {
  const e = email.trim().toLowerCase();
  if (!e || daftarSemua().some((a) => a.email === e)) return;
  const akun = baca(localStorage, KUNCI_AKUN, []);
  akun.push({ nama: rapikanNama(nama), email: e, sandi: null, google: true, dibuat: Date.now() });
  tulis(localStorage, KUNCI_AKUN, akun);
}

/** Apakah email ini sudah terdaftar? (daftar biasa, masuk lewat Google, atau punya data akun) */
export function emailTerdaftar(email) {
  const e = email.trim().toLowerCase();
  return daftarSemua().some((a) => a.email === e) || punyaDataAkun(e);
}

/** Nama pemilik akun dari email (untuk sapaan "Halo <nama>" di email OTP). */
export function namaAkun(email) {
  return ambilProfil(email).nama?.trim() || "";
}

/** Cek email/nomor WA + sandi. Mengembalikan akun, atau null jika salah. */
export function cariAkun(pengenal, sandi) {
  const p = pengenal.trim().toLowerCase();
  const nomor = rapikanNomor(p);
  return (
    daftarSemua().find(
      (a) => (a.email === p || (a.whatsapp && a.whatsapp === nomor)) && a.sandi === sandi
    ) || null
  );
}

/** Tandai pengguna sudah masuk. ingat=true → tetap masuk walau browser ditutup. */
export function mulaiSesi({ nama, email }, ingat = true) {
  pastikanAkun({ nama, email });
  keluar({ catat: false });
  try { sessionStorage.removeItem("dimi-keranjang-isi"); } catch { /* keranjang mulai kosong untuk akun yang baru masuk */ }
  catatAktivitasAkun(email, "masuk", deteksiPerangkat().nama);
  tulis(ingat ? localStorage : sessionStorage, KUNCI_SESI, { nama: rapikanNama(nama), email });
  // Setelah daftar lalu login, akun otomatis menjadi Member Perunggu.
  gabungMember(email, tanggalDaftar(email));
  // Voucher yang diklaim saat masih tamu ikut pindah ke akun (kalau akun belum punya voucher).
  try {
    const tamu = localStorage.getItem("dimi-kupon-diklaim:tamu");
    const kunciAkun = `dimi-kupon-diklaim:${email.trim().toLowerCase()}`;
    const punya = JSON.parse(localStorage.getItem(kunciAkun) || "[]");
    if (tamu && JSON.parse(tamu).length && !punya.length) localStorage.setItem(kunciAkun, tamu);
    localStorage.removeItem("dimi-kupon-diklaim:tamu");
    localStorage.removeItem("dimi-kupon-diklaim"); // data lama (belum per akun)
  } catch { /* abaikan */ }
}

// ===== Mode presentasi: paksa tampilan "Sudah Login" / "Belom Login" =====
// Dipakai halaman versi presentasi (/sudah-login/... dan /belom-login/...). Disimpan di sessionStorage,
// jadi tetap berlaku saat pindah halaman sampai diganti atau dimatikan. Sesi asli TIDAK diubah.
const KUNCI_MODE = "dimi-mode-presentasi";
export function ambilModePresentasi() {
  try {
    const m = sessionStorage.getItem(KUNCI_MODE);
    return m === "login" || m === "tamu" ? m : null;
  } catch {
    return null;
  }
}
export function aturModePresentasi(mode) {
  try {
    if (mode) sessionStorage.setItem(KUNCI_MODE, mode);
    else sessionStorage.removeItem(KUNCI_MODE);
  } catch { /* abaikan */ }
  window.dispatchEvent(new Event("dimi-mode-presentasi"));
}

/** Pengguna yang sedang masuk, atau null. Mengikuti mode presentasi bila aktif. */
export function ambilSesi() {
  const mode = ambilModePresentasi();
  if (mode === "tamu") return null;
  const s = baca(sessionStorage, KUNCI_SESI, null) || baca(localStorage, KUNCI_SESI, null);
  if (!s && mode === "login") return { nama: AKUN_CONTOH.nama, email: AKUN_CONTOH.email };
  return s ? { ...s, nama: rapikanNama(s.nama || "") } : null;
}

/** Keluar dari akun. Aktivitas keluar dicatat ke notifikasi akun (terlihat saat masuk lagi). */
export function keluar({ catat = true } = {}) {
  const sesi = catat ? ambilSesi() : null;
  aturModePresentasi(null); // keluar / masuk sungguhan mematikan mode presentasi
  if (sesi?.email) catatAktivitasAkun(sesi.email, "keluar", deteksiPerangkat().nama);
  try {
    localStorage.removeItem(KUNCI_SESI);
    sessionStorage.removeItem(KUNCI_SESI);
    sessionStorage.removeItem("dimi-keranjang-isi");
  } catch {
    /* abaikan */
  }
}

/** Ganti kata sandi akun (dipakai setelah verifikasi OTP). */
export function gantiSandi(email, sandiBaru) {
  const e = email.trim().toLowerCase();
  if (e === AKUN_CONTOH.email) return tulis(localStorage, KUNCI_SANDI_CONTOH, sandiBaru);
  pastikanAkun({ nama: namaAkun(e), email: e });
  const akun = baca(localStorage, KUNCI_AKUN, []).map((a) => (a.email === e ? { ...a, sandi: sandiBaru } : a));
  tulis(localStorage, KUNCI_AKUN, akun);
}

// ===== Kode OTP versi DEMO =====
// Tidak ada server email: kode dibuat & disimpan di browser, lalu ditampilkan
// sebagai notifikasi "email masuk" tiruan. Berlaku 5 menit.
const KUNCI_OTP = "dimi-otp";
export const MASA_OTP_MENIT = 5;

export function buatOtp(email) {
  const kode = String(Math.floor(100000 + Math.random() * 900000));
  const data = { email: email.trim().toLowerCase(), kode, dibuat: Date.now() };
  tulis(sessionStorage, KUNCI_OTP, data);
  return data;
}

export const ambilOtp = () => baca(sessionStorage, KUNCI_OTP, null);

/** "valid" | "salah" | "kedaluwarsa" | "tidak-ada" */
export function cekOtp(kode) {
  const d = ambilOtp();
  if (!d) return "tidak-ada";
  if (Date.now() - d.dibuat > MASA_OTP_MENIT * 60000) return "kedaluwarsa";
  return d.kode === kode ? "valid" : "salah";
}

export function hapusOtp() {
  try { sessionStorage.removeItem(KUNCI_OTP); } catch { /* abaikan */ }
}

/** "cahyo@gmail.com" → "cah***@gmail.com" */
export function samarkanEmail(email) {
  const [nama, domain] = email.split("@");
  return `${nama.slice(0, 3)}***@${domain || ""}`;
}

// Email yang sudah lolos verifikasi OTP dan boleh membuat kata sandi baru.
const KUNCI_RESET = "dimi-reset";
export const tandaiResetTerverifikasi = (email) => tulis(sessionStorage, KUNCI_RESET, { email });
export const ambilReset = () => baca(sessionStorage, KUNCI_RESET, null);
export function selesaiReset() {
  try { sessionStorage.removeItem(KUNCI_RESET); } catch { /* abaikan */ }
}

// ===== Profil (foto, WhatsApp, tanggal lahir) — dipakai Halaman Pengaturan =====
const KUNCI_PROFIL = "dimi-profil";

/** Data profil lengkap: data akun + perubahan yang disimpan di Pengaturan. */
export function ambilProfil(email) {
  const e = email.trim().toLowerCase();
  const akun = daftarSemua().find((a) => a.email === e) || {};
  const ekstra = baca(localStorage, KUNCI_PROFIL, {})[e] || {};
  // Akun yang masuk lewat "Lanjutkan dengan Google" (demo) belum punya data akun: pakai nama dari sesi.
  const sesi = ambilSesi();
  const namaSesi = sesi && sesi.email?.toLowerCase() === e ? sesi.nama : "";
  const hasil = { nama: akun.nama || namaSesi || "", email: e, whatsapp: akun.whatsapp || "", lahir: "", foto: "", bingkai: "oranye", ...ekstra };
  if (!hasil.nama?.trim()) hasil.nama = namaSesi || e.split("@")[0];
  hasil.nama = rapikanNama(hasil.nama);
  return hasil;
}

/** Simpan perubahan profil. Nama baru ikut dipakai di header & sapaan email OTP. */
export function simpanProfil(email, data) {
  const e = email.trim().toLowerCase();
  const semua = baca(localStorage, KUNCI_PROFIL, {});
  semua[e] = { ...semua[e], ...data, ...(data.nama ? { nama: rapikanNama(data.nama) } : {}) };
  tulis(localStorage, KUNCI_PROFIL, semua);

  const akun = baca(localStorage, KUNCI_AKUN, []).map((a) =>
    a.email === e ? { ...a, nama: data.nama ? rapikanNama(data.nama) : a.nama, whatsapp: data.whatsapp ? rapikanNomor(data.whatsapp) : a.whatsapp } : a);
  tulis(localStorage, KUNCI_AKUN, akun);

  // Perbarui sesi yang sedang aktif supaya nama di header langsung berubah.
  for (const tempat of [sessionStorage, localStorage]) {
    const s = baca(tempat, KUNCI_SESI, null);
    if (s && s.email === e && data.nama) tulis(tempat, KUNCI_SESI, { ...s, nama: rapikanNama(data.nama) });
  }
  return ambilProfil(e);
}

/** Cek kata sandi akun (untuk ganti kata sandi). */
export function verifikasiSandi(email, sandi) {
  const e = email.trim().toLowerCase();
  return daftarSemua().some((a) => a.email === e && a.sandi === sandi);
}

/** Apakah akun ini punya kata sandi Dimi? (Akun yang masuk lewat Google demo tidak punya.) */
export function punyaSandi(email) {
  const e = email.trim().toLowerCase();
  return daftarSemua().some((a) => a.email === e && a.sandi);
}

/** Kata sandi akun — HANYA untuk menghitung kekuatan sandi di versi demo (tanpa server). */
export function sandiAkunDemo(email) {
  const e = email.trim().toLowerCase();
  return daftarSemua().find((a) => a.email === e)?.sandi || "";
}

/** Hapus akun beserta datanya. Mengembalikan pesan galat, atau null jika berhasil. */
export function hapusAkun(email) {
  const e = email.trim().toLowerCase();
  if (e === AKUN_CONTOH.email) return "Akun contoh untuk presentasi tidak bisa dihapus.";
  tulis(localStorage, KUNCI_AKUN, baca(localStorage, KUNCI_AKUN, []).filter((a) => a.email !== e));
  const profil = baca(localStorage, KUNCI_PROFIL, {});
  delete profil[e];
  tulis(localStorage, KUNCI_PROFIL, profil);
  try {
    localStorage.removeItem(`dimi-alamat:${e}`);
    localStorage.removeItem(`dimi-bayar:${e}`);
    localStorage.removeItem(`dimi-dompet:${e}`);
    localStorage.removeItem(`dimi-notif:${e}`);
    localStorage.removeItem(`dimi-keamanan:${e}`);
    localStorage.removeItem(`dimi-perangkat:${e}`);
  } catch { /* abaikan */ }
  keluar({ catat: false });
  return null;
}
