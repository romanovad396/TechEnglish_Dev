const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../public',name),'utf8');
const window={TENav:{levels:['A1','A2','B1','B2','C1','C2'],level:()=> 'A1',setLevel(){}},dispatchEvent(){}};
const store=new Map();
window.studyStore={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
function load(name){
 const doc={querySelector:()=>null};
 new Function('window','document','CustomEvent',read(name))(window,doc,function(){});
}
['lab/cases.js','lab/lab.js','lab/portfolio.js','study/course.js'].forEach(load);
test('48 distinct cases with 8 tasks each, unambiguous answer keys and English prompts',()=>{
 const {WorkCases:cases,WorkLab:lab}=window;
 assert.equal(cases.length,48);assert.equal(lab.steps.length,8);
 for(const field of ['title','brief','term','audio','prompt','speak','sample'])assert.equal(new Set(cases.map(c=>c[field])).size,48);
 for(const [id,c] of cases.entries()){
  assert.equal(id,c.id);
  assert.equal(c.reply.length,5);assert.equal(c.read.length,4);
  for(let i=0;i<8;i++){
   const t=lab.task(c,i);
   assert.ok(t.ask&&!/[а-яё]/i.test(t.ask));
   if(i<6)assert.ok(t.key);
   if(t.options){
    assert.ok(t.options.includes(t.key));
    assert.equal(new Set(t.options).size,t.options.length);
   }
   if(t.pieces)assert.ok(t.pieces.length>=3);
   if(i===6)assert.ok(t.model);
   if(i===7)assert.ok(t.talk);
  }
 }
});
test('case XP rewards only improvements and does not alter lesson completion',()=>{
 const c=window.Course;
 assert.equal(c.recordCase(0,4),20);assert.equal(c.recordCase(0,3),0);
 assert.equal(c.recordCase(0,6),10);assert.equal(c.stats().words,1);
 load('study/course.js');
 assert.equal(window.Course.recordCase(0,6),0);
 assert.equal(window.Course.stats().xp,30);assert.equal(window.Course.stats().completed,0);
 assert.equal(window.Course.recordCase(3,99),0);
});
test('a valid project exports isolated HTML, and names cannot inject markup',()=>{
 const p=window.Portfolio;
 const d={title:'<img src=x>',pairs:'code | a program\nview | a screen\ntest | </script><script>bad()</script>'};
 assert.ok(p.valid(p.deck(d)));
 assert.ok(!p.valid(p.deck({pairs:'a|b\na|d\nc|e'})));
 const output=p.app(d);
 assert.equal(output.match(/<script>/g).length,1);
 assert.ok(!output.includes('<img'));
 assert.ok(!p.resume({name:'<img src=x>'},true).includes('<img'));
});
test('all public pages use the intended default language and shared accessible navigation',()=>{
 const routes=JSON.parse(fs.readFileSync(path.join(__dirname,'../routes.json')));
 for(const route of [...routes,'/account/','/study/']){
  const html=read(route+'index.html');
  for(const key of [route==='/ru/'?'lang="ru"':'lang="en"','/sky.js','/sky.css','/nav.js','data-sky='])assert.ok(html.includes(key),route+key);
  // Localised navigation labels live in data-ru, not in the default copy.
  if(route!=='/ru/')assert.doesNotMatch(html.replace(/ data-ru="[^"]*"/g,'').replace('>Русский<','><'),/[а-яё]/i,route);
 }
});
test('all lesson sets have ten activities and each course dialogue is unique',()=>{
 const code=read('study/course.js').replace('window.Course={','window.testCourse={lessons,exercises};window.Course={');
 new Function('window','document','CustomEvent',code)(window,{},function(){});
 const {lessons,exercises}=window.testCourse;
 assert.equal(new Set(lessons.map(l=>l.question)).size,48);
 for(const l of lessons){
  const tasks=exercises(l);assert.equal(tasks.length,10);
  assert.ok(tasks.every(t=>t.ref&&t.prompt&&(!t.options||t.options.includes(t.ref))));
 }
});

test('practice offers code, documentation and interview tasks with answer keys or rubrics',()=>{
 const script=read('study/practice.js').replace('window.Practice=Object.freeze({open})','window.Practice=Object.freeze({open,modes})');
 new Function('window',script)(window);
 const {modes}=window.Practice;
 for(const [mode,count] of Object.entries({code:10,docs:7,interview:7})){
  const items=modes[mode].items;
  assert.equal(items.length,count);
  assert.equal(new Set(items.map(x=>x.title)).size,count);
  for(const item of items){
   assert.ok(item.question);
   if(item.choices)assert.ok(item.choices[item.correct]);
   else if(mode==='interview')assert.ok(item.rubric&&item.model);
   else assert.ok(item.answers.length);
  }
 }
});
