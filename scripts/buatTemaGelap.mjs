// Membuat src/styles/temaGelap.css secara otomatis dari semua file CSS proyek.
// Jalankan ulang setiap kali ada perubahan warna di CSS:  node scripts/buatTemaGelap.mjs
//
// Cara kerja: setiap aturan CSS yang berisi warna disalin dengan awalan
// html[data-tema="gelap"], lalu warnanya dibalik: latar terang -> gelap,
// teks gelap -> terang, oranye khas Dimi tetap oranye.

import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(AKAR, "src");
const KELUARAN = path.join(SRC, "styles", "temaGelap.css");
const AWALAN = 'html[data-tema="gelap"]';

// ---------- Cari semua file CSS ----------
function cariCss(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return cariCss(p);
    return e.name.endsWith(".css") && p !== KELUARAN && !p.endsWith("tampilan.css") && !p.endsWith("IntroDimi.css") ? [p] : [];
  });
}
const berkas = cariCss(SRC).sort((a, b) => (a.includes("global.css") ? -1 : b.includes("global.css") ? 1 : a.localeCompare(b)));

// ---------- Warna ----------
const NAMA = { white: "#ffffff", black: "#000000" };
function keRgb(teks) {
  teks = teks.trim().toLowerCase();
  if (NAMA[teks]) teks = NAMA[teks];
  let m = teks.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = teks.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map((x) => (x.endsWith("%") ? parseFloat(x) / 100 : parseFloat(x)));
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  }
  return null;
}
function keHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
}
function keTeks({ h, s, l }, a) {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - c * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  const [r, g, b] = [f(0), f(8), f(4)];
  if (a >= 1) return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `rgba(${r}, ${g}, ${b}, ${+a.toFixed(3)})`;
}
const batas = (x, a, b) => Math.max(a, Math.min(b, x));

/** Ubah satu warna sesuai perannya (latar / teks / garis / bayangan). */
function balik(warna, peran) {
  const rgb = keRgb(warna);
  if (!rgb) return warna;
  if (peran === "bayangan") return `rgba(0, 0, 0, ${+batas(rgb.a * 2.6, 0.2, 0.7).toFixed(3)})`;
  let { h, s, l } = keHsl(rgb);
  const cerah = s > 0.55 && l > 0.3 && l < 0.72; // oranye, merah, hijau khas: biarkan
  if (peran === "latarGradien" && cerah) { l *= 0.66; s *= 0.9; return keTeks({ h, s, l }, rgb.a); }
  if (peran === "latar" || peran === "latarGradien") {
    if (l >= 0.72 || (l >= 0.55 && !cerah)) { l = 0.085 + (1 - l) * 0.3; s = Math.min(s * 0.45, 0.32); }
    else if (l < 0.2) l = Math.max(l, 0.13) + 0.04;
  } else if (peran === "teks") {
    if (l <= 0.5) {
      if (s > 0.5 && l > 0.2) l = 0.7 + (0.5 - l) * 0.25; // cokelat/merah -> oranye/merah terang
      else { l = 0.93 - l * 0.45; s = Math.min(s, 0.3); }
    }
  } else if (peran === "garis") {
    if (l >= 0.62 && !cerah) { l = 0.17 + (1 - l) * 0.3; s = Math.min(s * 0.4, 0.25); }
    else if (l < 0.3) l = 0.85 - l;
  }
  return keTeks({ h, s, l }, rgb.a);
}

const POLA_WARNA = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b/g;
const ubahNilai = (nilai, peran) => nilai.replace(POLA_WARNA, (w) => balik(w, peran));

function peranProp(prop) {
  if (prop === "color" || prop === "fill" || prop === "stroke" || prop === "caret-color" || prop === "text-decoration-color" || prop === "-webkit-text-fill-color") return "teks";
  if (prop.startsWith("background")) return "latar";
  if (prop.startsWith("border") || prop.startsWith("outline") || prop === "column-rule") return "garis";
  if (prop === "box-shadow" || prop === "text-shadow" || prop === "filter") return "bayangan";
  return null;
}

