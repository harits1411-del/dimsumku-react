// ----- Isi file ini -----
// • Presentasi (/presentasi): tabel semua halaman dengan tombol buka versi Sudah Login & Belom Login.
// • Ubah TULISAN / susunan: bagian return ( ... ) di bawah. Ubah WARNA / UKURAN: HalamanPresentasi.css.

import { Link } from "react-router-dom";
import logoDimi from "../../assets/images/logo-dimi.png";
import { HALAMAN_PRESENTASI, HALAMAN_TAMU_SAJA } from "../../halamanPresentasi.js";
import { ambilModePresentasi, aturModePresentasi } from "../../utils/akunDemo.js";
import { slug } from "../Bersama/dataDetail.js";
import "./HalamanPresentasi.css";

// ===== Daftar Halaman untuk Presentasi =====
// Setiap halaman punya dua alamat: /sudah-login/... dan /belom-login/...
// Akun yang dipakai versi Sudah Login: akun yang sedang masuk, atau akun contoh demo@dimi.id.

const CONTOH_SLUG = slug("Siomay Lengkap");
// Fungsi: ganti :slug di alamat dengan contoh produk.
const isiSlug = (path) => path.replace(":slug", CONTOH_SLUG);
// Fungsi: susun alamat /sudah-login/... atau /belom-login/....
const alamat = (awalan, h) => `/${awalan}${h.path === "/" ? "" : isiSlug(h.path)}${h.cari || ""}`;

// Bagian: halaman daftar presentasi.
export default function HalamanPresentasi() {
  const mode = ambilModePresentasi();
  return (
    <main className="hp-pres">
      {/* Bagian atas (header) "Daftar Halaman Presentasi", gaya: .hp-pres__kepala */}
      <header className="hp-pres__kepala">
        {/* Gambar "Dimi" (dari logoDimi) */}
        <img src={logoDimi} alt="Dimi" />
        <div>
          {/* Judul besar halaman "Daftar Halaman Presentasi" */}
          <h1>Daftar Halaman Presentasi</h1>
          <p>Setiap halaman bisa dibuka dalam versi <b className="hijau">Sudah Login</b> dan <b className="kuning">Belom Login</b>.
            Saat versi dibuka, penanda kecil muncul di pojok kiri bawah untuk berganti versi.</p>
        </div>
        {/* Muncul hanya kalau: mode */}
        {mode && (
          <button type="button" onClick={() => { aturModePresentasi(null); window.location.reload(); }}>
            Matikan mode presentasi
          </button>
        )}
      </header>

      <table className="hp-pres__tabel">
        <thead><tr><th>No</th><th>Halaman</th><th>Alamat</th><th>Sudah Login</th><th>Belom Login</th></tr></thead>
        <tbody>
          {/* Diulang untuk setiap isi HALAMAN_PRESENTASI (satu tampilan per h) */}
          {HALAMAN_PRESENTASI.map((h, i) => (
            <tr key={h.path}>
              <td>{i + 1}</td>
              <td><b>{h.judul}</b></td>
              <td><code>{isiSlug(h.path)}</code></td>
              <td><Link className="hp-pres__tombol hp-pres__tombol--hijau" to={alamat("sudah-login", h)}>Buka</Link></td>
              <td><Link className="hp-pres__tombol hp-pres__tombol--kuning" to={alamat("belom-login", h)}>Buka</Link>{h.tamu && <small className="hp-pres__ket">{h.tamu}</small>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Halaman akun (hanya versi Belom Login)</h2>
      {/* Kotak, gaya: .hp-pres__tamu */}
      <div className="hp-pres__tamu">
        {/* Diulang untuk setiap isi HALAMAN_TAMU_SAJA (satu tampilan per h) */}
        {HALAMAN_TAMU_SAJA.map((h) => (
          <Link key={h.path} to={h.path} onClick={() => aturModePresentasi(null)}>{h.judul} <code>{h.path}</code></Link>
        ))}
      </div>
      <p className="hp-pres__catatan">Versi Sudah Login memakai akun yang sedang masuk. Kalau belum ada, dipakai akun contoh <code>demo@dimi.id</code>. Mode presentasi tidak mengubah akun asli dan otomatis mati saat Masuk atau Keluar.</p>
    </main>
  );
}
