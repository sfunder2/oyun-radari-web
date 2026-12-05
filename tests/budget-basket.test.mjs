import test from 'node:test';
import assert from 'node:assert/strict';
import {budgetBasket,buyEvidence} from '../assets/alim-core-20261127.js';
const game=(key,priceTry,score,extra={})=>({key,name:key,priceTry,score,...extra});
test('combines games under budget instead of greedy score',()=>{
 const r=budgetBasket([game('a',60,90),game('b',50,80),game('c',50,79)],100);
 assert.equal(r.total,100); assert.equal(r.remaining,0);
 assert.deepEqual(r.items.map(g=>g.key).sort(),['b','c']);
});
test('dedupes, excludes unknown prices and DLC, rounds conservatively',()=>{
 const r=budgetBasket([game('a',10.01,90),game('a',9.99,90),game('b',null,99),game('c',1,99,{dlc:true}),game('d',1,null)],10);
 assert.equal(r.items.length,1); assert.equal(r.total,9.99);
 assert.equal(budgetBasket([game('a',10.01,90)],10).items.length,0);
});
test('invalid budget and max items',()=>{
 assert.equal(budgetBasket([],20001),null);
 assert.equal(budgetBasket([game('a',1,90),game('b',1,80)],10,{limit:1}).items.length,1);
});
test('coverage is weighted data availability, not probability',()=>{
 assert.equal(buyEvidence(null),null);
 assert.deepEqual(buyEvidence({parts:[{key:'low',weight:35},{key:'quality',weight:25}]}),{coverage:60,history:true,level:'medium'});
});
