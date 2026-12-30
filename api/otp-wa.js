// ===== Vercel Function: /api/otp-wa =====
// Isinya sama dengan Netlify Function (netlify/functions/otp-wa.mjs), jadi logika OTP
// cukup ditulis di satu tempat. Token disimpan di Environment Variables Vercel:
//   FONNTE_TOKEN dan OTP_SECRET  (JANGAN ditulis di kode)
import otpWa from "../netlify/functions/otp-wa.mjs";

export function POST(request) {
  return otpWa(request);
}

export function GET(request) {
  return otpWa(request); // dijawab "Metode tidak didukung."
}