// ---------- Variabel warna ----------
const definisi = {}; // nama -> [{nilai, rule}]
const pemakaian = {}; // nama -> {latar: n, teks: n, ...}
const semuaRoot = [];
for (const f of berkas) {
  const root = postcss.parse(fs.readFileSync(f, "utf8"), { from: f });
  semuaRoot.push([f, root]);
  root.walkDecls((d) => {
    if (d.prop.startsWith("--")) (definisi[d.prop] ||= []).push(d.value);
    const peran = peranProp(d.prop);
    if (!peran) return;
    for (const m of d.value.matchAll(/var\((--[\w-]+)/g)) {
      const p = (pemakaian[m[1]] ||= {});
      p[peran] = (p[peran] || 0) + 1;
    }
  });
}
const adalahWarna = (v) => { const t = v.replace(POLA_WARNA, "").trim(); return t === "" ; };
const varWarna = Object.fromEntries(Object.entries(definisi).filter(([, vs]) => vs.every(adalahWarna)).map(([k, vs]) => [k, vs[0]]));
const peranVar = Object.fromEntries(Object.keys(varWarna).map((k) => {
  const p = pemakaian[k] || {};
  const urut = Object.entries(p).sort((a, b) => b[1] - a[1]);
  return [k, urut[0]?.[0] || (/teks|navy|cokelat|merah$/.test(k) ? "teks" : "latar")];
}));

/** Ganti var(--x) yang perannya beda dengan nilai aslinya, lalu balik warnanya. */
function nilaiGelap(prop, nilai) {
  const peran = peranProp(prop);
  let v = nilai.replace(/var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)/g, (utuh, nama) => {
    if (!varWarna[nama]) return utuh;
    return peranVar[nama] === peran ? utuh : varWarna[nama];
  });
  if (peran === "bayangan" && prop === "filter") {
    return v.replace(/drop-shadow\(([^()]*(?:\([^)]*\))?[^()]*)\)/g, (u) => ubahNilai(u, "bayangan"));
  }
  return ubahNilai(v, peran === "latar" && /gradient/.test(v) ? "latarGradien" : peran);
}

// ---------- Susun CSS gelap ----------
function awalan(sel) {
  return sel.split(",").map((s) => {
    s = s.trim();
    if (s.startsWith(":root")) return AWALAN + s.slice(5);
    if (/^html\b/.test(s)) return AWALAN + s.slice(4);
    return `${AWALAN} ${s}`;
  }).join(",\n");
}

const hasil = postcss.root();
hasil.append(postcss.comment({ text: " DIBUAT OTOMATIS oleh scripts/buatTemaGelap.mjs — jangan diedit manual. " }));
hasil.append(postcss.parse(`${AWALAN} { color-scheme: dark; }`));

let jumlah = 0;
for (const [f, root] of semuaRoot) {
  const bagian = postcss.root();
  root.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes/i.test(rule.parent.name)) return;
    const decls = [];
    rule.each((d) => {
      if (d.type !== "decl") return;
      if (d.prop.startsWith("--")) {
        if (!varWarna[d.prop]) return;
        decls.push(postcss.decl({ prop: d.prop, value: ubahNilai(d.value, peranVar[d.prop]), important: d.important }));
        return;
      }
      if (!peranProp(d.prop)) return;
      if (d.prop === "filter" && !/drop-shadow/.test(d.value)) return;
      decls.push(postcss.decl({ prop: d.prop, value: nilaiGelap(d.prop, d.value), important: d.important }));
    });
    if (!decls.length) return;
    const baru = postcss.rule({ selector: awalan(rule.selector) });
    decls.forEach((d) => baru.append(d));
    // Bungkus ulang dengan @media / @supports seperti aslinya.
    let simpul = baru;
    for (let p = rule.parent; p && p.type === "atrule"; p = p.parent) {
      const at = postcss.atRule({ name: p.name, params: p.params });
      at.append(simpul);
      simpul = at;
    }
    bagian.append(simpul);
    jumlah += decls.length;
  });
  if (bagian.nodes.length) {
    hasil.append(postcss.comment({ text: ` ${path.relative(SRC, f)} ` }));
    hasil.append(bagian.nodes);
  }
}

fs.writeFileSync(KELUARAN, hasil.toResult().css + "\n");
console.log(`temaGelap.css dibuat: ${jumlah} deklarasi dari ${berkas.length} file.`);
