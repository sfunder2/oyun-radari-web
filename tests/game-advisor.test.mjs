import test from 'node:test';
import assert from 'node:assert/strict';
import {advisorQuery,advisorRank} from '../assets/alim-core-20261127.js';
test('Turkish filters',()=>assert.deepEqual(advisorQuery('Steam RPG 500 TL altında Türkçe 10 saat'),{budget:500,maxHours:10,genres:['RPG'],platforms:['steam'],turkish:true,deals:false,free:false}));
test('English filters',()=>{const q=advisorQuery('free action Xbox');assert.equal(q.free,true);assert.deepEqual(q.genres,['Aksiyon']);assert.deepEqual(q.platforms,['xbox']);});
test('strict budget and known duration',()=>{const f=advisorQuery('Steam RPG 500 TL 10 saat');const a={key:'a',priceTry:499,platform:'steam',genres:['RPG'],hours:9,score:90};assert.deepEqual(advisorRank([a,{...a,key:'b',hours:null},{...a,key:'c',priceTry:501},{...a,key:'d',platform:'xbox'}],f),[a]);});
test('dedupe and reject unknown prices',()=>{const a={key:'a',priceTry:10,score:90};assert.deepEqual(advisorRank([a,{...a,priceTry:20},{key:'b',priceTry:null}],advisorQuery('')), [a]);});
