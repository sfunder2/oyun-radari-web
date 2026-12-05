import test from 'node:test';
import assert from 'node:assert/strict';
import {priceChartData,regionBands} from '../assets/alim-core-20261127.js';
const now=Date.parse('2026-12-05');
test('chart preserves gaps and only marks observed adjacent drops',()=>{const r=priceChartData([{day:'2026-11-20',price:100},{day:'2026-11-21',price:80},{day:'2026-12-01',price:40}],{now});assert.equal(r.points[1].drop,true);assert.equal(r.points[2].gap,true);assert.equal(r.points[2].drop,false);assert.equal(r.points[0].x,12);assert.equal(r.points[2].x,288);});
test('chart rejects invalid conflicting and future records',()=>assert.equal(priceChartData([{day:'2026-11-30',price:10},{day:'2026-11-30',price:20},{day:'2026-12-04',price:10},{day:'2026-12-06',price:15}],{now}),null));
test('regional bands exclude stale or unknown data',()=>{const rows=regionBands([{name:'A',status:'ok',price_try:100},{name:'B',status:'ok',price_try:500},{name:'C',status:'ok',price_try:1,fx_stale:true}]);assert.deepEqual(rows.map(x=>[x.name,x.band]),[['A',0],['B',4]]);});
