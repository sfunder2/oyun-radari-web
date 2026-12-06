// Arama motorları için statik oyun sayfaları. data/seo-games.json -> <out>/oyun/<slug>/index.html,
// <out>/oyun/index.html (liste) ve <out>/sitemap.xml. Ağ ve veritabanı kullanmaz; cf-build.mjs sonunda çalışır.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitePages } from './site-pages.mjs';

export const SITE = 'https://oyunradari.com';
// AdSense hesap doğrulaması / ileride reklam kodu (yayıncı kimliği ads.txt ile aynı)
const ADSENSE = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3761724046637972" crossorigin="anonymous"></script>';
const STORES = { steam: 'Steam', playstation: 'PlayStation Store', xbox: 'Xbox', switch: 'Nintendo eShop', epic: 'Epic Games', gog: 'GOG', fanatical: 'Fanatical', humble: 'Humble', gmg: 'Green Man Gaming', wingamestore: 'WinGameStore', gamesplanet: 'Gamesplanet', gamebillet: 'GameBillet', dreamgame: 'DreamGame', allyouplay: 'AllYouPlay', gamersgate: 'GamersGate', indiegala: 'IndieGala', planetplay: 'PlanetPlay', playsum: 'Playsum', playerland: 'Playerland', ubisoft: 'Ubisoft Store', blizzard: 'Blizzard' };
export const storeName = (p) => STORES[p] || p;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tl = (n) => Number(n).toLocaleString('tr-TR') + ' TL';
const jsonLd = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';

export function slugify(s) {
  return String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'oyun';
}
export function withSlugs(games) {
  const seen = new Set();
  return games.map((g) => {
    let s = slugify(g.k || g.n), base = s, i = 2;
    while (seen.has(s)) s = base + '-' + i++;
    seen.add(s);
    return { ...g, slug: s };
  });
}

const CSS = ':root{color-scheme:dark light}*{box-sizing:border-box}body{margin:0;background:#090d12;color:#eef3f8;font:16px/1.6 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif}@media(prefers-color-scheme:light){body{background:#f8f6ff;color:#081018}a{color:#5b2fb8!important}th{color:#3a4657!important}td,th{border-color:#cec8e5!important}}main{max-width:860px;margin:0 auto;padding:24px 16px 48px}a{color:#c4f85b}nav a{font-weight:700;text-decoration:none}h1{font-size:clamp(1.6rem,4vw,2.2rem);line-height:1.2;margin:16px 0 8px}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid #2b3947}th{color:#a3afbf;font-weight:600;font-size:.85rem}td:nth-child(3),th:nth-child(3){text-align:right}td:last-child{text-align:right;white-space:nowrap}.cta{display:inline-block;margin:8px 0 24px;padding:12px 18px;border-radius:12px;background:#c4f85b;color:#090d12!important;font-weight:800;text-decoration:none}img{max-width:100%;height:auto;border-radius:12px}small{opacity:.75}ul.l{columns:2 280px;padding-left:18px}';
const head = (title, desc, canonical, extra = '') => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#090d12"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canonical}">${ADSENSE}<link rel="icon" href="/icons/icon.svg" type="image/svg+xml"><meta property="og:type" content="website"><meta property="og:site_name" content="Oyun Radarı"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${SITE}/icons/og-image.png"><meta name="twitter:card" content="summary_large_image">${extra}<style>${CSS}</style></head><body><main><nav><a href="/">← Oyun Radarı</a> · <a href="/oyun/">Tüm oyunlar</a> · <a href="/indirimler/">İndirimler</a></nav>`;
let foot = '<p><small>Fiyatlar Türk lirasıdır ve mağazalardan otomatik toplanır; satın almadan önce mağaza sayfasında doğrula.</small></p><footer><small><a href="/hakkinda/">Hakkında</a> · <a href="/indirimler/">İndirimler</a> · <a href="/gizlilik/">Gizlilik</a>__CONTACT__</small></footer></main></body></html>';

