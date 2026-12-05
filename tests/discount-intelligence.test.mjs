import test from 'node:test';
import assert from 'node:assert/strict';
import {discountIntelligence} from '../assets/alim-core-20261127.js';
const day=864e5,now=Date.parse('2026-12-05');
const rows=Array.from({length:60},(_,i)=>({day:new Date(now-(59-i)*day).toISOString().slice(0,10),price:i%15>=5&&i%15<=9?60:100}));
test('counts observed cycles with recovery',()=>{const r=discountIntelligence(rows,{now,current:80,original:120});assert.equal(r.drops,4);assert.equal(r.rises,4);assert.equal(r.avgInterval,15);assert.equal(r.referenceLow,60);assert.equal(r.flag,true);});
test('sparse history suppresses interval and reference warning',()=>{const r=discountIntelligence(rows.slice(-3),{now,current:80,original:120});assert.equal(r.sufficient,false);assert.equal(r.avgInterval,null);assert.equal(r.flag,false);});
test('long gaps do not count as observed transitions',()=>{const r=discountIntelligence([{day:'2026-11-01',price:100},{day:'2026-11-20',price:50}],{now});assert.equal(r.drops,0);assert.equal(r.avgInterval,null);});
test('a new observed low does not trigger reference warning',()=>assert.equal(discountIntelligence(rows,{now,current:50,original:120}).flag,false));
