const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=require('node:fs').readFileSync(__dirname+'/../public/study/shop.js','utf8');
function start(xp,db=new Map()){
 const window={studyStore:db,Course:{stats:()=>({xp})}};
 db.getItem=db.get;db.setItem=db.set;
 vm.runInNewContext(source,{window});
 return window.XPShop;
}
test('catalog has 84 distinct cosmetics and no duplicate ids',()=>{
 const {items}=start(0);
 assert.equal(new Set(items.map(x=>x.id)).size,84);
 assert.equal(items.filter(x=>x.face).length,48);
 assert.ok(items.every(x=>x.price>0));
});
test('purchase requires funds and confirmation, equipping again is free',()=>{
 const s=start(40),id=s.items[0].id;
 assert.equal(s.apply(id),false);
 assert.equal(s.apply(id,true),true);
 assert.equal(s.apply(id,true),true);
 assert.equal(s.apply('paint-1',true),false);
 assert.equal(s.apply('missing',true),false);
 assert.equal(s.balance(s.read()),0);
 assert.equal(s.read().owned.length,1);
});
test('paint and accessory persist together in one profile only',()=>{
 const db=new Map(),s=start(200,db);
 s.apply('gear-0-0',true);s.apply('paint-0',true);
 const again=start(200,db);
 assert.ok(again.outfit().paint&&again.outfit().gear);
 assert.equal(again.balance(again.read()),20);
 assert.equal(start(200).read().owned.length,0);
});
test('daily credit requires 60 percent and survives reload without duplication',()=>{
 const db=new Map(),s=start(0,db);
 assert.equal(s.bonus(0,0),false);
 assert.equal(s.bonus(5,10),false);
 assert.equal(s.bonus(6,10),true);
 assert.equal(start(0,db).bonus(10,10),false);
 assert.equal(s.balance(s.read()),25);
});
