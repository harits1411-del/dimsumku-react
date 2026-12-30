import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";

// Font disimpan di proyek, jadi tetap tampil walau tanpa internet
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./styles/global.css";
import "./styles/temaGelap.css";
import "./styles/tampilan.css";
import "./styles/kategori.css";
import { pasangTampilanAwal } from "./utils/tampilan.js";
import { segarkanKurs } from "./utils/mataUang.js";

// Nama menu lama (masih memakai kata "Mira") di data yang tersimpan di browser diganti ke nama baru, sekali saja.
function hapusNamaMira() {
  const GANTI = [
    ["Siomay Mira Lengkap", "Siomay Lengkap"], ["Cilok Kuah Pedas Mira", "Cilok Kuah Pedas"], ["Cilok Kuah Baso Mira", "Cilok Kuah Baso"],
    ["Cilok Sambal Kacang Mira", "Cilok Sambal Kacang"], ["Tahu Aci Geprek Mira", "Tahu Aci Geprek"],
    ["Paket Komplit Keluarga Mira", "Paket Komplit Keluarga"], ["siomay-mira-lengkap", "siomay-lengkap"], ["cilok-kuah-pedas-mira", "cilok-kuah-pedas"],
    ["cilok-kuah-baso-mira", "cilok-kuah-baso"], ["cilok-sambal-kacang-mira", "cilok-sambal-kacang"], ["tahu-aci-geprek-mira", "tahu-aci-geprek"],
  ];
  for (const tempat of [localStorage, sessionStorage]) {
    try {
      if (tempat.getItem("dimi-tanpa-mira")) continue;
      for (let i = 0; i < tempat.length; i++) {
        const kunci = tempat.key(i);
        if (!kunci?.startsWith("dimi-")) continue;
        const lama = tempat.getItem(kunci);
        if (!lama || !lama.includes("ira")) continue;
        const baru = GANTI.reduce((t, [a, b]) => t.split(a).join(b), lama);
        if (baru !== lama) tempat.setItem(kunci, baru);
      }
      tempat.setItem("dimi-tanpa-mira", "1");
    } catch { /* abaikan */ }
  }
}
hapusNamaMira();

// Nama paket lama di keranjang & riwayat pesanan yang tersimpan di browser diganti ke nama baru, sekali saja.
function gantiNamaPaket() {
  const GANTI = [
    ["Paket Ngedimsum Berdua", "Paket Dimsum Berdua"],
    ["Paket Komplit Keluarga", "Paket Lengkap Keluarga"],
    ["Paket Frozen Siap Kukus", "Paket Beku Siap Kukus"],
  ];
  for (const tempat of [localStorage, sessionStorage]) {
    try {
      if (tempat.getItem("dimi-nama-paket-v2")) continue;
      for (let i = 0; i < tempat.length; i++) {
        const kunci = tempat.key(i);
        if (!kunci?.startsWith("dimi-")) continue;
        const lama = tempat.getItem(kunci);
        if (!lama || !lama.includes("Paket")) continue;
        const baru = GANTI.reduce((t, [a, b]) => t.split(a).join(b), lama);
        if (baru !== lama) tempat.setItem(kunci, baru);
      }
      tempat.setItem("dimi-nama-paket-v2", "1");
    } catch { /* abaikan */ }
  }
}
gantiNamaPaket();

// "Frozen" -> "Beku" dan "Kitchen" -> "Dapur" di data yang tersimpan di browser (keranjang, pesanan,
// favorit, ulasan, notifikasi, pilihan wilayah), sekali saja. Kunci ulasan "dimsum-frozen" ikut dipindah.
function gantiBekuDapur() {
  const GANTI = [
    ["Dimsum Frozen", "Dimsum Beku"], ["dimsum-frozen", "dimsum-beku"], ["Sesi Frozen Box", "Sesi Kotak Beku"],
    ["• Frozen", "• Beku"], ['"opsi":"Frozen', '"opsi":"Beku'],
    ["Kitchen Sengkaling", "Dapur Sengkaling"], ["Kitchen Lowokwaru", "Dapur Lowokwaru"], ["Kitchen Batu", "Dapur Batu"],
  ];
  for (const tempat of [localStorage, sessionStorage]) {
    try {
      if (tempat.getItem("dimi-beku-dapur-v1")) continue;
      const kunciSemua = [];
      for (let i = 0; i < tempat.length; i++) kunciSemua.push(tempat.key(i));
      for (const kunci of kunciSemua) {
        if (!kunci?.startsWith("dimi-")) continue;
        const lama = tempat.getItem(kunci);
        if (lama == null) continue;
        const baru = GANTI.reduce((t, [a, b]) => t.split(a).join(b), lama);
        const kunciBaru = kunci.split("dimsum-frozen").join("dimsum-beku");
        if (kunciBaru !== kunci) { tempat.removeItem(kunci); tempat.setItem(kunciBaru, baru); }
        else if (baru !== lama) tempat.setItem(kunci, baru);
      }
      tempat.setItem("dimi-beku-dapur-v1", "1");
    } catch { /* abaikan */ }
  }
}
gantiBekuDapur();

// Tema (terang/gelap) & bahasa pilihan pengguna dipasang sebelum halaman tampil.
pasangTampilanAwal();

// Kurs mata uang (kalau bahasa selain Indonesia dipilih) diambil dari internet; harga digambar ulang saat kurs datang.
function Akar() {
  const [, setVersi] = useState(0);
  useEffect(() => segarkanKurs(() => setVersi((v) => v + 1)), []);
  return <App />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Akar />
    </BrowserRouter>
  </StrictMode>
);
