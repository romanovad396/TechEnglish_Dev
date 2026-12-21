(()=>{
// Each turn pairs a communication goal with a model and optional vocabulary cues.
const scenes=[
 ['A1','Mia · Design','First day','Первый день',
 ['Welcome! What do you do on the team?','Представься и назови свою роль','Introduce yourself and your role','Hi, I’m Alex. I’m a web developer.','developer|designer|engineer|tester|intern|manager|analyst|work|build|test'],
 ['What tool do you use every day?','Назови инструмент и его назначение','Name a tool and its purpose','I use Git to track changes.','use|work with|helps|for|with'],
 ['Can we meet at ten?','Подтверди время или предложи другое','Confirm or suggest a time','Yes, see you at ten!','ten|at|yes|sure|works|instead']],
 ['A2','Sam · QA','Login bug','Ошибка входа',
 ['I can’t sign in on mobile. Can you check?','Уточни браузер','Ask about the browser','Which browser are you using?','browser|chrome|safari|firefox|edge'],
 ['Safari. What should I try first?','Предложи первый шаг','Suggest a first step','Please reload the page and try again.','try|reload|refresh|clear|open|check|restart'],
 ['Still broken. Do you need anything else?','Попроси снимок ошибки без личных данных','Ask for a screenshot without personal details','Could you send a screenshot with personal details hidden?','screenshot|screen shot|image|picture']],
 ['B1','Jo · Lead','Stand-up','Планёрка',
 ['What did you finish yesterday?','Опиши выполненную задачу','Describe a completed task','I finished the search page yesterday.','finished|fixed|built|tested|completed|added|updated|wrote|shipped'],
 ['What is blocking you now?','Объясни, какого доступа не хватает','Explain what access you need','I need access to the test server.','access|permission|rights|credentials'],
 ['I’ve granted access. When can you update us?','Назови срок следующего сообщения','Set a time for your next update','I’ll post an update by noon UTC.','by|at|in|tomorrow|today|after']],
 ['B2','Ray · Backend','Code review','Ревью кода',
 ['Could you review my patch? The variable n counts retries.','Вежливо предложи новое имя','Politely suggest a clearer name','Could we rename n to retryCount?','could|would|suggest|consider|how about'],
 ['Why change it?','Объясни пользу для читаемости','Explain the readability benefit','It makes the retry limit easier to understand.','clear|clearer|easier|readable|readability|understand|confusion'],
 ['Updated. What edge case should I test?','Предложи тест на границе лимита','Suggest a boundary test','What happens when the retry limit is zero?','zero|limit|maximum|minimum|0|last|boundary']],
 ['C1','Kai · Operations','Incident update','Сбой сервиса',
 ['Payments are failing. Do we know why?','Отдели наблюдение от гипотезы','Separate evidence from a hypothesis','We see timeouts, but the cause is still unclear.','may|might|unclear|unknown|suspect|investigating|confirmed|could'],
 ['Should we roll back immediately?','Сформулируй условие отката','Give a rollback condition','If errors keep rising, I recommend a rollback.','if|unless|provided|should|once|when'],
 ['What can we promise customers?','Пообещай обновление без гарантии ремонта','Commit to an update without promising a fix','We’ll share an update by noon even if repairs are ongoing.','update|report|progress|inform|notify']],
 ['C2','Kim · Research','Pilot results','Итоги эксперимента',
 ['Can we attribute the faster builds entirely to caching?','Назови возможный смешивающий фактор','Name a possible confounding factor','Hardware differences may also have affected build times.','hardware|load|network|factor|differences|traffic|resources|configuration'],
 ['How would you isolate the effect?','Предложи контролируемое сравнение','Design a controlled comparison','Run identical builds on the same machine with caching enabled and disabled.','same|identical|control|constant|matched|randomized'],
 ['What should the executive summary say?','Дай осторожный вывод и следующий шаг','Qualify the conclusion and recommend a next step','The results are promising, but we should replicate the trial before scaling up.','further|suggest|may|replicate|recommend|trial|should|before']]
];
const tr=(en,ru)=>window.TENav?.language?.()==='ru'?ru:en;
function add(parent,tag,text,cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
}
function button(parent,label,fn,cls='softbtn'){
 const b=add(parent,'button',label,cls);b.type='button';b.onclick=fn;return b;
}
function guide(root,open=false){
 const key='te-guide-v1:'+window.sourceOwner;
 function dismiss(){
  try{localStorage.setItem(key,'done')}catch{}
  const banner=document.querySelector('#quick-tour');if(banner)banner.hidden=true;
 }
 if(!open){
  root.replaceChildren();root.hidden=true;
  try{if(localStorage.getItem(key)||window.Course.stats().completed)return}catch{}
  root.hidden=false;
  button(root,tr('New here? Take a quick tour','Впервые здесь? Короткий гид'),()=>guide(null,true),'tour-link');
  button(root,tr('Skip','Пропустить'),dismiss,'tour-skip');return;
 }
 const dialog=add(document.body,'dialog','','quick-guide');
 dialog.setAttribute('aria-labelledby','tour-heading');
 dialog.addEventListener('close',()=>{dismiss();dialog.remove()},{once:true});
 const steps=[
  [tr('Start a lesson','Начни с урока'),tr('Overview shows your next lesson. Use My course to change levels or pick a topic.','На «Обзоре» нажми «Начать урок». Чтобы выбрать другой уровень или тему, открой «Мой курс».'),tr('Open course','Открыть курс'),()=>window.Course.browse(window.Course.stats().level)],
  [tr('Review with Byte','Повторяй с Byte'),tr('After a lesson, check Byte on Overview for due words and topics to revisit. My words keeps your cards.','После урока загляни в блок Byte на «Обзоре». Там появятся слова и темы для повторения. Все карточки хранятся в «Моих словах».'),tr('My words','Мои слова'),()=>window.Course.vocabulary()],
  [tr('Practise at work','Практикуйся в рабочих ситуациях'),tr('Choose Practice for listening, team chat or case studies. Open Library to add your own texts.','В «Практике» выбери аудирование, рабочий чат или задачу из практикума. Свои тексты можно добавить в «Материалах».'),tr('Open practice','Открыть практику'),()=>location.hash='practice']
 ];
 let i=0;
 function draw(){
  dialog.replaceChildren();
  const [title,copy,label,action]=steps[i];
  const top=add(dialog,'div','','modalhead');
  add(top,'strong',tr('Quick guide','Как учиться')+' · '+(i+1)+' / 3');
  button(top,tr('Close','Закрыть'),()=>dialog.close(),'tour-skip');
  const h=add(dialog,'h2',title);h.id='tour-heading';h.tabIndex=-1;
  add(dialog,'p',copy);
  button(dialog,label,()=>{dialog.close();action()},'tour-link');
  const row=add(dialog,'div','','team-row');
  if(i)button(row,tr('Back','Назад'),()=>{i--;draw()});
  button(row,i===2?tr('Done','Готово'):tr('Next','Далее'),()=>{if(i===2)dialog.close();else{i++;draw()}},'limebtn');
  if(dialog.open)h.focus();
 }
 draw();dialog.showModal();
}
function plan(root){
 const p=window.Course.bytePlan();
 add(root,'h2',tr('Byte · Today','Byte · Сегодня'));
 const date=p.next&&Number.isFinite(Date.parse(p.next+'T12:00:00'))?new Intl.DateTimeFormat(tr('en','ru'),{day:'numeric',month:'long'}).format(new Date(p.next+'T12:00:00')):'';
 add(root,'p',p.due?tr('Cards to review today · ','Карточек на сегодня · ')+p.due:date?tr('All caught up. Next review on ','На сегодня всё. Следующее повторение — ')+date:tr('Finish a lesson to start your deck.','Пройди урок, чтобы добавить слова.'));
 const row=add(root,'div','','team-row');
 if(p.due)button(row,tr('Review words','Повторить слова'),()=>window.Course.review(),'limebtn');
 else button(row,tr('My words','Мои слова'),()=>window.Course.vocabulary());
 button(row,tr('Team chat','Рабочий чат'),()=>location.hash='team');
 if(p.topics.length){
  add(root,'p',tr('Topics to review · errors','Темы для повторения · ошибки'));
  const topics=add(root,'div','','team-row');
  for(const t of p.topics)button(topics,t.title+' · '+t.count,()=>window.Course.drill(t.id));
 }
}
function cue(text,turn){
 const words=text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 return turn[4].split('|').some(x=>(' '+words+' ').includes(' '+x+' '));
}
function mount(root){
 root.className='team-lab';root.setAttribute('data-no-i18n','');
 const key='te-team-v1:'+window.sourceOwner;
 let done=[];
 try{const ids=JSON.parse(localStorage.getItem(key));if(Array.isArray(ids))done=ids.filter(i=>Number.isInteger(i)&&scenes[i])}catch{}
 add(root,'h1',tr('Team chat','Рабочий чат'));
 add(root,'p',tr('Simulation · Only completed scenarios are saved on this device.','Симулятор · На устройстве сохраняются только отметки о прохождении.'));
 const pick=add(root,'select','');pick.setAttribute('aria-label',tr('Scenario','Сценарий'));
 scenes.forEach(([level,name,en,ru],i)=>pick.add(new Option(level+' · '+tr(en,ru)+(done.includes(i)?' ✓':''),i)));
 pick.selectedIndex=Math.max(0,scenes.findIndex(s=>s[0]===window.Course.stats().level));
 const panel=add(root,'section','','card');
 pick.id='chat-scene';
 const caption=document.createElement('label');caption.htmlFor=pick.id;caption.textContent=tr('Choose a scenario','Выбери ситуацию');pick.before(caption);
 function start(){
  const id=+pick.value,[level,name,en,ru,...turns]=scenes[id];
  panel.replaceChildren();add(panel,'h2',name);
  const log=add(panel,'div','','team-log');log.setAttribute('role','log');
  const form=add(panel,'form',''),label=add(form,'label',''),input=add(label,'textarea','');
  input.placeholder=tr('Write your reply in English…','Напиши ответ на английском…');input.lang='en';input.maxLength=450;input.rows=3;input.required=true;
  const goal=document.createElement('span');label.prepend(goal);
  const actions=add(form,'div','','team-row');
  const send=add(actions,'button',tr('Send','Отправить'),'limebtn');send.type='submit';
  const feedback=add(form,'div','');feedback.setAttribute('aria-live','polite');
  let i=0;
  function ask(){
   const t=turns[i];add(log,'p',t[0],'team-them').lang='en';
   goal.textContent=(i+1)+' / 3 · '+tr(t[2],t[1]);input.value='';feedback.replaceChildren();
   input.hidden=send.hidden=false;log.scrollTop=log.scrollHeight;
  }
  function advance(){
   i++;if(i<turns.length){ask();input.focus();return}
   form.remove();
   let saved=true;
   if(!done.includes(id)){
    done.push(id);pick.options[id].textContent+=' ✓';
    try{localStorage.setItem(key,JSON.stringify(done))}catch{saved=false}
   }
   add(panel,'h3',tr('Conversation complete','Диалог завершён')+' · '+done.length+' / '+scenes.length);
   if(!saved)add(panel,'p',tr('Progress could not be saved.','Сохранить результат не удалось.'));
   const row=add(panel,'div','','team-row');
   button(row,tr('Try again','Ещё раз'),start);
   button(row,tr('Next chat','Следующий чат'),()=>{pick.selectedIndex=(id+1)%scenes.length;start()},'limebtn');
  }
  form.onsubmit=e=>{
   e.preventDefault();if(send.hidden)return;
   const text=input.value.trim(),turn=turns[i];feedback.replaceChildren();
   if(!/[a-z]/i.test(text)){add(feedback,'p',tr('Reply in English.','Напиши ответ по-английски.'));return}
   const bubble=add(log,'p',text,'team-me');bubble.lang='en';log.scrollTop=log.scrollHeight;
   input.hidden=send.hidden=true;
   add(feedback,'p',cue(text,turn)?tr('Topic vocabulary detected. Compare your phrasing.','Нашёл слова по теме. Сравни формулировки.'):tr('Check whether your reply covers the goal.','Проверь, удалось ли выполнить задачу.'));
   add(feedback,'small',tr('Byte · Example, not a grammar score','Byte · Пример для самопроверки, без оценки грамматики'));
   add(feedback,'p',turn[3]).lang='en';
   const row=add(feedback,'div','','team-row');
   button(row,tr('Edit','Изменить'),()=>{bubble.remove();feedback.replaceChildren();input.hidden=send.hidden=false;input.focus()});
   button(row,i===2?tr('Finish','Завершить'):tr('Continue','Далее'),advance,'limebtn').focus();
  };
  ask();
 }
 pick.onchange=start;start();
}
window.TeamLab={plan,mount,guide};
})();
