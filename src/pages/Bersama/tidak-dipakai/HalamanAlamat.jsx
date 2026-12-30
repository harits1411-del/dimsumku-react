import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import HeaderDimi from "../../../components/HeaderDimi/HeaderDimi.jsx";
import { Ikon, Jendela, JUMLAH_KUPON, MenuAkun } from "../../SudahLogin/HalamanPengaturanSudahLogin.jsx";
import { ambilProfil, ambilSesi, keluar } from "../../../utils/akunDemo.js";
import {
  ambilAlamat, DAPUR, estimasi, jarakKm, JANGKAUAN_KM, simpanAlamat, tautanGoogleMaps, TIPE,
} from "../../../utils/alamatDemo.js";
import { jumlahKeranjang } from "../../../utils/keranjangDemo.js";
import PetaPilih from "./PetaPilih.jsx";
import { jumlahBelumDibaca } from "../../../utils/notifDemo.js";
import { cariAlamat } from "../../../utils/peta.js";
import "../HalamanBeranda.css";
import "../../SudahLogin/HalamanPengaturanSudahLogin.css";
import "./HalamanAlamat.css";

import { miring } from "../../../utils/miring.jsx";
const MAKS_ALAMAT = 10;
const IKON_TIPE = { rumah: "rumah", kantor: "gedung", kos: "kos" };

/** "0812-3456-7890" / "+62 812..." → "81234567890" (tanpa 0/62 di depan). */
const angkaTelp = (t = "") => t.replace(/\D/g, "").replace(/^62/, "").replace(/^0/, "");
/** "81234567890" → "812-3456-7890" */
const rapikanTelp = (d) => [d.slice(0, 3), d.slice(3, 7), d.slice(7)].filter(Boolean).join("-");

const formKosong = (profil, jumlah) => ({
  label: "", tipe: "rumah", penerima: profil.nama, telp: rapikanTelp(angkaTelp(profil.whatsapp)),
  alamat: "", catatan: "", utama: jumlah === 0, lat: DAPUR.lat - 0.004, lng: DAPUR.lng - 0.003,
});

/** Halaman Alamat Pengiriman (/alamat) — khusus pengguna yang sudah login. */
export default function HalamanAlamat() {
  const [sesi] = useState(() => ambilSesi());
  if (!sesi) return <Navigate to="/masuk" replace />;
  return <IsiHalamanAlamat />;
}

