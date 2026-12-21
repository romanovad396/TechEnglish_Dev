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
  return {rank,releases,calendar,streak,skills:skills.map(name=>({name,done:questions.filter(q=>q.skill===name&&s.correct.includes(q.id)).length,total:levels.length})),badges:[{name:'First Commit',criteria:'Finish a lesson or pass a mission',earned:stats.completed>0||s.dates.length>0},{name:'Bug Hunter',criteria:'Fix 10 different bugs',earned:s.fixes.length>=10},{name:'First Release',criteria:'Earn your first release',earned:releases.length>0},{name:'Boss Breaker',criteria:'Pass a Boss Battle',earned:s.bosses.length>0},{name:'Docs Ninja',criteria:'Solve two API documentation tasks',earned:s.correct.includes('B1-2')&&s.correct.includes('B2-2')},{name:'Code Master',criteria:'Solve two code and review tasks',earned:s.correct.includes('A1-2')&&s.correct.includes('C1-2')},{name:'Tech Lead',criteria:'Earn the C2 release',earned:releases.includes('C2')},{name:'Commit Streak',criteria:'Study for seven consecutive days',earned:best>=7}]};
 }

 // Encouragement is local, deterministic, bilingual and never tied to a penalty.
 const lines={
  fresh:[
   ["Hello, teammate! Let's start small.", "Привет, напарник! Начнём с малого."],
   ["Every developer starts somewhere.", "Каждый разработчик с чего-то начинает."],
   ["Hi! Let's try one short task.", "Привет! Давай решим одно короткое задание."],
   ["Welcome! Pick a word you want to learn today.", "Привет! Выбери слово, которое хочешь сегодня выучить."],
   ["Ready for your first line of English?", "Начнём с первой строчки на английском?"]
  ],
  ready:[
   ["One small step is still progress.", "Даже маленький шаг — это прогресс."],
   ["Let's ship one tiny improvement today.", "Давай сегодня сделаем одно небольшое улучшение."],
   ["You don't have to know everything to begin.", "Не нужно знать всё, чтобы начать."],
   ["Got a minute? Let's learn one new word.", "Есть минутка? Выучим одно новое слово."],
   ["Let's warm up with a short task.", "Начнём с короткой разминки."],
   ["What can you say in English about your work today?", "Что ты можешь рассказать по-английски о своей работе сегодня?"]
  ],
  returning:[
   ["Welcome back! Let's pick up where you left off.", "С возвращением! Продолжим с того места, где остановились."],
   ["Your progress is still here. Start at your own pace.", "Твой прогресс на месте. Начни в удобном темпе."],
   ["Hi again! Let's start with something you know.", "С возвращением! Начнём с чего-нибудь знакомого."],
   ["Good to see you! Pick a task you like.", "Рад тебя видеть! Выбери задание по душе."],
   ["Welcome back! How about a quick review?", "С возвращением! Немного повторим?"]
  ],
  today:[
   ["Nice work today! A break is part of learning, too.", "Отличная работа сегодня! Отдых тоже часть обучения."],
   ["You've already made progress today. More practice is optional.", "Сегодня ты уже продвинулся. Продолжай, только если хочется."],
   ["Good work today! What word do you remember?", "Хорошая работа! Какое слово тебе сегодня запомнилось?"],
   ["You did it! Time for a short break?", "Получилось! Сделаем небольшой перерыв?"],
   ["One more task or a break? You choose.", "Ещё одно задание или перерыв? Выбор за тобой."]
  ],
  complete:[
   ["All releases shipped! Keep your skills fresh at your own pace.", "Все релизы выпущены! Поддерживай навыки в удобном темпе."],
   ["All six levels done! What will you build next?", "Все шесть уровней пройдены! Что создашь дальше?"],
   ["Six levels! Try telling a friend about your project.", "Шесть уровней! Попробуй рассказать другу о своём проекте."],
   ["You did it! Pick a topic you love and teach it to someone.", "У тебя получилось! Выбери любимую тему и объясни её кому-нибудь."]
  ],
  correct:[
   ["You got the detail that mattered.", "Ты заметил важную деталь."],
   ["That reads well. Say it out loud!", "Прочитай вслух!"],
   ["Ready for the next one?", "Готов к следующему?"],
   ["Nice work, teammate!", "Отличная работа, напарник!"],
   ["That one is fixed. Keep building!", "Эта задача решена. Продолжаем разработку!"],
   ["Good catch!", "Отлично подмечено!"],
   ["That checks out. Can you explain why to a teammate?", "Всё верно. Сможешь объяснить коллеге почему?"],
   ["Tests passed! On to the next challenge.", "Тесты пройдены! Переходим к следующей задаче."],
   ["I'd give that a thumbs-up in a code review.", "На ревью я бы поставил лайк."],
   ["That's it! Can you use the same idea in a new sentence?", "Именно! Сможешь применить ту же идею в новом предложении?"],
   ["You spotted the pattern. Let's see where else it works.", "Закономерность найдена. Посмотрим, где ещё она работает."],
   ["A clean solution. What helped you decide?", "Отличное решение. Что помогло выбрать ответ?"]
  ],
  retry:[
   ["Read the example slowly, then try it without looking.", "Прочитай пример и повтори по памяти."],
   ["Which word changed the meaning?", "Какое слово изменило смысл?"],
   ["Even good developers debug their code.", "Даже хорошие разработчики отлаживают свой код."],
   ["A bug is a clue, not a verdict.", "Баг — это подсказка, а не приговор."],
   ["Let's learn from this one.", "Давай разберёмся на этом примере."],
   ["Start with the first difference you see.", "Начни с первого отличия, которое заметишь."],
   ["Let's debug this together. What did you expect to see?", "Разберём вместе. Какой ответ ты ожидал увидеть?"],
   ["Take a breath. Focus on just one change.", "Выдохни. Сосредоточься на одном изменении."],
   ["Read the answer aloud. Which part sounds new?", "Прочитай ответ вслух. Какая часть звучит непривычно?"],
   ["Try covering the answer and recalling the key word.", "Попробуй закрыть ответ и вспомнить ключевое слово."],
   ["One small edit can change the whole meaning.", "Даже маленькая правка может изменить весь смысл."]
  ],
  review:[
   ["Compare your answer with the example.", "Сравни свой ответ с примером."],
   ["There can be more than one good way to say it.", "Одну мысль можно выразить несколькими способами."],
   ["Would a new teammate understand your answer?", "Как думаешь, новый коллега поймёт твой ответ?"],
   ["Keep your best sentence. How could you make it shorter?", "Выбери самое удачное предложение. Как его можно сократить?"],
   ["Which phrase would you borrow from the example?", "Какую фразу ты бы взял из примера?"],
   ["Try reading your version as if you were in a team meeting.", "Прочитай свой вариант так, будто выступаешь на встрече команды."]
  ],
  finished:[["Mission complete! You've put in the practice.","Миссия завершена! Ты потренировался."],["Small commits build big projects.","Из маленьких коммитов вырастают большие проекты."]],
  partial:[["Every attempt teaches you something.","Каждая попытка помогает чему-то научиться."],["Review one tricky point, then try again if you want.","Разбери один сложный момент и повтори, если захочешь."]],
  perfect:[["All answers correct. Great job!","Все ответы верны. Отличная работа!"]],
  simpleCorrect:[
   ["You got it!", "У тебя получилось!"],
   ["Great work!", "Отличная работа!"],
   ["Yes! Say it out loud.", "Да! Произнеси это вслух."],
   ["That's right!", "Всё верно!"],
   ["Well done!", "Молодец!"],
   ["Good job! Ready for more?", "Отлично! Продолжим?"],
   ["Yes! Let's keep going.", "Да! Идём дальше."],
   ["You found it!", "Ответ найден!"],
   ["Nice work! What helped you?", "Здорово! Что тебе помогло?"],
   ["High five!", "Дай пять!"]
  ],
  simpleRetry:[
   ["Let's look at the answer.", "Посмотрим на ответ."],
   ["Try one word at a time.", "Попробуй по одному слову."],
   ["Read it slowly. You can do it!", "Прочитай медленно. У тебя получится!"],
   ["It's OK. I'm here.", "Всё хорошо. Я рядом."],
   ["Look for one small change.", "Найди одно маленькое отличие."],
   ["Say the answer out loud.", "Произнеси ответ вслух."],
   ["Take your time.", "Не торопись."],
   ["Let's read it again.", "Прочитаем ещё раз."]
  ],
  simpleReview:[
   ["Read both answers.", "Прочитай оба ответа."],
   ["What is different?", "В чём разница?"],
   ["Pick one new word.", "Выбери одно новое слово."],
   ["Say your answer out loud.", "Произнеси свой ответ вслух."],
   ["Which words do you know?", "Какие слова ты знаешь?"]
  ],
  combo:[
   ["in a row! You're on a roll!", "подряд! Отличный темп!"],
   ["in a row! High five!", "подряд! Дай пять!"],
   ["in a row! What's your secret?", "подряд! В чём твой секрет?"],
   ["in a row! Great work, teammate!", "подряд! Отличная работа, напарник!"]
  ],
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
   "Use is with one server."
  ],
  [
   "Frontend",
   "// There is two buttons.\nFix the comment.",
   "There is two buttons.|There are two buttons.|There am two buttons.",
   1,
   "Two buttons take there are."
  ],
  [
   "Backend",
   "Code: return { status: 200 };\nThe API sends a ___.",
   "response|keyboard|screen",
   0,
   "An API sends back a response."
  ],
  [
   "DevOps",
   "We ___ the logs every day.",
   "check|checks|checking",
   0,
   "Use check with we in the present simple."
  ],
  [
   "AI & Data",
   "A model uses ___.",
   "data|a chair|a cable",
   0,
   "Data means information."
  ],
  [
   "Communication",
   "Choose a greeting for a teammate.",
   "Hi, I'm Alex.|Yesterday a file.|The screen are.",
   0,
   "Start with a greeting and your name."
  ]
 ],
 "A2": [
  [
   "QA",
   "// We fix the bug yesterday.\nFix the comment.",
   "We fix the bug yesterday.|We fixed the bug yesterday.|We fixes the bug yesterday.",
   1,
   "Yesterday signals the past simple. Use fixed."
  ],
  [
   "Frontend",
   "// The page is loads now.\nFix the comment.",
   "The page is loading now.|The page is loads now.|The page loaded now.",
   0,
   "Use is with the present participle for an action happening now."
  ],
  [
   "Backend",
   "You ___ validate user input.",
   "should|should to|shoulds",
   0,
   "Use a base verb after should."
  ],
  [
   "DevOps",
   "This build is ___ than the last one.",
   "fast|faster|fastest",
   1,
   "Than introduces the second part of a comparison."
  ],
  [
   "AI & Data",
   "The dataset contains ___ records.",
   "many|much|a much",
   0,
   "Records are countable."
  ],
  [
   "Communication",
   "Choose a polite request.",
   "Could you check this?|You checks this.|Checked you this?",
   0,
   "Could you introduces a polite request."
  ]
 ],
 "B1": [
  [
   "QA",
   "// The bug have been fixed.\nFix the comment.",
   "The bug has been fixed.|The bug have been fixed.|The bug is been fixed.",
   0,
   "One bug takes has been fixed."
  ],
  [
   "Frontend",
   "// If the form is empty, we shows an error.\nFix the comment.",
   "If the form is empty, we will show an error.|If the form is empty, we would showed an error.|If the form is empty, we shows an error.",
   0,
   "Use if with the present simple and will with the base verb."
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
   "Since marks a starting point."
  ],
  [
   "AI & Data",
   "The model ___ predicts demand is new.",
   "that|where|whose",
   0,
   "That introduces a defining clause."
  ],
  [
   "Communication",
   "Choose a concise standup update.",
   "I've finished the task; I'm testing it now.|I finish yesterday now.|Task are finish.",
   0,
   "Use the present perfect for the result and the present continuous for the current action."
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
   "In reported speech, was agrees with the singular noun layout."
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
   "The past perfect marks the earlier event."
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
   "Offer a concrete suggestion and a reason."
  ]
 ],
 "C1": [
  [
   "QA",
   "// Only after the patch they did the tests pass.\nFix the comment.",
   "Only after the patch did the tests pass.|Only after the patch they did the tests pass.|Only after the patch were the tests pass.",
   0,
   "A fronted Only after calls for inversion. Use did the tests pass."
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
   "Place the auxiliary before the subject in was service restored."
  ],
  [
   "AI & Data",
   "The findings ___ a possible bias, not proof.",
   "suggest|prove definitely|guarantees",
   0,
   "Suggest presents the explanation cautiously."
  ],
  [
   "Communication",
   "Choose a balanced architecture recommendation.",
   "We favour caching, provided that invalidation is reliable.|Caching is always perfect.|No trade-offs exist.",
   0,
   "Provided that introduces a condition."
  ]
 ],
 "C2": [
  [
   "QA",
   "// The anomaly does not warrants a causal inference.\nFix the comment.",
   "The anomaly does not warrant a causal inference.|The anomaly does not warrants a causal inference.|The anomaly does not warranting a causal inference.",
   0,
   "Use a base verb after does not. Warrant an inference is a standard phrase."
  ],
  [
   "Frontend",
   "// The design is robust, whereby costly to maintain.\nFix the comment.",
   "The design is robust, albeit costly to maintain.|The design is robust, whereby costly to maintain.|The design is robust, lest costly to maintain.",
   0,
   "Albeit introduces a concession."
  ],
  [
   "Backend",
   "The service is resilient ___ the dependency remains available.",
   "insofar as|notwithstanding of|in lieu",
   0,
   "Insofar as limits the claim."
  ],
  [
   "DevOps",
   "___ the migration fail, we would restore the snapshot.",
   "Should|Had it|If should",
   0,
   "Should followed by the subject and a verb introduces a formal condition."
  ],
  [
   "AI & Data",
   "The results lend ___ to the hypothesis.",
   "credence|credible|crediting",
   0,
   "Lend credence to means to make something more believable."
  ],
  [
   "Communication",
   "Choose a precise conference statement.",
   "The evidence is consistent with our hypothesis, but does not establish causality.|Our result proves everything.|There are no limitations.",
   0,
   "Evidence can fit a hypothesis without proving causation."
  ]
 ]
});
