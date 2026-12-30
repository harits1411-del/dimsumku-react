// ===== Notifikasi akun versi DEMO (disimpan di browser per akun) =====
// Dipakai halaman Pusat Notifikasi (/notifikasi) dan titik merah lonceng di header.

import { revisiTeks } from "./revisiTeks.js";

const kunci = (email) => `dimi-notif:${email.trim().toLowerCase()}`;
const KUNCI_PREF = "dimi-preferensi";
const MENIT = 60000;

/** Promo ambil di toko (menggantikan promo gratis ongkir lama). */
const NOTIF_AMBIL = (waktu) => ({
  id: "promo-ambil", kategori: "promo", jenis: "voucher", label: "Promo Spesial",
  judul: "Hemat Rp 5.000 Ambil di Toko", waktu, dibaca: true, kodeVoucher: "AMBILHEMAT",
  isi: "Pakai kode AMBILHEMAT untuk potongan Rp 5.000 saat mengambil pesanan di Dapur Sengkaling. Min. belanja Rp 35.000.",
  aksi: "voucher",
});

/** Notifikasi contoh. Waktu dihitung mundur dari saat pertama kali dibuat. */
function notifAwal() {
  const kini = Date.now();
  // Hanya notifikasi promo: notifikasi pesanan muncul setelah pembeli benar-benar memesan.
  return [
    { id: "promo-kukus25", kategori: "promo", jenis: "voucher", label: "Promo Spesial", label2: "Promo Kilat",
      judul: "Kupon Kilat 25%", waktu: kini - 2 * 60 * MENIT, dibaca: false, kodeVoucher: "DIMIKUKUS25",
      isi: "Gunakan kode DIMIKUKUS25 untuk potongan 25% (maks. Rp 20.000) berlaku untuk semua menu Dimi hari ini.",
      aksi: "voucher" },
    NOTIF_AMBIL(kini - 20 * 60 * MENIT),
  ];
}

export function ambilNotif(email) {
  try {
    const isi = JSON.parse(localStorage.getItem(kunci(email)));
    // Notifikasi pesanan contoh lama (#DIMI-8824/8810) dibuang: pesanan sekarang hanya dari pembelian sendiri.
    if (Array.isArray(isi)) {
      // Promo gratis ongkir lama diganti promo ambil di toko (layanan antar kurir sudah tidak ada).
      const daftar = isi.filter((n) => !["kloter-8824", "bayar-8824", "selesai-8810"].includes(n.id))
        .map((n) => (n.id === "promo-ongkir" ? NOTIF_AMBIL(n.waktu)
          // Kabar "kurir menjemput" lama ditulis ulang jadi "siap diambil".
          : n.jenis === "kurir" ? { ...n, jenis: "siap", judul: "Pesananmu Siap Diambil",
            isi: "Sesi selesai dikukus! Pesananmu disimpan hangat di kasir Dapur Sengkaling. Tunjukkan kode pesanan saat mengambil.",
            info: "Dapur Sengkaling", status: "Siap diambil" } : n));
      return revisiTeks(daftar);
    }
  } catch { /* abaikan */ }
  const awal = notifAwal();
  simpanNotif(email, awal);
  return awal;
}

export function simpanNotif(email, daftar) {
  try { localStorage.setItem(kunci(email), JSON.stringify(daftar)); } catch { /* abaikan */ }
  return daftar;
}

/** Pengaturan notifikasi (sama dengan yang dipakai halaman Pengaturan). */
export function ambilPrefNotif() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(KUNCI_PREF)) || {}; } catch { /* abaikan */ }
  // Status pesanan & promo selalu tampil otomatis; pengguna cukup memilih "Matikan Semua Notifikasi".
  return { alarm: true, matikanSemua: false, ...p, statusPesanan: true, penawaran: true, bisuSampai: 0 };
}

export function simpanPrefNotif(data) {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(KUNCI_PREF)) || {}; } catch { /* abaikan */ }
  try { localStorage.setItem(KUNCI_PREF, JSON.stringify({ ...p, ...data })); } catch { /* abaikan */ }
}

/** Sedang dibisukan sementara (tombol "Bisukan 1 Jam")? */
export const sedangBisu = (pref = ambilPrefNotif()) => pref.bisuSampai > Date.now();

/** Notifikasi yang boleh tampil sesuai pengaturan (promo disembunyikan bila dimatikan). */
export function notifTampil(daftar, pref = ambilPrefNotif()) {
  return daftar.filter((n) => (n.kategori === "promo" ? pref.penawaran : pref.statusPesanan || !["kloter", "kurir", "siap"].includes(n.jenis)));
}

