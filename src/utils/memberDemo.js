// ===== Anggota Dimi & Poin Kukus (versi demo, tersimpan di browser per akun) =====
// Aturan:
// 1. Setelah daftar lalu login, akun OTOMATIS menjadi Member Perunggu.
// 2. Tiap transaksi SELESAI (sudah diambil / lewat batas waktu ambil) dapat
//    10 Poin Kukus tiap Rp 1.000 (maks. 1.000 poin dasar per transaksi),
//    ditambah cashback poin sesuai level: Perak 5%, Emas 10%, Platinum 15%.
// 3. +100 poin tiap ulasan untuk menu yang sudah dibeli (1 ulasan per pesanan).
// 4. Ada dua angka:
//    - saldo  : poin yang bisa ditukar jadi voucher (berkurang saat ditukar)
//    - terkumpul : total poin yang pernah didapat → menentukan level (tidak pernah turun)
// 5. Level: Perak 5.000+, Emas 15.000+, Platinum 30.000+ poin terkumpul.
//    Saat naik level, voucher hadiah otomatis masuk (Rp 10.000 / 20.000 / 30.000).
// 6. Tukar poin jadi voucher (makin tinggi level, makin hemat).
// 7. Kupon level PERAK5 / EMAS8 / PLATINUM10 bisa dipakai berulang selama levelnya terpenuhi.
// 8. Semua voucher tetap ikut aturan website: 1 voucher per pesanan.

import { ambilNotif, simpanNotif } from "./notifDemo.js";
import { revisiTeks } from "./revisiTeks.js";

export const POIN_PER_RIBU = 10;
export const POIN_MAKS_TRANSAKSI = 1000;
export const POIN_ULASAN = 100;

export const LEVEL_MEMBER = [
  {
    id: "perunggu", nama: "Perunggu", min: 0, cashback: 0, hadiah: 0,
    judul: "Selamat Datang di Keluarga Dimi",
    untung: ["10 Skor Kukus tiap belanja Rp 1.000", "Tukar 2.000 skor = kupon Rp 10.000", "+100 skor tiap ulasan", "Bisa memakai kupon DIMIBARU20"],
  },
  {
    id: "perak", nama: "Perak", min: 5000, cashback: 5, hadiah: 10000,
    judul: "Makin Sering, Makin Hemat",
    untung: ["Hadiah naik level: kupon Rp 10.000", "Cashback 5% skor tiap transaksi", "Tukar lebih hemat: 5.400 skor = kupon Rp 30.000", "Kupon PERAK5: potongan 5% (maks. Rp 5.000), min. belanja Rp 40.000"],
  },
  {
    id: "emas", nama: "Emas", min: 15000, cashback: 10, hadiah: 20000,
    judul: "Pelanggan Andalan Dimi",
    untung: ["Hadiah naik level: kupon Rp 20.000", "Cashback 10% skor tiap transaksi", "Tukar lebih hemat: 8.400 skor = kupon Rp 50.000", "Kupon EMAS8: potongan 8% (maks. Rp 8.000), min. belanja Rp 40.000"],
  },
  {
    id: "platinum", nama: "Platinum", min: 30000, cashback: 15, hadiah: 30000,
    judul: "Sahabat Dimi",
    untung: ["Hadiah naik level: kupon Rp 30.000", "Cashback 15% skor tiap transaksi", "Tukar paling hemat: 10.800 skor = kupon Rp 70.000", "Kupon PLATINUM10: potongan 10% (maks. Rp 10.000), tanpa minimal belanja"],
  },
];

const urutanLevel = (id) => LEVEL_MEMBER.findIndex((l) => l.id === id);

/** Pilihan tukar poin. `level` = level minimal yang boleh memakai pilihan ini. */
export const PILIHAN_TUKAR = [
  { id: "t10", poin: 2000, nilai: 10000, level: "perunggu" },
  { id: "t30", poin: 5400, nilai: 30000, level: "perak" },
  { id: "t50", poin: 8400, nilai: 50000, level: "emas" },
  { id: "t70", poin: 10800, nilai: 70000, level: "platinum" },
];

