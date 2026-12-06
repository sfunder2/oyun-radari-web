// Oyun ayrıntısı sadeleştirme (6 Ara 2026): ikincil paneller (Alım rehberi, Değer analizi, AI özeti, Fiyat yarışı notu)
// başlıkları dokunulabilir akordeon olur. React düğümleri taşınmaz/silinmez; yalnız data-cm-open / aria-* öznitelikleri.
(function () {
  const OFF = () => { try { return localStorage.getItem("radar-detail") === "eski"; } catch { return false; } };
  const en = () => document.documentElement.lang === "en";
  const HEADS = ".game-detail .al-detail>h3,.game-detail .kh-detail>h3,.game-detail .mx-ai>h3,.game-detail .tz-race-head";
  const box = (h) => h.closest(".al-detail,.kh-detail,.mx-ai,.tz-race");
  // Panelleri başka betikler (alım rehberi vb.) yeniden çizebildiği için açık durumu burada tutarız.
  const open = new Set();
  const key = (b) => ["al-detail", "kh-detail", "mx-ai", "tz-race"].find((c) => b.classList.contains(c));
  function mark() {
    if (!document.querySelector(".modal.game-detail")) open.clear();
    for (const b of document.querySelectorAll(".game-detail .al-detail,.game-detail .kh-detail,.game-detail .mx-ai,.game-detail .tz-race")) b.toggleAttribute("data-cm-open", open.has(key(b)));
    document.documentElement.toggleAttribute("data-detail-off", OFF());
    if (OFF()) return;
    for (const h of document.querySelectorAll(HEADS)) {
      const b = box(h); if (!b) continue;
      h.setAttribute("role", "button"); h.tabIndex = 0;
      h.setAttribute("aria-expanded", String(b.hasAttribute("data-cm-open")));
      if (b.classList.contains("tz-race")) h.dataset.cmHint = b.hasAttribute("data-cm-open") ? (en() ? "Hide note" : "Notu gizle") : (en() ? "Note" : "Not");
    }
  }
  function toggle(h) { const b = box(h); if (!b) return; const k = key(b); if (open.has(k)) open.delete(k); else open.add(k); mark(); }
  document.addEventListener("click", (e) => {
    if (OFF()) return;
    const h = e.target.closest && e.target.closest(HEADS);
    if (!h || e.target.closest("button,a,input,select")) return;
    toggle(h);
  }, true);
  document.addEventListener("keydown", (e) => {
    if (OFF() || (e.key !== "Enter" && e.key !== " ")) return;
    const h = e.target.closest && e.target.closest(HEADS);
    if (!h || h !== e.target) return;
    e.preventDefault(); toggle(h);
  }, true);
  let s = false;
  const run = () => { if (s) return; s = true; requestAnimationFrame(() => { s = false; mark(); }); };
  const start = () => { mark(); new MutationObserver(run).observe(document.getElementById("root") || document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else addEventListener("DOMContentLoaded", start, { once: true });
})();