/** Jumlah notifikasi belum dibaca (untuk titik merah lonceng). 0 bila semua dimatikan. */
export function jumlahBelumDibaca(email) {
  const pref = ambilPrefNotif();
  if (pref.matikanSemua || sedangBisu(pref)) return 0;
  return notifTampil(ambilNotif(email), pref).filter((n) => !n.dibaca).length;
}

/** "5 menit lalu", "2 jam lalu", "Hari ini, 08.20 WIB", "Kemarin". */
export function waktuLalu(t) {
  const selisih = Math.max(0, Date.now() - t);
  const menit = Math.floor(selisih / MENIT);
  if (menit < 1) return "Baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  const d = new Date(t);
  const hariIni = new Date();
  const jamTeks = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === hariIni.toDateString()) return jam < 4 ? `${jam} jam lalu` : `Hari ini, ${jamTeks} WIB`;
  const kemarin = new Date(); kemarin.setDate(kemarin.getDate() - 1);
  if (d.toDateString() === kemarin.toDateString()) return `Kemarin, ${jamTeks} WIB`;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

/** Status kloter dapur saat ini (berdasarkan jam perangkat). */
export function statusKloter(t = new Date()) {
  const KLOTER = [
    { no: "01", nama: "Pagi", mulai: 7, selesai: 11 },
    { no: "02", nama: "Siang", mulai: 11, selesai: 15 },
    { no: "03", nama: "Sore", mulai: 15, selesai: 19 },
    { no: "04", nama: "Malam", mulai: 19, selesai: 22 },
  ];
  const jam = t.getHours() + t.getMinutes() / 60;
  const aktif = KLOTER.find((k) => jam >= k.mulai && jam < k.selesai);
  if (!aktif) {
    const besok = jam >= 22;
    return { buka: false, judul: `Dapur Tutup • Sesi 01 Pagi ${besok ? "besok" : "hari ini"} 07.00`, kloter: KLOTER[0] };
  }
  // Estimasi siap diambil: 5 menit setelah bayar (sama dengan MENIT_SIAP di pesananDemo).
  const siap = new Date(t.getTime() + 5 * MENIT);
  siap.setSeconds(0, 0);
  // Kuota berkurang seiring waktu kloter berjalan (40 porsi per kloter).
  const berjalan = (jam - aktif.mulai) / (aktif.selesai - aktif.mulai);
  const kuota = Math.max(2, Math.round(40 * (1 - berjalan) * 0.6));
  return {
    buka: true, kloter: aktif, kuota,
    estimasi: siap.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  };
}

/** Catat aktivitas akun (masuk / keluar) ke daftar notifikasi akun tersebut. */
export function catatAktivitasAkun(email, jenis, perangkat = "browser ini") {
  if (!email) return;
  const kini = new Date();
  const jam = kini.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const tanggal = kini.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const masuk = jenis === "masuk";
  const baru = {
    id: `akun-${jenis}-${kini.getTime()}`, kategori: "akun", jenis, label: "Keamanan Akun",
    judul: masuk ? "Berhasil masuk" : "Kamu keluar dari akun",
    isi: masuk
      ? `Akunmu baru saja masuk dari ${perangkat} pada ${tanggal}, ${jam} WIB. Bukan kamu? Segera ganti password di menu Keamanan & Password.`
      : `Sesi di ${perangkat} sudah diakhiri pada ${tanggal}, ${jam} WIB. Data akunmu tetap aman.`,
    waktu: kini.getTime(), dibaca: false, aksi: masuk ? "keamanan" : undefined,
  };
  simpanNotif(email, [baru, ...ambilNotif(email)]);
}

/** Notifikasi "real-time" yang muncul sekali per sesi saat halaman notifikasi dibuka. */
/** Kabar pesanan siap diambil di kasir (dulu: kurir menjemput pesanan). */
export function notifKurir(kode) {
  return {
    id: `siap-${kode}-${Date.now()}`, kategori: "pesanan", jenis: "siap", label: "Pesanan", kode,
    judul: "Pesananmu Siap Diambil", waktu: Date.now(), dibaca: false,
    isi: "Sesi selesai dikukus! Pesananmu disimpan hangat di kasir Dapur Sengkaling. Tunjukkan kode pesanan saat mengambil.",
    info: "Dapur Sengkaling", status: "Siap diambil", aksi: "lacak",
  };
}
