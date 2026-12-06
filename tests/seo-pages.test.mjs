import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, slugify, withSlugs, sitemaps, gamePage } from '../scripts/seo-pages.mjs';

test('slugify handles Turkish letters and punctuation', () => {
  assert.equal(slugify('Çılgın Şehir: Ğ Ü Ö!'), 'cilgin-sehir-g-u-o');
  assert.equal(slugify('***'), 'oyun');
});
test('duplicate slugs get a numeric suffix', () => {
  assert.deepEqual(withSlugs([{ k: 'a b' }, { k: 'a-b' }]).map((g) => g.slug), ['a-b', 'a-b-2']);
});
test('sitemap splits into an index above 45000 urls', () => {
  const games = Array.from({ length: 50000 }, (_, i) => ({ slug: 'g' + i }));
  const f = sitemaps(games);
  assert.ok(f['sitemap.xml'].includes('<sitemapindex'));
  assert.equal(Object.keys(f).length, 3);
  assert.ok(Object.values(f).every((x) => (x.match(/<loc>/g) || []).length <= 50000));
});
test('game page has canonical, price and valid JSON-LD', () => {
  const html = gamePage({ slug: 'x', n: 'X <b>', i: null, d: '2026-12-01', o: [['epic', 100, 200, 50, 'https://store.example/x'], ['gog', 150, null, 0, 'javascript:alert(1)']] });
  assert.ok(html.includes('rel="sponsored nofollow noopener"') && !html.includes('javascript:'));
  assert.ok(html.includes('rel="canonical" href="https://oyunradari.com/oyun/x/"'));
  assert.ok(!html.includes('X <b>'));
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
  assert.ok(html.includes('"lowPrice":100'));
});
test('build writes pages and a sitemap for the committed data', () => {
  const out = mkdtempSync(join(tmpdir(), 'seo-'));
  const n = build(out, new URL('../data/seo-games.json', import.meta.url).pathname);
  assert.ok(n >= 100);
  assert.ok(existsSync(join(out, 'oyun', 'index.html')));
  assert.equal((readFileSync(join(out, 'sitemap.xml'), 'utf8').match(/<loc>/g) || []).length, n + 5 + (JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8')).contactEmail ? 1 : 0));
  assert.ok(existsSync(join(out, 'indirimler', 'index.html')) && existsSync(join(out, 'gizlilik', 'index.html')) && existsSync(join(out, 'hakkinda', 'index.html')));
});
