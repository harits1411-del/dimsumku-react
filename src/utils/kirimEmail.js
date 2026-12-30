// ===== Kirim kode OTP ke email sungguhan lewat EmailJS =====
// Website Dimi belum punya server, jadi pengiriman email memakai layanan gratis EmailJS
// (https://www.emailjs.com) yang dipanggil langsung dari browser.
//
// CARA MENGISI (cukup sekali):
//   1. Daftar di emailjs.com → Email Services → Add New Service → Gmail → sambungkan Gmail Dimi.
//      Salin "Service ID"  → isi SERVICE_ID di bawah.
//   2. Email Templates → Create New Template.
//        To Email : {{to_email}}
//        Subject  : Kode Verifikasi Dimi: {{kode}}
//        Content  : Kode verifikasi reset kata sandi kamu: {{kode}}
//                   Berlaku {{masa}} menit. Jangan bagikan kode ini kepada siapa pun.
//      Simpan, salin "Template ID" → isi TEMPLATE_ID.
//   3. Account → General → salin "Public Key" → isi PUBLIC_KEY.
//
// Selama belum diisi, kode OTP hanya dicatat di Console browser (F12) sebagai mode demo.

import { namaAkun } from "./akunDemo.js";

export const EMAILJS = {
  SERVICE_ID: "service_9y61c4f",
  TEMPLATE_ID: "template_k7avuj7",
  PUBLIC_KEY: "g_tm3z8V3_WPOFN5t",
};

/** Nama browser & sistem sederhana, contoh: "Chrome di Windows". */
function namaPerangkat() {
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? "Microsoft Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone/iPad"
    : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "perangkat lain";
  return `${browser} di ${os}`;
}

export const emailAktif = () => Boolean(EMAILJS.SERVICE_ID && EMAILJS.TEMPLATE_ID && EMAILJS.PUBLIC_KEY);

/**
 * Kirim kode OTP ke alamat email.
 * Hasil: { ok: true, demo: false } bila terkirim lewat EmailJS,
 *        { ok: true, demo: true } bila EmailJS belum diisi (kode dicatat di Console),
 *        { ok: false, pesan } bila gagal.
 */
export async function kirimKodeOtp(email, kode, masaMenit) {
  if (!emailAktif()) {
    console.info(`%c[Demo Dimi] EmailJS belum diisi. Kode OTP untuk ${email}: ${kode}`, "color:#e56f0e;font-weight:bold");
    return { ok: true, demo: true };
  }
  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: EMAILJS.SERVICE_ID,
        template_id: EMAILJS.TEMPLATE_ID,
        user_id: EMAILJS.PUBLIC_KEY,
        template_params: {
          // Nama sesuai template "One-Time Password" di EmailJS.
          email,
          // Sapaan "Halo <nama>," — pakai nama saat daftar.
          nama_pengguna: namaAkun(email) || "Pelanggan Dimi",
          passcode: kode,
          time: new Date(Date.now() + masaMenit * 60000).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
          // Info tambahan seperti email OTP Tokopedia / TikTok.
          waktu: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) + " WIB",
          perangkat: namaPerangkat(),
          // Cadangan bila template memakai nama lain.
          to_email: email,
          kode,
          masa: masaMenit,
        },
      }),
    });
    if (!res.ok) {
      const teks = await res.text();
      console.error("[Dimi] EmailJS gagal:", res.status, teks);
      return { ok: false, pesan: "Email gagal dikirim. Coba lagi beberapa saat lagi." };
    }
    return { ok: true, demo: false };
  } catch (err) {
    console.error("[Dimi] EmailJS error:", err);
    return { ok: false, pesan: "Tidak bisa terhubung. Periksa koneksi internet kamu." };
  }
}
