// SALT-OKUNUR dışa aktarım: en çok mağazada satılan oyunların TL fiyatlarını data/seo-games.json dosyasına yazar.
// Kaynak: Mac mini PostgREST'in herkese açık okuma uçları (sitenin kendi kullandığı anonim anahtar). Yazma yok, gizli anahtar yok.
// Kullanım: node scripts/seo-export.mjs [adet=1000]
//   SEO_API (varsayılan Mac mini adresi) ve SEO_ANON_KEY (varsayılan: neon-gateway içindeki herkese açık anahtar) ile değiştirilebilir.
import { readFileSync, writeFileSync } from 'node:fs';
import { cleanTitle } from './titles.mjs';
const API = (process.env.SEO_API || 'https://arif-mac-mini.tail34cd8a.ts.net/rest/v1/').replace(/\/?$/, '/');
const gw = readFileSync(new URL('../assets/neon-gateway-20261108c.js', import.meta.url), 'utf8');
const KEY = process.env.SEO_ANON_KEY || (gw.match(/MACMINI_ANON_KEY = '([^']+)'/) || [])[1];
if (!KEY) { console.error('Anonim anahtar bulunamadı'); process.exit(1); }
const H = { apikey: KEY, Authorization: 'Bearer ' + KEY };
const PAGE = 1000;

async function all(path) {
  const rows = [];
  for (let off = 0; ; off += PAGE) {
    let r, err;
    for (let a = 0; a < 4; a++) {
      try { r = await fetch(`${API}${path}&limit=${PAGE}&offset=${off}`, { headers: H, signal: AbortSignal.timeout(30000) }); if (r.ok) break; err = 'HTTP ' + r.status; } catch (e) { err = e.message; }
      r = null; await new Promise((ok) => setTimeout(ok, 1500 * 2 ** a));
    }
    if (!r) throw new Error(`${path.split('?')[0]} okunamadı: ${err}`);
    const page = await r.json();
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

const limit = Math.min(5000, Math.max(1, Number(process.argv[2]) || 1000));
const store = await all('store_offers?select=platform,store_id,title_key,name,image,price,original_price,discount_percent,checked_at,url&currency=eq.TRY&price=gt.0&order=platform,store_id');
const ps = await all('ps_products?select=id,title_key,name,image,price,original_price,discount_percent,checked_at,url&price=gt.0&title_key=not.is.null&order=id');
const offers = [...store, ...ps.map((p) => ({ ...p, platform: 'playstation' }))];

// başlık -> mağaza başına en ucuz teklif
const byTitle = new Map();
for (const o of offers) {
  let t = byTitle.get(o.title_key); if (!t) byTitle.set(o.title_key, t = { k: o.title_key, names: [], img: null, best: new Map(), d: '' });
  t.names.push(cleanTitle(o.name)); if (!t.img && o.image) t.img = o.image;
  const day = String(o.checked_at || '').slice(0, 10); if (day > t.d) t.d = day;
  const cur = t.best.get(o.platform); if (!cur || +o.price < +cur.price) t.best.set(o.platform, o);
}
const games = [...byTitle.values()].filter((t) => t.best.size >= 5)
  .sort((a, b) => b.best.size - a.best.size || (a.k < b.k ? -1 : 1)).slice(0, limit)
  .map((t) => ({
    k: t.k, n: t.names.sort((a, b) => a.length - b.length)[0], i: t.img, d: t.d,
    o: [...t.best.values()].sort((a, b) => a.price - b.price).map((o) => [o.platform, Math.round(o.price), o.original_price == null ? null : Math.round(o.original_price), o.discount_percent, o.url]).slice(0, 10),
  }));
writeFileSync(new URL('../data/seo-games.json', import.meta.url), JSON.stringify({ generated: new Date().toISOString(), source: 'Mac mini PostgREST: store_offers (TRY) + ps_products', games }));
console.log(`${games.length} oyun yazıldı (${offers.length} teklif okundu)`);
