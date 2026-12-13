// Original TechEnglish practice; SDD 4.3/4.4/4.6. No external assets or copied textbook exercises.
window.ByteEngine=(function makeEngine(rows){
 const levels=Object.keys(rows);
 const skills=['QA','Frontend','Backend','DevOps','AI & Data','Communication'];
 const questions=levels.flatMap(level=>rows[level].map(([skill,prompt,options,answer,note],i)=>({id:level+'-'+i,level,skill,prompt,options:options.split('|'),answer,note})));
 const ids=new Set(questions.map(q=>q.id));
 const unique=(a,valid)=>Array.isArray(a)?[...new Set(a.filter(valid))]:[];
 const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
 function normalize(raw={}){
  raw=raw&&typeof raw==='object'?raw:{};
  return {fixes:unique(raw.fixes,id=>ids.has(id)),correct:unique(raw.correct,id=>ids.has(id)),bosses:unique(raw.bosses,l=>levels.includes(l)),dates:unique(raw.dates,validDate).sort().slice(-730)};
 }
 function daily(level,date){
  const l=levels.includes(level)?level:'A1';
  const pool=questions.filter(q=>q.level===l&&['QA','Frontend'].includes(q.skill));
  const index=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)%pool.length;
  return pool[(index+pool.length)%pool.length];
 }
 function boss(level){return questions.filter(q=>q.level===level);}
 function record(state,{mode,level,answers,date}){
  const s=normalize(state),pool=mode==='bug'?[daily(level,date)]:mode==='boss'?boss(level):[];
  if(!pool.length||!Array.isArray(answers)||answers.length!==pool.length)return {state:s,score:0,passed:false,total:pool.length};
  const good=pool.filter((q,i)=>answers[i]===q.answer);
  const passed=mode==='bug'?good.length===1:good.length>=5;
  if(passed){
   s.dates.push(day(date));
   s.correct.push(...good.map(q=>q.id));
   if(mode==='bug')s.fixes.push(good[0].id);
   else s.bosses.push(level);
  }
  return {state:normalize(s),score:good.length,total:pool.length,passed};
 }
 function summary(state,stats,journey,date){
  const s=normalize(state),stages=journey.stages||[],releases=stages.filter(x=>x.total>0&&x.completed===x.total&&s.bosses.includes(x.level)).map(x=>x.level);
  const activity=new Set([...unique(stats.dates,validDate),...s.dates]);
  const calendar=Array.from({length:28},(_,i)=>{const d=new Date(date);d.setDate(d.getDate()-27+i);const key=day(d);return {key,active:activity.has(key)};});
  let streak=0,d=new Date(date);if(!activity.has(day(d)))d.setDate(d.getDate()-1);while(activity.has(day(d))){streak++;d.setDate(d.getDate()-1);}
  let best=0,chain=0,previous=null;
  for(const key of [...activity].sort()){const [y,m,d]=key.split('-').map(Number),n=Date.UTC(y,m-1,d)/86400000;chain=previous!==null&&n===previous+1?chain+1:1;best=Math.max(best,chain);previous=n;}
  const rank=(stats.completed>=24||releases.length>=3)?3:(stats.completed>=4||s.fixes.length>=3||s.bosses.length>=1)?2:1;
  return {rank,releases,calendar,streak,skills:skills.map(name=>({name,done:questions.filter(q=>q.skill===name&&s.correct.includes(q.id)).length,total:levels.length})),badges:[{name:'First Commit',criteria:'Первый урок или успешная миссия',earned:stats.completed>0||s.dates.length>0},{name:'Bug Hunter',criteria:'10 разных багов',earned:s.fixes.length>=10},{name:'First Release',criteria:'Первый релиз в портфолио',earned:releases.length>0},{name:'Boss Breaker',criteria:'Первое испытание',earned:s.bosses.length>0},{name:'Docs Ninja',criteria:'2 задания по API-документации',earned:s.correct.includes('B1-2')&&s.correct.includes('B2-2')},{name:'Code Master',criteria:'2 задания с кодом и ревью',earned:s.correct.includes('A1-2')&&s.correct.includes('C1-2')},{name:'Tech Lead',criteria:'Учебный релиз C2',earned:releases.includes('C2')},{name:'Commit Streak',criteria:'7 дней подряд хотя бы однажды',earned:best>=7}]};
 }
 return {levels,questions,normalize,daily,boss,record,summary,day};
})({
 "A1": [
  [
   "QA",
   "The server ___ online.",
   "is|are|am",
   0,
   "Server — единственное число, поэтому is."
  ],
  [
   "Frontend",
   "There ___ two buttons.",
   "is|are|am",
   1,
   "Two buttons — множественное число: there are."
  ],
  [
   "Backend",
   "Code: return { status: 200 };\nThe API sends a ___.",
   "response|keyboard|screen",
   0,
   "Response — ответ API."
  ],
  [
   "DevOps",
   "We ___ the logs every day.",
   "check|checks|checking",
   0,
   "С we в Present Simple используется check."
  ],
  [
   "AI & Data",
   "A model uses ___.",
   "data|a chair|a cable",
   0,
   "Data — данные."
  ],
  [
   "Communication",
   "Choose a greeting for a teammate.",
   "Hi, I'm Alex.|Yesterday a file.|The screen are.",
   0,
   "Представиться можно фразой Hi, I'm Alex."
  ]
 ],
 "A2": [
  [
   "QA",
   "We ___ the bug yesterday.",
   "fix|fixed|fixes",
   1,
   "Yesterday требует Past Simple: fixed."
  ],
  [
   "Frontend",
   "The page is ___ now.",
   "loading|loads|loaded yesterday",
   0,
   "Now и is: Present Continuous."
  ],
  [
   "Backend",
   "You ___ validate user input.",
   "should|should to|shoulds",
   0,
   "После should — инфинитив без to."
  ],
  [
   "DevOps",
   "This build is ___ than the last one.",
   "fast|faster|fastest",
   1,
   "Than указывает на сравнительную степень."
  ],
  [
   "AI & Data",
   "The dataset contains ___ records.",
   "many|much|a much",
   0,
   "Records — исчисляемое существительное."
  ],
  [
   "Communication",
   "Choose a polite request.",
   "Could you check this?|You checks this.|Checked you this?",
   0,
   "Could you — вежливая просьба."
  ]
 ],
 "B1": [
  [
   "QA",
   "The bug ___ been fixed.",
   "has|have|is",
   0,
   "The bug — единственное число: has been fixed."
  ],
  [
   "Frontend",
   "If the form is empty, we ___ an error.",
   "will show|would showed|shows",
   0,
   "First Conditional: if + Present Simple, will + глагол."
  ],
  [
   "Backend",
   "API guide: the server validates every request.\nThe request ___ by the server.",
   "is validated|validate|is validate",
   0,
   "Passive Voice: be + past participle."
  ],
  [
   "DevOps",
   "We have deployed twice ___ Monday.",
   "since|for|during since",
   0,
   "Since обозначает начальную точку."
  ],
  [
   "AI & Data",
   "The model ___ predicts demand is new.",
   "that|where|whose",
   0,
   "That вводит определительное придаточное."
  ],
  [
   "Communication",
   "Choose a concise standup update.",
   "I've finished the task; I'm testing it now.|I finish yesterday now.|Task are finish.",
   0,
   "Present Perfect для результата и Present Continuous для текущего действия."
  ]
 ],
 "B2": [
  [
   "QA",
   "If we had tested it, we ___ the defect.",
   "would have found|will find|would found",
   0,
   "Third Conditional: would have + past participle."
  ],
  [
   "Frontend",
   "The reviewer said the layout ___ broken.",
   "was|were|be",
   0,
   "Reported speech: was согласуется с layout."
  ],
  [
   "Backend",
   "API guide: verify tokens before use.\nThe token must ___ before use.",
   "be verified|verified|be verify",
   0,
   "Modal passive: must be + past participle."
  ],
  [
   "DevOps",
   "By the time we rolled back, traffic ___.",
   "had dropped|has drop|drops",
   0,
   "Past Perfect обозначает более раннее событие."
  ],
  [
   "AI & Data",
   "___ on noisy data, the model performed poorly.",
   "Trained|Training it|Train",
   0,
   "Past participle clause: trained on data."
  ],
  [
   "Communication",
   "Choose constructive review feedback.",
   "Could we simplify this branch to improve readability?|This is stupid.|You always break code.",
   0,
   "Конкретное предложение и причина делают ревью конструктивным."
  ]
 ],
 "C1": [
  [
   "QA",
   "Only after the patch ___ the tests pass.",
   "did|they did|were",
   0,
   "Only after в начале вызывает инверсию: did the tests pass."
  ],
  [
   "Frontend",
   "We recommend that the interface ___ accessible.",
   "be|is being|was being",
   0,
   "Mandative subjunctive: be."
  ],
  [
   "Backend",
   "Code review: a cache was implemented.\nThe ___ of the cache reduced latency.",
   "implementation|implement|implemented",
   0,
   "Nominalisation: implementation."
  ],
  [
   "DevOps",
   "Not until the rollback ___ service restored.",
   "was|it was|did",
   0,
   "Инверсия: was service restored."
  ],
  [
   "AI & Data",
   "The findings ___ a possible bias, not proof.",
   "suggest|prove definitely|guarantees",
   0,
   "Suggest осторожно описывает интерпретацию."
  ],
  [
   "Communication",
   "Choose a balanced architecture recommendation.",
   "We favour caching, provided that invalidation is reliable.|Caching is always perfect.|No trade-offs exist.",
   0,
   "Provided that выражает условие, а не абсолютную гарантию."
  ]
 ],
 "C2": [
  [
   "QA",
   "The anomaly does not ___ a causal inference.",
   "warrant|warrants|warranting",
   0,
   "После does not — base form; warrant an inference — устойчивое сочетание."
  ],
  [
   "Frontend",
   "The design is robust, ___ costly to maintain.",
   "albeit|whereby|lest",
   0,
   "Albeit вводит уступку."
  ],
  [
   "Backend",
   "The service is resilient ___ the dependency remains available.",
   "insofar as|notwithstanding of|in lieu",
   0,
   "Insofar as ограничивает область утверждения."
  ],
  [
   "DevOps",
   "___ the migration fail, we would restore the snapshot.",
   "Should|Had it|If should",
   0,
   "Should + subject + verb — формальная условная инверсия."
  ],
  [
   "AI & Data",
   "The results lend ___ to the hypothesis.",
   "credence|credible|crediting",
   0,
   "Lend credence to — придавать достоверность."
  ],
  [
   "Communication",
   "Choose a precise conference statement.",
   "The evidence is consistent with our hypothesis, but does not establish causality.|Our result proves everything.|There are no limitations.",
   0,
   "Различаем согласованность с гипотезой и доказательство причинности."
  ]
 ]
});
