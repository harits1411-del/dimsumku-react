// ===== Rapikan teks lama yang sudah tersimpan di browser (revisi guru) =====
// Data contoh (notifikasi, riwayat transaksi, pesanan) dibuat sebelum revisi,
// jadi masih bisa berisi "Kloter", "pcs", "diskon"/"discount", "Login", "Poin", dan "Voucher". Fungsi ini menggantinya saat dibaca.

const ganti = (t) =>
  t
    .replace(/(^|[^\w-])(kloter|Kloter|KLOTER)(nya)?(?![\w-])/g, (m, a, k, nya) =>
      a + (k === "KLOTER" ? "SESI" : k === "Kloter" ? "Sesi" : "sesi") + (nya || ""))
    .replace(/(^|[^\w-])pcs(?![\w-])/g, (m, a) => `${a}buah`)
    // diskon / discount -> potongan
    .replace(/(^|[^\w-])(diskon|Diskon|DISKON|discount|Discount|DISCOUNT)(nya)?(?![\w-])/g, (m, a, k, nya) =>
      a + (k === k.toUpperCase() ? "POTONGAN" : k[0] === k[0].toUpperCase() ? "Potongan" : "potongan") + (nya || ""))
    .replace(/Sesi Kukus (Pagi|Siang|Sore|Malam) #/g, "Pesanan #").replace(/^Sesi Kukus$/, "Pesanan").replace("Login Berhasil 🔐", "Berhasil masuk").replace(/^Login berhasil$/, "Berhasil masuk").replace("Kamu Keluar dari Akun 👋", "Kamu keluar dari akun")
    // Voucher -> Kupon (judul "Flash Voucher 25% Terbatas" -> "Kupon Kilat 25%")
    .replace(/^Flash Voucher 25% Terbatas$/, "Kupon Kilat 25%").replace(/^Flash Deal$/, "Promo Kilat")
    // Member: level "Member Perak" / "Member Dimi Perak" -> "Anggota Dimi Perak", nama program "Member Dimi" -> "Anggota Member"
    .replace("Selamat bergabung di Member Dimi!", "Selamat bergabung jadi Anggota Member!").replace(/^Member Dimi$/, "Anggota Member")
    .replace(/\bMember (?:Dimi )?(Perunggu|Perak|Emas|Platinum)\b/g, "Anggota Dimi $1")
    .replace(/\b(voucher|Voucher|VOUCHER)(mu|nya)?\b/g, (m, k, s) => (k === "VOUCHER" ? "KUPON" : k === "Voucher" ? "Kupon" : "kupon") + (s || ""))
    // Nama pilihan menu di Detail Produk yang dulu berbahasa Inggris -> bahasa Indonesia
    .replace(/\bChili Oil\b/g, "Minyak Cabai").replace(/\bSaus Mayo\b(?!nes)/g, "Saus Mayones").replace(/\bNori Flakes\b/g, "Serpihan Nori")
    .replace(/\bTambah Tobiko\b/g, "Tambah Telur Ikan (Tobiko)").replace(/\bBakar Golden\b/g, "Bakar Keemasan").replace(/\bSaus Barbeque\b/g, "Saus Panggang")
    .replace(/\bMix 3 Rasa\b/g, "Campur 3 Rasa").replace(/\bFull Ayam Ori\b/g, "Ayam Ori Semua").replace(/\bFull Udang\b/g, "Udang Semua").replace(/\bBox Ice Gel\b/g, "Kotak Gel Pendingin")
    // Poin -> Skor (kecuali "poin OVO", nama program milik OVO)
    .replace(/\b(poin|Poin|POIN)(mu|nya)?\b(?! OVO)/g, (m, k, s) => (k === "POIN" ? "SKOR" : k === "Poin" ? "Skor" : "skor") + (s || ""));

/** Ganti semua teks di dalam objek/array (kode seperti "kloter" dan "kloter-8824" tidak diubah). */
export function revisiTeks(nilai) {
  if (typeof nilai === "string") return /\s/.test(nilai) || /^[A-Z/]/.test(nilai) ? ganti(nilai) : nilai;
  if (Array.isArray(nilai)) return nilai.map(revisiTeks);
  if (nilai && typeof nilai === "object") return Object.fromEntries(Object.entries(nilai).map(([k, v]) => [k, revisiTeks(v)]));
  return nilai;
}