/** Kupon khusus level (bisa dipakai berulang, 1 kupon per pesanan). */
export const KUPON_LEVEL = {
  PERAK5: { level: "perak", label: "Kupon Anggota Dimi Perak: potongan 5% (maks. Rp 5.000), min. belanja Rp 40.000", min: 40000, hitung: (s) => Math.min(5000, Math.round(s * 0.05)) },
  EMAS8: { level: "emas", label: "Kupon Anggota Dimi Emas: potongan 8% (maks. Rp 8.000), min. belanja Rp 40.000", min: 40000, hitung: (s) => Math.min(8000, Math.round(s * 0.08)) },
  PLATINUM10: { level: "platinum", label: "Kupon Anggota Dimi Platinum: potongan 10% (maks. Rp 10.000), tanpa minimal belanja", min: 0, hitung: (s) => Math.min(10000, Math.round(s * 0.1)) },
};

const kunci = (email) => `dimi-member:${(email || "tamu").toLowerCase()}`;
const KOSONG = { poin: 0, terkumpul: 0, sejak: null, dihitung: [], ulasan: [], riwayat: [], voucher: [], versi: 2 };

function baca(email) {
  try {
    const d = JSON.parse(localStorage.getItem(kunci(email)));
    if (d && typeof d.poin === "number") {
      // Data versi lama: total terkumpul dianggap sama dengan saldo.
      return { ...KOSONG, ...d, terkumpul: typeof d.terkumpul === "number" ? d.terkumpul : d.poin, versi: 2 };
    }
  } catch { /* abaikan */ }
  return null;
}
function tulis(email, d) {
  try { localStorage.setItem(kunci(email), JSON.stringify(d)); } catch { /* abaikan */ }
  return d;
}

/** Data member lengkap. sejak = null berarti belum tercatat sebagai member. */
export function ambilMember(email) {
  const d = baca(email);
  if (!d) return { ...KOSONG };
  // Riwayat lama (masih bertulisan "poin") dirapikan jadi "skor" saat dibaca.
  return { ...d, riwayat: (d.riwayat || []).map((r) => ({ ...r, ket: revisiTeks(r.ket) })) };
}

export const sudahMember = (d) => Boolean(d?.sejak);

function kabar(email, isi) {
  simpanNotif(email, [{ kategori: "promo", label: "Anggota Member", waktu: Date.now(), dibaca: false, ...isi }, ...ambilNotif(email)]);
}

const catat = (d, jumlah, ket) => ({ ...d, riwayat: [{ waktu: Date.now(), jumlah, ket }, ...(d.riwayat || [])].slice(0, 60) });

