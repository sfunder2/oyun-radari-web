import test from 'node:test';
import assert from 'node:assert/strict';
import { install } from '../assets/neon-gateway-20261108c.js';

const REST = 'https://dsosckshigzijnsxmlwh.supabase.co/rest/v1/';
function wrap(fake) { const g = globalThis.fetch; globalThis.fetch = fake; install(fake); const w = globalThis.fetch; globalThis.fetch = g; return w; }
const body = JSON.stringify({ market: 'all', query_text: '', page_number: 0, page_size: 25, sort_order: 'score', filter_options: {}, deals_only: false });

test('Mac mini down: empty Supabase fallback becomes an error, not "0 oyun"', async () => {
  const w = wrap(async (u) => u.includes('mac-mini')
    ? new Response('{}', { status: 502 })
    : new Response('{"items": [], "total": 0, "query": "", "personalized": false}', { status: 200 }));
  const r = await w(REST + 'rpc/search_market', { method: 'POST', headers: {}, body });
  assert.equal(r.status, 503);
});

test('search RPC retries Mac mini even right after a failure (no circuit breaker)', async () => {
  let mac = 0, down = true;
  const w = wrap(async (u) => {
    if (u.includes('mac-mini')) { mac++; return down ? new Response('{}', { status: 502 }) : new Response('{"items":[{"id":"x"}],"total":1}'); }
    return new Response('{"items": [], "total": 0, "query": ""}');
  });
  await w(REST + 'rpc/search_market', { method: 'POST', headers: {}, body });
  down = false;
  const r = await w(REST + 'rpc/search_market', { method: 'POST', headers: {}, body });
  assert.equal(mac, 2);
  assert.equal((await r.json()).total, 1);
});

test('a real no-match search stays an empty result', async () => {
  const w = wrap(async (u) => new Response('{"items": [], "total": 0, "query": "zzzz"}'));
  const r = await w(REST + 'rpc/search_market', { method: 'POST', headers: {}, body: JSON.stringify({ query_text: 'zzzz' }) });
  assert.equal(r.status, 200);
});
