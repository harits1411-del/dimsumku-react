// ----- Isi file ini (folder Bersama: dipakai lebih dari satu halaman) -----
// • Data semua menu: nama, harga, foto, kategori, slide hero Beranda. Ubah HARGA / NAMA / FOTO menu DI SINI (berlaku di semua halaman).

import { formatUang } from "../../utils/mataUang.js";
// Data produk untuk Halaman Beranda.
// Ubah nama, harga, atau foto di sini — halaman ikut berubah otomatis.
import heroSiomay from "../../assets/images/beranda/hero-siomay.jpg";

import katDimsumMentai from "../../assets/images/beranda/kat-dimsum-mentai.jpg";
import katPlatterMentai from "../../assets/images/beranda/kat-platter-mentai.jpg";
import katSingleMoza from "../../assets/images/beranda/kat-single-moza.jpg";
import katDimsumFrozen from "../../assets/images/beranda/kat-dimsum-frozen.jpg";
import katDimsumOri from "../../assets/images/beranda/kat-dimsum-ori.jpg";
import katSiomayLengkap from "../../assets/images/beranda/kat-siomay-lengkap.jpg";

import menuSiomayMira from "../../assets/images/beranda/menu-siomay-mira.jpg";
import menuCilokPedas from "../../assets/images/beranda/menu-cilok-kuah-pedas.jpg";
import menuCilokBaso from "../../assets/images/beranda/menu-cilok-kuah-baso.jpg";
import menuCilokKacang from "../../assets/images/beranda/menu-cilok-sambal-kacang.jpg";
import menuTahuAci from "../../assets/images/beranda/menu-tahu-aci-geprek.jpg";
import menuPaketFrozen from "../../assets/images/beranda/menu-paket-frozen.jpg";

/** Slide di bagian atas (hero). */
export const sorotan = [
  {
    nama: "Siomay Lengkap",
    deskripsi: "Siomay ikan tenggiri lembut, tahu, telur, kol, dan kentang dengan siraman bumbu kacang gurih mantap.",
    harga: 12000,
    foto: heroSiomay,
  },
  {
    nama: "Dimsum Mentai",
    deskripsi: "Dimsum ayam lembut dengan siraman saus mentai bakar yang lembut dan sedikit gosong di atasnya.",
    harga: 28000,
    foto: katDimsumMentai,
  },
  {
    nama: "Cilok Kuah Pedas",
    deskripsi: "Cilok kenyal dalam kuah pedas gurih kaya rempah dengan cabai segar dan taburan bawang goreng.",
    harga: 5000,
    foto: menuCilokPedas,
  },
];

/** Kartu "Kategori Pilihan Dimsum". */
export const kategori = [
  { nama: "Dimsum Mentai", get harga() { return `${formatUang(28000)} /6 buah`; }, foto: katDimsumMentai },
  { nama: "Platter Mentai", get harga() { return `${formatUang(100000)} /20 buah`; }, foto: katPlatterMentai },
  { nama: "Single Moza", get harga() { return `${formatUang(33000)} /6 buah`; }, foto: katSingleMoza },
  { nama: "Dimsum Beku", get harga() { return `${formatUang(30000)} /10 buah`; }, foto: katDimsumFrozen },
  { nama: "Dimsum Ori", get harga() { return `${formatUang(3000)} /buah`; }, foto: katDimsumOri },
  { nama: "Siomay Lengkap", get harga() { return `${formatUang(12000)} /5 buah`; }, foto: katSiomayLengkap },
  { nama: "Cilok Kuah Pedas", get harga() { return `${formatUang(5000)} /10 buah`; }, foto: menuCilokPedas },
  { nama: "Cilok Kuah Baso", get harga() { return `${formatUang(5000)} /10 buah`; }, foto: menuCilokBaso },
  { nama: "Cilok Sambal Kacang", get harga() { return `${formatUang(5000)} /10 buah`; }, foto: menuCilokKacang },
  { nama: "Tahu Aci Geprek", get harga() { return `${formatUang(5000)} /5 buah`; }, foto: menuTahuAci },
];

/** Tab filter "Menu Paling Banyak Dipesan". */
export const tabMenu = [
  { id: "semua", label: "Semua Menu" },
  { id: "dimsum", label: "Menu Dimsum" },
  { id: "siomay-cilok", label: "Siomay, Cilok & Tahu Aci" },
  { id: "frozen", label: "Paket Beku" },
];

