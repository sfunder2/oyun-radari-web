// Açılış seçim ekranı: yalnız ana sayfada ("/") ve oturum başına bir kez görünür.
// Zorla açmak için /?menu=1. Seçim ekranı yoksa uygulama olduğu gibi açılır.
export function shouldShowGate(loc, store) {
  try {
    const q = new URLSearchParams(loc.search);
    if (q.get('menu') === '1') return true;
    if (loc.pathname !== '/' || loc.hash.length > 1 || [...q.keys()].some((k) => k !== 'lang' && k !== 'gorunum')) return false;
    return store.getItem('radar-gate') !== '1';
  } catch { return false; }
}

if (typeof document !== 'undefined') {
  const gate = document.getElementById('gate');
  if (gate) {
    const root = document.documentElement;
    const close = () => {
      try { sessionStorage.setItem('radar-gate', '1'); } catch {}
      root.removeAttribute('data-gate');
      gate.hidden = true;
      const u = new URL(location.href);
      if (u.searchParams.has('menu')) { u.searchParams.delete('menu'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
    };
    if (shouldShowGate(location, sessionStorage)) {
      root.dataset.gate = 'on';
      gate.focus({ preventScroll: true });
    } else gate.hidden = true;
    gate.querySelector('[data-gate-price]')?.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); close();
    });
    gate.querySelector('[data-gate-lang]')?.addEventListener('click', () => {
      const en = root.lang !== 'en';
      root.lang = en ? 'en' : 'tr';
      try { localStorage.setItem('radar-lang', en ? 'en' : 'tr'); } catch {}
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.dataset.gate === 'on') close(); });
  }
}
