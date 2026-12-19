const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..','public');
const store=new Map();
const win={TENav:{levels:['A1','A2','B1','B2','C1','C2'],level:()=> 'A1',setLevel(){}},dispatchEvent(){},
 studyStore:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}};
function load(file){
 const code=fs.readFileSync(path.join(root,file+'.js'),'utf8');
 new Function('window','document','CustomEvent',code)(win,{},function(){});
}
['lab/cases','lab/dialogues','lab/meanings','lab/listening','study/course'].forEach(load);
test('12 modules, each with two bilingual listening sets and distinct dialogue questions',()=>{
 const {Dialogues,Listening,PhraseMeanings}=win;
 assert.equal(Dialogues.length,24);
 assert.equal(PhraseMeanings.length,24);
 assert.equal(new Set(Dialogues.map(d=>d.title)).size,24);
 for(let i=0;i<24;i++){
  const en=Listening.tasks(i,false),ru=Listening.tasks(i,true);
  assert.equal(en.length,6);
  assert.equal(en[4].audio,en[5].audio);
  assert.notEqual(en[4].ask,en[5].ask);
  assert.equal(en[4].script.split('\n').length,2);
  for(const [j,t] of en.entries()){
   assert.ok(t.script&&t.ask);
   assert.equal(t.audio,ru[j].audio);
   assert.equal(t.script,ru[j].script);
   assert.doesNotMatch(JSON.stringify(t),/[а-яё]/i);
   if(t.pieces){
    assert.ok(t.pieces.length>=3);
    assert.equal(t.pieces.join(' '),t.script.toLowerCase().replace(/[.?!,]/g,''));
   }else{
    assert.equal(new Set(t.answers).size,3);
    assert.equal(new Set(ru[j].answers).size,3);
    if(j<3)for(const answer of ru[j].answers)assert.match(answer,/[а-яё]/i);
    else assert.deepEqual(ru[j],t);
   }
  }
 }
});
test('all lesson, case, listening and Byte clips are present',()=>{
 const keys=new Set();
 for(let i=0;i<24;i++)for(const t of win.Listening.tasks(i,false))keys.add(t.audio);
 for(let i=0;i<48;i++)keys.add('g'+i);
 for(let i=0;i<12;i++)keys.add('byte'+i);
 assert.equal(keys.size,180);
 for(const k of keys){
  const file=fs.readFileSync(path.join(root,'audio',k+'.mp3'));
  assert.ok(file.length>2000&&file.subarray(0,3).toString()==='ID3',k);
 }
});
test('listening XP only credits improvements and survives a reload',()=>{
 assert.equal(win.Course.recordListening(0,5),25);
 assert.equal(win.Course.recordListening(24,6),0);
 assert.equal(win.Course.recordListening(1,7),0);
 load('study/course');
 assert.equal(win.Course.recordListening(0,4),0);
 assert.equal(win.Course.recordListening(0,6),5);
 assert.equal(win.Course.stats().xp,30);
 assert.equal(win.Course.stats().completed,0);
});
