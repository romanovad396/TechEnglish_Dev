const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const sample='A server receives requests from a client. The browser displays the response on the screen. Developers review changes before a release.';
function setup(){
 const window={sourceOwner:'guest'},storage=new Map(),document={};
 for(const f of ['sources','course']){
 const js=fs.readFileSync(__dirname+'/../public/study/'+f+'.js','utf8').replace('window.Course={','window.Course={getRun:()=>run,').replace('function present(){','function present(){return;');
 new Function('window','localStorage','document',js)(window,{getItem:k=>storage.get(k)},document);
 }
 const items=window.SourceLibrary.analyze(sample);
 const set={module:0,name:'API',active:true,items};
 storage.set('te-sources-v1:guest',JSON.stringify([set]));
 return {window,items,set,course:window.Course};
}
test('extract questions with unique choices and a verifiable source',()=>{
 const {window,items}=setup();assert.equal(items.length,3);
 for(const q of items){assert.ok(sample.includes(q.line));assert.ok(q.gap.includes('_____'));assert.ok(q.options.includes(q.key));assert.equal(new Set(q.options).size,q.options.length)}
 assert.deepEqual(window.SourceLibrary.analyze('<img src=x onerror=alert(1)> Here is an example.'),[]);
});
test('module, practice, personal quiz and owner isolation',()=>{
 const {window,course,set}=setup();assert.equal(course.sourceModules().length,12);
 course.open('A1',0);assert.equal(course.getRun().items.length,12);assert.equal(course.getRun().items[3].source,'personal');
 course.open('A1',4);assert.equal(course.getRun().items.length,11);
 course.warmup();assert.equal(course.getRun().items.length,7);
 course.sourceTest(set);assert.equal(course.getRun().items.length,3);
 window.sourceOwner='other';course.open('A1',0);assert.equal(course.getRun().items.length,11);
});

test('each module reviews its four source tasks',()=>{
 const {course}=setup(), seen=new Set(), names=new Set();let audio=0;
 for(let i=0;i<12;i++){
  course.resourceQuiz(i);
  const items=course.getRun().items;assert.equal(items.length,4);
  for(const t of items){
   assert.equal(Math.floor(t.l.id/4),i);assert.ok(t.l.hint);
   seen.add(t.prompt);names.add(t.title);
   if(t.options){assert.equal(new Set(t.options).size,3);assert.ok(t.options.includes(t.ref))}
   else {assert.equal(t.type,'dictation');audio++}
   course.open(t.l.level,t.l.id%8);assert.equal(course.getRun().items[2].ref,t.ref);
  }
 }
 assert.equal(audio,7);assert.equal(names.size,8);assert.equal(seen.size,48);
});
