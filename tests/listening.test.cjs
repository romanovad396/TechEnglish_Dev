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
test('all lesson, case, conversation and Byte recordings have independent voice packs',()=>{
 const lessonKeys=new Set(['sample','paint','print']);
 for(let i=0;i<24;i++)for(const t of win.Listening.tasks(i,false))lessonKeys.add(t.audio);
 for(let i=0;i<48;i++)lessonKeys.add('g'+i);
 const byteKeys=Array.from({length:36},(_,i)=>'byte'+i);
 assert.equal(lessonKeys.size,171);
 const owners=new Map();
 function check(packs,keys){
  for(const name of packs){
   const dir=path.join(root,'audio',name);
   assert.deepEqual(fs.readdirSync(dir).sort(),Array.from(keys,k=>k+'.mp3').sort());
   for(const key of keys){
    const file=fs.readFileSync(path.join(dir,key+'.mp3'));
    assert.ok(file.length>2000&&file.subarray(0,3).toString()==='ID3',name+'/'+key);
    const hash=require('node:crypto').createHash('sha256').update(file).digest('hex');
    // A case and a lesson can use the same sentence (e.g. s11 and g11).
    if(owners.has(hash))assert.equal(owners.get(hash),name,'shared voice clip '+name+'/'+key);
    owners.set(hash,name);
   }
  }
 }
 check(['ivy','max','june'],lessonKeys);
 check(['orbit','luna','nova'],byteKeys);
 assert.equal(lessonKeys.size*3+byteKeys.length*3,621);
});
test('voice preferences are isolated, validated and never substitute a narrator for Byte',()=>{
 const events={};
 const doc={addEventListener(){},querySelectorAll(){return []}};
 const w={addEventListener:(name,fn)=>{events[name]=fn}};
 const getItem=()=>JSON.stringify({lesson:'max',byte:'luna',enabled:true});
 let current;
 class Audio{
  constructor(){current=this}
  play(){return Promise.resolve()}
  pause(){this.paused=true}
 }
 const code=fs.readFileSync(path.join(root,'voice.js'),'utf8');
 new Function('window','document','Audio','localStorage',code)(w,doc,Audio,{getItem});
 const {play,say}=w.Voice;
 play('s8','sentence');assert.equal(current.src,'/audio/max/s8.mp3');
 const first=current;
 say(4);assert.ok(first.paused);assert.equal(current.src,'/audio/luna/byte4.mp3');
 w.studyStore={getItem:()=>JSON.stringify({lesson:'luna',byte:'june',enabled:false})};
 play('d2','dialogue');assert.equal(current.src,'/audio/ivy/d2.mp3');
 say(2);assert.equal(current.src,'/audio/ivy/d2.mp3');
 say(0,null,true);assert.equal(current.src,'/audio/orbit/byte0.mp3');
 events.pagehide();assert.ok(current.paused);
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

test('sound check pairs each written word with its own clip and offers the four contrasting sounds',()=>{
 const tasks=win.Listening.soundTasks();
 assert.deepEqual(Object.fromEntries(tasks.map(t=>[t.script,t.audio])),{paint:'paint',print:'print',sprint:'w12',patch:'w8'});
 for(const t of tasks){
  assert.equal(t.answers[0],t.script);
  assert.deepEqual([...t.answers].sort(),['paint','patch','print','sprint']);
  if(t.audio.startsWith('w'))assert.equal(win.WorkCases[Number(t.audio.slice(1))].term,t.script);
 }
});

test('exercise mute stops Byte, persists and leaves the narrator playing',()=>{
 const events={},action={},button={dataset:{},querySelector:()=>action,classList:{contains:k=>k==='byte-sound'}};
 const doc={addEventListener:(k,fn)=>events[k]=fn,querySelectorAll:()=>[button]};
 const w={addEventListener(){}};
 let saved='{"enabled":true}',clip;
 class Audio{
  constructor(){clip=this}
  play(){return Promise.resolve()}
  pause(){this.paused=true}
 }
 const loadVoice=new Function('window','document','Audio','localStorage',fs.readFileSync(path.join(root,'voice.js'),'utf8'));
 const reload=()=>loadVoice(w,doc,Audio,{getItem:()=>saved,setItem:(_,v)=>saved=v});
 const toggle=()=>events.click({target:{closest:s=>s==='[data-voice-toggle]'?button:null}});
 reload();
 w.Voice.say(2);
 toggle();
 assert.ok(clip.paused);
 assert.equal(action.textContent,'Unmute Byte');
 reload();
 assert.match(w.Voice.quick(),/Unmute Byte/);
 w.Voice.play('w12','sprint');
 const narrator=clip;
 toggle();
 toggle();
 w.Voice.say(1);
 assert.equal(clip,narrator);
 assert.ok(!narrator.paused);
});

test('Byte rotates each kind of feedback independently and speaks the selected line',()=>{
 const w={addEventListener(){}};
 const doc={addEventListener(){}};
 let clip;
 class Audio{
  constructor(){clip=this}
  play(){return Promise.resolve()}
  pause(){}
 }
 new Function('window','document','Audio','localStorage',fs.readFileSync(path.join(root,'voice.js'),'utf8'))(
  w,doc,Audio,{getItem:()=>JSON.stringify({enabled:true,byte:'nova'})});
 const v=w.Voice;
 assert.equal(v.lines.length,36);
 const seen=new Set();
 for(const [kind,count] of Object.entries({correct:9,retry:7,combo:3,heard:4,listenAgain:4,perfect:3,finished:3})){
  const cycle=Array.from({length:count},()=>v.pick(kind));
  assert.equal(new Set(cycle).size,count);
  assert.equal(v.pick(kind),cycle[0]);
  for(const i of cycle){
   assert.ok(v.lines[i]&&!seen.has(i));
   seen.add(i);
   v.say(i);
   assert.equal(clip.src,'/audio/nova/byte'+i+'.mp3');
  }
 }
});
