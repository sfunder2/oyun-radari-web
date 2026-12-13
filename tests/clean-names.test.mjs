import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanTitle } from '../scripts/titles.mjs';
import { cleanDisplayName, cleanPayload, cleanFavorites, install } from '../assets/temiz-ad-20261213.js';

const NAMES = ['Resident Evil 4 PS4 & PS5', 'Resident Evil 4 PS4 & PS5 ', 'Hades (PS4™ ve PS5™)', 'Forza Horizon 5 (Windows)', 'Halo (Xbox One+Xbox Series+Windows)',
  'Goat Simulator 3 – Starter Edition: Windows Edition', 'MLB® The Show™ 22 Xbox One', 'Grounded 2 (Game Preview)', 'Elden Ring Deluxe Edition', 'Dead Space Remake', 'PC Building Simulator',
  'God of War Ragnarök PS4 & PS5', 'Roguebook - Deluxe Edition Xbox Series X|S & Xbox One', 'Mortal Kombat 1 Premium Edition PS5', 'PlayStation Plus Essential', 'FIFA 23 PS4™ & PS5™'];

test('görünen ad temizliği scripts/titles.mjs cleanTitle ile aynı', () => {
  for (const n of NAMES) assert.equal(cleanDisplayName(n), cleanTitle(n).replace(/[\s|]+$/, '') || n, n);
});

test('platform ekleri gider, sürüm adları kalır', () => {
  assert.equal(cleanDisplayName('Resident Evil 4 PS4 & PS5'), 'Resident Evil 4');
  assert.equal(cleanDisplayName('God of War Ragnarök PS4 & PS5'), 'God of War Ragnarök');
  assert.equal(cleanDisplayName('Mortal Kombat 1 Premium Edition PS5'), 'Mortal Kombat 1 Premium Edition');
  assert.equal(cleanDisplayName('Elden Ring Deluxe Edition'), 'Elden Ring Deluxe Edition');
  assert.equal(cleanDisplayName('PC Building Simulator'), 'PC Building Simulator');
  assert.equal(cleanDisplayName('PlayStation Plus Essential'), 'PlayStation Plus Essential');
});

test('| ayracı ve ® işareti', () => {
  assert.equal(cleanDisplayName('GRIS | PS4 & PS5'), 'GRIS');
  assert.equal(cleanDisplayName('Shadow Warrior 3: Definitive Edition | PS4 & PS5'), 'Shadow Warrior 3: Definitive Edition');
  assert.equal(cleanDisplayName('Fall Guys: PlayStation®Plus Foolish Beans Paketi PS4 & PS5'), 'Fall Guys: PlayStation Plus Foolish Beans Paketi');
  assert.equal(cleanDisplayName('Xbox Series X|S için The Quarry'), 'The Quarry');
  assert.equal(cleanDisplayName('Windows 10 için Yakuza 6: The Song of Life'), 'Yakuza 6: The Song of Life');
  assert.equal(cleanDisplayName('Warhammer 40,000: Inquisitor - Martyr | Mind Plague'), 'Warhammer 40,000: Inquisitor - Martyr | Mind Plague');
});

test('iç içe yanıtta yalnız name alanları temizlenir', () => {
  const d = cleanPayload({ key: 'resident evil 4', name: 'Resident Evil 4 PS4 & PS5', offers: [{ name: 'Resident Evil 4 (PS5)', edition: 'PS5', price: 1 }] });
  assert.equal(d.name, 'Resident Evil 4');
  assert.equal(d.offers[0].name, 'Resident Evil 4');
  assert.equal(d.offers[0].edition, 'PS5');
});

test('fetch sarmalayıcı katalog yanıtlarını temizler, diğerlerine dokunmaz', async () => {
  const mk = body => async () => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  const saved = globalThis.fetch;
  try {
    globalThis.fetch = mk([{ name: 'Resident Evil 4 PS4 & PS5' }]);
    install();
    const a = await globalThis.fetch('https://x.test/rest/v1/ps_products?select=*');
    assert.equal((await a.json())[0].name, 'Resident Evil 4');
    const b = await globalThis.fetch('https://x.test/rest/v1/favorites?select=*');
    assert.equal((await b.json())[0].name, 'Resident Evil 4 PS4 & PS5');
  } finally { globalThis.fetch = saved; }
});

test('kayıtlı favorilerdeki adlar temizlenir', () => {
  const m = new Map([['radar-fav-v3', JSON.stringify([{ id: 'a', name: 'Resident Evil 4 PS4 & PS5', status: 'wish' }, { id: 'b', name: 'Hades' }])]]);
  cleanFavorites({ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) });
  const l = JSON.parse(m.get('radar-fav-v3'));
  assert.equal(l[0].name, 'Resident Evil 4');
  assert.equal(l[0].status, 'wish');
  assert.equal(l[1].name, 'Hades');
});
