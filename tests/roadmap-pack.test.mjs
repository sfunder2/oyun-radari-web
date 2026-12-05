import test from 'node:test';
import assert from 'node:assert/strict';
import {valueLeague,wishlistPriority,playerMilestones,catalogQuality} from '../assets/alim-core-20261127.js';
test('league excludes unknown scores and free games',()=>{const a={id:'a',name:'Alpha',score:90,priceTry:100};const b={id:'b',name:'Beta',score:80,priceTry:50};assert.deepEqual(valueLeague([a,b,{...a,id:'c',priceTry:0},{...a,id:'d',score:null}]).map(g=>g.id),['b','a']);});
test('wishlist budget only includes wishlist IDs and stays in budget',()=>{const r=wishlistPriority([{id:'a'},{id:'b',status:'owned'}],[{id:'a',name:'A',priceTry:40,score:80},{id:'b',name:'B',priceTry:20,score:95}],50);assert.equal(r.total,40);assert.equal(r.items[0].id,'a');});
test('milestones use explicitly recorded progress',()=>{const r=playerMilestones([{name:'A'},{name:'B'}],{a:'finished',b:'paused'});assert.equal(r.finished,1);assert.equal(r.paused,1);assert.deepEqual(r.badges,[{type:'finish',n:1}]);});
test('quality checks missing metadata without asserting link failure',()=>{const r=catalogQuality([{name:'A',priceTry:20,score:80,url:'https://example.com',image:''}]);assert.equal(r.checked,1);assert.deepEqual(r.issues,[{name:'A',flags:['image']}]);});
