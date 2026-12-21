const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const paths=["course.js","byte-engine.js","byte.js","main.js","session.js","index.html","byte.css","mentor.js","practice.js"];
const files=Object.fromEntries(paths.map(p=>[p,readFileSync(join(__dirname,'../public/study',p),'utf8')]));
files['art']=readFileSync(join(__dirname,'../public/byte-finale.js'),'utf8');
function runChecks(files){
 const store=new Map(),window={studyStore:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},dispatchEvent:()=>{}},document={addEventListener:()=>{}};
 const load=path=>new Function("window","document","CustomEvent",files[path])(window,document,function(){});
 for(const path of ["art","course.js","byte-engine.js","byte.js"])load(path);
 for(const path of ["main.js","mentor.js","practice.js"])new Function("window",files[path]);
 const e=window.ByteEngine,d=new Date(2026,11,13,12),s=window.Course.stats(),j=window.Course.journey(),empty=e.normalize({});
 const checks=[];function check(name,ok){if(!ok)throw Error(name);checks.push(name)}
 check("36 questions across six levels",e.questions.length===36&&e.levels.every(l=>e.boss(l).length===6));
 check("Fresh profile has six stages",j.stages.length===6&&j.stages.every(x=>x.completed===0&&x.total===8));
 const q=e.daily("A1",d),wrong=(q.answer+1)%3;
 check("Daily question is code comment correction",q.prompt.startsWith("//")&&q.prompt.includes("\n"));
 check("Wrong daily bug not rewarded",!e.record(empty,{mode:"bug",level:"A1",answers:[wrong],date:d}).passed);
 const first=e.record(empty,{mode:"bug",level:"A1",answers:[q.answer],date:d});
 const repeat=e.record(first.state,{mode:"bug",level:"A1",answers:[q.answer],date:d});
 check("Repeat bug idempotent",first.passed&&repeat.state.fixes.length===1&&repeat.state.dates.length===1);
 check("Daily rotation",e.daily("A1",new Date(2026,11,14,12)).id!==q.id);
 const ans=e.boss("B2").map(q=>q.answer);ans[0]=(ans[0]+1)%3;
 const boss=e.record(empty,{mode:"boss",level:"B2",answers:ans,date:d});
 check("Boss 5/6 passes",boss.passed&&boss.state.bosses.includes("B2"));
 ans[1]=(ans[1]+1)%3;check("Boss 4/6 fails",!e.record(empty,{mode:"boss",level:"B2",answers:ans,date:d}).passed);
 check("Portfolio gate requires both",e.summary(boss.state,s,j,d).releases.length===0);
 const j2={stages:j.stages.map(x=>({...x,completed:x.level==="B2"?x.total:0}))};check("Portfolio unlock",e.summary(boss.state,s,j2,d).releases.includes("B2"));
 check("Activity calendar union",e.summary(first.state,{...s,dates:[e.day(d)]},j,d).calendar.filter(x=>x.active).length===1);
 const oldDates=Array.from({length:7},(_,i)=>e.day(new Date(2026,10,1+i,12)));
 check("Historical streak achievement survives missed days",e.summary(empty,{...s,dates:oldDates},j,d).badges.find(b=>b.name==="Commit Streak").earned);
 check("Byte rank follows existing progress",e.summary(empty,{...s,completed:24},j,d).rank===3);
 window.Course.recordGameActivity("bug-A1-0");window.Course.recordGameActivity("bug-A1-0");window.Course.recordGameActivity("boss-B2");window.Course.recordGameActivity("invalid");
 check("Course XP exactly 90 once",window.Course.stats().xp===90&&window.Course.stats().dates.length===1);
 load("course.js");window.Course.recordGameActivity("boss-B2");check("XP deduplicated after reload",window.Course.stats().xp===90);
 check("All UI sections render",["Bug Hunt","COMMIT STREAK","BOSS BATTLE","SKILL TREE","RELEASE DAY","ACHIEVEMENTS","Byte 1.0"].every(x=>window.ByteGame.page().includes(x)));
 check("Teaser includes robot and navigation",window.ByteGame.teaser().includes("<svg")&&window.ByteGame.teaser().includes('data-page="universe"'));
 check("Session loads engine and game before main",files["session.js"].includes("'byte-engine','byte','main'"));
 check("CSS and navigation wired",files["index.html"].includes('href="byte.css"')&&files["main.js"].includes("window.ByteGame?.page()"));
 check("Reduced motion and hidden controls",files["byte.css"].includes("prefers-reduced-motion")&&files["byte.css"].includes(".byte-dialog [hidden]"));
 check("Mentor uses Byte avatar",files["mentor.js"].includes("window.ByteGame?.avatar()")&&window.ByteGame.avatar().includes("<svg"));
 check("Typed boss prompt available at every level",e.levels.every(l=>e.boss(l).find(q=>q.skill==="Backend").prompt.includes("___")));
 store.set("techenglish-byte-v1",JSON.stringify(boss.state));load("byte.js");check("Saved game progress restores",window.ByteGame.page().includes("B2</b> · Passed")&&window.ByteGame.avatar().includes("byte-rank-2"));

 check("First visit encouragement",e.motivation(empty,s,j,d).kind==="fresh");
 check("Return after break without penalty",e.motivation(empty,{...s,dates:["2026-12-01"]},j,d).kind==="returning");
 check("Yesterday activity invites small step",e.motivation(empty,{...s,dates:["2026-12-12"]},j,d).kind==="ready");
 check("Today's course activity is acknowledged",e.motivation(empty,{...s,dates:[e.day(d)]},j,d).kind==="today");
 check("Today's game activity is acknowledged",e.motivation(first.state,s,j,d).kind==="today");
 const allStages={stages:j.stages.map(x=>({...x,completed:x.total}))};
 check("Completed portfolio is acknowledged",e.motivation({bosses:e.levels},s,allStages,d).kind==="complete");
 check("Bilingual messages for all outcomes",["fresh","ready","returning","today","complete","correct","retry","review","finished","partial","perfect","mentor"].every(k=>{const m=e.encouragement(k,d);return m.kind===k&&m.en.length>0&&/[а-яё]/i.test(m.ru)}));
 check("Feedback varies by question",e.encouragement("retry",d,0).en!==e.encouragement("retry",d,1).en);
 check("Unknown outcome uses safe fallback",e.encouragement("unknown",d).kind==="ready");
 check("English interface and optional warmup",window.ByteGame.teaser().includes('lang="en"')&&!window.ByteGame.teaser().includes('lang="ru"')&&window.ByteGame.teaser().includes('data-act="warmup"'));
 check("Course, practice and mentor encouragement connected",["course.js","practice.js","mentor.js"].every(p=>files[p].includes("window.ByteGame?.encouragement(")));
 check("Game feedback distinguishes correct and retry",files["byte.js"].includes("encouragement(ok?'correct':'retry'")&&window.ByteGame.finale('care').includes('bt-care')&&window.ByteGame.finale('win',30).includes('+30 XP')&&window.ByteGame.encouragement('correct',3,3).includes('bt-combo'));
 for(const [kind,n] of Object.entries({simpleCorrect:10,simpleRetry:8,simpleReview:5,correct:12,retry:11,review:6,combo:4})){
  const messages=Array.from({length:n},(_,i)=>e.encouragement(kind,d,i));
  check("Distinct bilingual messages for "+kind,["en","ru"].every(lang=>new Set(messages.map(m=>m[lang])).size===n));
 }
 check("No XP change from reading encouragement",(()=>{const before=window.Course.stats().xp;window.ByteGame.teaser();window.ByteGame.encouragement("retry");return window.Course.stats().xp===before})());
 return checks;
}
test('Byte game logic and static integration',()=>{const checks=runChecks(files);console.log(checks.join('\n'));});
