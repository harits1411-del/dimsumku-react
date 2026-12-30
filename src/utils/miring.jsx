// ===== Kata asing dicetak miring (revisi guru) =====
// miring("Dimsum Frozen") → Dimsum <i class="asing">Frozen</i>
// Nilai yang bukan teks (angka, elemen, daftar) dikembalikan apa adanya.

const POLA = /\b(discount|fresh|frozen|juicy|food grade|creamy|smoky|steamed|daily|batch|real-time)\b/gi;

import { ubahRupiahDiTeks } from "./mataUang.js";

export function miring(nilai) {
  if (typeof nilai !== "string") return nilai;
  nilai = ubahRupiahDiTeks(nilai); // "Rp 20.000" ikut mata uang negara yang dipilih
  POLA.lastIndex = 0;
  if (!POLA.test(nilai)) return nilai;
  POLA.lastIndex = 0;
  const bagian = [];
  let akhir = 0;
  let i = 0;
  for (const m of nilai.matchAll(POLA)) {
    if (m.index > akhir) bagian.push(nilai.slice(akhir, m.index));
    bagian.push(<i key={i++} className="asing">{m[0]}</i>);
    akhir = m.index + m[0].length;
  }
  if (akhir < nilai.length) bagian.push(nilai.slice(akhir));
  return <>{bagian}</>;
}
