import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shouldShowGate } from '../assets/gecis-20261227.js';

const mk = (path, search = '', hash = '') => ({ pathname: path, search, hash });
const store = (v) => ({ getItem: () => v });

test('seçim ekranı yalnız ana sayfada ve oturumda bir kez görünür', () => {
  assert.equal(shouldShowGate(mk('/'), store(null)), true);
  assert.equal(shouldShowGate(mk('/', '?lang=en&gorunum=sade'), store(null)), true);
  assert.equal(shouldShowGate(mk('/'), store('1')), false);
  assert.equal(shouldShowGate(mk('/', '?menu=1'), store('1')), true);
});
test('derin bağlantılar seçim ekranını atlar', () => {
  assert.equal(shouldShowGate(mk('/oyun/abc'), store(null)), false);
  assert.equal(shouldShowGate(mk('/', '?q=zelda'), store(null)), false);
  assert.equal(shouldShowGate(mk('/', '', '#/firsatlar'), store(null)), false);
});
test('index.html iki seçeneği doğru adreslerle içerir', () => {
  const h = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(h, /href="https:\/\/oyun\.oyunradari\.com"/);
  assert.match(h, /data-gate-price/);
  assert.match(h, /gecis-20261227\.css/);
});