function IsiHalamanAlamat() {
  const navigate = useNavigate();
  const lokasi = useLocation();
  const [pengguna] = useState(() => ambilSesi());
  const email = pengguna.email;
  const [profil] = useState(() => ambilProfil(email));
  const [keranjang] = useState(jumlahKeranjang);
  const [cari, setCari] = useState("");
  const [pesan, setPesan] = useState("");
  const [alamat, setAlamat] = useState(() => ambilAlamat(email, profil));
  const [form, setForm] = useState(null); // null = form tertutup
  const [galat, setGalat] = useState({});
  const [hapus, setHapus] = useState(null);
  const kotakForm = useRef(null);
  // Pin mengikuti alamat yang diketik. "dariPin" = alamat diisi dari pin, jangan dicari ulang.
  const [statusPeta, setStatusPeta] = useState("");
  const dariPin = useRef(false);
  const alamatDiketik = form?.alamat;
  const formId = form ? (form.id || "baru") : null;
  const alamatAwal = useRef("");

  const bukaForm = (a) => {
    setGalat({});
    setStatusPeta("");
    alamatAwal.current = a?.alamat || "";
    setForm(a
      ? { ...a, telp: rapikanTelp(angkaTelp(a.kontak)) }
      : formKosong(profil, alamat.length));
    setTimeout(() => kotakForm.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  // Dibuka dari Pengaturan: langsung buka form tambah / ubah.
  useEffect(() => {
    window.scrollTo(0, 0);
    const s = lokasi.state;
    if (s?.tambah) bukaForm(null);
    if (s?.ubah) { const a = alamat.find((x) => x.id === s.ubah); if (a) bukaForm(a); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!formId || alamatDiketik === undefined) return;
    if (dariPin.current) { dariPin.current = false; return; }
    const teks = alamatDiketik.trim();
    if (teks === alamatAwal.current.trim()) return; // belum diubah sejak form dibuka
    if (teks.length < 10) { setStatusPeta(""); return; }
    let batal = false;
    setStatusPeta("menunggu");
    // Tunggu 1,2 detik setelah berhenti mengetik, baru cari di peta.
    const t = setTimeout(async () => {
      setStatusPeta("mencari");
      try {
        const h = await cariAlamat(teks);
        if (batal) return;
        if (!h) return setStatusPeta("tidak-ketemu");
        setForm((f) => (f ? { ...f, lat: h.lat, lng: h.lng } : f));
        setStatusPeta(h.tepat ? "ketemu" : "perkiraan");
      } catch {
        if (!batal) setStatusPeta("gagal");
      }
    }, 1200);
    return () => { batal = true; clearTimeout(t); };
  }, [alamatDiketik, formId]);

  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 3000);
    return () => clearTimeout(t);
  }, [pesan]);

  const simpan = (daftar, teks) => {
    setAlamat(simpanAlamat(email, daftar));
    if (teks) setPesan(teks);
  };

  const ubah = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setGalat((g) => ({ ...g, [k]: "" })); };

  const tambahBaru = () => {
    if (alamat.length >= MAKS_ALAMAT) return setPesan(`Maksimal ${MAKS_ALAMAT} alamat. Hapus alamat lama terlebih dahulu.`);
    bukaForm(null);
  };

  const kirim = (e) => {
    e.preventDefault();
    const g = {};
    const telp = angkaTelp(form.telp);
    if (form.label.trim().length < 3) g.label = "Isi label alamat, contoh: Rumah Baru.";
    if (form.penerima.trim().length < 3) g.penerima = "Isi nama penerima.";
    if (!/^8\d{8,11}$/.test(telp)) g.telp = "Nomor tidak valid. Contoh: 812-3456-7890.";
    if (form.alamat.trim().length < 15) g.alamat = "Tulis alamat lengkap (jalan, nomor, RT/RW, kecamatan, kota).";
    setGalat(g);
    if (Object.keys(g).length) return;

    const jauh = jarakKm(form) > JANGKAUAN_KM;
    const id = form.id || Date.now();
    const data = {
      id, label: form.label.trim(), tipe: form.tipe, penerima: form.penerima.trim(), kontak: `+62 ${rapikanTelp(telp)}`,
      alamat: form.alamat.trim(), catatan: form.catatan.trim(), lat: form.lat, lng: form.lng,
      utama: form.utama && !jauh,
    };
    let daftar = form.id ? alamat.map((a) => (a.id === form.id ? data : a)) : [...alamat, data];
    if (data.utama) daftar = daftar.map((a) => ({ ...a, utama: a.id === id }));
    simpan(daftar, form.utama && jauh
      ? `Alamat disimpan, tapi tidak bisa jadi utama karena di luar jangkauan ${JANGKAUAN_KM} km.`
      : form.id ? `Alamat "${data.label}" diperbarui.` : `Alamat "${data.label}" ditambahkan.`);
    setForm(null);
  };

  const jadikanUtama = (a) => {
    if (jarakKm(a) > JANGKAUAN_KM) return setPesan(`"${a.label}" di luar jangkauan kurir (${JANGKAUAN_KM} km), tidak bisa jadi alamat utama.`);
    simpan(alamat.map((x) => ({ ...x, utama: x.id === a.id })), `"${a.label}" sekarang jadi alamat utama.`);
  };

  const konfirmasiHapus = () => {
    simpan(alamat.filter((x) => x.id !== hapus.id), `Alamat "${hapus.label}" dihapus.`);
    if (form?.id === hapus.id) setForm(null);
    setHapus(null);
  };

  const keMenu = (id) => navigate(id === "profil" ? "/pengaturan" : id === "notifikasi" ? "/notifikasi" : `/pengaturan#${id}`);
  const keluarAkun = () => { keluar(); navigate("/", { replace: true }); };

  // Urutan: alamat utama di atas, lalu yang paling dekat dari dapur.
  const terurut = [...alamat].sort((a, b) => (b.utama - a.utama) || (jarakKm(a) - jarakKm(b)));
  const terdekat = alamat.length ? Math.min(...alamat.map((a) => jarakKm(a))) : 0;

  return (
    <div className="beranda pa al beranda--login">
      <HeaderDimi aktif="" pengguna={pengguna} cari={cari} onCari={setCari}
        keranjang={keranjang} perluMasuk={(_a, aksi) => aksi()} onPesan={setPesan} />

      <main className="pa__wadah">
        <div className="pa__isi">
          {/* ===== Kiri ===== */}
          <aside className="pa__kiri">
            <section className="pa__kartu pa__ringkas">
              <span className="pa__ringkas-foto">
                <span translate="no" className="pa__avatar">{profil.foto ? <img src={profil.foto} alt={`Foto ${profil.nama}`} /> : profil.nama[0]?.toUpperCase()}</span>
                <i title="Email terverifikasi"><Ikon nama="cek" /></i>
              </span>
              <div className="notranslate" translate="no"><h2>{miring(profil.nama)}</h2><p>{profil.email}</p></div>
            </section>
            <MenuAkun aktif="alamat" jumlahAlamat={alamat.length} jumlahKupon={JUMLAH_KUPON}
              titikNotif={jumlahBelumDibaca(email) > 0}
              onPilih={(id) => (id === "alamat" ? window.scrollTo({ top: 0, behavior: "smooth" }) : keMenu(id))} onKeluar={keluarAkun} />
          </aside>

          {/* ===== Kanan ===== */}
          <div className="al__kanan">
            <div className="al__judul">
              <div>
                <p className="al__label">{alamat.length} alamat tersimpan</p>
                <h1>Alamat Pengiriman</h1>
                <p>Simpan alamatmu untuk pengantaran saat layanan antar Dimi sudah tersedia. Saat ini pesanan diambil di Kitchen Sengkaling.</p>
              </div>
              <button type="button" className="pa__tombol al__tambah" onClick={tambahBaru}><Ikon nama="pin" />+ Tambah Alamat Baru</button>
            </div>

            {/* ----- Formulir ----- */}
            {form && (
              <section className="pa__kartu al__form" ref={kotakForm} aria-labelledby="al-form-judul">
                <div className="al__form-kepala">
                  <span className="al__form-ikon"><Ikon nama="pin" /></span>
                  <div>
                    <h2 id="al-form-judul">{form.id ? "Ubah Alamat Pengiriman" : "Formulir Tambah Alamat Pengiriman"}</h2>
                    <p>Tandai titik yang tepat supaya kurir mudah menemukan alamatmu</p>
                  </div>
                  <button type="button" className="pa-jendela__tutup" aria-label="Tutup formulir" onClick={() => setForm(null)}><Ikon nama="silang" /></button>
                </div>

                <form className="al__form-isi" onSubmit={kirim} noValidate>
                  <div className="al__form-kiri">
                    <div className="pa__dua">
                      <label className="pa__isian">
                        <span>Label Alamat <b className="al__wajib">*</b></span>
                        <input value={form.label} placeholder="Rumah Baru" className={galat.label ? "galat" : ""} onChange={(e) => ubah("label", e.target.value)} />
                        {galat.label && <small className="pa__galat">{miring(galat.label)}</small>}
                      </label>
                      <label className="pa__isian">
                        <span>Nama Penerima <b className="al__wajib">*</b></span>
                        <input value={form.penerima} autoComplete="name" className={galat.penerima ? "galat" : ""} onChange={(e) => ubah("penerima", e.target.value)} />
                        {galat.penerima && <small className="pa__galat">{galat.penerima}</small>}
                      </label>
                      <label className="pa__isian">
                        <span>Nomor Telepon <b className="al__wajib">*</b></span>
                        <span className={`al__telp${galat.telp ? " al__telp--galat" : ""}`}>
                          <em>+62</em>
                          <input value={form.telp} inputMode="tel" placeholder="812-3456-7890" autoComplete="tel-national"
                            onChange={(e) => ubah("telp", e.target.value)} />
                        </span>
                        {galat.telp && <small className="pa__galat">{galat.telp}</small>}
                      </label>
                      <div className="pa__isian">
                        <span>Tipe Properti</span>
                        <div className="al__tipe" role="radiogroup" aria-label="Tipe properti">
                          {TIPE.map((t) => (
                            <button key={t.id} type="button" role="radio" aria-checked={form.tipe === t.id}
                              className={form.tipe === t.id ? "aktif" : ""} onClick={() => ubah("tipe", t.id)}>
                              <Ikon nama={IKON_TIPE[t.id]} />{miring(t.label)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <label className="pa__isian">
                      <span>Alamat Lengkap &amp; Patokan Khusus <b className="al__wajib">*</b></span>
                      <textarea rows={3} value={form.alamat} placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, kode pos"
                        className={galat.alamat ? "galat" : ""} onChange={(e) => ubah("alamat", e.target.value)} />
                      {galat.alamat && <small className="pa__galat">{galat.alamat}</small>}
                      {statusPeta && (
                        <small className={`al__peta-status al__peta-status--${statusPeta}`} role="status">
                          {{
                            menunggu: "Pin peta akan mengikuti alamat ini…",
                            mencari: "Mencari alamat di peta…",
                            ketemu: "✓ Pin peta dipindah ke alamat ini. Geser pin bila kurang tepat.",
                            perkiraan: "Pin dipindah ke daerah alamat ini. Geser pin ke rumah yang tepat.",
                            "tidak-ketemu": "Alamat belum ditemukan di peta. Geser pin secara manual.",
                            gagal: "Peta tidak bisa mencari alamat (cek internet). Geser pin secara manual.",
                          }[statusPeta]}
                        </small>
                      )}
                    </label>
                    <label className="pa__isian">
                      <span>Patokan untuk Kurir <small>opsional</small></span>
                      <input value={form.catatan} placeholder="Contoh: pagar hitam kayu cokelat dekat pos satpam" onChange={(e) => ubah("catatan", e.target.value)} />
                    </label>
                    <p className="al__bantu">Contoh: rumah pagar hijau, dekat masjid.</p>
                    <label className="pa__centang al__centang">
                      <input type="checkbox" checked={form.utama} onChange={(e) => ubah("utama", e.target.checked)} />
                      Jadikan sebagai alamat pengiriman utama
                    </label>
                  </div>

                  <PetaPilih Ikon={Ikon} titik={{ lat: form.lat, lng: form.lng }}
                    onUbah={({ lat, lng }) => setForm((f) => ({ ...f, lat, lng }))}
                    onPakaiAlamat={(teks) => { dariPin.current = true; setStatusPeta(""); ubah("alamat", teks); setPesan("Alamat diisi dari titik pin. Tambahkan nomor rumah bila perlu."); }} />

                  <div className="pa__aksi al__form-aksi">
                    <button type="button" className="al__batal" onClick={() => setForm(null)}>Batalkan</button>
                    <button type="submit" className="pa__tombol">Simpan Alamat</button>
                  </div>
                </form>
              </section>
            )}

            {/* ----- Daftar ----- */}
            <div className="al__daftar-kepala">
              <h2>Daftar Alamat Tersimpan <span>{alamat.length} Lokasi</span></h2>
              <small><Ikon nama="urut" />Urutan: Alamat Utama teratas</small>
            </div>

            {alamat.length === 0 ? (
              <div className="pa__kartu al__kosong">
                <Ikon nama="pin" />
                <h3>Belum ada alamat tersimpan</h3>
                <p>Tambahkan alamat untuk dipakai saat layanan antar tersedia.</p>
                <button type="button" className="pa__tombol" onClick={tambahBaru}>+ Tambah Alamat Baru</button>
              </div>
            ) : (
              <div className="al__daftar">
                {terurut.map((a) => {
                  const km = jarakKm(a);
                  const jauh = km > JANGKAUAN_KM;
                  const tipe = TIPE.find((t) => t.id === a.tipe) || TIPE[0];
                  return (
                    <article key={a.id} className={`pa__kartu al__kartu${a.utama ? " al__kartu--utama" : ""}${form?.id === a.id ? " al__kartu--diubah" : ""}`}>
                      <div className="al__kartu-atas">
                        <div className="al__chip-baris">
                          {a.utama && <span className="al__chip al__chip--utama"><Ikon nama="cek" />Utama</span>}
                          {!jauh && km === terdekat && <span className="al__chip al__chip--hijau"><Ikon nama="kilat" />Pengiriman Tercepat</span>}
                          {!a.utama && <span className="al__chip"><Ikon nama={IKON_TIPE[tipe.id]} />{miring(tipe.label)}</span>}
                          {jauh && <span className="al__chip al__chip--merah">Di luar jangkauan</span>}
                        </div>
                        <span className={`al__kartu-ikon${a.utama ? " al__kartu-ikon--utama" : ""}`}><Ikon nama={IKON_TIPE[tipe.id]} /></span>
                      </div>
                      <h3>{miring(a.label)}</h3>
                      <p className="al__penerima"><b>{a.penerima}</b> • <span>{a.kontak}</span></p>
                      <p className="al__teks">{a.alamat}</p>
                      {a.catatan && <p className="al__patokan" title={a.catatan}><Ikon nama="rambu" />Patokan: {miring(a.catatan)}</p>}
                      <div className="al__jarak">
                        <span><Ikon nama="pin" />Jarak Dapur: <b>{km.toFixed(1)} KM</b></span>
                        <span className={jauh ? "al__merah" : a.utama ? "al__hijau" : ""}>{jauh ? "Tidak terjangkau" : `Estimasi ${estimasi(km)}`}</span>
                      </div>
                      <div className="al__kartu-bawah">
                        {a.utama
                          ? <span className="al__siap"><i />Alamat utama</span>
                          : <button type="button" className="al__jadikan" onClick={() => jadikanUtama(a)}><Ikon nama="lingkaran" />Jadikan Utama</button>}
                        <a className="pa__ikon-tombol" href={tautanGoogleMaps(a)} target="_blank" rel="noreferrer" aria-label={`Lihat ${a.label} di Google Maps`} title="Lihat di Google Maps"><Ikon nama="peta" /></a>
                        <button type="button" className="pa__ikon-tombol" aria-label={`Ubah ${a.label}`} onClick={() => bukaForm(a)}><Ikon nama="pensil" /></button>
                        <button type="button" className={`pa__ikon-tombol${a.utama ? " al__hapus-utama" : ""}`} aria-label={`Hapus ${a.label}`} onClick={() => setHapus(a)}><Ikon nama="sampah" /></button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {pesan && <div className="beranda__toast" role="status">{miring(pesan)}</div>}

      {hapus && (
        <Jendela judul="Hapus Alamat?" ikon="sampah" bahaya onTutup={() => setHapus(null)}>
          <p className="pa-jendela__teks">
            Alamat <b>{miring(hapus.label)}</b> akan dihapus dari daftar alamat pengiriman.
            {hapus.utama && alamat.length > 1 && " Alamat lain akan otomatis menjadi alamat utama."}
          </p>
          <div className="pa__aksi">
            <button type="button" className="pa__batal" onClick={() => setHapus(null)}>Batalkan</button>
            <button type="button" className="pa__tombol pa__tombol--merah" onClick={konfirmasiHapus}><Ikon nama="sampah" />Hapus Alamat</button>
          </div>
        </Jendela>
      )}
    </div>
  );
}
