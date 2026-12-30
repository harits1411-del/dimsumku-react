// ===== OTP WhatsApp: panggil server /api/otp-wa (Vercel; di Netlify diarahkan ke Netlify Function) =====
// Kalau server belum ada (misal saat `npm run dev` biasa) atau token belum diatur,
// hasilnya { mode: "demo" } supaya fitur tetap bisa dicoba.

const ALAMAT = "/api/otp-wa";

async function panggil(isi) {
  const r = await fetch(ALAMAT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(isi) });
  const jenis = r.headers.get("content-type") || "";
  if (!jenis.includes("application/json")) return { demo: true }; // function tidak ada (dev server Vite)
  const data = await r.json();
  if (data.belumDiatur) return { demo: true };
  if (!r.ok) throw new Error(data.pesan || "Gagal menghubungi server.");
  return data;
}

/** Kirim kode ke WhatsApp. Hasil: { mode: "wa", exp, sig } atau { mode: "demo" }. */
export async function kirimOtpWa(nomor, untuk) {
  try {
    const h = await panggil({ aksi: "kirim", nomor, untuk });
    return h.demo ? { mode: "demo" } : { mode: "wa", exp: h.exp, sig: h.sig };
  } catch (e) {
    if (e instanceof TypeError) return { mode: "demo" }; // jaringan / server lokal tidak ada
    throw e;
  }
}

/** Cek kode yang diketik. Hasil: { cocok, kedaluwarsa? } */
export async function cekOtpWa(nomor, kode, tiket) {
  return panggil({ aksi: "cek", nomor, kode, exp: tiket.exp, sig: tiket.sig });
}
