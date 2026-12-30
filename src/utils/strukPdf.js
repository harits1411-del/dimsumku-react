// ===== Struk pesanan dalam bentuk PDF (dibuat langsung di browser, tanpa library tambahan) =====
// PDF ditulis manual: 1 halaman lebar struk (80 mm), huruf Courier supaya angka rata kanan rapi.

import { formatUang } from "./mataUang.js";
import logoDimi from "../assets/images/logo-dimi.png";

/** Logo PNG → JPEG berlatar putih (PDF bisa memuat JPEG langsung). */
async function siapkanLogo() {
  try {
    const img = new Image();
    img.src = logoDimi;
    await img.decode();
    const kanvas = document.createElement("canvas");
    kanvas.width = img.naturalWidth;
    kanvas.height = img.naturalHeight;
    const ctx = kanvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, kanvas.width, kanvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise((r) => kanvas.toBlob(r, "image/jpeg", 0.92));
    return { data: new Uint8Array(await blob.arrayBuffer()), lebar: kanvas.width, tinggi: kanvas.height };
  } catch {
    return null; // kalau gagal, struk tetap dibuat dengan judul teks
  }
}

const LEBAR = 300; // pt (± 106 mm)
const TEPI = 18;
const KOLOM = (ukuran) => Math.floor((LEBAR - TEPI * 2) / (ukuran * 0.6)); // jumlah huruf per baris (Courier = 0,6 em)

/** Huruf di luar Latin dasar diganti supaya aman di font standar PDF (WinAnsi). */
const PETA = { "€": 128, "–": 150, "—": 151, "•": 149, "‘": 145, "’": 146, "“": 147, "”": 148, "…": 133, "×": 215 };
function keByte(teks) {
  const hasil = [];
  for (const h of teks.normalize("NFC")) {
    const k = h.codePointAt(0);
    if (PETA[h]) hasil.push(PETA[h]);
    else if (k === 10 || (k >= 32 && k <= 126)) hasil.push(k);
    else if (k >= 160 && k <= 255) hasil.push(k);
    else hasil.push(63); // "?"
  }
  return hasil;
}
const lolos = (b) => b.flatMap((x) => (x === 40 || x === 41 || x === 92 ? [92, x] : [x]));

/** Pecah teks panjang jadi beberapa baris. */
function bungkus(teks, maks) {
  const kata = String(teks).split(/\s+/);
  const baris = [];
  let kini = "";
  for (const k of kata) {
    if ((kini + " " + k).trim().length > maks) { if (kini) baris.push(kini); kini = k; } else kini = (kini + " " + k).trim();
  }
  if (kini) baris.push(kini);
  return baris.length ? baris : [""];
}

/**
 * Susun isi struk lalu kembalikan Blob PDF.
 * p: { kode, tanggal (Date), bayar, lunas, cara, alamat, item:[{nama,jumlah,harga,opsi,catatan}], subtotal, potongan, voucher, ongkir, total, catatanDapur }
 */
