import test from 'node:test';
import assert from 'node:assert/strict';
import {budgetBasket,alternativeBasket} from '../assets/alim-core-20261127.js';
const games=Array.from({length:8},(_,i)=>({key:'g'+i,name:'Game '+i,score:99-i,priceTry:50}));
test('alternative excludes all previously seen keys and respects budget',()=>{const a=budgetBasket(games,100);const b=alternativeBasket(games,100,{},a.items.map(g=>g.key));assert.equal(b.items.length,2);assert.ok(b.total<=100);assert.ok(b.items.every(g=>!a.items.some(x=>x.key===g.key)));});
test('exhausted pool does not silently repeat suggestions',()=>{assert.equal(alternativeBasket(games,100,{},games.map(g=>g.key)).items.length,0);});
