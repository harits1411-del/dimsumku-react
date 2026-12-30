// ===== Data Halaman Promo (versi demo) =====
// ----- Isi file ini (folder Bersama: dipakai lebih dari satu halaman) -----
// • Data promo: voucher, flash sale harian, paket bundling. Ubah isi promo DI SINI.
import { menu } from "./dataMenu.js";
// Foto paket = kolase foto menu asli isi paket (folder assets/images/paket). Ganti file-nya kalau toko punya foto paket asli.
import fotoPaketBerdua from "../../assets/images/paket/paket-ngedimsum-berdua.jpg";
import fotoPaketKeluarga from "../../assets/images/paket/paket-komplit-keluarga.jpg";

// Fungsi: cari data menu (foto, harga) berdasarkan nama.
const cari = (nama) => menu.find((m) => m.nama === nama);

/** Voucher yang bisa disalin / diklaim. */
export const voucher = [
  {
    kode: "DIMIKUKUS25", label: "Promo Kilat", warna: "merah", info: "Berakhir 23.59 WIB", ikonInfo: "jam",
    judul: "Potongan 25%",
    isi: "Berlaku untuk semua menu Dimi. Min. belanja Rp 50.000, potongan maksimal hingga Rp 20.000.",
  },
  {
    kode: "AMBILHEMAT", label: "Ambil di Toko", warna: "biru", info: "Hari Ini", ikonInfo: "rumah",
    judul: "Potongan Rp 5.000",
    isi: "Berlaku untuk semua menu Dimi. Min. belanja Rp 35.000, ambil langsung di Dapur Sengkaling.",
  },
  {
    kode: "PLATTERSERU", label: "Promo Spesial", warna: "oranye", info: "Sisa 2 Kuota", ikonInfo: "api", infoMerah: true,
    judul: "Potongan 15%",
    isi: "Berlaku untuk semua menu Dimi. Potongan langsung tanpa minimal belanja, kuota terbatas.",
  },
];

/** Voucher rahasia: tidak dipajang, tapi muncul sebagai kartu setelah kodenya diketik di "Punya Kode Promo?". */
export const voucherRahasia = [
  {
    kode: "DIMIBARU20", label: "Kode Rahasia", warna: "biru", info: "Pengguna Baru", ikonInfo: "kado",
    judul: "Potongan 20%", rahasia: true,
    isi: "Khusus pengguna baru. Potongan 20% untuk semua menu Dimi, maksimal Rp 25.000, tanpa minimal belanja.",
  },
];

/** Kode tambahan yang bisa diketik di "Punya Kode Promo?". */
export const kodeRahasia = { DIMIBARU20: "Potongan 20% pengguna baru", ...Object.fromEntries(voucher.map((v) => [v.kode, v.judul])) };

/** Semua menu yang bisa masuk flash sale (harga promo ditulis langsung, bukan dihitung). */
const kandidatFlash = {
  "Dimsum Mentai": { hargaPromo: 21000, diskon: 25,
    deskripsi: "Dimsum lembut dengan isian ayam yang gurih dan berair, disajikan dengan saus mentai yang lembut." },
  "Platter Mentai": { hargaPromo: 85000, diskon: 15,
    deskripsi: "Dimsum lezat yang disajikan dengan saus mentai yang lembut dan gurih di atasnya. Memiliki perpaduan rasa yang nikmat." },
  "Single Moza": { hargaPromo: 26500, diskon: 20,
    deskripsi: "Dimsum dengan tekstur lembut dan cita rasa gurih, disajikan dengan taburan keju mozzarella yang meleleh di atasnya." },
  "Siomay Lengkap": { hargaPromo: 9500, diskon: 20,
    deskripsi: "Siomay ikan tenggiri lembut, tahu, telur, kol, dan kentang dengan siraman bumbu kacang gurih mantap." },
  "Cilok Kuah Pedas": { hargaPromo: 4000, diskon: 20,
    deskripsi: "Cilok kenyal dengan kuah pedas gurih yang kaya rasa dan sensasi pedas nikmat di setiap suapan." },
  "Cilok Kuah Baso": { hargaPromo: 4000, diskon: 20,
    deskripsi: "Cilok kenyal dengan kuah kaldu bening hangat dan cita rasa khas yang ringan." },
  "Cilok Sambal Kacang": { hargaPromo: 4000, diskon: 20,
    deskripsi: "Cilok kenyal berbalur bumbu kacang kental gurih legit." },
  "Tahu Aci Geprek": { hargaPromo: 4000, diskon: 20,
    deskripsi: "Tahu aci goreng renyah kenyal dengan lumuran sambal geprek bawang pedas mantap." },
  "Dimsum Ori": { hargaPromo: 2400, diskon: 20,
    deskripsi: "Dimsum ayam orisinal berkulit lembut, cocok dicocol saus sambal. Bisa beli satuan." },
  "Dimsum Beku": { hargaPromo: 25500, diskon: 15,
    deskripsi: "Dimsum beku isian ayam pilihan, praktis disimpan dan siap dikukus kapan saja." },
};

