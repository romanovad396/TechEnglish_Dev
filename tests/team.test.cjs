const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=name=>fs.readFileSync(__dirname+'/../public/study/'+name+'.js','utf8');
test('weak topics lead a unique warmup, overdue course cards join recall',()=>{
 const saved={errors:{1:3,2:5,8:7},words:{bug:{word:'bug',meaning:'ошибка',due:'2000-01-01',step:3}}};
 const w={studyStore:{getItem:()=>JSON.stringify(saved),setItem(){}},dispatchEvent(){}};
 new Function('window','CustomEvent',read('course').replace('function present(){','function present(){window.items=run.items;return;').replace('window.Course={','window.Course={reschedule,intervalFor,'))(w,class {});
 const c=w.Course;
 assert.equal(c.bytePlan().due,1);assert.equal(c.bytePlan().topics[0].id,8);
 c.warmup();assert.deepEqual(w.items.slice(0,2).map(t=>t.l.id),[2,1]);
 assert.equal(new Set(w.items.slice(0,5).map(t=>t.l.id)).size,5);
 const card=w.items.at(-1).courseCard;assert.equal(card.word,'bug');
 assert.equal(c.intervalFor(card,true),14);
 c.reschedule(card,'hard');assert.equal(card.step,2);assert.equal(c.bytePlan().due,0);
 c.reschedule(card,false);assert.equal(card.step,0);
});
test('six scenarios with three model replies each and whole-word hints',()=>{
 const w={};new Function('window',read('team').replace('window.TeamLab={','window.TeamLab={scenes,cue,'))(w);
 const {scenes,cue}=w.TeamLab;assert.equal(scenes.length,6);
 for(const scene of scenes){
  assert.equal(scene.length,7);
  for(const turn of scene.slice(4))assert.ok(cue(turn[3],turn),turn[3]);
 }
 assert.equal(cue('yesterday',scenes[0][6]),false);
});