export function gamePage(g, related = []) {
  const offers = g.o.map(([p, price, orig, disc, u]) => ({ p, price: +price, orig: orig == null ? null : +orig, disc: +disc || 0, u: /^https:\/\//.test(u || '') ? u : '' })).sort((a, b) => a.price - b.price);
  const best = offers[0], worst = offers[offers.length - 1];
  const url = `${SITE}/oyun/${g.slug}/`;
  const title = `${g.n} fiyatı: ${tl(best.price)}'den başlayan fiyatlar | Oyun Radarı`;
  const desc = `${g.n} en ucuz ${tl(best.price)} (${storeName(best.p)}). ${offers.length} mağazanın güncel TL fiyatını karşılaştır, indirimi ve fiyat geçmişini Oyun Radarı'nda takip et.`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.n, url, ...(g.i ? { image: g.i } : {}), offers: { '@type': 'AggregateOffer', priceCurrency: 'TRY', lowPrice: best.price, highPrice: worst.price, offerCount: offers.length, offers: offers.slice(0, 10).map((o) => ({ '@type': 'Offer', price: o.price, priceCurrency: 'TRY', availability: 'https://schema.org/InStock', seller: { '@type': 'Organization', name: storeName(o.p) } })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Oyun Radarı', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Oyunlar', item: SITE + '/oyun/' }, { '@type': 'ListItem', position: 3, name: g.n, item: url }] },
  ];
  const rows = offers.map((o) => `<tr><td>${esc(storeName(o.p))}</td><td>${o.disc > 0 && o.orig ? `%${o.disc} indirim <small>(${tl(o.orig)})</small>` : '—'}</td><td><strong>${tl(o.price)}</strong></td><td>${o.u ? `<a href="${esc(o.u)}" rel="sponsored nofollow noopener" target="_blank">Mağazaya git</a>` : ''}</td></tr>`).join('');
  const disc = offers.filter((o) => o.disc > 0).length;
  return head(title, desc, url, ld.map(jsonLd).join('')) +
    `<h1>${esc(g.n)} fiyatı</h1><p>${esc(g.n)} için en düşük fiyat <strong>${tl(best.price)}</strong> (${esc(storeName(best.p))}). ${offers.length} mağazada fiyat ${tl(best.price)} ile ${tl(worst.price)} arasında değişiyor${disc ? `; ${disc} mağazada şu an indirim var` : ''}.</p>` +
    (g.i ? `<img src="${esc(g.i)}" alt="${esc(g.n)}" width="460" loading="lazy" referrerpolicy="no-referrer">` : '') +
    `<table><thead><tr><th>Mağaza</th><th>İndirim</th><th>Fiyat</th><th></th></tr></thead><tbody>${rows}</tbody></table>` +
    `<a class="cta" href="/">Fiyat geçmişi ve takip için Oyun Radarı'nı aç</a><p><small>Son kontrol: ${esc(g.d || '')}</small></p>` + shareLinks(g.n, url) + (related.length ? `<h2>Diğer oyunlar</h2><ul class="l">${related.map((r) => `<li><a href="/oyun/${r.slug}/">${esc(r.n)}</a></li>`).join('')}</ul>` : '') + foot;
}

function shareLinks(name, url) {
  const t = encodeURIComponent(`${name} fiyatı: mağaza mağaza karşılaştır`), u = encodeURIComponent(url);
  return `<p>Paylaş: <a href="https://wa.me/?text=${t}%20${u}" rel="noopener" target="_blank">WhatsApp</a> · <a href="https://twitter.com/intent/tweet?text=${t}&url=${u}" rel="noopener" target="_blank">X</a> · <a href="https://t.me/share/url?url=${u}&text=${t}" rel="noopener" target="_blank">Telegram</a></p>`;
}

export function dealsPage(games) {
  const rows = [];
  for (const g of games) {
    const offs = g.o.filter((o) => +o[3] > 0 && o[2] != null).sort((a, b) => +b[3] - +a[3] || +a[1] - +b[1]);
    if (offs.length) rows.push({ g, o: offs[0] });
  }
  rows.sort((a, b) => +b.o[3] - +a.o[3] || +a.o[1] - +b.o[1]);
  const top = rows.slice(0, 100);
  const list = top.map(({ g, o }) => `<tr><td><a href="/oyun/${g.slug}/">${esc(g.n)}</a></td><td>${esc(storeName(o[0]))}</td><td>%${o[3]} <small>(${tl(o[2])})</small></td><td><strong>${tl(o[1])}</strong></td></tr>`).join('');
  const url = SITE + '/indirimler/';
  return head('Oyun indirimleri: en büyük TL indirimler | Oyun Radarı', `Şu an ${top.length} oyunda öne çıkan indirimler: en yüksek indirim oranları ve güncel TL fiyatları, mağaza mağaza.`, url) + `<h1>Oyun indirimleri</h1><p>Takip ettiğimiz mağazalarda şu an en yüksek indirim oranına sahip ${top.length} oyun. Fiyatlar otomatik toplanır ve değişebilir.</p><table><thead><tr><th>Oyun</th><th>Mağaza</th><th>İndirim</th><th>Fiyat</th></tr></thead><tbody>${list}</tbody></table>` + shareLinks('Oyun indirimleri', url) + foot;
}

export function hubPage(games) {
  const url = SITE + '/oyun/';
  const list = games.map((g) => `<li><a href="/oyun/${g.slug}/">${esc(g.n)}</a></li>`).join('');
  return head('Oyun fiyatları: mağaza mağaza TL karşılaştırma | Oyun Radarı', 'Steam dışı onlarca mağazada oyunların güncel TL fiyatları. Oyun seç, en ucuz mağazayı gör.', url) + `<h1>Oyun fiyatları</h1><p>${games.length} oyunun mağazalar arası güncel TL fiyat karşılaştırması.</p><ul class="l">${list}</ul>` + foot;
}

const MAX_URLS = 45000;
export function sitemaps(games, baseUrls = [SITE + '/'], extra = []) {
  const urls = [...baseUrls, SITE + '/oyun/', ...extra, ...games.map((g) => `${SITE}/oyun/${g.slug}/`)];
  const wrap = (us) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${us.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
  if (urls.length <= MAX_URLS) return { 'sitemap.xml': wrap(urls) };
  const files = {}, names = [];
  for (let i = 0; i < urls.length; i += MAX_URLS) { const n = `sitemap-${names.length + 1}.xml`; names.push(n); files[n] = wrap(urls.slice(i, i + MAX_URLS)); }
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${names.map((n) => `  <sitemap><loc>${SITE}/${n}</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`;
  return files;
}

export function build(out, dataFile) {
  if (!existsSync(dataFile)) { console.log('seo-pages: veri yok, atlandı'); return 0; }
  const games = withSlugs(JSON.parse(readFileSync(dataFile, 'utf8')).games.filter((g) => g.n && Array.isArray(g.o) && g.o.length));
  let contact = '';
  try { contact = JSON.parse(readFileSync(join(dataFile, '..', 'site.json'), 'utf8')).contactEmail || ''; } catch { /* e-posta tanımlı değil */ }
  foot = foot.replace('__CONTACT__', contact ? ' · <a href="/iletisim/">İletişim</a>' : '');
  for (const [i, g] of games.entries()) { const related = Array.from({ length: 8 }, (_, k) => games[(i + 1 + k * 37) % games.length]).filter((r) => r !== g); const d = join(out, 'oyun', g.slug); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), gamePage(g, related)); }
  writeFileSync(join(out, 'oyun', 'index.html'), hubPage(games));
  const extra = [SITE + '/indirimler/'];
  mkdirSync(join(out, 'indirimler'), { recursive: true });
  writeFileSync(join(out, 'indirimler', 'index.html'), dealsPage(games));
  for (const pg of sitePages(contact)) {
    const d = join(out, pg.slug); mkdirSync(d, { recursive: true });
    const url = `${SITE}/${pg.slug}/`;
    writeFileSync(join(d, 'index.html'), head(pg.title, pg.desc, url) + pg.body + foot);
    extra.push(url);
  }
  for (const [f, body] of Object.entries(sitemaps(games, undefined, extra))) writeFileSync(join(out, f), body);
  console.log(`seo-pages: ${games.length} oyun sayfası + sitemap`);
  return games.length;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  build(process.argv[2] || join(root, 'dist'), join(root, 'data', 'seo-games.json'));
}
