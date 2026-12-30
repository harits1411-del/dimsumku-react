import { Link } from "react-router-dom";
import logoDimi from "../../../assets/images/logo-dimi.png";
import "./HalamanSegera.css";

import { miring } from "../../../utils/miring.jsx";
/** Halaman sementara untuk halaman yang desainnya belum dibuat menjadi kode. */
export default function HalamanSegera({ judul }) {
  return (
    <main className="segera">
      <img className="segera__logo" src={logoDimi} alt="Logo Dimi" />
      <h1>{miring(judul)}</h1>
      <p>Halaman ini sedang dibuat.</p>
      <Link to="/" className="segera__kembali">← Kembali ke halaman awal</Link>
    </main>
  );
}
