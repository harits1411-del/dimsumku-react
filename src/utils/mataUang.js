// ===== Mata uang mengikuti bahasa/negara yang dipilih di Pengaturan =====
// Harga di data Dimi ditulis dalam Rupiah. Saat bahasa lain dipilih, harga DITAMPILKAN dalam mata uang
// negara tersebut memakai kurs. Kurs diambil dari internet (open.er-api.com, gratis) dan disimpan 12 jam;
// kalau tidak ada internet, dipakai kurs perkiraan di bawah. Pembayaran demo tetap dihitung dalam Rupiah.

const KUNCI_PREF = "dimi-preferensi";
const KUNCI_KURS = "dimi-kurs";

/** Bahasa → [mata uang, format angka]. Satu bahasa dipakai banyak negara, jadi dipilih negara asal/terbesarnya. */
export const MATA_UANG_BAHASA = {
  id: ["IDR", "id-ID"], en: ["USD", "en-US"], af: ["ZAR", "af-ZA"], sq: ["ALL", "sq-AL"], am: ["ETB", "am-ET"],
  ar: ["SAR", "ar-SA"], hy: ["AMD", "hy-AM"], az: ["AZN", "az-AZ"], be: ["BYN", "be-BY"], bn: ["BDT", "bn-BD"],
  bs: ["BAM", "bs-BA"], bg: ["EUR", "bg-BG"], my: ["MMK", "my-MM"], ca: ["EUR", "ca-ES"], cs: ["CZK", "cs-CZ"],
  ny: ["MWK", "en-MW"], "zh-CN": ["CNY", "zh-CN"], "zh-TW": ["TWD", "zh-TW"], da: ["DKK", "da-DK"], de: ["EUR", "de-DE"],
  et: ["EUR", "et-EE"], es: ["EUR", "es-ES"], fa: ["IRR", "fa-IR"], fr: ["EUR", "fr-FR"], ga: ["EUR", "ga-IE"],
  hi: ["INR", "hi-IN"], hr: ["EUR", "hr-HR"], is: ["ISK", "is-IS"], it: ["EUR", "it-IT"], iw: ["ILS", "he-IL"],
  ja: ["JPY", "ja-JP"], ka: ["GEL", "ka-GE"], kk: ["KZT", "kk-KZ"], km: ["KHR", "km-KH"], ko: ["KRW", "ko-KR"],
  ht: ["HTG", "fr-HT"], ku: ["IQD", "ar-IQ"], ky: ["KGS", "ky-KG"], lo: ["LAK", "lo-LA"], lv: ["EUR", "lv-LV"],
  lt: ["EUR", "lt-LT"], lb: ["EUR", "lb-LU"], hu: ["HUF", "hu-HU"], mk: ["MKD", "mk-MK"], mg: ["MGA", "mg-MG"],
  ms: ["MYR", "ms-MY"], mt: ["EUR", "mt-MT"], mi: ["NZD", "en-NZ"], mn: ["MNT", "mn-MN"], ne: ["NPR", "ne-NP"],
  nl: ["EUR", "nl-NL"], no: ["NOK", "nb-NO"], ps: ["AFN", "ps-AF"], pl: ["PLN", "pl-PL"], pt: ["EUR", "pt-PT"],
  ro: ["RON", "ro-RO"], ru: ["RUB", "ru-RU"], rw: ["RWF", "rw-RW"], sm: ["WST", "en-WS"], sr: ["RSD", "sr-RS"],
  st: ["LSL", "en-LS"], sn: ["USD", "en-ZW"], si: ["LKR", "si-LK"], sk: ["EUR", "sk-SK"], sl: ["EUR", "sl-SI"],
  so: ["SOS", "so-SO"], sw: ["KES", "sw-KE"], sv: ["SEK", "sv-SE"], tl: ["PHP", "fil-PH"], tg: ["TJS", "tg-TJ"],
  ta: ["INR", "ta-IN"], th: ["THB", "th-TH"], tr: ["TRY", "tr-TR"], tk: ["TMT", "tk-TM"], uk: ["UAH", "uk-UA"],
  ur: ["PKR", "ur-PK"], uz: ["UZS", "uz-UZ"], vi: ["VND", "vi-VN"], xh: ["ZAR", "xh-ZA"], el: ["EUR", "el-GR"],
  zu: ["ZAR", "zu-ZA"], fi: ["EUR", "fi-FI"],
};

