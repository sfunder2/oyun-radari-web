import test from 'node:test';
import assert from 'node:assert/strict';
import {basketFilter,budgetBasket} from '../assets/alim-core-20261127.js';
const a={key:'a',priceTry:50,score:90,genres:['RPG'],platform:'steam',discount:50,turkish:true,hours:8};
const b={...a,key:'b',score:95,genres:['Aksiyon']};
test('all active filters must match; unknown duration excluded',()=>assert.deepEqual(basketFilter([a,b,{...a,hours:null},{...a,platform:'xbox'}],{genre:'RPG',platform:'steam',minScore:80,minDiscount:50,turkish:true,maxHours:10}),[a]));
test('taste weighting respects budget',()=>{const r=budgetBasket([a,b],50,{mode:'taste',preferredGenres:['RPG']});assert.equal(r.items[0].key,'a');assert.equal(r.total,50);});
