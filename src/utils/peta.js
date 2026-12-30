// ===== Peta interaktif (Leaflet + OpenStreetMap) =====
// Leaflet dimuat dari CDN saat halaman alamat dibuka, jadi tidak perlu `npm install`.
// Peta jalan memakai OpenStreetMap — gratis tanpa API key (sudah dites tampil di browser).

const VERSI = "1.9.4";
let janji = null;

/** Muat Leaflet sekali saja. Hasil: objek L. */
export function muatLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (janji) return janji;
  janji = new Promise((selesai, gagal) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `https://unpkg.com/leaflet@${VERSI}/dist/leaflet.css`;
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = `https://unpkg.com/leaflet@${VERSI}/dist/leaflet.js`;
    js.onload = () => selesai(window.L);
    js.onerror = () => { janji = null; gagal(new Error("Leaflet gagal dimuat")); };
    document.head.appendChild(js);
  });
  return janji;
}

export const UBIN = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  atribusi: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
};

const NOMINATIM = "https://nominatim.openstreetmap.org";

/** Cari tempat di Indonesia → [{ nama, lat, lng }]. */
export async function cariTempat(teks) {
  const url = `${NOMINATIM}/search?format=json&limit=5&countrycodes=id&accept-language=id&q=${encodeURIComponent(teks)}`;
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error("Pencarian gagal");
  const data = await r.json();
  return data.map((d) => ({ nama: d.display_name, lat: Number(d.lat), lng: Number(d.lon) }));
}

/** Nama jalan dari titik koordinat (reverse geocoding). */
export async function namaLokasi(lat, lng) {
  const url = `${NOMINATIM}/reverse?format=json&zoom=18&accept-language=id&lat=${lat}&lon=${lng}`;
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error("Lokasi tidak ditemukan");
  const d = await r.json();
  return d.display_name || "";
}

const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Cari titik dari alamat lengkap yang diketik pengguna.
 * Alamat Indonesia sering memuat RT/RW & nomor rumah yang tidak dikenal peta,
 * jadi bila tidak ketemu, alamat disederhanakan bertahap (maks. 3 percobaan,
 * berjeda 1 detik sesuai aturan layanan OpenStreetMap).
 * Hasil: { nama, lat, lng, tepat } atau null. tepat=false → hanya ketemu daerahnya.
 */
export async function cariAlamat(teks) {
  const bersih = teks
    .replace(/\b(RT|RW)\s*\.?\s*\d+/gi, "")
    .replace(/\b(No|Nomor)\.?\s*\d+[a-z]?/gi, "")
    .replace(/\s*\/\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/(,\s*)+/g, ", ")
    .replace(/^[,\s]+|[,\s]+$/g, "")
    .trim();
  const bagian = bersih.split(",").map((b) => b.trim()).filter(Boolean);
  const percobaan = [teks.trim(), bersih];
  if (bagian.length > 2) percobaan.push(bagian.slice(1).join(", "));
  const unik = [...new Set(percobaan)].filter((p) => p.length >= 5).slice(0, 3);
  for (let i = 0; i < unik.length; i++) {
    if (i > 0) await jeda(1100);
    const h = await cariTempat(unik[i]);
    if (h.length) return { ...h[0], tepat: i < 2 };
  }
  return null;
}