export async function buatStrukPdf(p) {
  const logo = await siapkanLogo();
  const baris = []; // { teks, ukuran, tebal, rata: "kiri"|"tengah"|"kanan", jarak }
  const tulis = (teks, o = {}) => baris.push({ teks, ukuran: 9, tebal: false, rata: "kiri", jarak: 4, ...o });
  const garis = (o = {}) => baris.push({ garis: true, jarak: 6, ...o });
  const kiriKanan = (kiri, kanan, o = {}) => {
    const u = o.ukuran || 9;
    const maks = KOLOM(u);
    const ruang = Math.max(1, maks - kanan.length - 1);
    const bagian = bungkus(kiri, ruang);
    bagian.forEach((b, i) => tulis(i === bagian.length - 1 ? b.padEnd(maks - kanan.length) + kanan : b, { ...o, jarak: i === bagian.length - 1 ? o.jarak ?? 4 : 1 }));
  };
  const uang = (n) => formatUang(n);

  if (logo) {
    const lebarLogo = 130;
    baris.push({ gambar: true, lebar: lebarLogo, tinggi: (lebarLogo * logo.tinggi) / logo.lebar, jarak: 6 });
  } else tulis("DIMI DIMSUM", { ukuran: 16, tebal: true, rata: "tengah", jarak: 2 });
  tulis("Jl. Sidomakmur, Mulyoagung, Sengkaling", { ukuran: 8, rata: "tengah", jarak: 1 });
  tulis("Kec. Dau, Kab. Malang, Jawa Timur 65151", { ukuran: 8, rata: "tengah", jarak: 1 });
  tulis("Dimsum, siomay & cilok kukus segar", { ukuran: 8, rata: "tengah", jarak: 8 });
  tulis("STRUK PESANAN", { ukuran: 10, tebal: true, rata: "tengah", jarak: 6 });
  garis();
  kiriKanan("No. Pesanan", `#${p.kode}`);
  const t = p.tanggal instanceof Date ? p.tanggal : new Date(p.tanggal);
  kiriKanan("Tanggal", `${t.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} ${t.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}`);
  kiriKanan("Pembayaran", p.bayar || "QRIS");
  kiriKanan("Status", p.lunas ? "LUNAS" : "BAYAR DI KASIR", { tebal: true });
  kiriKanan("Penerimaan", "Ambil di Dapur Sengkaling");
  garis({ jarak: 8 });

  for (const i of p.item) {
    kiriKanan(`${i.jumlah}x ${i.nama}`, uang(i.harga * i.jumlah), { tebal: true, jarak: 1 });
    tulis(`   @ ${uang(i.harga)}`, { ukuran: 8, jarak: 1 });
    if (i.opsi) bungkus(i.opsi, KOLOM(8) - 3).forEach((b) => tulis(`   ${b}`, { ukuran: 8, jarak: 1 }));
    if (i.catatan) bungkus(`Catatan: ${i.catatan}`, KOLOM(8) - 3).forEach((b) => tulis(`   ${b}`, { ukuran: 8, jarak: 1 }));
    baris[baris.length - 1].jarak = 6;
  }
  if (p.catatanDapur) {
    bungkus(`Catatan dapur: ${p.catatanDapur}`, KOLOM(8)).forEach((b) => tulis(b, { ukuran: 8, jarak: 1 }));
    baris[baris.length - 1].jarak = 6;
  }
  garis();
  const subtotal = p.subtotal ?? p.item.reduce((n, i) => n + i.harga * i.jumlah, 0);
  kiriKanan("Subtotal", uang(subtotal));
  if (p.potongan > 0) kiriKanan(`Potongan${p.voucher ? ` (${p.voucher})` : ""}`, `-${uang(p.potongan)}`);
  kiriKanan("Ongkir", "Tanpa ongkir");
  garis({ jarak: 6 });
  kiriKanan("TOTAL", uang(p.total ?? subtotal - (p.potongan || 0)), { ukuran: 12, tebal: true, jarak: 10 });
  garis({ jarak: 10 });
  tulis("Terima kasih sudah memesan di Dimi!", { ukuran: 9, tebal: true, rata: "tengah", jarak: 3 });
  tulis("Simpan struk ini sebagai bukti pesanan.", { ukuran: 8, rata: "tengah", jarak: 8 });
  tulis("Dokumen demo untuk tugas sekolah -", { ukuran: 7, rata: "tengah", jarak: 1 });
  tulis("bukan bukti transaksi resmi.", { ukuran: 7, rata: "tengah", jarak: 0 });

  // ---- Hitung tinggi halaman ----
  let tinggi = TEPI;
  for (const b of baris) tinggi += b.garis ? b.jarak + 2 : (b.gambar ? b.tinggi : b.ukuran) + b.jarak;
  tinggi += TEPI;

  // ---- Tulis perintah gambar ----
  const perintah = [];
  let y = tinggi - TEPI;
  for (const b of baris) {
    if (b.garis) {
      y -= b.jarak / 2;
      perintah.push(`0.6 G [2 2] 0 d ${TEPI} ${y.toFixed(1)} m ${LEBAR - TEPI} ${y.toFixed(1)} l S [] 0 d`);
      y -= b.jarak / 2 + 2;
      continue;
    }
    if (b.gambar) {
      y -= b.tinggi;
      perintah.push(`q ${b.lebar.toFixed(1)} 0 0 ${b.tinggi.toFixed(1)} ${((LEBAR - b.lebar) / 2).toFixed(1)} ${y.toFixed(1)} cm /Im1 Do Q`);
      y -= b.jarak;
      continue;
    }
    y -= b.ukuran;
    const lebarTeks = b.teks.length * b.ukuran * 0.6;
    const x = b.rata === "tengah" ? (LEBAR - lebarTeks) / 2 : b.rata === "kanan" ? LEBAR - TEPI - lebarTeks : TEPI;
    perintah.push({ teks: b.teks, x, y, ukuran: b.ukuran, tebal: b.tebal });
    y -= b.jarak;
  }

  // ---- Rakit file PDF ----
  const isiStream = [];
  for (const c of perintah) {
    if (typeof c === "string") isiStream.push(...keByte(c + "\n"));
    else {
      isiStream.push(...keByte(`BT /${c.tebal ? "F2" : "F1"} ${c.ukuran} Tf 0.07 0.09 0.17 rg ${c.x.toFixed(1)} ${c.y.toFixed(1)} Td (`));
      isiStream.push(...lolos(keByte(c.teks)));
      isiStream.push(...keByte(") Tj ET\n"));
    }
  }
  const objek = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LEBAR} ${Math.ceil(tinggi)}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >>${logo ? " /XObject << /Im1 8 0 R >>" : ""} >> /Contents 4 0 R >>`,
    null, // stream
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Title (Struk ${p.kode}) /Producer (Dimi Dimsum) >>`,
  ];
  if (logo) objek.push({ kamus: `<< /Type /XObject /Subtype /Image /Width ${logo.lebar} /Height ${logo.tinggi} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.data.length} >>`, data: logo.data });
  const keluar = [...keByte("%PDF-1.4\n%")].concat([226, 227, 207, 211], keByte("\n"));
  const posisi = [];
  objek.forEach((o, i) => {
    posisi.push(keluar.length);
    keluar.push(...keByte(`${i + 1} 0 obj\n`));
    if (o === null) {
      keluar.push(...keByte(`<< /Length ${isiStream.length} >>\nstream\n`), ...isiStream, ...keByte("\nendstream"));
    } else if (typeof o === "object") {
      keluar.push(...keByte(`${o.kamus}\nstream\n`));
      for (const x of o.data) keluar.push(x);
      keluar.push(...keByte("\nendstream"));
    } else keluar.push(...keByte(o));
    keluar.push(...keByte("\nendobj\n"));
  });
  const awalXref = keluar.length;
  let xref = `xref\n0 ${objek.length + 1}\n0000000000 65535 f \n`;
  for (const pos of posisi) xref += `${String(pos).padStart(10, "0")} 00000 n \n`;
  xref += `trailer\n<< /Size ${objek.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${awalXref}\n%%EOF`;
  keluar.push(...keByte(xref));
  return new Blob([new Uint8Array(keluar)], { type: "application/pdf" });
}

/** Buat & unduh struk PDF. */
export async function unduhStrukPdf(p) {
  const url = URL.createObjectURL(await buatStrukPdf(p));
  const a = document.createElement("a");
  a.href = url;
  a.download = `struk-${p.kode}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
