(()=>{
'use strict';
const stop=new Set('this that these those with from your their they them have will would should could when which where what into about then than there before after also been were does each some more other only must make using used while such every very through without between because always first last'.split(' '));
const words=s=>s.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g)||[];
function analyze(text){
 const lines=text.slice(0,200000).replace(/```[\s\S]*?```/g,' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/^#+\s*/gm,'').split(/(?<=[.!?])\s+|[\r\n]+/).map(s=>s.trim().replace(/\s+/g,' ')).filter(s=>s.length<=240&&words(s).length>=5&&!/[<>@{}]|https?:|www\.|[^\x00-\x7F]{5}/i.test(s));
 const freq=new Map();
 for(const line of lines)for(const w of words(line))if((w.length>=4||['api','git','sql','bug','web','css'].includes(w))&&!stop.has(w))freq.set(w,(freq.get(w)||0)+1);
 const terms=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)||b.length-a.length).slice(0,60);
 const result=[],used=new Set();
 for(const line of new Set(lines)){
  const tokens=new Set(words(line));
  const key=terms.find(w=>tokens.has(w)&&!used.has(w)&&new RegExp('\\b'+w+'\\b','i').test(line));
  if(!key)continue;
  const alternatives=terms.filter(w=>!tokens.has(w)).slice(0,3);
  if(alternatives.length<2)continue;
  const gap=line.replace(new RegExp('\\b'+key+'\\b','gi'),'_____');
  result.push({line,gap,key,options:[key,...alternatives]});used.add(key);
  if(result.length===20)break;
 }
 return result;
}
const tr=(en,ru)=>window.TENav.language()==='ru'?ru:en;
const storage=()=> 'te-sources-v1:'+window.sourceOwner;
function read(){
 const list=JSON.parse(localStorage.getItem(storage())||'[]');
 if(!Array.isArray(list))throw Error();
 return list;
}
function questions(module){
 try{return read().filter(s=>s.active&&(module==null||s.module===module)).flatMap(s=>s.items.map(q=>({...q,name:s.name,module:s.module})))}
 catch{return []}
}
function resources(root){
 const section=document.createElement('section');section.className='card src-panel';
 root.append(section);
 const add=(parent,tag,en,ru)=>{
  const node=document.createElement(tag);node.textContent=en;if(ru)node.dataset.ru=ru;parent.append(node);return node;
 };
 add(section,'h2','Practice with real sources','Практика по источникам');
 const pick=add(section,'select','');
 pick.style.maxWidth='100%';
 pick.setAttribute('aria-label',tr('Module','Модуль'));
 window.Course.sourceModules().forEach((m,i)=>pick.add(new Option(m,i)));
 const quiz=add(section,'button','Start module quiz · 4 tasks','Тест по модулю · 4 задания');
 quiz.type='button';
 quiz.onclick=()=>window.Course.resourceQuiz(Number(pick.value));
 add(section,'p','Choose a task, try it in English, then compare with the sample.','Выбери задание, ответь по-английски и сравни с примером.');
 const links=[
 ['TechTerms','A1–B1','Explain an input device and give an example.','Объясни, что такое устройство ввода, и приведи пример.','An input device sends data to a computer. A keyboard sends keystrokes.','https://techterms.com/definition/inputdevice'],
 ['YouGlish','A2–C2','Listen for research in two clips. Repeat each phrase and make your own sentence.','Послушай research в двух видео. Повтори фразы и составь своё предложение.','Our research team interviewed five developers.','https://youglish.com/pronounce/research/english'],
 [
  "Google Technical Writing",
  "B1–B2",
  "Rewrite for a new teammate. “The configuration file should be updated by the developer prior to startup.”",
  "Перепиши инструкцию для нового коллеги. “The configuration file should be updated by the developer prior to startup.”",
  "Update the configuration file before you start the app.",
  "https://developers.google.com/tech-writing"
 ],
 [
  "IEEE English for Technical Professionals",
  "B2–C1",
  "Tell a client why a release is late. Give the reason and a specific time for the next update. External course access may require a subscription.",
  "Объясни клиенту задержку релиза. Назови причину и время следующего сообщения. Для внешнего курса может понадобиться подписка.",
  "We found a payment error during testing. I’ll send you an update by 3 pm UTC.",
  "https://innovate.ieee.org/ieee-english-for-technical-professionals/"
 ],
 [
  "freeCodeCamp · English for Developers",
  "A2",
  "Introduce yourself to a new team in three sentences. Include your role, one tool and a daily task.",
  "Представься новой команде в трёх предложениях. Укажи роль, инструмент и ежедневную задачу.",
  "I’m a junior developer. I use Git. I check the issue tracker every morning.",
  "https://www.freecodecamp.org/learn/a2-english-for-developers/"
 ],
 [
  "MDN Web Docs",
  "A2–B1",
  "Look up the HTML button element. Explain when you would use a button instead of a link.",
  "Найди описание элемента button в HTML. Объясни, когда нужна кнопка вместо ссылки.",
  "Use a button to save changes. Use a link to open the help page.",
  "https://developer.mozilla.org/en-US/"
 ],
 [
  "Awesome English for Developers",
  "B1–C1",
  "Choose one resource from the list. Recommend it to a teammate and name one task it could help with.",
  "Выбери ресурс из подборки. Порекомендуй его коллеге и назови задачу, в которой он поможет.",
  "Try this writing guide before you submit your first bug report. It shows how to describe the steps clearly.",
  "https://github.com/ksushbush/awesome-english-for-developers"
 ],
 [
  "Real Engineering",
  "B1–C2",
  "Watch a short segment twice. Repeat one sentence in the speaker’s rhythm. Close the video and explain the problem, solution and trade-off in 45 seconds.",
  "Посмотри короткий фрагмент дважды. Повтори одну фразу в ритме диктора. Закрой видео и за 45 секунд опиши проблему, решение и компромисс.",
  "The main challenge was … The engineers solved it by … The downside was …",
  "https://www.youtube.com/@RealEngineering"
 ]
];
 for(const [name,level,en,ru,model,url] of links){
  const panel=add(section,'details','');panel.style.cssText='padding:15px 0;border-top:1px solid #8089aa55';
  const title=add(panel,'summary',level+' · '+name);title.style.cssText='cursor:pointer;font-weight:600';
  add(panel,'p',en,ru);
  const link=add(panel,'a','Open source ↗','Открыть источник ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='color:inherit;text-decoration:underline';
  if(name==='Real Engineering'){
   const line=add(panel,'p','');
   const clock=add(line,'button','Start 45 s','Начать · 45 с');clock.className='softbtn';clock.type='button';
   const output=add(line,'output','');output.style.marginLeft='12px';
   clock.onclick=()=>{
    clock.disabled=true;const end=Date.now()+45000;
    const tick=()=>{
     const left=Math.max(0,Math.ceil((end-Date.now())/1000));
     output.textContent=left?'0:'+String(left).padStart(2,'0'):tr('Done!','Готово!');
     if(!left||!clock.isConnected||!panel.open){clearInterval(id);clock.disabled=false}
    };
    const id=setInterval(tick,250);tick();
   };
  }
  const answer=add(panel,'details','');answer.style.marginTop='14px';
  add(answer,'summary','Compare with a sample','Сравнить с примером').style.cursor='pointer';
  add(answer,'p',model).lang='en';
 }
}
function mount(root){
 const modules=window.Course.sourceModules();
 root.innerHTML=`<section class="src-panel card"><h2 data-ru="Мои материалы">My materials</h2>
 <p data-ru="Вставь английский текст или выбери TXT / Markdown до 200 КБ. Укажи модуль и проверь задания перед добавлением.">Paste English text or choose a TXT or Markdown file up to 200 KB. Choose a module and review the questions before saving.</p>
 <form><label><span data-ru="Название">Title</span><input name="titleText" maxlength="70" placeholder="API basics"></label>
 <label><span data-ru="Модуль курса">Course module</span><select name="mod"></select></label>
 <label class="src-wide"><span data-ru="Файл с устройства">File from device</span><input type="file" accept=".txt,.md,.markdown" name="file"></label>
 <label class="src-wide"><span data-ru="Текст на английском">English text</span><textarea name="source" rows="5" maxlength="200000" required placeholder="A server receives requests from a client. The browser displays the response on the screen."></textarea></label>
 <p class="src-wide" data-ru="Вопросы и отрывки сохраняются только в этом браузере. На общем устройстве удали их после занятия. Используй материалы, которые вправе обрабатывать, без личных данных и секретов.">Questions and excerpts stay in this browser. Remove them after use on shared devices. Use permitted material without secrets or personal data.</p>
 <button class="limebtn" data-ru="Создать задания">Generate questions</button></form>
 <p role="status"></p><div class="src-preview"></div></section><div class="src-list"></div>`;
 const form=root.querySelector('form'),{source,file,titleText,mod}=form.elements,status=root.querySelector('[role=status]'),preview=root.querySelector('.src-preview'),list=root.querySelector('.src-list');
 const el=(parent,tag,text)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
 const button=(parent,label,fn)=>{const b=el(parent,'button',label);b.type='button';b.className='softbtn';b.onclick=fn;return b};
 modules.forEach((m,i)=>mod.add(new Option(m,i)));
 mod.value=String(Math.max(0,modules.findIndex(m=>m.startsWith(window.TENav.level()))));
 function update(fn){
 try{const all=read();fn(all);localStorage.setItem(storage(),JSON.stringify(all));renderList();return true}
 catch{status.textContent=tr('Cannot save. Check browser storage.','Не удалось сохранить. Проверь хранилище браузера.');return false}
 }
 function renderList(){
 list.replaceChildren();
 for(const s of read()){
 const row=el(list,'article','');row.className='src-panel card';
 el(row,'h3',s.name);el(row,'p',modules[s.module]+' · '+tr('Questions','Заданий')+' · '+s.items.length);
 const actions=el(row,'div','');actions.className='src-actions';
 button(actions,tr('Take test','Пройти тест'),()=>window.Course.sourceTest(s));
 button(actions,s.active?tr('Pause in lessons','Отключить в уроках'):tr('Include in lessons','Включить в уроках'),()=>update(all=>{const a=all.find(x=>x.id===s.id);if(a)a.active=!a.active}));
 button(actions,tr('Delete','Удалить'),()=>{if(confirm(tr('Delete this set from this browser?','Удалить набор из браузера?')))update(all=>{const i=all.findIndex(x=>x.id===s.id);if(i>=0)all.splice(i,1)})});
 }
 }
 form.oninput=()=>{preview.replaceChildren();status.textContent=''};
 file.onchange=async()=>{
 const f=file.files[0];if(!f)return;
 source.value='';
 if(f.size>200000||!/[.](txt|md|markdown)$/i.test(f.name)){status.textContent=tr('Choose TXT or Markdown up to 200 KB.','Выбери TXT или Markdown до 200 КБ.');return}
 try{const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());if(file.files[0]!==f)return;source.value=text;titleText.value=f.name.replace(/\.[^.]+$/,'').slice(0,70)}
 catch{status.textContent=tr('Use UTF-8 text.','Нужен текст в кодировке UTF-8.')}
 };
 form.onsubmit=e=>{
 e.preventDefault();preview.replaceChildren();
 const items=analyze(source.value);
 if(!items.length){status.textContent=tr('Add several complete English sentences with different vocabulary.','Добавь несколько полных английских предложений с разной лексикой.');return}
 status.textContent=tr('Choose questions to add to lessons and warm-ups.','Выбери задания для уроков и разминок.');
 const checks=items.map(q=>{
 const label=el(preview,'label',''),box=el(label,'input','');box.type='checkbox';box.checked=true;
 el(label,'span',q.gap+' → '+q.key);return box});
 button(preview,tr('Save selected','Добавить выбранные'),()=>{
 const chosen=items.filter((_,i)=>checks[i].checked);if(!chosen.length){status.textContent=tr('Select a question.','Выбери задание.');return}
 if(update(all=>all.unshift({id:crypto.randomUUID(),name:titleText.value.trim()||tr('Practice','Тренировка')+' · '+new Date().toLocaleDateString(),module:+mod.value,items:chosen,active:true}))){
 preview.replaceChildren();source.value='';titleText.value='';file.value='';status.textContent=tr('Added to lessons and daily practice.','Добавлено в уроки и ежедневную практику.');list.scrollIntoView({block:'nearest'})}
 });
 };
 try{renderList()}catch{status.textContent=tr('Storage unavailable','Хранилище недоступно')}
 resources(root);
 window.TENav.sync(root);
}
window.SourceLibrary={analyze,mount,questions};
})();
