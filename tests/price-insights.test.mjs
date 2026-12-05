import test from 'node:test';
import assert from 'node:assert/strict';
import {priceInsights} from '../assets/alim-core-20261127.js';
const DAY=864e5,now=Date.parse('2026-12-05');
const rows=Array.from({length:35},(_,i)=>({day:new Date(now-i*DAY).toISOString().slice(0,10),price:i%2?200:100}));
test('recent observed range and evidence quality',()=>{const r=priceInsights(rows,100,{now});assert.equal(r.state,'near-low');assert.equal(r.level,'high');assert.equal(r.low,100);assert.equal(r.high,200);assert.equal(r.recentCount,35);assert.equal(priceInsights(rows,300,{now}).state,'above-median');});
test('stale and sparse observations do not suggest a buy',()=>{assert.equal(priceInsights(rows,100,{now:now+100*DAY}).state,'stale');assert.equal(priceInsights(rows.slice(0,2),100,{now}).state,'insufficient');});
test('unknown price, duplicate day and currency scale',()=>{assert.equal(priceInsights(rows,null,{now}),null);assert.equal(priceInsights([...rows,rows[0]],200,{now,scale:2}).count,35);assert.equal(priceInsights(rows,200,{now,scale:2}).low,200);});