const kodeAcak = (awal) => `${awal}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

/** Jadikan member (otomatis saat login). sejak = tanggal daftar akun bila ada. */
export function gabungMember(email, sejak) {
  const d = ambilMember(email);
  if (d.sejak) return d;
  const baru = tulis(email, { ...d, sejak: sejak || Date.now() });
  kabar(email, {
    id: `gabung-${Date.now()}`, jenis: "level",
    judul: "Selamat bergabung jadi Anggota Member!",
    isi: "Kamu otomatis menjadi Anggota Dimi Perunggu. Dapat 10 Skor Kukus tiap belanja Rp 1.000, lalu tukar skormu jadi kupon.",
  });
  return baru;
}

/** Level saat ini (dari poin terkumpul), level berikutnya, dan persen menuju level berikutnya. */
export function infoMember(terkumpul) {
  const i = LEVEL_MEMBER.reduce((n, l, k) => (terkumpul >= l.min ? k : n), 0);
  const kini = LEVEL_MEMBER[i];
  const lanjut = LEVEL_MEMBER[i + 1] || null;
  const persen = lanjut ? Math.min(100, Math.round(((terkumpul - kini.min) / (lanjut.min - kini.min)) * 100)) : 100;
  return { kini, lanjut, persen };
}

/** Poin dari satu transaksi: 10 poin / Rp 1.000 (maks. 1.000) + cashback level. */
export function rincianPoin(total, level) {
  const dasar = Math.min(POIN_MAKS_TRANSAKSI, Math.floor((total || 0) / 1000) * POIN_PER_RIBU);
  const cashback = Math.floor((dasar * (level?.cashback || 0)) / 100);
  return { dasar, cashback, jumlah: dasar + cashback };
}
export const poinPesanan = (total, level) => rincianPoin(total, level).jumlah;

/** Nomor member tetap untuk satu email, contoh "DM-2611 4820". */
export function nomorMember(email = "") {
  const h = [...email].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);
  const s = String(h % 100000000).padStart(8, "0");
  return `DM-${s.slice(0, 4)} ${s.slice(4)}`;
}

/**
 * Tambah poin ke saldo & terkumpul. Bila naik level: kirim kabar + voucher hadiah.
 * Mengembalikan data terbaru + naikKe (level baru) bila ada.
 */
export function tambahPoin(email, jumlah, { kode, ket, judul } = {}) {
  let d = ambilMember(email);
  if (!d.sejak) d = gabungMember(email);
  const lamaLevel = infoMember(d.terkumpul).kini;
  d = catat({ ...d, poin: d.poin + jumlah, terkumpul: d.terkumpul + jumlah, dihitung: kode ? [...d.dihitung, kode] : d.dihitung }, jumlah, ket || "Tambahan skor");
  kabar(email, {
    id: `poin-${kode || Date.now()}`, jenis: "poin",
    judul: judul || `+${jumlah.toLocaleString("id-ID")} Skor Kukus`,
    isi: `${ket || "Skor masuk"}. Saldo skormu sekarang ${d.poin.toLocaleString("id-ID")}.`,
  });
  const levelBaru = infoMember(d.terkumpul).kini;
  let naikKe = null;
  if (urutanLevel(levelBaru.id) > urutanLevel(lamaLevel.id)) {
    naikKe = levelBaru;
    // Hadiah voucher untuk setiap level yang dilewati.
    for (const l of LEVEL_MEMBER.slice(urutanLevel(lamaLevel.id) + 1, urutanLevel(levelBaru.id) + 1)) {
      d = { ...d, voucher: [{ kode: `HADIAH${l.id.toUpperCase()}`, nilai: l.hadiah, sumber: `Hadiah naik ke ${l.nama}`, waktu: Date.now(), dipakai: false }, ...d.voucher] };
      kabar(email, {
        id: `level-${l.id}-${Date.now()}`, jenis: "level",
        judul: `Selamat, kamu naik ke Anggota Dimi ${l.nama}!`,
        isi: `Kupon hadiah Rp ${l.hadiah.toLocaleString("id-ID")} sudah masuk ke akunmu. Keuntungan baru: cashback ${l.cashback}% skor dan kupon khusus Anggota Dimi ${l.nama}.`,
      });
    }
  }
  tulis(email, d);
  return { ...d, naikKe };
}

/** Beri poin untuk pesanan yang sudah selesai tapi belum dihitung. */
export function sinkronPoin(email, pesananSelesai) {
  let d = ambilMember(email);
  if (!d.sejak) d = gabungMember(email); // akun lama yang belum tercatat
  for (const p of pesananSelesai) {
    if (!p?.kode || d.dihitung.includes(p.kode)) continue;
    if ((p.dibuatAsli ?? p.dibuat ?? 0) < d.sejak) continue; // pesanan sebelum jadi member tidak dihitung (pakai waktu asli, bukan waktu yang dimajukan mode demo)
    const r = rincianPoin(p.total, infoMember(d.terkumpul).kini);
    if (r.jumlah <= 0) { d = tulis(email, { ...d, dihitung: [...d.dihitung, p.kode] }); continue; }
    const ket = `Pesanan #${p.kode}${r.cashback ? ` (termasuk cashback ${r.cashback.toLocaleString("id-ID")} skor)` : ""}`;
    d = tambahPoin(email, r.jumlah, { kode: p.kode, ket });
  }
  return d;
}

