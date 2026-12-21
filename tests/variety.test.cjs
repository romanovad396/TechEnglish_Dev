const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../public',name),'utf8');
const w={};
new Function('window',read('lab/cases.js'))(w);
new Function('window',read('study/course.js').replace('window.Course={','window.bank={lessons,exercises,alternative,choice,adaptive,reset:previous=>run={previous,used:new Set(),rank:1}};window.Course={'))(w);
const {lessons,exercises,choice,alternative,adaptive,reset}=w.bank;
test('12 modules have 192 distinct grammar prompts and 48 contextual vocabulary sentences',()=>{
 const prompts=new Set(),contexts=new Set();
 for(const l of lessons){
  for(const t of [choice(l),choice(l,true),alternative(l,0),alternative(l,1)]){
   assert.equal(new Set(t.options).size,3,t.prompt);assert.ok(t.options.includes(t.ref));prompts.add(t.prompt);
  }
  const items=exercises(l);assert.equal(items.length,10);
  assert.ok(items.every(t=>t.ref&&t.prompt&&!t.prompt.includes('undefined')));
  contexts.add(items[4].prompt);assert.equal(items[4].ref,l.word);
  assert.equal(items[7].ref,l.two.replace(/[\[\]]/g,''));
 }
 assert.equal(prompts.size,192);assert.equal(contexts.size,48);
});
test('placement avoids exact repeats until the level pool is exhausted',()=>{
 const run=reset([]),first=Array.from({length:20},()=>adaptive().prompt);
 assert.equal(new Set(first).size,20);reset([...run.used]);
 for(let i=0;i<12;i++)assert.ok(!first.includes(adaptive().prompt));
});