/** Kurs perkiraan cadangan: jumlah mata uang tersebut untuk 1 USD. 1 USD dianggap Rp 16.500. */
const IDR_PER_USD = 16500;
const PER_USD = {
  USD: 1, EUR: 0.92, ZAR: 18, ALL: 92, ETB: 130, SAR: 3.75, AMD: 390, AZN: 1.7, BYN: 3.3, BDT: 120, BAM: 1.8,
  MMK: 2100, CZK: 23, MWK: 1740, CNY: 7.2, TWD: 32, DKK: 6.9, IRR: 42000, INR: 84, ISK: 138, ILS: 3.7, JPY: 150,
  GEL: 2.7, KZT: 490, KHR: 4050, KRW: 1380, HTG: 132, IQD: 1310, KGS: 87, LAK: 21800, HUF: 360, MKD: 57, MGA: 4600,
  MYR: 4.4, NZD: 1.7, MNT: 3400, NPR: 135, NOK: 10.8, AFN: 70, PLN: 4, RON: 4.6, RUB: 92, RWF: 1400, WST: 2.7,
  RSD: 108, LSL: 18, LKR: 300, SOS: 571, KES: 129, SEK: 10.6, PHP: 57, TJS: 10.7, THB: 35, TRY: 41, TMT: 3.5,
  UAH: 41, PKR: 280, UZS: 12700, VND: 25500,
};

function bahasaTersimpan() {
  try { return JSON.parse(localStorage.getItem(KUNCI_PREF))?.bahasa || "id"; } catch { return "id"; }
}

function kursTersimpan() {
  try {
    const k = JSON.parse(localStorage.getItem(KUNCI_KURS));
    return k && k.rates ? k : null;
  } catch { return null; }
}

/** Kode bahasa → info mata uang yang dipakai sekarang. */
export function mataUangAktif(bahasa = bahasaTersimpan()) {
  const [kode, lokal] = MATA_UANG_BAHASA[bahasa] || MATA_UANG_BAHASA.id;
  return { kode, lokal };
}

/** Berapa unit mata uang tujuan untuk Rp 1. */
function kursDariRupiah(kode) {
  if (kode === "IDR") return 1;
  const live = kursTersimpan();
  if (live?.rates?.[kode]) return live.rates[kode];
  return (PER_USD[kode] ?? 1) / IDR_PER_USD;
}

export const sumberKurs = () => (kursTersimpan() ? "kurs internet" : "kurs perkiraan");

/** Format nilai Rupiah ke mata uang aktif. idr = angka Rupiah. */
export function formatUang(idr, { tanda = false } = {}) {
  const { kode, lokal } = mataUangAktif();
  const n = Number(idr) || 0;
  const awal = tanda ? (n < 0 ? "-" : n > 0 ? "+" : "") : n < 0 ? "-" : "";
  const mutlak = Math.abs(n);
  if (kode === "IDR") return `${awal}Rp ${mutlak.toLocaleString("id-ID")}`;
  const nilai = mutlak * kursDariRupiah(kode);
  try {
    const dasar = { style: "currency", currency: kode, currencyDisplay: "narrowSymbol" };
    // Mata uang tanpa sen (Yen, Won, dll.) tetap bulat; lainnya pakai 2 angka desimal kalau nilainya kecil.
    const punyaSen = new Intl.NumberFormat(lokal, dasar).resolvedOptions().maximumFractionDigits > 0;
    const desimal = punyaSen && nilai < 100 ? 2 : 0;
    return awal + new Intl.NumberFormat(lokal, { ...dasar, minimumFractionDigits: desimal, maximumFractionDigits: desimal }).format(nilai);
  } catch {
    return `${awal}${kode} ${nilai.toFixed(2)}`;
  }
}

/** Ganti tulisan "Rp 20.000" / "Rp20.000" di dalam kalimat ke mata uang aktif. */
export function ubahRupiahDiTeks(teks) {
  if (typeof teks !== "string" || mataUangAktif().kode === "IDR" || !/Rp\s?\d/.test(teks)) return teks;
  return teks.replace(/([+-]?)Rp\s?(\d{1,3}(?:\.\d{3})+|\d+)/g, (_, t, angka) => {
    const n = Number(angka.replace(/\./g, ""));
    return (t || "") + formatUang(n);
  });
}

/** Ambil kurs terbaru dari internet (maks. sekali per 12 jam). Memanggil onBaru() kalau kurs berubah. */
export function segarkanKurs(onBaru) {
  if (mataUangAktif().kode === "IDR") return;
  const lama = kursTersimpan();
  if (lama && Date.now() - (lama.waktu || 0) < 12 * 3600 * 1000) return;
  fetch("https://open.er-api.com/v6/latest/IDR")
    .then((r) => r.json())
    .then((d) => {
      if (d?.result !== "success" || !d.rates) return;
      try { localStorage.setItem(KUNCI_KURS, JSON.stringify({ rates: d.rates, waktu: Date.now() })); } catch { /* abaikan */ }
      onBaru?.();
    })
    .catch(() => { /* tanpa internet: tetap pakai kurs perkiraan */ });
}