/**
 * Poin ulasan: +100 untuk satu pesanan selesai yang memuat menu ini dan belum pernah diulas.
 * kodePesanan = daftar kode pesanan selesai yang memuat menu tsb.
 */
export function poinUlasan(email, kodePesanan, namaMenu) {
  const d = ambilMember(email);
  const kode = kodePesanan.find((k) => !(d.ulasan || []).includes(k));
  if (!kode) return { dapat: 0, data: d };
  tulis(email, { ...d, ulasan: [...(d.ulasan || []), kode] });
  const baru = tambahPoin(email, POIN_ULASAN, { ket: `Ulasan ${namaMenu} (pesanan #${kode})`, judul: `+${POIN_ULASAN} Skor dari ulasan` });
  return { dapat: POIN_ULASAN, data: baru };
}

/** Pilihan tukar yang boleh dipakai level ini. */
export function tukarTersedia(terkumpul) {
  const i = urutanLevel(infoMember(terkumpul).kini.id);
  return PILIHAN_TUKAR.map((t) => ({ ...t, boleh: urutanLevel(t.level) <= i }));
}

/** Tukar poin jadi voucher. Mengembalikan { ok, pesan, data }. */
export function tukarPoin(email, idPilihan) {
  const d = ambilMember(email);
  const t = tukarTersedia(d.terkumpul).find((x) => x.id === idPilihan);
  if (!t) return { ok: false, pesan: "Pilihan tukar tidak ditemukan.", data: d };
  if (!t.boleh) return { ok: false, pesan: `Pilihan ini untuk Anggota Dimi ${LEVEL_MEMBER[urutanLevel(t.level)].nama} ke atas.`, data: d };
  if (d.poin < t.poin) return { ok: false, pesan: `Skormu kurang ${(t.poin - d.poin).toLocaleString("id-ID")} lagi.`, data: d };
  const kode = kodeAcak("TKR");
  const baru = tulis(email, catat({
    ...d, poin: d.poin - t.poin,
    voucher: [{ kode, nilai: t.nilai, sumber: `Tukar ${t.poin.toLocaleString("id-ID")} skor`, waktu: Date.now(), dipakai: false }, ...d.voucher],
  }, -t.poin, `Ditukar jadi kupon Rp ${t.nilai.toLocaleString("id-ID")} (${kode})`));
  return { ok: true, pesan: `Berhasil! Kupon ${kode} senilai Rp ${t.nilai.toLocaleString("id-ID")} sudah masuk.`, data: baru, kode };
}

/** Voucher member yang bisa dipakai: voucher hadiah/tukar yang belum dipakai + kupon level. */
export function voucherMember(email) {
  const d = ambilMember(email);
  if (!d.sejak) return {};
  const hasil = {};
  for (const v of d.voucher || []) {
    if (v.dipakai) continue;
    hasil[v.kode] = { label: `${v.sumber}: potongan Rp ${v.nilai.toLocaleString("id-ID")}`, min: 0, hitung: () => v.nilai, member: true, sekali: true };
  }
  const i = urutanLevel(infoMember(d.terkumpul).kini.id);
  for (const [k, a] of Object.entries(KUPON_LEVEL)) {
    if (urutanLevel(a.level) <= i) hasil[k] = { label: a.label, min: a.min, hitung: a.hitung, member: true };
  }
  return hasil;
}

/** Tandai voucher sekali-pakai sebagai terpakai (dipanggil setelah pembayaran). */
export function pakaiVoucherMember(email, kode) {
  const d = ambilMember(email);
  if (!(d.voucher || []).some((v) => v.kode === kode && !v.dipakai)) return d;
  return tulis(email, { ...d, voucher: d.voucher.map((v) => (v.kode === kode ? { ...v, dipakai: true, dipakaiPada: Date.now() } : v)) });
}