/**
 * Jadwal flash sale: 3 kloter yang bergantian setiap hari pukul 00:00
 * (saat hitung mundur 23:59:59 habis). Tanggal 16 Nov 2026 = kloter A.
 */
export const JADWAL_FLASH = [
  ["Dimsum Mentai", "Platter Mentai", "Single Moza", "Siomay Lengkap"],      // A
  ["Cilok Kuah Pedas", "Cilok Sambal Kacang", "Tahu Aci Geprek", "Dimsum Ori"], // B
  ["Dimsum Beku", "Cilok Kuah Baso", "Dimsum Mentai", "Siomay Lengkap"], // C
];
const PATOKAN = Date.UTC(2026, 10, 16); // hari kloter A

/** Kunci hari lokal, contoh "2026-11-16". Berganti tepat pukul 00:00 waktu perangkat. */
export function kunciHari(t = new Date()) {
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

/** Daftar menu flash sale untuk hari tertentu (kunci "YYYY-MM-DD"). */
export function flashHariIni(kunci = kunciHari()) {
  const [y, m, d] = kunci.split("-").map(Number);
  const selisihHari = Math.round((Date.UTC(y, m - 1, d) - PATOKAN) / 86400000);
  const urutan = ((selisihHari % JADWAL_FLASH.length) + JADWAL_FLASH.length) % JADWAL_FLASH.length;
  return JADWAL_FLASH[urutan].map((nama) => ({ ...cari(nama), ...kandidatFlash[nama] }));
}

/** Flash sale hari ini (untuk kode lama yang masih memakai nama ini). */
export const flashSale = flashHariIni();

/** Paket bundling. foto = gambar paket di keranjang, pembayaran & pesanan. */
export const bundling = [
  {
    nama: "Paket Dimsum Berdua", porsi: "2 Orang", ikonPorsi: "orang2", warna: "oranye",
    sub: "Solusi kencan atau ngemil santai berdua paling favorit.",
    isi: ["2× Dimsum Mentai", "2× Tahu Aci Geprek", "Gratis 2 Wadah Minyak Cabai Ekstra"],
    hargaAwal: 70000, harga: 55000,
    foto: fotoPaketBerdua, // kolase: Dimsum Mentai + Tahu Aci Geprek
  },
  {
    nama: "Paket Lengkap Keluarga", porsi: "4–5 Orang", ikonPorsi: "orang3", warna: "oranye", unggulan: true,
    sub: "Perpaduan dimsum mentai bakar dan siomay kukus hangat berlimpah.",
    isi: ["1× Platter Mentai (20 buah)", "2× Siomay Lengkap", "1× Single Moza"],
    hargaAwal: 157000, harga: 132000,
    foto: fotoPaketKeluarga, // kolase: Platter Mentai + Siomay Lengkap + Single Moza
  },
  {
    nama: "Paket Beku Siap Kukus", porsi: "Stok Lemari Pembeku", ikonPorsi: "salju", warna: "biru",
    sub: "Praktis disimpan di rumah, cukup kukus 8 menit langsung kenyal gurih.",
    isi: ["2× Kemasan Dimsum Beku (isi 20 buah)", "Gratis Minyak Cabai Botol 100 ml", "Gratis Saus Mentai Botol"],
    hargaAwal: 60000, harga: 54000,
    foto: cari("Dimsum Beku")?.foto, // foto menu Dimsum Beku (fotonya sudah berupa paket frozen)
  },
];

/** Foto paket bundling berdasarkan nama (dipakai keranjang untuk paket yang dulu masuk tanpa foto). */
export const fotoPaket = (nama) => bundling.find((b) => b.nama === nama)?.foto;

export const jaminan = [
  { ikon: "kukus", judul: "Dikukus Segar Sesuai Pesanan", isi: "Bukan masakan kemarin, disiapkan hangat saat sesi masuk." },
  { ikon: "awan", judul: "Garansi Rasa & Saus Melimpah", isi: "Daging padat mantap dengan racikan minyak cabai khas Dimi." },
  { ikon: "rumah", judul: "Ambil Hangat di Dapur Sengkaling", isi: "Disimpan hangat di kasir dalam kotak bersegel higienis sampai kamu datang." },
];
