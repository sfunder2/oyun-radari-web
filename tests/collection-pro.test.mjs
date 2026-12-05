import test from 'node:test';
import assert from 'node:assert/strict';
import {collectionReport,editionOptions,weeklyPlan} from '../assets/alim-core-20261127.js';
test('collection separates unknown cost, exact title quotes and explicit unplayed status',()=>{
 const r=collectionReport([{name:'Alpha'},{name:'Beta'},{name:'Gamma'}],[{name:'Alpha',amount:25},{name:'Beta',amount:10}],[{name:'Alpha',priceTry:40,hours:8},{name:'Gamma Deluxe',priceTry:60}],{alpha:'unplayed'});
 assert.equal(r.count,3);assert.equal(r.quoted,1);assert.equal(r.replacement,40);assert.equal(r.cost,35);assert.equal(r.unplayedCost,25);assert.equal(r.timed,1);assert.equal(r.hours,8);
});
test('edition options exclude unrelated titles and DLC',()=>{
 const rows=editionOptions('Alpha',[{name:'Alpha',platform:'steam',priceTry:30},{name:'Alpha Deluxe Edition',platform:'steam',priceTry:50},{name:'Alpha II',platform:'steam',priceTry:10},{name:'Alpha',dlc:true,priceTry:5}]);
 assert.equal(rows.length,2);assert.equal(rows[0].priceTry,30);
});
test('plan never exceeds available or remaining time',()=>{
 const p=weeklyPlan([{name:'Alpha',remaining:2},{name:'Beta',remaining:1}],7,1);
 assert.equal(p.reduce((s,x)=>s+x.hours,0),3);assert.ok(p.every(x=>x.day>=1&&x.day<=7&&x.hours<=1));assert.deepEqual(weeklyPlan([],7),[]);
});
