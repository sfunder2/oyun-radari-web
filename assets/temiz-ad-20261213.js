// Görünen oyun adlarından platform eklerini ("PS4 & PS5", "(Xbox One & Xbox Series X|S)", "- Windows Edition"...) atar.
// Katalog okumalarının (store_offers, ps_products, upcoming_games, search_* ve title_bundle RPC'leri) yanıtlarındaki `name`
// alanları geçitten çıkarken temizlenir; böylece liste kartları, ayrıntı başlığı, arama, paylaşım kartı ve sayfa başlığı
// aynı temiz adı gösterir. Eşleştirme title_key ile yapılır, mağaza fiyatları ve sürüm (Deluxe, Remastered...) adları değişmez.
// Kurallar scripts/titles.mjs içindeki CLEAN_RULES ile aynıdır; tests/clean-names.test.mjs ikisinin aynı kaldığını denetler.
const PLAT = String.raw`(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?)`;
const CONSOLE = String.raw`(?:ps\s?[45]|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+one)`;
const JOIN = String.raw`\s*(?:&|/|\+|,|\||\bve\b|\band\b|\bund\b|\bile\b)\s*`;
const TAIL = String.raw`(?:\s+(?:edition|version|surumu|sürümü|only))?`;
const phrase = p => String.raw`(?:for\s+)?${p}(?:${JOIN}${p})*${TAIL}`;
export const CLEAN_RULES = [
  [String.raw`^${phrase(PLAT)}\s+için\s+`, '', ''],
  [String.raw`[(\[]\s*(?:${phrase(String.raw`(?:${PLAT}|switch)`)}|game\s+preview|oyun\s+(?:o|ö)n\s+[iİ]zleme|early\s+access)\s*[)\]]`, ' ', 'g'],
  [String.raw`\s*(?:[-–—:]\s*|\s+(?=for\s))${phrase(PLAT)}\s*$`, '', ''],
  [String.raw`\s+${phrase(CONSOLE)}\s*$`, '', ''],
  [String.raw`\s*(?:[-–—:]\s*|\s+(?=for\s))${phrase(PLAT)}\s*$`, '', ''],
  [String.raw`\(?\s*PS\s?[45]\s*(?:ve|and|und|&|/|\+|,)?\s*(?:PS\s?[45])?\s*\)?`, ' ', 'g'],
  [String.raw`\s+`, ' ', 'g'],
  [String.raw`[\s\-–—:]+$`, '', ''],
];
const RULES = CLEAN_RULES.map(([p, r, f]) => [new RegExp(p, f + 'i'), r]);
const QUICK = /için|ps\s?[45]|playstation|xbox|windows|\bwin\b|\bpc\b|switch|game\s+preview|early\s+access|[iİ]zleme/i;

export function cleanDisplayName(name) {
  if (typeof name !== 'string' || !QUICK.test(name)) return name;
  // "PlayStation®Plus" gibi harfler arasındaki işaret boşluk olur, diğerleri atılır.
  let s = name.replace(/(?<=\p{L})[™®©](?=\p{L})/gu, ' ').replace(/[™®©]/g, '');
  for (const [re, r] of RULES) s = s.replace(re, r);
  s = s.replace(/[\s|]+$/, '').trim(); // "GRIS | PS4 & PS5" → "GRIS" (| ayracı titles.mjs'te yok, anahtar etkilenmez)
  return s.length >= 2 ? s : name; // ad tamamen silinirse özgün adı koru
}

export function cleanPayload(v) {
  if (Array.isArray(v)) { for (const x of v) cleanPayload(x); }
  else if (v && typeof v === 'object') {
    for (const k of Object.keys(v)) {
      if (k === 'name' && typeof v[k] === 'string') v[k] = cleanDisplayName(v[k]);
      else if (v[k] && typeof v[k] === 'object') cleanPayload(v[k]);
    }
  }
  return v;
}

const CATALOG = /\/rest\/v1\/(?:(?:store_offers|ps_products|upcoming_games)(?:\?|$)|rpc\/(?:search_[a-z_0-9]*|title_bundle)(?:\?|$))/;
export function install(realFetch = globalThis.fetch) {
  if (!realFetch || realFetch.__cleanNames) return;
  const wrapped = async (input, init) => {
    const res = await realFetch(input, init);
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      if (!res.ok || !CATALOG.test(url) || !/json/i.test(res.headers.get('content-type') || '')) return res;
      const data = cleanPayload(await res.clone().json());
      const headers = new Headers(res.headers);
      headers.delete('content-length'); headers.delete('content-encoding');
      return new Response(JSON.stringify(data), { status: res.status, statusText: res.statusText, headers });
    } catch { return res; }
  };
  wrapped.__cleanNames = true;
  Object.keys(realFetch).forEach(k => { try { wrapped[k] = realFetch[k]; } catch {} });
  globalThis.fetch = wrapped;
}
// Kayıtlı favorilerde (localStorage) eskiden saklanmış platform ekli adları, uygulama okumadan önce temizler.
export function cleanFavorites(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem('radar-fav-v3');
    if (!raw) return;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return;
    let changed = false;
    for (const it of list) {
      if (it && typeof it.name === 'string') { const c = cleanDisplayName(it.name); if (c !== it.name) { it.name = c; changed = true; } }
    }
    if (changed) storage.setItem('radar-fav-v3', JSON.stringify(list));
  } catch {}
}
if (typeof globalThis.fetch === 'function') install();
cleanFavorites();
