// ===== Alamat pengiriman versi DEMO (disimpan di browser per akun) =====
// Dipakai halaman Alamat Pengiriman (/alamat) dan bagian Alamat di Pengaturan.

/** Titik dapur Dimi (Dapur Sengkaling — Jl. Sidomakmur, Mulyoagung, Kec. Dau). Titik peta perkiraan. Jarak & estimasi dihitung dari sini. */
import { rapikanNama } from "./akunDemo.js";

export const DAPUR = { nama: "Dapur Sengkaling", alamat: "Jl. Sidomakmur, Mulyoagung, Sengkaling, Kec. Dau, Kabupaten Malang, Jawa Timur 65151", lat: -7.9190, lng: 112.5900 };
/** Batas jangkauan kurir instan (km). */
export const JANGKAUAN_KM = 15;

export const TIPE = [
  { id: "rumah", label: "Rumah" },
  { id: "kantor", label: "Kantor" },
  { id: "kos", label: "Kos/Lain" },
];

const kunci = (email) => `dimi-alamat:${email.trim().toLowerCase()}`;

/** Alamat contoh untuk akun yang belum punya alamat (sekitar Singosari & Malang). */
function alamatAwal(p) {
  return [
    { id: 1, label: "Rumah Pribadi", tipe: "rumah", penerima: p.nama || "Pelanggan Dimi", kontak: p.whatsapp || "0812-3456-7890",
      alamat: "Jl. Melati Indah No. 24, RT 03 / RW 05, Singosari, Kabupaten Malang, Jawa Timur 65153",
      catatan: "Pagar hijau samping musala", utama: true, lat: -7.8862, lng: 112.6612 },
    { id: 2, label: "Sekolah / Kantor", tipe: "kantor", penerima: `${p.nama || "Pelanggan Dimi"} (SMKN 2 Singosari)`, kontak: p.whatsapp || "0812-3456-7890",
      alamat: "Jl. Perusahaan No. 20, Tunjungtirto, Singosari, Kabupaten Malang, Jawa Timur 65153",
      catatan: "Titip di pos satpam, jam 09.00 – 15.00 WIB", utama: false, lat: -7.9001, lng: 112.6693 },
    { id: 3, label: "Rumah Orang Tua – Lowokwaru", tipe: "rumah", penerima: "Ibu Hj. Maryam", kontak: "0813-8901-2345",
      alamat: "Jl. Soekarno Hatta No. 9, Jatimulyo, Lowokwaru, Kota Malang, Jawa Timur 65141",
      catatan: "Depan apotek, rumah cat krem", utama: false, lat: -7.9437, lng: 112.6219 },
  ];
}

/** Lengkapi data lama (tanpa tipe/koordinat) supaya tetap bisa dipakai. */
function rapikan(a, i) {
  const contoh = alamatAwal({})[i] || alamatAwal({})[0];
  return {
    tipe: "rumah", catatan: "", ...a,
    lat: typeof a.lat === "number" ? a.lat : contoh.lat,
    lng: typeof a.lng === "number" ? a.lng : contoh.lng,
  };
}

export function ambilAlamat(email, profil = {}) {
  try {
    const isi = JSON.parse(localStorage.getItem(kunci(email)));
    if (Array.isArray(isi)) return isi.map(rapikan);
  } catch { /* abaikan */ }
  return alamatAwal(profil);
}

/** Simpan daftar alamat. Selalu ada tepat 1 alamat utama (bila daftar tidak kosong). */
export function simpanAlamat(email, daftar) {
  const ada = daftar.some((a) => a.utama);
  const rapi = daftar.map((a, i) => ({ ...a, penerima: rapikanNama(a.penerima || ""), utama: ada ? a.utama : i === 0 }));
  try { localStorage.setItem(kunci(email), JSON.stringify(rapi)); } catch { /* abaikan */ }
  return rapi;
}

/** Jarak garis lurus (km) antara 2 titik koordinat. */
export function jarakKm(a, b = DAPUR) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Estimasi sampai: 15 menit kukus + perjalanan kurir ±25 km/jam (jalan berkelok ×1.3). */
export function estimasi(km) {
  const jalan = Math.round(((km * 1.3) / 25) * 60);
  const awal = 15 + jalan;
  return `${awal}–${awal + 5} mnt`;
}

/** Tautan untuk membuka titik alamat di Google Maps. */
export const tautanGoogleMaps = (a) => `https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}`;
