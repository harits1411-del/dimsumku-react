// ===== Ulasan Pesanan — bagian "Beri Ulasan" di halaman Status Pesanan (sudah login) =====
// ----- Isi file ini -----
// • Bagian ulasan untuk setiap menu di satu pesanan: pilih bintang, tulis ulasan (atau ketuk pesan cepat), kirim.
// • Tampil DI DALAM kartu "Pesanan Sudah Diambil" (setelah menekan "Pesanan Sudah Saya Ambil"),
//   dan di jendela "Beri Ulasan" pada halaman Pesanan Saya (JendelaUlasan di bawah).
// • Ini SATU-SATUNYA tempat menulis ulasan. Halaman Rating menu hanya untuk membaca ulasan.
// • Ulasan disimpan di tempat yang SAMA dengan halaman Rating menu (/produk/<menu>/ulasan),
//   jadi ulasan dari sini ikut tampil di halaman Rating, Detail Produk, dan /ulasan.
// • Ulasan pertama di satu pesanan memberi +100 Poin Kukus (aturan yang sama dengan halaman Rating).
// • Ubah TULISAN: cari teksnya di bagian return ( ... ) di bawah.
// • Ubah WARNA / UKURAN: Bersama/UlasanPesanan.css.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { PilihFotoUlasan } from "../../components/FotoUlasan/FotoUlasan.jsx";
import { ambilDetail, slug } from "./dataDetail.js";
import { POIN_ULASAN, poinUlasan } from "../../utils/memberDemo.js";
import { cariMenu } from "../../utils/pesananDemo.js";
import { miring } from "../../utils/miring.jsx";
import "./UlasanPesanan.css";

// Fungsi: baca / simpan ulasan buatan pengguna untuk satu menu (kunci sama dengan halaman Rating).
const KUNCI_MENU = (s) => `dimi-ulasan-saya:${s}`;
const ambilUlasanMenu = (s) => {
  try { return JSON.parse(localStorage.getItem(KUNCI_MENU(s))) || []; } catch { return []; }
};
const simpanUlasanMenu = (s, d) => {
  try { localStorage.setItem(KUNCI_MENU(s), JSON.stringify(d)); return true; } catch { return false; }
};

// Fungsi: catatan menu mana saja yang sudah diulas di satu pesanan, contoh { "siomay-lengkap": 5 }.
const KUNCI_PESANAN = (kode) => `dimi-ulasan-pesanan:${kode}`;
/** Bintang yang sudah diberikan per menu di pesanan ini (kosong = belum ada ulasan). */
export const ulasanPesanan = (kode) => {
  try { return JSON.parse(localStorage.getItem(KUNCI_PESANAN(kode))) || {}; } catch { return {}; }
};
const catatUlasanPesanan = (kode, s, bintang) => {
  const baru = { ...ulasanPesanan(kode), [s]: bintang };
  try { localStorage.setItem(KUNCI_PESANAN(kode), JSON.stringify(baru)); } catch { /* abaikan */ }
  return baru;
};

/** Dipanggil saat ulasan dihapus di halaman Rating: menu itu bisa diulas lagi dari pesanannya. */
export function lupakanUlasanMenu(s) {
  try {
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith("dimi-ulasan-pesanan:")) continue;
      const isi = JSON.parse(localStorage.getItem(k)) || {};
      if (!(s in isi)) continue;
      delete isi[s];
      localStorage.setItem(k, JSON.stringify(isi));
    }
  } catch { /* abaikan */ }
}

// Tulisan di samping bintang (sama dengan halaman Rating).
const LABEL_BINTANG = ["", "Kurang", "Biasa", "Cukup Enak", "Enak", "Enak Banget!"];

// Pesan cepat: kalimat siap pakai yang bisa diketuk, menyesuaikan jumlah bintang. Ubah daftarnya di sini.
const PESAN_CEPAT = {
  bagus: ["Rasanya enak", "Porsinya pas", "Masih hangat saat diambil", "Kemasannya rapi", "Pasti pesan lagi"],
  sedang: ["Rasanya lumayan", "Porsinya bisa ditambah", "Kurang hangat", "Harganya sesuai"],
  kurang: ["Rasanya kurang pas", "Sudah dingin saat diambil", "Porsinya terlalu sedikit", "Kemasannya kurang rapi"],
};
const pesanCepatUntuk = (b) => (b >= 4 ? PESAN_CEPAT.bagus : b === 3 ? PESAN_CEPAT.sedang : PESAN_CEPAT.kurang);
// Fungsi: tambah / hapus satu kalimat pesan cepat di kolom ulasan (diakhiri titik).
const ubahPesanCepat = (teks, kalimat) => {
  const k = `${kalimat}.`;
  if (teks.includes(k)) return teks.replace(k, "").replace(/\s{2,}/g, " ").trim();
  return `${teks.trim()} ${k}`.trim().slice(0, 300);
};
const BINTANG = "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z";

