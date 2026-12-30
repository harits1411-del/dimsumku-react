// ===== Netlify Function: kirim & cek kode OTP lewat WhatsApp (Fonnte) =====
// Token Fonnte & kunci rahasia disimpan di Environment Variables Netlify (TIDAK di kode):
//   FONNTE_TOKEN = token device dari dashboard Fonnte
//   OTP_SECRET   = teks acak panjang (bebas, minimal 32 karakter)
// Server tidak menyimpan kode. Yang dikirim balik ke browser hanya "tanda tangan" (HMAC)
// dari nomor + kode + waktu kedaluwarsa, jadi kode tidak bisa dibaca dari browser.

import crypto from "node:crypto";

const MASA_MS = 5 * 60 * 1000;
const JEDA_KIRIM_MS = 30 * 1000;
const terakhirKirim = new Map(); // pembatas sederhana per nomor (hanya selama server hidup)

const json = (isi, status = 200) => new Response(JSON.stringify(isi), { status, headers: { "Content-Type": "application/json" } });
const rapikan = (n) => String(n || "").replace(/\D/g, "").replace(/^62/, "0");
const tanda = (nomor, kode, exp) => crypto.createHmac("sha256", process.env.OTP_SECRET).update(`${nomor}|${kode}|${exp}`).digest("hex");

export default async (req) => {
  if (req.method !== "POST") return json({ pesan: "Metode tidak didukung." }, 405);
  const token = process.env.FONNTE_TOKEN;
  if (!token || !process.env.OTP_SECRET) return json({ belumDiatur: true, pesan: "Server WhatsApp belum diatur." }, 503);

  let b;
  try { b = await req.json(); } catch { return json({ pesan: "Data tidak valid." }, 400); }
  const nomor = rapikan(b.nomor);
  if (!/^08\d{8,11}$/.test(nomor)) return json({ pesan: "Nomor WhatsApp tidak valid." }, 400);

  if (b.aksi === "kirim") {
    const lalu = terakhirKirim.get(nomor) || 0;
    if (Date.now() - lalu < JEDA_KIRIM_MS) return json({ pesan: "Tunggu sebentar sebelum minta kode lagi." }, 429);
    terakhirKirim.set(nomor, Date.now());

    const kode = String(crypto.randomInt(100000, 1000000));
    const exp = Date.now() + MASA_MS;
    const untuk = String(b.untuk || "Dimi").replace(/[^\w\s.&-]/g, "").slice(0, 40) || "Dimi";
    const pesan = `*${kode}* adalah kode verifikasi ${untuk}.\n\nBerlaku 5 menit. JANGAN berikan kode ini kepada siapa pun, termasuk yang mengaku dari Dimi.`;

    const data = new FormData();
    data.append("target", nomor);
    data.append("message", pesan);
    data.append("countryCode", "62");
    try {
      const r = await fetch("https://api.fonnte.com/send", { method: "POST", headers: { Authorization: token }, body: data });
      const h = await r.json().catch(() => ({}));
      if (!h.status) return json({ pesan: `WhatsApp gagal terkirim${h.reason ? ` (${h.reason})` : ""}.` }, 502);
    } catch {
      return json({ pesan: "Tidak bisa menghubungi server WhatsApp. Coba lagi." }, 502);
    }
    return json({ exp, sig: tanda(nomor, kode, exp) });
  }

  if (b.aksi === "cek") {
    const exp = Number(b.exp);
    const kode = String(b.kode || "");
    if (!/^\d{6}$/.test(kode) || !exp || typeof b.sig !== "string") return json({ cocok: false, pesan: "Data tidak valid." }, 400);
    if (Date.now() > exp) return json({ cocok: false, kedaluwarsa: true });
    const benar = tanda(nomor, kode, exp);
    const cocok = b.sig.length === benar.length && crypto.timingSafeEqual(Buffer.from(b.sig), Buffer.from(benar));
    return json({ cocok });
  }

  return json({ pesan: "Aksi tidak dikenal." }, 400);
};
