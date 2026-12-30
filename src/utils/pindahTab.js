// ===== Pindah halaman Masuk ↔ Daftar dengan animasi (View Transitions API) =====
// Aplikasi memakai <BrowserRouter>, jadi prop `viewTransition` milik <Link> tidak berjalan.
// Fungsi ini membungkus navigasi dengan document.startViewTransition supaya animasi di
// styles/transisiTab.css (tab meluncur, formulir bergeser, panel kiri berganti) benar-benar diputar.
import { flushSync } from "react-dom";

export function pindahTab(e, navigate, ke) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // biarkan buka tab baru
  e.preventDefault();
  const pergi = () => navigate(ke, { state: { dariTab: true } });
  const kurangiGerak = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || kurangiGerak) return pergi();
  document.startViewTransition(() => flushSync(pergi));
}