// Bagian: ikon bintang.
function IkonBintang() {
  return <svg className="up__ikon-bintang" viewBox="0 0 24 24" aria-hidden="true"><path d={BINTANG} /></svg>;
}

// Bagian: deretan 5 bintang. Bisa dipilih kalau onPilih diisi.
function Bintang({ nilai, onPilih }) {
  if (!onPilih) {
    return (
      <span className="up__bintang" role="img" aria-label={`${nilai} dari 5 bintang`}>
        {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= nilai ? "isi" : ""}><IkonBintang /></span>)}
      </span>
    );
  }
  return (
    <span className="up__bintang up__bintang--pilih" role="radiogroup" aria-label="Pilih jumlah bintang">
      {[1, 2, 3, 4, 5].map((i) => (
        // Tombol bintang ke-i, saat diklik: memilih i bintang.
        <button key={i} type="button" role="radio" aria-checked={nilai === i} aria-label={`${i} bintang`}
          className={i <= nilai ? "isi" : ""} onClick={() => onPilih(i)}>
          <IkonBintang />
        </button>
      ))}
    </span>
  );
}

// Bagian: satu menu di dalam kartu ulasan (formulir, atau hasil ulasan kalau sudah dikirim).
function UlasanSatuMenu({ menu, sudah, onKirim }) {
  // Data: bintang & tulisan yang sedang diisi.
  const [nilai, setNilai] = useState(0);
  const [teks, setTeks] = useState("");
  // Data: foto menu yang dilampirkan (opsional, maks 3).
  const [foto, setFoto] = useState([]);
  // Data: pesan salah di bawah formulir (kosong = tidak tampil).
  const [galat, setGalat] = useState("");

  // Fungsi: periksa isian lalu kirim ulasan.
  const kirim = (e) => {
    e.preventDefault();
    if (!nilai) return setGalat("Pilih jumlah bintang terlebih dahulu.");
    if (teks.trim().length < 10) return setGalat("Tulis ulasan minimal 10 karakter, ya.");
    if (!onKirim(menu, nilai, teks.trim(), foto)) return setGalat("Penyimpanan browser penuh. Kurangi jumlah foto lalu coba lagi.");
    setGalat("");
  };

  return (
    <li className="up__menu">
      <div className="up__menu-kepala">
        {menu.foto ? <img src={menu.foto} alt="" /> : <span className="up__foto-kosong" />}
        <div>
          <b>{miring(menu.nama)}</b>
          {/* Sudah diulas: tampilkan bintangnya. Belum: tampilkan bintang yang bisa dipilih. */}
          {sudah
            ? <span className="up__hasil"><Bintang nilai={sudah} /><small>{LABEL_BINTANG[sudah]}</small></span>
            : <span className="up__hasil"><Bintang nilai={nilai} onPilih={(b) => { setNilai(b); setGalat(""); }} /><small>{LABEL_BINTANG[nilai] || "Ketuk bintang"}</small></span>}
        </div>
        {/* Tautan "Lihat Ulasan", menuju halaman Rating menu ini. Muncul setelah diulas. */}
        {sudah && <Link to={`/produk/${menu.slug}/ulasan`} className="up__lihat">Lihat Ulasan</Link>}
      </div>

      {/* Formulir hanya muncul kalau menu ini belum diulas dan bintang sudah dipilih. */}
      {!sudah && nilai > 0 && (
        <form className="up__form" onSubmit={kirim}>
          {/* Kolom tulisan ulasan (minimal 10 karakter) */}
          <textarea value={teks} onChange={(e) => { setTeks(e.target.value); setGalat(""); }} maxLength={300} rows={3}
            placeholder={`Bagaimana rasa ${menu.nama}? Ceritakan rasa, porsi, atau kehangatannya.`} aria-label={`Ulasan untuk ${menu.nama}`} />
          {/* Pesan cepat: ketuk untuk menambah kalimat ke ulasan, ketuk lagi untuk menghapus */}
          <div className="up__cepat" role="group" aria-label="Pesan cepat">
            {pesanCepatUntuk(nilai).map((k) => {
              const aktif = teks.includes(`${k}.`);
              return (
                <button key={k} type="button" className={aktif ? "aktif" : ""} aria-pressed={aktif}
                  onClick={() => { setTeks((t) => ubahPesanCepat(t, k)); setGalat(""); }}>
                  {aktif ? "✓ " : "+ "}{k}
                </button>
              );
            })}
          </div>
          {/* Tambah foto menu yang diterima (opsional, maks 3) */}
          <div className="up__foto">
            <span>Tambah foto <small>(opsional, maks 3)</small></span>
            <PilihFotoUlasan foto={foto} onUbah={(f) => { setFoto(f); setGalat(""); }} onGalat={setGalat} />
          </div>
          <div className="up__form-bawah">
            <small>{teks.trim().length}/300</small>
            {/* Tombol "Kirim Ulasan", saat diklik: menyimpan ulasan */}
            <button type="submit" className="ps__tombol ps__tombol--oranye">Kirim Ulasan</button>
          </div>
          {galat && <p className="up__galat" role="alert">{galat}</p>}
        </form>
      )}
    </li>
  );
}

