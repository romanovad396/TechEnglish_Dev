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

 // Encouragement is local, deterministic, bilingual and never tied to a penalty.
 const lines={
  fresh:[["Hello, teammate! Let's start small.","Привет, напарник! Начнём с малого."],["Every developer starts somewhere.","Каждый разработчик с чего-то начинает."]],
  ready:[["One small step is still progress.","Даже маленький шаг — это прогресс."],["Let's ship one tiny improvement today.","Давай сегодня сделаем одно небольшое улучшение."],["You don't have to know everything to begin.","Не нужно знать всё, чтобы начать."]],
  returning:[["Welcome back! Let's pick up where you left off.","С возвращением! Продолжим с того места, где остановились."],["Your progress is still here. Start at your own pace.","Твой прогресс на месте. Начни в удобном темпе."]],
  today:[["Nice work today! A break is part of learning, too.","Отличная работа сегодня! Отдых тоже часть обучения."],["You've already made progress today. More practice is optional.","Сегодня ты уже продвинулся. Продолжай, только если хочется."]],
  complete:[["All releases shipped! Keep your skills fresh at your own pace.","Все релизы выпущены! Поддерживай навыки в удобном темпе."]],
  correct:[["Nice work, teammate!","Отличная работа, напарник!"],["That one is fixed. Keep building!","Эта задача решена. Продолжаем разработку!"],["Good catch!","Отлично подмечено!"]],
  retry:[["Even good developers debug their code.","Даже хорошие разработчики отлаживают свой код."],["A bug is a clue, not a verdict.","Баг — это подсказка, а не приговор."],["Let's learn from this one.","Давай разберёмся на этом примере."]],
  review:[["Compare your answer with the example.","Сравни свой ответ с примером."],["There can be more than one good way to say it.","Одну мысль можно выразить несколькими способами."]],
  finished:[["Mission complete! You've put in the practice.","Миссия завершена! Ты потренировался."],["Small commits build big projects.","Из маленьких коммитов вырастают большие проекты."]],
  partial:[["Every attempt teaches you something.","Каждая попытка помогает чему-то научиться."],["Review one tricky point, then try again if you want.","Разбери один сложный момент и повтори, если захочешь."]],
  perfect:[["All answers correct. Great job!","Все ответы верны. Отличная работа!"]],
  mentor:[["Ask me a question. We'll work through it together.","Задай вопрос. Разберём его вместе."]]
 };
 function encouragement(kind,date=new Date(),step=0){
  const options=lines[kind]||lines.ready;
  const n=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)+(Number.isInteger(step)?step:0);
  const [en,ru]=options[((n%options.length)+options.length)%options.length];
  return {kind:lines[kind]?kind:'ready',en,ru};
 }
 function motivation(state,stats,journey,date){
  const s=normalize(state),m=summary(s,stats,journey,date),today=day(date),yesterday=new Date(date);yesterday.setDate(yesterday.getDate()-1);
  const dates=[...new Set([...unique(stats.dates,validDate),...s.dates])].filter(x=>x<=today).sort();
  const last=dates[dates.length-1];
  const kind=m.releases.length===6?'complete':last===today?'today':last&&last<day(yesterday)?'returning':!last&&!stats.completed?'fresh':'ready';
  return encouragement(kind,date);
 }
 return {levels,questions,normalize,daily,boss,record,summary,day,encouragement,motivation};
})({
 "A1": [
  [
   "QA",
   "// The server are online.\nFix the comment.",
   "The server is online.|The server are online.|The server am online.",
   0,
   "Server — единственное число, поэтому is."
  ],
  [
   "Frontend",
   "// There is two buttons.\nFix the comment.",
   "There is two buttons.|There are two buttons.|There am two buttons.",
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
   "// We fix the bug yesterday.\nFix the comment.",
   "We fix the bug yesterday.|We fixed the bug yesterday.|We fixes the bug yesterday.",
   1,
   "Yesterday требует Past Simple: fixed."
  ],
  [
   "Frontend",
   "// The page is loads now.\nFix the comment.",
   "The page is loading now.|The page is loads now.|The page loaded now.",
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
   "// The bug have been fixed.\nFix the comment.",
   "The bug has been fixed.|The bug have been fixed.|The bug is been fixed.",
   0,
   "The bug — единственное число: has been fixed."
  ],
  [
   "Frontend",
   "// If the form is empty, we shows an error.\nFix the comment.",
   "If the form is empty, we will show an error.|If the form is empty, we would showed an error.|If the form is empty, we shows an error.",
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
   "// If we had tested it, we would found the defect.\nFix the comment.",
   "If we had tested it, we would have found the defect.|If we had tested it, we will find the defect.|If we had tested it, we would found the defect.",
   0,
   "Third Conditional: would have + past participle."
  ],
  [
   "Frontend",
   "// The reviewer said the layout were broken.\nFix the comment.",
   "The reviewer said the layout was broken.|The reviewer said the layout were broken.|The reviewer said the layout be broken.",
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
   "// Only after the patch they did the tests pass.\nFix the comment.",
   "Only after the patch did the tests pass.|Only after the patch they did the tests pass.|Only after the patch were the tests pass.",
   0,
   "Only after в начале вызывает инверсию: did the tests pass."
  ],
  [
   "Frontend",
   "// We recommend that the interface was being accessible.\nFix the comment.",
   "We recommend that the interface be accessible.|We recommend that the interface is being accessible.|We recommend that the interface was being accessible.",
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
   "// The anomaly does not warrants a causal inference.\nFix the comment.",
   "The anomaly does not warrant a causal inference.|The anomaly does not warrants a causal inference.|The anomaly does not warranting a causal inference.",
   0,
   "После does not — base form; warrant an inference — устойчивое сочетание."
  ],
  [
   "Frontend",
   "// The design is robust, whereby costly to maintain.\nFix the comment.",
   "The design is robust, albeit costly to maintain.|The design is robust, whereby costly to maintain.|The design is robust, lest costly to maintain.",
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
