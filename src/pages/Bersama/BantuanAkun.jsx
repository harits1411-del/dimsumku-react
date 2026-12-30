// ----- Isi file ini -----
// • Tab Bantuan (Tanya Jawab) di Pengaturan (sudah login): daftar pertanyaan, cari, nilai jawaban, hubungi CS.

import { useEffect, useMemo, useState } from "react";
import { Ikon } from "../SudahLogin/HalamanPengaturanSudahLogin.jsx";
import "./BantuanAkun.css";

import { miring } from "../../utils/miring.jsx";
// ===== Tanya Jawab (sudah login di Pengaturan, belum login di /bantuan) =====

/** Nomor WhatsApp CS Dimi (format 62…). Kosong = WhatsApp membuka pilihan kontak dulu. */
const CS_WA = "6282132595391"; // +62 821-3259-5391
const CS_EMAIL = "halo@dimi.id";
const JAM_BUKA = 7;
const JAM_TUTUP = 21;

// Urutan mengikuti alur pelanggan: pesan & bayar → ambil → simpan/nikmati.
const TOPIK = [
  { id: "semua", label: "Semua" },
  { id: "bayar", label: "Pesan & Bayar" },
  { id: "kirim", label: "Pengambilan" },
  { id: "kualitas", label: "Kualitas & Penyimpanan" },
];

const FAQ = [
  { id: "cara-kloter", topik: "bayar", ikon: "kukus", warna: "oranye",
    t: "Bagaimana pesanan Dimi disiapkan?",
    j: "Dimsum dikukus dalam jumlah kecil sepanjang jam buka dapur (07.00–22.00) supaya tetap segar. Setelah pembayaran berhasil, pesananmu diambil dari kukusan, dikukus ulang ±3 menit supaya panas, lalu siap diambil di kasir ±5 menit setelah bayar." },
  { id: "halal", topik: "kualitas", ikon: "perisai", warna: "hijau",
    t: "Apakah dimsum Dimi 100% Halal?",
    j: "Ya. Semua menu Dimi memakai ayam, udang, dan bahan halal pilihan, tanpa babi dan tanpa pengawet. Peralatan dapur juga hanya dipakai untuk produk halal." },
  { id: "simpan", topik: "kualitas", ikon: "salju", warna: "biru",
    t: "Berapa lama dimsum tahan jika disimpan di kulkas atau lemari pembeku?",
    j: "Dimsum matang paling enak dinikmati dalam 15 menit setelah diambil. Sisanya simpan di wadah tertutup: di kulkas tahan 1–2 hari, di lemari pembeku tahan sampai 1 bulan. Paket Beku tahan sampai 3 bulan di lemari pembeku. Kukus ulang 8–10 menit sebelum disantap." },
  { id: "hangatkan", topik: "kualitas", ikon: "api", warna: "oranye",
    t: "Bagaimana cara menghangatkan dimsum supaya tetap lembut?",
    j: "Kukus kembali di atas air mendidih selama 5–8 menit (10 menit untuk dimsum beku). Hindari microwave terlalu lama karena kulit dimsum bisa jadi keras." },
  { id: "terlambat", topik: "kirim", ikon: "peringatan", warna: "merah",
    t: "Bagaimana jika pesanan saya terlambat siap atau dingin?",
    j: "Pesanan biasanya siap ±5 menit setelah bayar. Kalau belum siap lebih dari 10 menit, atau dimsum sudah dingin saat diambil, sampaikan ke kasir: dimsum akan dikukus ulang atau diganti tanpa biaya." },
  { id: "ambil-wakil", topik: "kirim", ikon: "orang", warna: "oranye",
    t: "Bisakah pesanan diambil oleh orang lain?",
    j: "Bisa. Cukup tunjukkan kode pesanan (contoh #DIMI-1234) ke kasir. Kode bisa dilihat di Pesanan Saya atau struk PDF, jadi kamu bisa meneruskannya ke teman atau keluarga." },
  { id: "lokasi", topik: "kirim", ikon: "pin", warna: "biru",
    t: "Di mana lokasi pengambilan pesanan Dimi?",
    j: "Semua pesanan diambil di Dapur Sengkaling (Jl. Sidomakmur, Mulyoagung, Kec. Dau, Malang), buka 07.00–22.00. Untuk sementara Dimi belum melayani antar kurir." },
  { id: "bayar", topik: "bayar", ikon: "kartu", warna: "biru",
    t: "Metode pembayaran apa saja yang tersedia?",
    j: "Kamu bisa bayar dengan QRIS (semua e-wallet & m-banking), GoPay, DANA, OVO, Virtual Account BCA/Mandiri, atau bayar tunai di kasir saat mengambil. Atur metode utama di menu Metode Pembayaran." },
  { id: "voucher", topik: "bayar", ikon: "tiket", warna: "oranye",
    t: "Bisakah memakai lebih dari satu kupon?",
    j: "Tidak. Setiap pesanan hanya bisa memakai 1 kupon, dan kupon berlaku untuk semua menu Dimi. Kamu bisa mengganti kupon aktif di menu Kupon & Skor atau halaman Promo." },
  { id: "ganti-menu", topik: "bayar", ikon: "ulang", warna: "hijau",
    t: "Bagaimana cara mengganti menu setelah memesan?",
    j: "Buka Pesanan Saya lalu pilih Ganti Menu selama dapur belum mulai memasak (maksimal 2 menit setelah pesanan dibuat). Kalau menu baru lebih mahal, kamu cukup membayar selisihnya." },
  { id: "refund", topik: "bayar", ikon: "struk", warna: "merah",
    t: "Bagaimana proses refund kalau pesanan dibatalkan?",
    j: "Pembatalan sebelum dapur memasak akan direfund penuh ke metode pembayaran asal dalam 1×24 jam kerja (bayar tunai di kasir tidak dikenakan biaya). Pesanan yang sudah dikukus tidak bisa dibatalkan." },
];

