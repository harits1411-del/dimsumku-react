import { useState } from "react";
import { createPortal } from "react-dom";
import "./PilihAkunDemo.css";

import { miring } from "../../utils/miring.jsx";
/** Logo Google berwarna. */
export function LogoGoogle() {
  return (
    <svg className="ikon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5Z" />
      <path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3A11.5 11.5 0 0 0 12 23.5Z" />
      <path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4Z" />
      <path fill="#EA4335" d="M12 5.1c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3C6.5 7.1 9 5.1 12 5.1Z" />
    </svg>
  );
}

// Akun contoh untuk mode demo login Google.
const akunDemo = [
  { nama: "Budi Santoso", email: "budi.santoso@gmail.com", warna: "#f07a1a" },
  { nama: "Siti Rahma", email: "siti.rahma@gmail.com", warna: "#1f9d55" },
];

/** Jendela pilih akun Google versi demo (tidak terhubung ke Google sungguhan). */
export default function PilihAkunDemo({ onPilih, onTutup }) {
  const [lain, setLain] = useState(false);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const valid = nama.trim() && /^\S+@\S+\.\S+$/.test(email);

  // Dipasang langsung di <body> supaya selalu tepat di tengah layar.
  return createPortal(
    <div className="demo-latar" onClick={onTutup}>
      <div className="demo-kotak" role="dialog" aria-modal="true" aria-label="Pilih akun Google"
        onClick={(e) => e.stopPropagation()}>
        <div className="demo-kepala">
          <LogoGoogle />
          <span className="demo-pita">Mode Demo</span>
        </div>
        <h2>Pilih akun</h2>
        <p className="demo-sub">untuk melanjutkan ke <b>Dimi Dimsum</b></p>

        {!lain ? (
          <ul className="demo-daftar">
            {akunDemo.map((a) => (
              <li key={a.email}>
                <button type="button" onClick={() => onPilih(a)}>
                  <span translate="no" className="demo-avatar" style={{ background: a.warna }}>{a.nama[0]}</span>
                  <span>
                    <strong>{miring(a.nama)}</strong>
                    <small>{a.email}</small>
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => setLain(true)}>
                <span translate="no" className="demo-avatar demo-avatar--abu">
                  <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
                </span>
                <span><strong>Gunakan akun lain</strong></span>
              </button>
            </li>
          </ul>
        ) : (
          <form className="demo-form"
            onSubmit={(e) => { e.preventDefault(); if (valid) onPilih({ nama, email }); }}>
            <input placeholder="Nama" value={nama} onChange={(e) => setNama(e.target.value)} autoFocus />
            <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit" disabled={!valid}>Lanjutkan</button>
          </form>
        )}

        <p className="demo-catatan">Simulasi untuk presentasi — tidak terhubung ke Google.</p>
        <button type="button" className="demo-batal" onClick={onTutup}>Batalkan</button>
      </div>
    </div>,
    document.body
  );
}