/** Kartu "Menu Paling Banyak Dipesan". */
export const menu = [
  {
    nama: "Siomay Lengkap",
    deskripsi: "Siomay ikan tenggiri lembut, tahu, telur, kol, dan kentang dengan siraman bumbu kacang gurih mantap.",
    harga: 12000, rating: "5.0", ulasan: "2.3k", grup: ["siomay-cilok"], foto: menuSiomayMira,
  },
  {
    nama: "Cilok Kuah Pedas",
    deskripsi: "Cilok kenyal dengan kuah pedas gurih yang kaya rasa. Perpaduan bumbu pilihan dan sensasi pedas yang nikmat di setiap suapan.",
    harga: 5000, rating: "4.9", ulasan: "1.1k", grup: ["siomay-cilok"], foto: menuCilokPedas,
  },
  {
    nama: "Cilok Kuah Baso",
    deskripsi: "Cilok bertekstur kenyal yang disajikan dengan kuah hangat dan cita rasa khas. Perpaduan cilok dan kuah yang nikmat.",
    harga: 5000, rating: "4.9", ulasan: "950", grup: ["siomay-cilok"], foto: menuCilokBaso,
  },
  {
    nama: "Cilok Sambal Kacang",
    deskripsi: "Cilok kenyal lembut berbalur bumbu kacang kental gurih legit dengan kecap manis.",
    harga: 5000, rating: "4.9", ulasan: "1.5k", grup: ["siomay-cilok"], foto: menuCilokKacang,
  },
  {
    nama: "Tahu Aci Geprek",
    deskripsi: "Tahu aci goreng renyah kenyal dengan lumuran sambal geprek bawang pedas mantap dan segar.",
    harga: 5000, rating: "4.8", ulasan: "820", grup: ["siomay-cilok"], foto: menuTahuAci,
  },
  {
    nama: "Dimsum Beku",
    deskripsi: "Dimsum Beku dengan isian ayam pilihan yang gurih dan lezat. Praktis disimpan dan siap dimasak kapan saja.",
    harga: 30000, satuan: "isi 10", rating: "5.0", ulasan: "540", grup: ["dimsum", "frozen"], foto: menuPaketFrozen,
  },
  // ----- Menu dimsum (foto dari Kategori Pilihan Dimsum) -----
  {
    nama: "Dimsum Mentai",
    deskripsi: "Dimsum ayam lembut dengan siraman saus mentai bakar yang lembut dan sedikit gosong di atasnya.",
    harga: 28000, satuan: "isi 6", rating: "4.9", ulasan: "1.2k", grup: ["dimsum"], foto: katDimsumMentai,
  },
  {
    nama: "Single Moza",
    deskripsi: "Dimsum ayam dengan lelehan keju mozzarella yang lumer dan taburan peterseli di setiap gigitan.",
    harga: 33000, satuan: "isi 6", rating: "4.9", ulasan: "860", grup: ["dimsum"], foto: katSingleMoza,
  },
  {
    nama: "Dimsum Ori",
    deskripsi: "Dimsum ayam orisinal berkulit lembut dengan isian gurih, cocok dicocol saus sambal.",
    harga: 3000, satuan: "/buah", rating: "4.8", ulasan: "2.1k", grup: ["dimsum"], foto: katDimsumOri,
  },
  {
    nama: "Platter Mentai",
    deskripsi: "Satu loyang besar dimsum mentai untuk arisan, rapat, atau makan bersama keluarga.",
    harga: 100000, satuan: "mulai", rating: "5.0", ulasan: "310", grup: ["dimsum"], foto: katPlatterMentai,
  },
];

/** Format angka menjadi "Rp 12.000". */
export const rupiah = (n) => formatUang(n);

// ===== Satuan per buah (revisi guru: semua harga diberi keterangan jumlah buah, bukan "pcs") =====
// Ubah di sini saja — Beranda, Produk, Detail, Promo, Favorit, dan Pesanan ikut berubah.
export const SATUAN_PCS = {
  "Siomay Lengkap": "/5 buah",
  "Cilok Kuah Pedas": "/10 buah",
  "Cilok Kuah Baso": "/10 buah",
  "Cilok Sambal Kacang": "/10 buah",
  "Tahu Aci Geprek": "/5 buah",
  "Dimsum Mentai": "/6 buah",
  "Platter Mentai": "/20 buah",
  "Single Moza": "/6 buah",
  "Dimsum Ori": "/buah",
  "Dimsum Beku": "/10 buah",
};
const ALIAS = { "Siomay Lengkap": "Siomay Lengkap" };
/** Satuan sebuah menu, contoh satuanPcs("Dimsum Mentai") → "/6 buah". */
export const satuanPcs = (nama) => SATUAN_PCS[ALIAS[nama] || nama] || "";

// Tempelkan satuan ke setiap menu (tanpa tulisan "Mulai").
menu.forEach((m) => {
  m.mulai = false;
  m.satuan = satuanPcs(m.nama);
});
