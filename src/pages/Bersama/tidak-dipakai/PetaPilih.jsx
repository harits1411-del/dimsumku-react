import { useEffect, useRef, useState } from "react";
import { DAPUR, jarakKm, JANGKAUAN_KM, tautanGoogleMaps } from "../../../utils/alamatDemo.js";
import { cariTempat, muatLeaflet, namaLokasi, UBIN } from "../../../utils/peta.js";

import { miring } from "../../../utils/miring.jsx";
/**
 * Peta interaktif untuk memilih titik alamat.
 * - Geser pin atau klik peta untuk memindahkan titik.
 * - Tombol +/− untuk zoom, tombol target untuk lokasi saat ini (GPS).
 * - Kolom cari untuk mencari jalan/tempat (OpenStreetMap).
 * Props: titik {lat,lng}, onUbah({lat,lng}), onPakaiAlamat(teks), Ikon
 */
export default function PetaPilih({ titik, onUbah, onPakaiAlamat, Ikon }) {
  const wadah = useRef(null);
  const peta = useRef(null);
  const pin = useRef(null);
  const ubahRef = useRef(onUbah);
  ubahRef.current = onUbah;
  const [status, setStatus] = useState("memuat"); // memuat | siap | gagal
  const [cari, setCari] = useState("");
  const [hasil, setHasil] = useState([]);
  const [mencari, setMencari] = useState(false);
  const [lokasiPin, setLokasiPin] = useState("");
  const [info, setInfo] = useState("");

  // Nama jalan dari titik pin (ditunda sebentar supaya tidak terlalu sering bertanya ke server).
  useEffect(() => {
    if (status !== "siap") return;
    setLokasiPin("Mencari nama jalan…");
    const t = setTimeout(() => {
      namaLokasi(titik.lat, titik.lng).then(setLokasiPin).catch(() => setLokasiPin(""));
    }, 700);
    return () => clearTimeout(t);
  }, [titik.lat, titik.lng, status]);

  // Buat peta sekali.
  useEffect(() => {
    let batal = false;
    muatLeaflet().then((L) => {
      if (batal || !wadah.current) return;
      const m = L.map(wadah.current, { zoomControl: false, attributionControl: true }).setView([titik.lat, titik.lng], 16);
      L.tileLayer(UBIN.url, { attribution: UBIN.atribusi, maxZoom: 19 }).addTo(m);

      const ikonPin = L.divIcon({ className: "al-pin", html: '<span class="al-pin__bulat"><i></i></span><span class="al-pin__bayang"></span>', iconSize: [44, 56], iconAnchor: [22, 52] });
      const ikonDapur = L.divIcon({ className: "al-dapur", html: "<span>🍥</span>", iconSize: [30, 30], iconAnchor: [15, 15] });
      L.marker([DAPUR.lat, DAPUR.lng], { icon: ikonDapur, interactive: false }).addTo(m).bindTooltip(DAPUR.nama, { direction: "top" });

      const p = L.marker([titik.lat, titik.lng], { icon: ikonPin, draggable: true, autoPan: true }).addTo(m);
      p.on("dragend", () => { const { lat, lng } = p.getLatLng(); ubahRef.current({ lat, lng }); });
      m.on("click", (e) => { p.setLatLng(e.latlng); ubahRef.current({ lat: e.latlng.lat, lng: e.latlng.lng }); });

      peta.current = m;
      pin.current = p;
      setStatus("siap");
      setTimeout(() => m.invalidateSize(), 100);
    }).catch(() => !batal && setStatus("gagal"));
    return () => {
      batal = true;
      peta.current?.remove();
      peta.current = null;
      pin.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Titik berubah dari luar (misalnya hasil pencarian) → pindahkan pin.
  useEffect(() => {
    if (!pin.current) return;
    const p = pin.current.getLatLng();
    if (Math.abs(p.lat - titik.lat) > 1e-7 || Math.abs(p.lng - titik.lng) > 1e-7) {
      pin.current.setLatLng([titik.lat, titik.lng]);
      peta.current.setView([titik.lat, titik.lng], Math.max(peta.current.getZoom(), 16));
    }
  }, [titik.lat, titik.lng]);

  const pindahKe = (lat, lng) => {
    onUbah({ lat, lng });
    peta.current?.setView([lat, lng], 17);
  };

  // Catatan: kolom cari ada di dalam form alamat, jadi tidak boleh memakai <form> sendiri.
  const kirimCari = async (e) => {
    e?.preventDefault();
    if (cari.trim().length < 3) return setInfo("Ketik minimal 3 huruf nama jalan atau tempat.");
    setMencari(true);
    setInfo("");
    try {
      const h = await cariTempat(cari.trim());
      setHasil(h);
      if (!h.length) setInfo("Tempat tidak ditemukan. Coba nama jalan + kecamatan.");
    } catch {
      setInfo("Pencarian gagal. Periksa koneksi internet.");
    }
    setMencari(false);
  };

  const lokasiSaya = () => {
    if (!("geolocation" in navigator)) return setInfo("Browser tidak mendukung lokasi.");
    setInfo("Mencari lokasi kamu…");
    navigator.geolocation.getCurrentPosition(
      (pos) => { setInfo(""); pindahKe(pos.coords.latitude, pos.coords.longitude); },
      () => setInfo("Izin lokasi ditolak. Geser pin secara manual."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const km = jarakKm(titik);
  const jauh = km > JANGKAUAN_KM;

  return (
    <div className="al-peta">
      <div className="al-peta__kepala">
        <span><Ikon nama="peta" />Pin Point Peta</span>
        <em className={jauh ? "al-peta__jauh" : ""}>{jauh ? "Di luar jangkauan" : "Akurat"} • {km.toFixed(1)} km dari Dapur</em>
      </div>

      <div className="al-peta__cari" role="search">
        <Ikon nama="cari" />
        <input value={cari} placeholder="Cari jalan atau tempat, contoh: Jl. Soekarno Hatta Malang"
          onChange={(e) => { setCari(e.target.value); setHasil([]); }} aria-label="Cari lokasi di peta"
          onKeyDown={(e) => e.key === "Enter" && kirimCari(e)} />
        <button type="button" disabled={mencari} onClick={kirimCari}>{mencari ? "…" : "Cari"}</button>
        {hasil.length > 0 && (
          <ul className="al-peta__hasil" role="listbox">
            {hasil.map((h) => (
              <li key={`${h.lat},${h.lng}`}>
                <button type="button" onClick={() => { pindahKe(h.lat, h.lng); setHasil([]); setCari(""); }}>
                  <Ikon nama="pin" />{miring(h.nama)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="al-peta__bingkai">
        <div ref={wadah} className="al-peta__isi" aria-label="Peta lokasi alamat" />
        {status === "siap" && <span className="al-peta__geser"><i />Geser pin jika perlu</span>}
        {status === "memuat" && <div className="al-peta__status">Memuat peta…</div>}
        {status === "gagal" && <div className="al-peta__status">Peta gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.</div>}
        <div className="al-peta__kontrol">
          <button type="button" aria-label="Perbesar" onClick={() => peta.current?.zoomIn()}>+</button>
          <button type="button" aria-label="Perkecil" onClick={() => peta.current?.zoomOut()}>−</button>
          <button type="button" className="al-peta__gps" aria-label="Gunakan lokasi saya" onClick={lokasiSaya}><Ikon nama="target" /></button>
        </div>
      </div>

      {info && <p className="al-peta__pesan">{info}</p>}
      {lokasiPin && (
        <div className="al-peta__lokasi">
          <small>Lokasi pin</small>
          <p>{lokasiPin}</p>
          <div>
            {lokasiPin !== "Mencari nama jalan…" && (
              <button type="button" onClick={() => onPakaiAlamat(lokasiPin)}>Pakai sebagai alamat</button>
            )}
            <a href={tautanGoogleMaps(titik)} target="_blank" rel="noreferrer">Buka di Google Maps ↗</a>
          </div>
        </div>
      )}
      <p className="al-peta__catatan">
        <Ikon nama="info" />
        Geser peta sampai pin tepat di depan rumahmu.
        {jauh && <b> Alamat ini lebih dari {JANGKAUAN_KM} km dari dapur, kurir instan belum bisa mengantar.</b>}
      </p>
    </div>
  );
}