/**
 * Bagian "Beri Ulasan" untuk satu pesanan (dipasang di dalam kartu "Pesanan Sudah Diambil").
 * pesanan: data pesanan • pengguna: akun yang login • onPesan: tampilkan notifikasi kecil (toast)
 */
export default function UlasanPesanan({ pesanan, pengguna, onPesan }) {
  // Data: bintang yang sudah diberikan per menu di pesanan ini.
  const [sudah, setSudah] = useState(() => ulasanPesanan(pesanan.kode));

  // Hitungan: daftar menu di pesanan ini. Satu menu cukup diulas sekali walau dipesan 2 kali.
  const isi = pesanan.item?.length ? pesanan.item : [{ nama: pesanan.menu, foto: cariMenu(pesanan.menu)?.foto }];
  const semua = [...new Map(isi.map((i) => [slug(i.nama || i.menu || ""), i])).entries()]
    .map(([s, i]) => ({ slug: s, nama: i.nama || i.menu, foto: i.foto, bisa: !!ambilDetail(s) }));
  // Menu biasa bisa diulas. Paket bundling belum punya halaman ulasan sendiri.
  const menu = semua.filter((m) => m.bisa);
  const paket = semua.filter((m) => !m.bisa);
  const jumlahSudah = menu.filter((m) => sudah[m.slug]).length;

  // Fungsi: simpan ulasan ke halaman Rating menu, catat di pesanan, beri poin untuk ulasan pertama.
  const kirim = (m, bintang, teks, foto = []) => {
    const baru = [{ nama: pengguna.nama, bintang, waktu: "Baru saja", isi: teks, foto }, ...ambilUlasanMenu(m.slug)];
    if (!simpanUlasanMenu(m.slug, baru)) return false;
    setSudah(catatUlasanPesanan(pesanan.kode, m.slug, bintang));
    const { dapat } = poinUlasan(pengguna.email, [pesanan.kode], m.nama);
    onPesan?.(dapat ? `Terima kasih! Ulasan ${m.nama} terkirim. +${POIN_ULASAN} Skor Kukus!` : `Terima kasih! Ulasan ${m.nama} terkirim.`);
    return true;
  };

  if (!menu.length && !paket.length) return null;

  return (
    <section className="up" aria-labelledby={`up-judul-${pesanan.kode}`}>
      <div className="up__kepala">
        <h3 id={`up-judul-${pesanan.kode}`}><IkonBintang />Bagaimana rasanya?</h3>
        {/* Angka kecil di kanan: berapa menu yang sudah diulas */}
        {menu.length > 0 && <small>{jumlahSudah}/{menu.length} menu diulas</small>}
      </div>

          <p className="up__sub">
            {jumlahSudah === menu.length && menu.length
              ? "Terima kasih! Semua menu di pesanan ini sudah kamu ulas."
              : <>Beri bintang untuk menu yang kamu pesan. Ulasanmu tampil di halaman menu, dan ulasan pertama dapat <b>+{POIN_ULASAN} Skor Kukus</b>.</>}
          </p>
          {menu.length > 0 && (
            <ul className="up__daftar">
              {/* Diulang untuk setiap menu di pesanan */}
              {menu.map((m) => <UlasanSatuMenu key={m.slug} menu={m} sudah={sudah[m.slug]} onKirim={kirim} />)}
            </ul>
          )}
          {/* Catatan kecil untuk paket bundling (belum punya halaman ulasan sendiri). */}
          {paket.length > 0 && (
            <p className="up__catatan">{paket.map((p) => p.nama).join(", ")} belum bisa diulas. Ulasan untuk paket hemat belum tersedia.</p>
          )}
    </section>
  );
}

/**
 * Jendela "Beri Ulasan" (pop-up) untuk halaman Pesanan Saya.
 * Isinya bagian ulasan yang sama dengan halaman Status Pesanan.
 */
export function JendelaUlasan({ pesanan, pengguna, onPesan, onTutup }) {
  // Otomatis: tombol Esc menutup jendela, dan halaman di belakang tidak ikut tergulir.
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", esc);
    const awal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = awal; };
  }, [onTutup]);

  return createPortal(
    <div className="ajakan-latar" onClick={onTutup}>
      <div className="up-jendela" role="dialog" aria-modal="true" aria-label={`Ulasan pesanan #${pesanan.kode}`} onClick={(e) => e.stopPropagation()}>
        <div className="up-jendela__kepala">
          <div><b>Ulasan Pesanan</b><small>#{pesanan.kode}</small></div>
          {/* Tombol silang, saat diklik: menutup jendela */}
          <button type="button" className="up-jendela__tutup" aria-label="Tutup" onClick={onTutup}>×</button>
        </div>
        <UlasanPesanan pesanan={pesanan} pengguna={pengguna} onPesan={onPesan} />
      </div>
    </div>,
    document.body
  );
}
