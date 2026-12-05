import test from 'node:test';
import assert from 'node:assert/strict';
import {terminalMovement} from '../assets/alim-core-20261127.js';
const now=Date.parse('2026-12-05');
test('uses latest distinct recorded days, not assumed 24 hours',()=>{const r=terminalMovement([{day:'2026-12-01',price:100},{day:'2026-12-04',price:80},{day:'2026-12-04',price:80}],{now});assert.equal(r.direction,'down');assert.equal(r.pct,-20);assert.equal(r.previousDay,'2026-12-01');assert.equal(r.age,1);assert.deepEqual(r.spark,[100,80]);});
test('zero previous price does not produce infinite percentage',()=>{const r=terminalMovement([{day:'2026-12-01',price:0},{day:'2026-12-04',price:10}],{now});assert.equal(r.direction,'up');assert.equal(r.pct,null);});
test('missing or future records are not invented',()=>assert.equal(terminalMovement([{day:'2026-12-04',price:10},{day:'2026-12-06',price:20}],{now}),null));
