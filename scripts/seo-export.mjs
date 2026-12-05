// SALT-OKUNUR dışa aktarım: en çok mağazada satılan oyunların TL fiyatlarını data/seo-games.json dosyasına yazar.
// Kullanım: SEO_DATABASE_URL=postgres://... node scripts/seo-export.mjs [adet=1000]
// Yalnızca SELECT çalıştırır; hiçbir tabloya yazmaz.
import { neon } from '@neondatabase/serverless';
import { writeFileSync } from 'node:fs';
const url = process.env.SEO_DATABASE_URL;
if (!url) { console.error('SEO_DATABASE_URL gerekli (salt-okunur bağlantı önerilir)'); process.exit(1); }
const limit = Math.min(5000, Math.max(1, Number(process.argv[2]) || 1000));
const sql = neon(url);
const rows = await sql.query(`with o as (
  select title_key, platform, name, image, price, original_price, discount_percent, checked_at from store_offers where currency='TRY' and price>0
  union all
  select title_key, 'playstation', name, image, price, original_price, discount_percent, checked_at from ps_products where title_key is not null and price>0
), best as (
  select distinct on (title_key, platform) * from o order by title_key, platform, price
), g as (
  select title_key, count(*) np from best group by 1 having count(*)>=5
)
select b.title_key k, (array_agg(b.name order by length(b.name)))[1] n,
  (array_agg(b.image) filter (where b.image is not null))[1] img,
  json_agg(json_build_array(b.platform, round(b.price,0), round(b.original_price,0), b.discount_percent) order by b.price) offers,
  max(b.checked_at)::date d
from best b join g using (title_key)
group by b.title_key, g.np order by g.np desc, b.title_key limit ${limit}`);
const games = rows.map(r => ({ k: r.k, n: r.n, i: r.img, d: String(r.d).slice(0, 10), o: r.offers }));
writeFileSync(new URL('../data/seo-games.json', import.meta.url), JSON.stringify({ generated: new Date().toISOString(), source: 'neon public.store_offers (TRY) + public.ps_products', games }));
console.log(games.length + ' oyun yazıldı');
