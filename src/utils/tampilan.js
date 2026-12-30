// ===== Bahasa & tema tampilan website Dimi =====
// Dipakai halaman Pengaturan (sudah login & belum login) dan dijalankan sekali saat website dibuka (main.jsx).
//
// Bahasa: website ditulis dalam Bahasa Indonesia. Bahasa lain diterjemahkan otomatis
// oleh mesin Google Terjemahan (perlu internet). Tema: Mode Terang / Mode Gelap.

const KUNCI_PREF = "dimi-preferensi";
const KUNCI_SESI_BAHASA = "dimi-bahasa-sesi";

/** Bahasa yang tersedia di website Dimi.
 *  Cukup Indonesia & Inggris karena pelanggan Dimi ada di Malang Raya. */
export const BAHASA_UTAMA = [
  { kode: "id", nama: "Bahasa Indonesia" },
  { kode: "en", nama: "English" },
];
export const SEMUA_BAHASA = BAHASA_UTAMA;
export const namaBahasa = (kode) => SEMUA_BAHASA.find((b) => b.kode === kode)?.nama || "Bahasa Indonesia";

export const TEMA = [
  { id: "terang", judul: "Mode Terang (Bawaan)", sub: "Latar terang, tampilan bawaan", ikon: "matahari" },
  { id: "gelap", judul: "Mode Gelap", sub: "Nyaman di mata saat malam hari", ikon: "bulan" },
];

/** Data lama ("Bahasa Indonesia (ID)", tema "otomatis") diubah ke format baru. */
export function rapikanTampilan(p = {}) {
  let bahasa = p.bahasa || "id";
  if (!SEMUA_BAHASA.some((b) => b.kode === bahasa)) {
    const m = String(bahasa).match(/\(([A-Z]{2})\)/);
    const kode = m ? m[1].toLowerCase() : "id";
    bahasa = SEMUA_BAHASA.some((b) => b.kode === kode) ? kode : "id";
  }
  const tema = p.tema === "gelap" ? "gelap" : "terang";
  return { ...p, bahasa, tema };
}

export function ambilTampilan() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(KUNCI_PREF)) || {}; } catch { /* abaikan */ }
  return rapikanTampilan(p);
}

// ---------- Tema ----------
export function terapkanTema(tema, { halus = false } = {}) {
  const akar = document.documentElement;
  if (halus) { akar.classList.add("ganti-tema"); setTimeout(() => akar.classList.remove("ganti-tema"), 400); }
  if (tema === "gelap") akar.dataset.tema = "gelap";
  else delete akar.dataset.tema;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = tema === "gelap" ? "#120f1e" : "#ffffff";
}

// ---------- Bahasa (Google Terjemahan) ----------
function aturCookie(nilai) {
  const host = location.hostname;
  const kadaluarsa = nilai ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  const isi = `googtrans=${nilai}; path=/${kadaluarsa}`;
  document.cookie = isi;
  if (host.includes(".")) {
    document.cookie = `${isi}; domain=${host}`;
    document.cookie = `${isi}; domain=.${host}`;
  }
}

/** Google Terjemahan mengganti teks dengan elemen <font>; React jadi bisa error saat memperbarui
 *  halaman. Tambalan kecil ini membuat React mengabaikan elemen yang sudah dipindah. */
function tambalReact() {
  if (window.__dimiTambalTerjemah || typeof Node !== "function") return;
  window.__dimiTambalTerjemah = true;
  const hapusAsli = Node.prototype.removeChild;
  Node.prototype.removeChild = function (anak) {
    if (anak.parentNode !== this) return anak;
    return hapusAsli.apply(this, arguments);
  };
  const sisipAsli = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function (baru, acuan) {
    if (acuan && acuan.parentNode !== this) return baru;
    return sisipAsli.apply(this, arguments);
  };
}

function muatPenerjemah() {
  if (document.getElementById("dimi-gt-skrip")) return;
  tambalReact();
  let wadah = document.getElementById("google_translate_element");
  if (!wadah) {
    wadah = document.createElement("div");
    wadah.id = "google_translate_element";
    wadah.style.display = "none";
    document.body.appendChild(wadah);
  }
  window.dimiMulaiTerjemah = () => {
    new window.google.translate.TranslateElement({ pageLanguage: "id", autoDisplay: false }, "google_translate_element");
  };
  const s = document.createElement("script");
  s.id = "dimi-gt-skrip";
  s.src = "https://translate.google.com/translate_a/element.js?cb=dimiMulaiTerjemah";
  s.async = true;
  s.onerror = () => {
    window.dispatchEvent(new CustomEvent("dimi-terjemah-gagal"));
  };
  document.body.appendChild(s);
}

/** Pasang bahasa. Mengganti bahasa perlu memuat ulang halaman supaya hasil terjemahan bersih. */
export function terapkanBahasa(kode, { muatUlang = false } = {}) {
  document.documentElement.lang = kode === "id" ? "id" : kode;
  if (kode === "id") {
    aturCookie("");
    if (muatUlang) location.reload();
    return;
  }
  aturCookie(`/id/${kode}`);
  if (muatUlang) location.reload();
  else muatPenerjemah();
}

/** Dipanggil sekali saat website dibuka.
 *  Setiap kali website baru dibuka (tab/browser baru), bahasa selalu mulai dari Bahasa Indonesia.
 *  Pilihan English hanya berlaku selama tab itu masih terbuka (termasuk saat pindah halaman / muat ulang). */
export function pasangTampilanAwal() {
  let p = ambilTampilan();
  let sesiBaru = true;
  try { sesiBaru = !sessionStorage.getItem(KUNCI_SESI_BAHASA); sessionStorage.setItem(KUNCI_SESI_BAHASA, "1"); } catch { /* abaikan */ }
  if (sesiBaru && p.bahasa !== "id") {
    p = { ...p, bahasa: "id" };
    try { localStorage.setItem(KUNCI_PREF, JSON.stringify(p)); } catch { /* abaikan */ }
  }
  terapkanTema(p.tema);
  const cookie = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
  if (p.bahasa !== "id") terapkanBahasa(p.bahasa);
  else if (cookie && cookie[1] && cookie[1] !== "/id/id") aturCookie("");
}