const KUNCI_NILAI = "dimi-faq-membantu";
// Fungsi: baca penilaian jawaban dari browser.
const bacaNilai = () => { try { return JSON.parse(localStorage.getItem(KUNCI_NILAI)) || {}; } catch { return {}; } };

// Fungsi: rapikan teks pencarian.
const rapikan = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Tandai kata yang dicari dengan <mark>. */
function Sorot({ teks, cari }) {
  // Hitungan: kata pencarian yang sudah dirapikan.
  const kata = cari.trim();
  if (!kata) return teks;
  const pola = new RegExp(`(${kata.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return teks.split(pola).map((b, i) => (i % 2 ? <mark key={i}>{b}</mark> : b));
}

// Fungsi: cek CS sedang online atau tidak.
function statusCs(t = new Date()) {
  const jam = t.getHours() + t.getMinutes() / 60;
  return jam >= JAM_BUKA && jam < JAM_TUTUP;
}

// Bagian: isi tab Bantuan (Tanya Jawab).
export default function BantuanAkun({ profil, setPesan, sisipan = null, bawah = null }) {
  // Data: teks yang diketik di kolom pencarian (header).
  const [cari, setCari] = useState("");
  // Data: topik pertanyaan yang dipilih.
  const [topik, setTopik] = useState("semua");
  // Data: true = daftar/jendela sedang terbuka.
  const [buka, setBuka] = useState(() => new Set());
  // Data: penilaian jawaban (membantu / tidak).
  const [nilai, setNilai] = useState(bacaNilai);
  // Data: true = CS sedang online.
  const [online, setOnline] = useState(() => statusCs());

  // Otomatis: diulang setiap 60 detik (misalnya hitung mundur / ganti slide).
  useEffect(() => {
    const t = setInterval(() => setOnline(statusCs()), 60000);
    return () => clearInterval(t);
  }, []);

  const kataCari = rapikan(cari.trim());
  const cocokCari = useMemo(
    () => FAQ.filter((f) => !kataCari || rapikan(`${f.t} ${f.j} ${TOPIK.find((x) => x.id === f.topik).label}`).includes(kataCari)),
    [kataCari]
  );
  const daftar = cocokCari.filter((f) => topik === "semua" || f.topik === topik);
  // Fungsi: hitung jumlah pertanyaan per topik.
  const jumlah = (id) => (id === "semua" ? cocokCari.length : cocokCari.filter((f) => f.topik === id).length);

  // Fungsi: buka / tutup satu pertanyaan.
  const alihkan = (id) => setBuka((s) => {
    const baru = new Set(s);
    if (baru.has(id)) baru.delete(id); else baru.add(id);
    return baru;
  });

  // Fungsi: tombol nilai jawaban.
  const beriNilai = (id, ya) => {
    const baru = { ...nilai, [id]: ya ? "ya" : "tidak" };
    setNilai(baru);
    try { localStorage.setItem(KUNCI_NILAI, JSON.stringify(baru)); } catch { /* abaikan */ }
    setPesan(ya ? "Terima kasih atas masukannya!" : "Maaf jawabannya belum membantu. Tim layanan pelanggan siap bantu lewat WhatsApp.");
  };

  // Fungsi: buka chat WhatsApp layanan pelanggan.
  const chatWa = (pertanyaan) => {
    const j = new Date().getHours();
    const salam = j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 18 ? "Selamat sore" : "Selamat malam";
    const isi = [
      `${salam}, Layanan Pelanggan Dimi Dimsum.`,
      "",
      profil
        ? `Perkenalkan, saya ${profil.nama} (akun: ${profil.email}).`
        : "Perkenalkan, saya pengunjung website Dimi dan belum punya akun.",
      pertanyaan
        ? `Saya sudah membaca Tanya Jawab, tapi masih ingin bertanya tentang:\n"${pertanyaan}"`
        : profil
          ? "Saya ingin bertanya seputar pesanan / akun saya di Dimi."
          : "Saya ingin bertanya seputar menu, cara pesan, atau pengambilan di Dapur Sengkaling.",
      "",
      ...(pertanyaan ? [] : [profil ? "Kode pesanan (jika ada): " : "Pertanyaan saya: ", ""]),
      "Terima kasih.",
    ].join("\n");
    const url = `https://wa.me/${CS_WA}?text=${encodeURIComponent(isi)}`;
    window.open(url, "_blank", "noopener");
    if (!online) setPesan("Layanan pelanggan sedang di luar jam operasional. Pesanmu akan dibalas mulai pukul 07.00 WIB.");
  };

  // Fungsi: salin email CS.
  const salinEmail = async () => {
    try { await navigator.clipboard.writeText(CS_EMAIL); setPesan(`Surel ${CS_EMAIL} disalin.`); }
    catch { setPesan(`Surel bantuan: ${CS_EMAIL}`); }
  };

  return (
    <div className="bt">
      {/* ===== Banner ===== */}
      <section className="bt__banner">
        {/* Judul besar halaman */}
        <h1>Tanya Jawab</h1>
        <p>Jawaban singkat seputar cara pesan, pembayaran, dan pengambilan di Dapur Sengkaling.</p>
      </section>

      <label className="bt__cari">
        <Ikon nama="cari" />
        {/* Kolom isian, isinya disimpan saat diketik */}
        <input type="search" value={cari} placeholder="Ketik pertanyaan atau kata kunci (contoh: pengambilan, refund, kupon)…"
          aria-label="Cari pertanyaan" onChange={(e) => setCari(e.target.value)} />
        {/* Muncul hanya kalau ada kata pencarian */}
        {cari && <button type="button" aria-label="Hapus pencarian" onClick={() => setCari("")}><Ikon nama="silang" /></button>}
      </label>

      {sisipan}

      <div className="bt__topik" role="tablist" aria-label="Topik bantuan">
        {/* Diulang untuk setiap isi TOPIK (satu tampilan per x) */}
        {TOPIK.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={topik === x.id}
            className={topik === x.id ? "aktif" : ""} onClick={() => setTopik(x.id)}>
            {miring(x.label)}<em>{jumlah(x.id)}</em>
          </button>
        ))}
      </div>

      <div className="bt__isi">
        {/* ===== Daftar pertanyaan ===== */}
        {/* Satu panel berisi semua pertanyaan; saat "Semua", dikelompokkan per kategori. */}
        <div className="bt__daftar bt__panel">
          {/* Muncul hanya kalau: kataCari */}
          {kataCari && <p className="bt__hasil">{daftar.length} hasil untuk "<b>{cari.trim()}</b>"</p>}
          {(topik === "semua" && !kataCari
            ? TOPIK.slice(1).map((x) => ({ id: x.id, label: x.label, isi: daftar.filter((f) => f.topik === x.id) }))
            : [{ id: "hasil", label: null, isi: daftar }]
          ).filter((g) => g.isi.length).map((g) => (
            <section key={g.id} className="bt__grup">
              {/* Muncul hanya kalau: g.label */}
              {g.label && <h3 className="bt__grup-judul">{miring(g.label)}<em>{g.isi.length}</em></h3>}
          {g.isi.map((f) => {
            const terbuka = buka.has(f.id) || Boolean(kataCari && daftar.length <= 2);
            return (
              <article key={f.id} className={`bt__item${terbuka ? " bt__item--buka" : ""}`}>
                {/* Tombol, saat diklik: buka / tutup satu pertanyaan, gaya: .bt__tanya */}
                <button type="button" className="bt__tanya" aria-expanded={terbuka} aria-controls={`bt-${f.id}`} onClick={() => alihkan(f.id)}>
                  <span className={`bt__ikon bt__ikon--${f.warna}`}><Ikon nama={f.ikon} /></span>
                  <span className="bt__judul"><Sorot teks={f.t} cari={cari} /></span>
                  <Ikon nama="bawah" />
                </button>
                {/* Muncul hanya kalau: terbuka */}
                {terbuka && (
                  <div className="bt__jawab" id={`bt-${f.id}`}>
                    <p><Sorot teks={f.j} cari={cari} /></p>
                    <div className="bt__nilai">
                      {/* Tampilan berbeda tergantung: nilai[f.id] (bagian pertama kalau benar, bagian setelah ":" kalau salah) */}
                      {nilai[f.id] ? (
                        <span className="bt__nilai-selesai">
                          <Ikon nama="cek" />{nilai[f.id] === "ya" ? "Terima kasih, senang bisa membantu!" : "Terima kasih atas masukannya."}
                          {nilai[f.id] === "tidak" && <button type="button" onClick={() => chatWa(f.t)}>Tanya Layanan Pelanggan</button>}
                        </span>
                      ) : (
                        <>
                          <span>Apakah jawaban ini membantu?</span>
                          {/* Tombol, saat diklik: tombol nilai jawaban */}
                          <button type="button" onClick={() => beriNilai(f.id, true)}>Ya</button>
                          {/* Tombol "Tidak", saat diklik: tombol nilai jawaban */}
                          <button type="button" onClick={() => beriNilai(f.id, false)}>Tidak</button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
            </section>
          ))}

          {!daftar.length && (
            <div className="bt__kosong">
              <span><Ikon nama="cari" /></span>
              <h3>Belum ada jawaban untuk pencarian ini</h3>
              <p>Coba kata kunci lain, atau tanyakan langsung ke tim Bantuan Dimi.</p>
              <div>
                <button type="button" className="pa__batal" onClick={() => { setCari(""); setTopik("semua"); }}>Lihat semua pertanyaan</button>
                <button type="button" className="pa__tombol" onClick={() => chatWa(cari.trim())}><Ikon nama="pesan" />Tanya Layanan Pelanggan</button>
              </div>
            </div>
          )}
        </div>

        {/* ===== Samping ===== */}
        <aside className="bt__samping">
          <section className="pa__kartu bt__cs">
            <div className="bt__cs-kepala">
              <span className="bt__ikon bt__ikon--oranye"><Ikon nama="headset" /></span>
              <div><h2>Bantuan Dimi</h2><p>{online ? "Tim bantuan siap melayani Anda" : "Layanan pelanggan sedang di luar jam kerja"}</p></div>
            </div>
            <div className={`bt__respon${online ? "" : " bt__respon--tutup"}`}>
              <span><i />Layanan Pelanggan: {online ? `sedang jam kerja, tutup ${String(JAM_TUTUP).padStart(2, "0")}.00` : `buka lagi ${new Date().getHours() >= JAM_TUTUP ? "besok " : ""}${String(JAM_BUKA).padStart(2, "0")}.00`}</span>
              <b>{online ? "Online" : "Offline"}</b>
            </div>
            <dl className="bt__kontak">
              <div>
                <dt><Ikon nama="jam" /></dt>
                <dd><b>Jam Operasional Layanan Pelanggan</b><span>07.00 – 21.00 WIB (Setiap Hari)</span></dd>
              </div>
              <div>
                <dt><Ikon nama="surat" /></dt>
                <dd>
                  <b>Surel Bantuan</b>
                  <span className="bt__email">
                    <a href={`mailto:${CS_EMAIL}?subject=${encodeURIComponent(profil ? `Bantuan akun ${profil.email}` : "Pertanyaan dari pengunjung website Dimi")}`}>{CS_EMAIL}</a>
                    <button type="button" aria-label="Salin surel" onClick={salinEmail}><Ikon nama="salin" /></button>
                  </span>
                </dd>
              </div>
            </dl>
            {/* Tombol WhatsApp: ikon ikut di baris pertama tulisan, jadi tetap rapi walau tulisannya 2 baris */}
            <button type="button" className="bt__wa" onClick={() => chatWa("")}>
              <span className="bt__wa-teks"><Ikon nama="pesan" />{online ? "Pesan WhatsApp dengan Layanan Pelanggan" : "Tinggalkan Pesan WhatsApp"}</span>
            </button>
            <div className="bt__tips">
              <h3><Ikon nama="lampu" />Tips Menikmati Dimsum</h3>
              <p>Nikmati dalam 15 menit setelah diambil. Kalau disimpan, kukus ulang di atas air mendidih supaya kulitnya kembali kenyal.</p>
            </div>
          </section>

        </aside>
      </div>
      {bawah}
    </div>
  );
}
