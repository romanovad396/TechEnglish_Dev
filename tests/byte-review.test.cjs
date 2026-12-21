const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../public',name),'utf8');
function setup(){
 const store=new Map(),window={},stub={addEventListener(){}};
 new Function('window','document','localStorage','addEventListener',read('gloss.js').replace('window.ByteReview={','window.ByteReview={remember,after,'))(window,stub,{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},()=>{});
 return {window,store,deck:window.ByteReview};
}
test('translation schedule, duplicate protection, guest isolation and removal',()=>{
 const {window,deck,store}=setup();
 deck.remember('roll out','внедрять');assert.equal(deck.cards()[0].due,deck.after(1));
 assert.equal(deck.due().length,0);
 window.sourceOwner='account';assert.equal(deck.cards().length,0);
 window.sourceOwner='guest';
 for(const days of [3,7,14,30]){
  const c=deck.cards()[0];deck.rate(c,true);deck.remember('roll out','duplicate');
  assert.equal(deck.cards()[0].due,deck.after(days));assert.equal(deck.cards().length,1);
 }
 deck.rate(deck.cards()[0],false);assert.equal(deck.cards()[0].due,deck.after(1));
 deck.remove('roll out');assert.equal(deck.cards().length,0);
});
test('due terms enter practice without course XP or AI grading',()=>{
 const {window,store}=setup();
 store.set('te-byte-review-v1:guest',JSON.stringify([{word:'roll out',meaning:'внедрять',step:0,due:'2000-01-01'}]));
 new Function('window',read('study/course.js').replace('function present(){','function present(){window.items=run.items;return;'))(window);
 window.Course.warmup();const t=window.items.at(-1);
 assert.equal(t.ref,'roll out');assert.equal(t.source,'personal');assert.equal(t.type,'input');assert.equal(t.prompt,'внедрять');
});
